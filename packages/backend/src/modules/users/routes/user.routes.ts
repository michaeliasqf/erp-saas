import { FastifyInstance } from "fastify";
import { userController } from "../controllers/user.controller.js";
import { authMiddleware, requireRole } from "../../../common/middleware/auth.js";

export default async function userRoutes(fastify: FastifyInstance): Promise<void> {
  fastify.get("/api/v1/users", {
    preHandler: [authMiddleware, requireRole("SUPER_ADMIN", "ADMIN")],
    handler: userController.list.bind(userController),
  });

  fastify.get("/api/v1/users/:id", {
    preHandler: [authMiddleware],
    handler: userController.getById.bind(userController),
  });

  fastify.post("/api/v1/users", {
    preHandler: [authMiddleware, requireRole("SUPER_ADMIN", "ADMIN")],
    handler: userController.create.bind(userController),
  });

  fastify.put("/api/v1/users/:id", {
    preHandler: [authMiddleware],
    handler: userController.update.bind(userController),
  });

  fastify.delete("/api/v1/users/:id", {
    preHandler: [authMiddleware, requireRole("SUPER_ADMIN", "ADMIN")],
    handler: userController.delete.bind(userController),
  });
}
