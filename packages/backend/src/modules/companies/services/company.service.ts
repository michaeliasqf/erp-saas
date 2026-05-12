import { v4 as uuid } from "uuid";
import prisma from "../../../common/utils/prisma.js";
import type { Prisma } from "@prisma/client";
import { CreateCompanyInput, UpdateCompanyInput, ListCompaniesInput } from "../schemas/company.schema.js";
import { NotFoundError } from "../../../common/utils/errors.js";

export class CompanyService {
  async list(tenantId: string, params: ListCompaniesInput) {
    const { page, limit, sortBy, sortOrder, search } = params;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {
      tenantId,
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
      prisma.company.findMany({
        where: where as any,
        skip,
        take: limit,
        orderBy: { [sortBy || "createdAt"]: sortOrder || "desc" },
      }),
      prisma.company.count({ where: where as any }),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getById(id: string, tenantId: string) {
    const company = await prisma.company.findFirst({
      where: { id, tenantId, deletedAt: null },
    });

    if (!company) {
      throw new NotFoundError("Company not found");
    }

    return company;
  }

  async create(tenantId: string, dto: CreateCompanyInput) {
    const company = await prisma.company.create({
      data: {
        id: uuid(),
        tenantId,
        name: dto.name,
        taxId: dto.taxId || null,
        email: dto.email || null,
        phone: dto.phone || null,
        address: dto.address || null,
        logo: dto.logo || null,
        config: (dto.config || {}) as Prisma.InputJsonValue,
      },
    });

    return company;
  }

  async update(id: string, tenantId: string, dto: UpdateCompanyInput) {
    const company = await prisma.company.findFirst({
      where: { id, tenantId, deletedAt: null },
    });

    if (!company) {
      throw new NotFoundError("Company not found");
    }

    const updated = await prisma.company.update({
      where: { id },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.taxId !== undefined && { taxId: dto.taxId || null }),
        ...(dto.email !== undefined && { email: dto.email || null }),
        ...(dto.phone !== undefined && { phone: dto.phone || null }),
        ...(dto.address !== undefined && { address: dto.address || null }),
        ...(dto.logo !== undefined && { logo: dto.logo || null }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
        ...(dto.config !== undefined && { config: dto.config as Prisma.InputJsonValue }),
      },
    });

    return updated;
  }

  async softDelete(id: string, tenantId: string): Promise<void> {
    const company = await prisma.company.findFirst({
      where: { id, tenantId, deletedAt: null },
    });

    if (!company) {
      throw new NotFoundError("Company not found");
    }

    await prisma.company.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false },
    });
  }
}

export const companyService = new CompanyService();
