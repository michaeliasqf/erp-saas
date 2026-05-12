import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { v4 as uuid } from "uuid";
import prisma from "../../../common/utils/prisma.js";
import { authRepository } from "../repositories/auth.repository.js";
import { LoginDto, AuthResponse, TokenResponse, ForgotPasswordDto, ResetPasswordDto } from "../dtos/auth.dto.js";
import { JwtPayload } from "../../../common/types/index.js";
import { UnauthorizedError, ConflictError, ValidationError } from "../../../common/utils/errors.js";

const JWT_SECRET = process.env.JWT_SECRET || "super-secret-key-change-in-production";
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || "super-refresh-secret-change-in-production";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "15m";
const JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || "7d";

export class AuthService {
  private generateAccessToken(payload: JwtPayload): string {
    return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'] });
  }

  private generateRefreshToken(payload: JwtPayload): string {
    return jwt.sign(payload, JWT_REFRESH_SECRET, { expiresIn: JWT_REFRESH_EXPIRES_IN as jwt.SignOptions['expiresIn'] });
  }

  private generateTokenPair(user: { id: string; tenantId: string; companyId: string; role: string }): TokenResponse {
    const payload: JwtPayload = {
      userId: user.id,
      tenantId: user.tenantId,
      companyId: user.companyId,
      role: user.role,
    };
    return {
      accessToken: this.generateAccessToken(payload),
      refreshToken: this.generateRefreshToken(payload),
      expiresIn: JWT_EXPIRES_IN,
    };
  }

  async login(dto: LoginDto): Promise<AuthResponse> {
    const user = await authRepository.findByEmail(dto.email);
    if (!user) {
      throw new UnauthorizedError("Invalid email or password");
    }
    if (!user.isActive) {
      throw new UnauthorizedError("Account is disabled");
    }

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedError("Invalid email or password");
    }

    const tokens = this.generateTokenPair(user);

    await authRepository.updateRefreshToken(user.id, tokens.refreshToken);
    await authRepository.updateLastLogin(user.id);

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        tenantId: user.tenantId,
        companyId: user.companyId,
      },
      tokens,
    };
  }

  async register(dto: { email: string; password: string; firstName: string; lastName: string; tenantId?: string; companyId?: string }): Promise<AuthResponse> {
    const existing = await authRepository.findByEmail(dto.email);
    if (existing) {
      throw new ConflictError("Email already registered");
    }
    if (!dto.tenantId || !dto.companyId) {
      throw new ValidationError("Tenant ID and Company ID are required for registration");
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);

    const user = await prisma.user.create({
      data: {
        id: uuid(),
        email: dto.email,
        passwordHash,
        firstName: dto.firstName,
        lastName: dto.lastName,
        role: "USER",
        tenantId: dto.tenantId,
        companyId: dto.companyId,
        isActive: true,
      },
    });

    const tokens = this.generateTokenPair(user);

    await authRepository.updateRefreshToken(user.id, tokens.refreshToken);

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        tenantId: user.tenantId,
        companyId: user.companyId,
      },
      tokens,
    };
  }

  async refreshToken(refreshToken: string): Promise<AuthResponse> {
    let payload: JwtPayload;
    try {
      payload = jwt.verify(refreshToken, JWT_REFRESH_SECRET) as JwtPayload;
    } catch {
      throw new UnauthorizedError("Invalid or expired refresh token");
    }

    const user = await authRepository.findById(payload.userId);
    if (!user || !user.isActive) {
      throw new UnauthorizedError("User not found or inactive");
    }

    if (user.refreshToken !== refreshToken) {
      throw new UnauthorizedError("Refresh token mismatch");
    }

    const tokens = this.generateTokenPair(user);
    await authRepository.updateRefreshToken(user.id, tokens.refreshToken);

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        tenantId: user.tenantId,
        companyId: user.companyId,
      },
      tokens,
    };
  }

  async forgotPassword(dto: ForgotPasswordDto): Promise<{ message: string }> {
    const user = await authRepository.findByEmail(dto.email);
    if (!user) {
      return { message: "If the email exists, a reset link has been sent" };
    }

    const resetToken = uuid();
    const exp = new Date(Date.now() + 3600000);
    await authRepository.setResetToken(user.id, resetToken, exp);

    return { message: "If the email exists, a reset link has been sent" };
  }

  async resetPassword(dto: ResetPasswordDto): Promise<{ message: string }> {
    const user = await authRepository.findByResetToken(dto.token);
    if (!user) {
      throw new ValidationError("Invalid or expired reset token");
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);

    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash },
    });

    await authRepository.clearResetToken(user.id);

    return { message: "Password reset successfully" };
  }

  async logout(userId: string): Promise<void> {
    await authRepository.updateRefreshToken(userId, null);
  }

  async getProfile(userId: string) {
    const user = await prisma.user.findFirst({
      where: { id: userId, deletedAt: null },
      include: { tenant: true, company: true },
    });
    if (!user) {
      throw new UnauthorizedError("User not found");
    }
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      tenantId: user.tenantId,
      companyId: user.companyId,
      tenant: user.tenant,
      company: user.company,
      createdAt: user.createdAt,
    };
  }
}

export const authService = new AuthService();
