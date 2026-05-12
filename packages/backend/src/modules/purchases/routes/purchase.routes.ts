import { FastifyInstance } from "fastify";
import { purchaseController } from "../controllers/purchase.controller.js";
import { authMiddleware, requireRole } from "../../../common/middleware/auth.js";

export default async function purchaseRoutes(fastify: FastifyInstance): Promise<void> {
  // Suppliers
  fastify.get("/api/v1/suppliers", {
    preHandler: [authMiddleware],
    handler: purchaseController.listSuppliers.bind(purchaseController),
  });

  fastify.post("/api/v1/suppliers", {
    preHandler: [authMiddleware],
    handler: purchaseController.createSupplier.bind(purchaseController),
  });

  fastify.put("/api/v1/suppliers/:id", {
    preHandler: [authMiddleware],
    handler: purchaseController.updateSupplier.bind(purchaseController),
  });

  fastify.delete("/api/v1/suppliers/:id", {
    preHandler: [authMiddleware, requireRole("SUPER_ADMIN", "ADMIN")],
    handler: purchaseController.deleteSupplier.bind(purchaseController),
  });

  // Purchases
  fastify.get("/api/v1/purchases", {
    preHandler: [authMiddleware],
    handler: purchaseController.listPurchases.bind(purchaseController),
  });

  fastify.get("/api/v1/purchases/:id", {
    preHandler: [authMiddleware],
    handler: purchaseController.getPurchaseById.bind(purchaseController),
  });

  fastify.post("/api/v1/purchases", {
    preHandler: [authMiddleware, requireRole("SUPER_ADMIN", "ADMIN", "MANAGER")],
    handler: purchaseController.createPurchase.bind(purchaseController),
  });

  fastify.put("/api/v1/purchases/:id", {
    preHandler: [authMiddleware, requireRole("SUPER_ADMIN", "ADMIN", "MANAGER")],
    handler: purchaseController.updatePurchase.bind(purchaseController),
  });

  fastify.patch("/api/v1/purchases/:id/status", {
    preHandler: [authMiddleware, requireRole("SUPER_ADMIN", "ADMIN", "MANAGER")],
    handler: purchaseController.updatePurchaseStatus.bind(purchaseController),
  });
}
