import prisma from "../../../common/utils/prisma.js";
import { User } from "@prisma/client";

export class AuthRepository {
  async findByEmail(email: string): Promise<User | null> {
    return prisma.user.findFirst({
      where: {
        email,
        deletedAt: null,
      },
    });
  }

  async findById(id: string): Promise<User | null> {
    return prisma.user.findFirst({
      where: {
        id,
        deletedAt: null,
      },
    });
  }

  async findByIdWithTenant(id: string): Promise<User | null> {
    return prisma.user.findFirst({
      where: {
        id,
        deletedAt: null,
      },
      include: {
        tenant: true,
        company: true,
      },
    });
  }

  async updateRefreshToken(userId: string, refreshToken: string | null): Promise<void> {
    await prisma.user.update({
      where: { id: userId },
      data: { refreshToken },
    });
  }

  async updateLastLogin(userId: string): Promise<void> {
    await prisma.user.update({
      where: { id: userId },
      data: { lastLoginAt: new Date() },
    });
  }

  async setResetToken(userId: string, resetToken: string, exp: Date): Promise<void> {
    await prisma.user.update({
      where: { id: userId },
      data: { resetToken, resetTokenExp: exp },
    });
  }

  async findByResetToken(token: string): Promise<User | null> {
    return prisma.user.findFirst({
      where: {
        resetToken: token,
        resetTokenExp: { gte: new Date() },
        deletedAt: null,
      },
    });
  }

  async clearResetToken(userId: string): Promise<void> {
    await prisma.user.update({
      where: { id: userId },
      data: { resetToken: null, resetTokenExp: null },
    });
  }

  async findByRefreshToken(refreshToken: string): Promise<User | null> {
    return prisma.user.findFirst({
      where: {
        refreshToken,
        deletedAt: null,
      },
    });
  }
}

export const authRepository = new AuthRepository();
