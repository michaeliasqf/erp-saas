import bcrypt from "bcryptjs";
import { v4 as uuid } from "uuid";
import prisma from "../../../common/utils/prisma.js";
import { CreateUserInput, UpdateUserInput, ListUsersInput } from "../schemas/user.schema.js";
import { NotFoundError, ConflictError } from "../../../common/utils/errors.js";

export class UserService {
  async list(tenantId: string, companyId: string, params: ListUsersInput) {
    const { page, limit, sortBy, sortOrder, search } = params;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {
      tenantId,
      companyId,
      deletedAt: null,
    };

    if (search) {
      where.OR = [
        { firstName: { contains: search, mode: "insensitive" } },
        { lastName: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
      ];
    }

    const [items, total] = await Promise.all([
      prisma.user.findMany({
        where: where as any,
        skip,
        take: limit,
        orderBy: { [sortBy || "createdAt"]: sortOrder || "desc" },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
          isActive: true,
          lastLoginAt: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      prisma.user.count({ where: where as any }),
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
    const user = await prisma.user.findFirst({
      where: {
        id,
        tenantId,
        deletedAt: null,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new NotFoundError("User not found");
    }

    return user;
  }

  async create(tenantId: string, dto: CreateUserInput) {
    const existing = await prisma.user.findFirst({
      where: { email: dto.email, deletedAt: null },
    });

    if (existing) {
      throw new ConflictError("Email already in use");
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);

    const user = await prisma.user.create({
      data: {
        id: uuid(),
        tenantId,
        companyId: dto.companyId,
        email: dto.email,
        passwordHash,
        firstName: dto.firstName,
        lastName: dto.lastName,
        role: dto.role || "USER",
        isActive: dto.isActive ?? true,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });

    return user;
  }

  async update(id: string, tenantId: string, dto: UpdateUserInput) {
    const user = await prisma.user.findFirst({
      where: { id, tenantId, deletedAt: null },
    });

    if (!user) {
      throw new NotFoundError("User not found");
    }

    if (dto.email && dto.email !== user.email) {
      const existing = await prisma.user.findFirst({
        where: { email: dto.email, deletedAt: null, id: { not: id } },
      });
      if (existing) {
        throw new ConflictError("Email already in use");
      }
    }

    const updated = await prisma.user.update({
      where: { id },
      data: {
        ...(dto.email && { email: dto.email }),
        ...(dto.firstName && { firstName: dto.firstName }),
        ...(dto.lastName && { lastName: dto.lastName }),
        ...(dto.role && { role: dto.role }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isActive: true,
        updatedAt: true,
      },
    });

    return updated;
  }

  async softDelete(id: string, tenantId: string): Promise<void> {
    const user = await prisma.user.findFirst({
      where: { id, tenantId, deletedAt: null },
    });

    if (!user) {
      throw new NotFoundError("User not found");
    }

    await prisma.user.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false },
    });
  }
}

export const userService = new UserService();
