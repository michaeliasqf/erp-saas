import { FastifyRequest, FastifyReply } from "fastify";
import { authService } from "../services/auth.service.js";
import {
  loginSchema,
  registerSchema,
  refreshTokenSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "../schemas/auth.schema.js";
import { sendSuccess } from "../../../common/utils/response.js";
import { AuthenticatedRequest } from "../../../common/types/index.js";

export class AuthController {
  async login(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const body = loginSchema.parse(request.body);
    const result = await authService.login(body);
    sendSuccess(reply, result, "Login successful");
  }

  async register(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const body = registerSchema.parse(request.body);
    const user = (request as AuthenticatedRequest).user;
    const result = await authService.register({ ...body, tenantId: user.tenantId, companyId: user.companyId });
    sendSuccess(reply, result, "Registration successful", 201);
  }

  async refresh(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const body = refreshTokenSchema.parse(request.body);
    const result = await authService.refreshToken(body.refreshToken);
    sendSuccess(reply, result, "Token refreshed");
  }

  async forgotPassword(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const body = forgotPasswordSchema.parse(request.body);
    const result = await authService.forgotPassword(body);
    sendSuccess(reply, result, "Reset email sent");
  }

  async resetPassword(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const body = resetPasswordSchema.parse(request.body);
    const result = await authService.resetPassword(body);
    sendSuccess(reply, result, "Password reset successful");
  }

  async logout(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const user = (request as AuthenticatedRequest).user;
    await authService.logout(user.userId);
    sendSuccess(reply, null, "Logout successful");
  }

  async me(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const user = (request as AuthenticatedRequest).user;
    const profile = await authService.getProfile(user.userId);
    sendSuccess(reply, profile, "Profile retrieved");
  }
}

export const authController = new AuthController();
