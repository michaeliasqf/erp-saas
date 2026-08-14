import { v4 as uuid } from "uuid";
import prisma from "../../../common/utils/prisma.js";
import {
  CreateCustomerInput,
  UpdateCustomerInput,
  ListCustomersInput,
  CreateInvoiceInput,
  UpdateInvoiceInput,
  UpdateInvoiceStatusInput,
  ListInvoicesInput,
} from "../schemas/sales.schema.js";
import { NotFoundError, ConflictError, ValidationError } from "../../../common/utils/errors.js";

export class SalesService {
  // --- Customers ---
  async listCustomers(tenantId: string, companyId: string, params: ListCustomersInput) {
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
      prisma.customer.findMany({
        where: where as any,
        skip,
        take: limit,
        orderBy: { [sortBy || "createdAt"]: sortOrder || "desc" },
        include: { _count: { select: { invoices: true } } },
      }),
      prisma.customer.count({ where: where as any }),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async createCustomer(tenantId: string, companyId: string, dto: CreateCustomerInput) {
    if (dto.email) {
      const existing = await prisma.customer.findFirst({
        where: { tenantId, companyId, email: dto.email, deletedAt: null },
      });
      if (existing) {
        throw new ConflictError("Customer with this email already exists");
      }
    }

    const customer = await prisma.customer.create({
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

    return customer;
  }

  async updateCustomer(id: string, tenantId: string, companyId: string, dto: UpdateCustomerInput) {
    const customer = await prisma.customer.findFirst({
      where: { id, tenantId, companyId, deletedAt: null },
    });

    if (!customer) {
      throw new NotFoundError("Customer not found");
    }

    if (dto.email && dto.email !== customer.email) {
      const existing = await prisma.customer.findFirst({
        where: { tenantId, companyId, email: dto.email, deletedAt: null, id: { not: id } },
      });
      if (existing) {
        throw new ConflictError("Email already in use by another customer");
      }
    }

    const updated = await prisma.customer.update({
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

  async softDeleteCustomer(id: string, tenantId: string, companyId: string): Promise<void> {
    const customer = await prisma.customer.findFirst({
      where: { id, tenantId, companyId, deletedAt: null },
    });

    if (!customer) {
      throw new NotFoundError("Customer not found");
    }

    await prisma.customer.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false },
    });
  }

  // --- Invoices ---
  async listInvoices(tenantId: string, companyId: string, params: ListInvoicesInput) {
    const { page, limit, sortBy, sortOrder, status, customerId } = params;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {
      tenantId,
      companyId,
      deletedAt: null,
    };

    if (status) where.status = status;
    if (customerId) where.customerId = customerId;

    const [items, total] = await Promise.all([
      prisma.invoice.findMany({
        where: where as any,
        skip,
        take: limit,
        orderBy: { [sortBy || "createdAt"]: sortOrder || "desc" },
        include: {
          customer: { select: { id: true, name: true } },
          items: { include: { product: { select: { id: true, name: true, sku: true } } } },
        },
      }),
      prisma.invoice.count({ where: where as any }),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getInvoiceById(id: string, tenantId: string) {
    const invoice = await prisma.invoice.findFirst({
      where: { id, tenantId, deletedAt: null },
      include: {
        customer: { select: { id: true, name: true, email: true, taxId: true } },
        items: { include: { product: { select: { id: true, name: true, sku: true, unit: true } } } },
      },
    });

    if (!invoice) {
      throw new NotFoundError("Invoice not found");
    }

    return invoice;
  }

  async createInvoice(tenantId: string, companyId: string, dto: CreateInvoiceInput) {
    const customer = await prisma.customer.findFirst({
      where: { id: dto.customerId, tenantId, companyId, deletedAt: null },
    });

    if (!customer) {
      throw new NotFoundError("Customer not found");
    }

    const existing = await prisma.invoice.findFirst({
      where: { tenantId, companyId, number: dto.number, deletedAt: null },
    });

    if (existing) {
      throw new ConflictError("Invoice number already exists");
    }

    const productIds = dto.items.map((i) => i.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds }, tenantId, companyId, deletedAt: null },
    });

    if (products.length !== productIds.length) {
      throw new NotFoundError("One or more products not found");
    }

    const invoiceId = uuid();

    const invoice = await prisma.invoice.create({
      data: {
        id: invoiceId,
        tenantId,
        companyId,
        customerId: dto.customerId,
        number: dto.number,
        subtotal: dto.subtotal,
        tax: dto.tax || 0,
        discount: dto.discount || 0,
        total: dto.total,
        notes: dto.notes || null,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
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
        customer: { select: { id: true, name: true } },
        items: { include: { product: { select: { id: true, name: true, sku: true } } } },
      },
    });

    return invoice;
  }

  async updateInvoice(id: string, tenantId: string, companyId: string, dto: UpdateInvoiceInput) {
    const invoice = await prisma.invoice.findFirst({
      where: { id, tenantId, companyId, deletedAt: null },
    });

    if (!invoice) {
      throw new NotFoundError("Invoice not found");
    }

    if (invoice.status !== "DRAFT") {
      throw new ValidationError("Only draft invoices can be edited");
    }

    const updateData: Record<string, unknown> = {};
    if (dto.subtotal !== undefined) updateData.subtotal = dto.subtotal;
    if (dto.tax !== undefined) updateData.tax = dto.tax;
    if (dto.discount !== undefined) updateData.discount = dto.discount;
    if (dto.total !== undefined) updateData.total = dto.total;
    if (dto.notes !== undefined) updateData.notes = dto.notes;
    if (dto.dueDate !== undefined) updateData.dueDate = dto.dueDate ? new Date(dto.dueDate) : null;

    if (dto.items) {
      await prisma.invoiceItem.deleteMany({ where: { invoiceId: id } });

      const productIds = dto.items.map((i) => i.productId);
      const products = await prisma.product.findMany({
        where: { id: { in: productIds }, tenantId, companyId, deletedAt: null },
      });

      if (products.length !== productIds.length) {
        throw new NotFoundError("One or more products not found");
      }

      await prisma.invoiceItem.createMany({
        data: dto.items.map((item) => ({
          id: uuid(),
          invoiceId: id,
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          subtotal: item.subtotal,
        })),
      });
    }

    const updated = await prisma.invoice.update({
      where: { id },
      data: updateData as any,
      include: {
        customer: { select: { id: true, name: true } },
        items: { include: { product: { select: { id: true, name: true, sku: true } } } },
      },
    });

    return updated;
  }

  async updateInvoiceStatus(id: string, tenantId: string, companyId: string, dto: UpdateInvoiceStatusInput) {
    const invoice = await prisma.invoice.findFirst({
      where: { id, tenantId, companyId, deletedAt: null },
      include: { items: true },
    });

    if (!invoice) {
      throw new NotFoundError("Invoice not found");
    }

    const validTransitions: Record<string, string[]> = {
      DRAFT: ["ISSUED", "CANCELLED"],
      ISSUED: ["PAID", "CANCELLED"],
      PAID: [],
      CANCELLED: [],
    };

    if (!validTransitions[invoice.status]?.includes(dto.status)) {
      throw new ValidationError(`Cannot transition from ${invoice.status} to ${dto.status}`);
    }

    const updateData: Record<string, unknown> = { status: dto.status };

    if (dto.status === "ISSUED") {
      updateData.issuedAt = new Date();
    }

    if (dto.status === "PAID") {
      updateData.paidAt = new Date();
      if (!invoice.issuedAt) {
        updateData.issuedAt = new Date();
      }
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (dto.status === "ISSUED") {
        for (const item of invoice.items) {
          const product = await tx.product.findFirst({ where: { id: item.productId, tenantId, companyId, deletedAt: null } });
          if (!product || product.currentStock < item.quantity) {
            throw new ValidationError(`Insufficient stock for product ${item.productId}`);
          }
          await tx.product.update({ where: { id: item.productId }, data: { currentStock: { decrement: item.quantity } } });
          await tx.stockMovement.create({ data: {
            id: uuid(), tenantId, companyId, productId: item.productId, type: "OUT",
            quantity: item.quantity, reference: invoice.number, notes: "Automatic movement when invoice was issued",
          } });
        }
      }
      if (dto.status === "CANCELLED" && invoice.status === "ISSUED") {
        for (const item of invoice.items) {
          await tx.product.update({ where: { id: item.productId }, data: { currentStock: { increment: item.quantity } } });
          await tx.stockMovement.create({ data: {
            id: uuid(), tenantId, companyId, productId: item.productId, type: "IN",
            quantity: item.quantity, reference: `${invoice.number}-CANCELLED`, notes: "Automatic stock restoration after invoice cancellation",
          } });
        }
      }
      return tx.invoice.update({
        where: { id }, data: updateData as any,
        include: { customer: { select: { id: true, name: true } }, items: { include: { product: { select: { id: true, name: true, sku: true } } } } },
      });
    });

    return updated;
  }
}

export const salesService = new SalesService();
