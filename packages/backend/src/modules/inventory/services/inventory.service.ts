import { v4 as uuid } from "uuid";
import prisma from "../../../common/utils/prisma.js";
import {
  CreateProductInput,
  UpdateProductInput,
  ListProductsInput,
  CreateCategoryInput,
  UpdateCategoryInput,
  CreateStockMovementInput,
  ListStockMovementsInput,
} from "../schemas/inventory.schema.js";
import { NotFoundError, ConflictError, ValidationError } from "../../../common/utils/errors.js";

export class InventoryService {
  // --- Products ---
  private mapProduct(product: any) {
    if (!product) return product;
    const { currentStock, ...rest } = product;
    return { ...rest, quantity: currentStock };
  }

  async listProducts(tenantId: string, companyId: string, params: ListProductsInput) {
    const { page, limit, sortBy, sortOrder, search, categoryId, lowStock } = params;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {
      tenantId,
      companyId,
      deletedAt: null,
    };

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { sku: { contains: search, mode: "insensitive" } },
      ];
    }

    if (categoryId) {
      where.categoryId = categoryId;
    }

    if (lowStock) {
      const lowStockProducts = await prisma.$queryRaw<Array<{ id: string }>>`
        SELECT id FROM products
        WHERE tenant_id = ${tenantId}::uuid
          AND company_id = ${companyId}::uuid
          AND deleted_at IS NULL
          AND current_stock <= min_stock
      `;
      where.id = { in: lowStockProducts.map((p) => p.id) };
    }

    const [items, total] = await Promise.all([
      prisma.product.findMany({
        where: where as any,
        skip,
        take: limit,
        orderBy: { [sortBy || "createdAt"]: sortOrder || "desc" },
        include: { category: { select: { id: true, name: true } } },
      }),
      prisma.product.count({ where: where as any }),
    ]);

    return {
      items: items.map(this.mapProduct),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getProductById(id: string, tenantId: string) {
    const product = await prisma.product.findFirst({
      where: { id, tenantId, deletedAt: null },
      include: { category: { select: { id: true, name: true } } },
    });

    if (!product) {
      throw new NotFoundError("Product not found");
    }

    return this.mapProduct(product);
  }

  async createProduct(tenantId: string, companyId: string, dto: CreateProductInput) {
    const existing = await prisma.product.findFirst({
      where: {
        tenantId,
        companyId,
        sku: dto.sku,
        deletedAt: null,
      },
    });

    if (existing) {
      throw new ConflictError("SKU already exists in this company");
    }

    const product = await prisma.product.create({
      data: {
        id: uuid(),
        tenantId,
        companyId,
        categoryId: dto.categoryId || null,
        name: dto.name,
        sku: dto.sku,
        description: dto.description || null,
        price: dto.price,
        cost: dto.cost,
        unit: dto.unit || "unit",
        minStock: dto.minStock || 0,
        currentStock: dto.currentStock || 0,
      },
      include: { category: { select: { id: true, name: true } } },
    });

    return this.mapProduct(product);
  }

  async updateProduct(id: string, tenantId: string, dto: UpdateProductInput) {
    const product = await prisma.product.findFirst({
      where: { id, tenantId, deletedAt: null },
    });

    if (!product) {
      throw new NotFoundError("Product not found");
    }

    if (dto.sku && dto.sku !== product.sku) {
      const existing = await prisma.product.findFirst({
        where: {
          tenantId,
          companyId: product.companyId,
          sku: dto.sku,
          deletedAt: null,
          id: { not: id },
        },
      });
      if (existing) {
        throw new ConflictError("SKU already exists in this company");
      }
    }

    const updated = await prisma.product.update({
      where: { id },
      data: {
        ...(dto.categoryId !== undefined && { categoryId: dto.categoryId }),
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.sku !== undefined && { sku: dto.sku }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.price !== undefined && { price: dto.price }),
        ...(dto.cost !== undefined && { cost: dto.cost }),
        ...(dto.unit !== undefined && { unit: dto.unit }),
        ...(dto.minStock !== undefined && { minStock: dto.minStock }),
        ...(dto.currentStock !== undefined && { currentStock: dto.currentStock }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
      },
      include: { category: { select: { id: true, name: true } } },
    });

    return this.mapProduct(updated);
  }

  async softDeleteProduct(id: string, tenantId: string): Promise<void> {
    const product = await prisma.product.findFirst({
      where: { id, tenantId, deletedAt: null },
    });

    if (!product) {
      throw new NotFoundError("Product not found");
    }

    await prisma.product.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false },
    });
  }

  // --- Categories ---
  async listCategories(tenantId: string, companyId: string) {
    const items = await prisma.category.findMany({
      where: { tenantId, companyId, deletedAt: null },
      include: {
        parent: { select: { id: true, name: true } },
        _count: { select: { products: true, children: true } },
      },
      orderBy: { name: "asc" },
    });

    return items;
  }

  async createCategory(tenantId: string, companyId: string, dto: CreateCategoryInput) {
    const existing = await prisma.category.findFirst({
      where: { tenantId, companyId, name: dto.name, deletedAt: null },
    });

    if (existing) {
      throw new ConflictError("Category name already exists in this company");
    }

    if (dto.parentId) {
      const parent = await prisma.category.findFirst({
        where: { id: dto.parentId, tenantId, companyId, deletedAt: null },
      });
      if (!parent) {
        throw new NotFoundError("Parent category not found");
      }
    }

    const category = await prisma.category.create({
      data: {
        id: uuid(),
        tenantId,
        companyId,
        name: dto.name,
        parentId: dto.parentId || null,
      },
    });

    return category;
  }

  async updateCategory(id: string, tenantId: string, companyId: string, dto: UpdateCategoryInput) {
    const category = await prisma.category.findFirst({
      where: { id, tenantId, companyId, deletedAt: null },
    });

    if (!category) {
      throw new NotFoundError("Category not found");
    }

    if (dto.name && dto.name !== category.name) {
      const existing = await prisma.category.findFirst({
        where: { tenantId, companyId, name: dto.name, deletedAt: null, id: { not: id } },
      });
      if (existing) {
        throw new ConflictError("Category name already exists");
      }
    }

    if (dto.parentId && dto.parentId === id) {
      throw new ValidationError("Category cannot be its own parent");
    }

    const updated = await prisma.category.update({
      where: { id },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.parentId !== undefined && { parentId: dto.parentId }),
      },
    });

    return updated;
  }

  async softDeleteCategory(id: string, tenantId: string, companyId: string): Promise<void> {
    const category = await prisma.category.findFirst({
      where: { id, tenantId, companyId, deletedAt: null },
      include: { _count: { select: { products: true, children: true } } },
    });

    if (!category) {
      throw new NotFoundError("Category not found");
    }

    if (category._count.products > 0) {
      throw new ValidationError("Cannot delete category with associated products");
    }

    if (category._count.children > 0) {
      throw new ValidationError("Cannot delete category with subcategories");
    }

    await prisma.category.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  // --- Stock Movements ---
  async listStockMovements(tenantId: string, companyId: string, params: ListStockMovementsInput) {
    const { page, limit, productId, type } = params;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {
      tenantId,
      companyId,
    };

    if (productId) where.productId = productId;
    if (type) where.type = type;

    const [items, total] = await Promise.all([
      prisma.stockMovement.findMany({
        where: where as any,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: { product: { select: { id: true, name: true, sku: true } } },
      }),
      prisma.stockMovement.count({ where: where as any }),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async createStockMovement(tenantId: string, companyId: string, dto: CreateStockMovementInput) {
    const product = await prisma.product.findFirst({
      where: { id: dto.productId, tenantId, companyId, deletedAt: null },
    });

    if (!product) {
      throw new NotFoundError("Product not found");
    }

    const quantity = dto.type === "OUT" ? -dto.quantity : dto.quantity;

    const movement = await prisma.stockMovement.create({
      data: {
        id: uuid(),
        tenantId,
        companyId,
        productId: dto.productId,
        type: dto.type,
        quantity: dto.quantity,
        reference: dto.reference || null,
        notes: dto.notes || null,
      },
    });

    await prisma.product.update({
      where: { id: dto.productId },
      data: {
        currentStock: { increment: quantity },
      },
    });

    return movement;
  }
}

export const inventoryService = new InventoryService();
