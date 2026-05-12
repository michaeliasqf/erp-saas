import { FastifyInstance } from "fastify";
import { authController } from "../controllers/auth.controller.js";
import { authMiddleware, requireRole } from "../../../common/middleware/auth.js";

export default async function authRoutes(fastify: FastifyInstance): Promise<void> {
  fastify.post("/api/v1/auth/login", {
    handler: authController.login.bind(authController),
  });

  fastify.post("/api/v1/auth/register", {
    preHandler: [authMiddleware, requireRole("SUPER_ADMIN")],
    handler: authController.register.bind(authController),
  });

  fastify.post("/api/v1/auth/refresh", {
    handler: authController.refresh.bind(authController),
  });

  fastify.post("/api/v1/auth/forgot-password", {
    handler: authController.forgotPassword.bind(authController),
  });

  fastify.post("/api/v1/auth/reset-password", {
    handler: authController.resetPassword.bind(authController),
  });

  fastify.post("/api/v1/auth/logout", {
    preHandler: [authMiddleware],
    handler: authController.logout.bind(authController),
  });

  fastify.get("/api/v1/auth/me", {
    preHandler: [authMiddleware],
    handler: authController.me.bind(authController),
  });
}
