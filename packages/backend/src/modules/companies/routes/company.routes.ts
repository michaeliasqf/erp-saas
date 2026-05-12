import { FastifyInstance } from "fastify";
import { companyController } from "../controllers/company.controller.js";
import { authMiddleware, requireRole } from "../../../common/middleware/auth.js";

export default async function companyRoutes(fastify: FastifyInstance): Promise<void> {
  fastify.get("/api/v1/companies", {
    preHandler: [authMiddleware],
    handler: companyController.list.bind(companyController),
  });

  fastify.get("/api/v1/companies/:id", {
    preHandler: [authMiddleware],
    handler: companyController.getById.bind(companyController),
  });

  fastify.post("/api/v1/companies", {
    preHandler: [authMiddleware, requireRole("SUPER_ADMIN", "ADMIN")],
    handler: companyController.create.bind(companyController),
  });

  fastify.put("/api/v1/companies/:id", {
    preHandler: [authMiddleware, requireRole("SUPER_ADMIN", "ADMIN")],
    handler: companyController.update.bind(companyController),
  });

  fastify.delete("/api/v1/companies/:id", {
    preHandler: [authMiddleware, requireRole("SUPER_ADMIN")],
    handler: companyController.delete.bind(companyController),
  });
}
