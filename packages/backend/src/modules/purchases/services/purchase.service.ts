import { v4 as uuid } from "uuid";
import prisma from "../../../common/utils/prisma.js";
import {
  CreateSupplierInput,
  UpdateSupplierInput,
  ListSuppliersInput,
  CreatePurchaseInput,
  UpdatePurchaseInput,
  UpdatePurchaseStatusInput,
  ListPurchasesInput,
} from "../schemas/purchase.schema.js";
import { NotFoundError, ConflictError, ValidationError } from "../../../common/utils/errors.js";

export class PurchaseService {
  // --- Suppliers ---
  async listSuppliers(tenantId: string, companyId: string, params: ListSuppliersInput) {
    const { page, limit, sortBy, sortOrder, search } = params;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {
      tenantId,
      companyId,
      deletedAt: null,
    };

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { taxId: { contains: search, mode: "insensitive" } },
      ];
    }

    const [items, total] = await Promise.all([
      prisma.supplier.findMany({
        where: where as any,
        skip,
        take: limit,
        orderBy: { [sortBy || "createdAt"]: sortOrder || "desc" },
        include: { _count: { select: { purchases: true } } },
      }),
      prisma.supplier.count({ where: where as any }),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async createSupplier(tenantId: string, companyId: string, dto: CreateSupplierInput) {
    if (dto.email) {
      const existing = await prisma.supplier.findFirst({
        where: { tenantId, companyId, email: dto.email, deletedAt: null },
      });
      if (existing) {
        throw new ConflictError("Supplier with this email already exists");
      }
    }

    const supplier = await prisma.supplier.create({
      data: {
        id: uuid(),
        tenantId,
        companyId,
        name: dto.name,
        email: dto.email || null,
        phone: dto.phone || null,
        taxId: dto.taxId || null,
        address: dto.address || null,
      },
    });

    return supplier;
  }

  async updateSupplier(id: string, tenantId: string, companyId: string, dto: UpdateSupplierInput) {
    const supplier = await prisma.supplier.findFirst({
      where: { id, tenantId, companyId, deletedAt: null },
    });

    if (!supplier) {
      throw new NotFoundError("Supplier not found");
    }

    if (dto.email && dto.email !== supplier.email) {
      const existing = await prisma.supplier.findFirst({
        where: { tenantId, companyId, email: dto.email, deletedAt: null, id: { not: id } },
      });
      if (existing) {
        throw new ConflictError("Email already in use by another supplier");
      }
    }

    const updated = await prisma.supplier.update({
      where: { id },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.email !== undefined && { email: dto.email || null }),
        ...(dto.phone !== undefined && { phone: dto.phone || null }),
        ...(dto.taxId !== undefined && { taxId: dto.taxId || null }),
        ...(dto.address !== undefined && { address: dto.address || null }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
      },
    });

    return updated;
  }

  async softDeleteSupplier(id: string, tenantId: string, companyId: string): Promise<void> {
    const supplier = await prisma.supplier.findFirst({
      where: { id, tenantId, companyId, deletedAt: null },
    });

    if (!supplier) {
      throw new NotFoundError("Supplier not found");
    }

    await prisma.supplier.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false },
    });
  }

  // --- Purchases ---
  async listPurchases(tenantId: string, companyId: string, params: ListPurchasesInput) {
    const { page, limit, sortBy, sortOrder, status, supplierId } = params;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {
      tenantId,
      companyId,
      deletedAt: null,
    };

    if (status) where.status = status;
    if (supplierId) where.supplierId = supplierId;

    const [items, total] = await Promise.all([
      prisma.purchase.findMany({
        where: where as any,
        skip,
        take: limit,
        orderBy: { [sortBy || "createdAt"]: sortOrder || "desc" },
        include: {
          supplier: { select: { id: true, name: true } },
          items: { include: { product: { select: { id: true, name: true, sku: true } } } },
        },
      }),
      prisma.purchase.count({ where: where as any }),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getPurchaseById(id: string, tenantId: string) {
    const purchase = await prisma.purchase.findFirst({
      where: { id, tenantId, deletedAt: null },
      include: {
        supplier: { select: { id: true, name: true, email: true, taxId: true } },
        items: { include: { product: { select: { id: true, name: true, sku: true, unit: true } } } },
      },
    });

    if (!purchase) {
      throw new NotFoundError("Purchase not found");
    }

    return purchase;
  }

  async createPurchase(tenantId: string, companyId: string, dto: CreatePurchaseInput) {
    const supplier = await prisma.supplier.findFirst({
      where: { id: dto.supplierId, tenantId, companyId, deletedAt: null },
    });

    if (!supplier) {
      throw new NotFoundError("Supplier not found");
    }

    const existing = await prisma.purchase.findFirst({
      where: { tenantId, companyId, number: dto.number, deletedAt: null },
    });

    if (existing) {
      throw new ConflictError("Purchase number already exists");
    }

    const productIds = dto.items.map((i) => i.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds }, tenantId, companyId, deletedAt: null },
    });

    if (products.length !== productIds.length) {
      throw new NotFoundError("One or more products not found");
    }

    const purchaseId = uuid();

    const purchase = await prisma.purchase.create({
      data: {
        id: purchaseId,
        tenantId,
        companyId,
        supplierId: dto.supplierId,
        number: dto.number,
        subtotal: dto.subtotal,
        tax: dto.tax || 0,
        total: dto.total,
        notes: dto.notes || null,
        items: {
          create: dto.items.map((item) => ({
            id: uuid(),
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            subtotal: item.subtotal,
          })),
        },
      },
      include: {
        supplier: { select: { id: true, name: true } },
        items: { include: { product: { select: { id: true, name: true, sku: true } } } },
      },
    });

    return purchase;
  }

  async updatePurchase(id: string, tenantId: string, companyId: string, dto: UpdatePurchaseInput) {
    const purchase = await prisma.purchase.findFirst({
      where: { id, tenantId, companyId, deletedAt: null },
    });

    if (!purchase) {
      throw new NotFoundError("Purchase not found");
    }

    if (purchase.status !== "PENDING") {
      throw new ValidationError("Only pending purchases can be edited");
    }

    const updateData: Record<string, unknown> = {};
    if (dto.subtotal !== undefined) updateData.subtotal = dto.subtotal;
    if (dto.tax !== undefined) updateData.tax = dto.tax;
    if (dto.total !== undefined) updateData.total = dto.total;
    if (dto.notes !== undefined) updateData.notes = dto.notes;

    if (dto.items) {
      await prisma.purchaseItem.deleteMany({ where: { purchaseId: id } });

      const productIds = dto.items.map((i) => i.productId);
      const products = await prisma.product.findMany({
        where: { id: { in: productIds }, tenantId, companyId, deletedAt: null },
      });

      if (products.length !== productIds.length) {
        throw new NotFoundError("One or more products not found");
      }

      await prisma.purchaseItem.createMany({
        data: dto.items.map((item) => ({
          id: uuid(),
          purchaseId: id,
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          subtotal: item.subtotal,
        })),
      });
    }

    const updated = await prisma.purchase.update({
      where: { id },
      data: updateData as any,
      include: {
        supplier: { select: { id: true, name: true } },
        items: { include: { product: { select: { id: true, name: true, sku: true } } } },
      },
    });

    return updated;
  }

  async updatePurchaseStatus(id: string, tenantId: string, companyId: string, dto: UpdatePurchaseStatusInput) {
    const purchase = await prisma.purchase.findFirst({
      where: { id, tenantId, companyId, deletedAt: null },
      include: { items: true },
    });

    if (!purchase) {
      throw new NotFoundError("Purchase not found");
    }

    const validTransitions: Record<string, string[]> = {
      PENDING: ["APPROVED", "CANCELLED"],
      APPROVED: ["RECEIVED", "CANCELLED"],
      RECEIVED: [],
      CANCELLED: [],
    };

    if (!validTransitions[purchase.status]?.includes(dto.status)) {
      throw new ValidationError(`Cannot transition from ${purchase.status} to ${dto.status}`);
    }

    const updateData: Record<string, unknown> = { status: dto.status };

    if (dto.status === "RECEIVED") {
      updateData.receivedAt = new Date();
      if (!purchase.orderedAt) {
        updateData.orderedAt = new Date();
      }
    }

    if (dto.status === "APPROVED" && !purchase.orderedAt) {
      updateData.orderedAt = new Date();
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (dto.status === "RECEIVED") {
        for (const item of purchase.items) {
          await tx.product.update({ where: { id: item.productId }, data: { currentStock: { increment: item.quantity } } });
          await tx.stockMovement.create({ data: {
            id: uuid(), tenantId, companyId, productId: item.productId, type: "IN",
            quantity: item.quantity, reference: purchase.number, notes: "Automatic movement when purchase was received",
          } });
        }
      }
      return tx.purchase.update({
        where: { id }, data: updateData as any,
        include: { supplier: { select: { id: true, name: true } }, items: { include: { product: { select: { id: true, name: true, sku: true } } } } },
      });
    });

    return updated;
  }
}

export const purchaseService = new PurchaseService();
