import { FastifyInstance } from "fastify";
import { inventoryController } from "../controllers/inventory.controller.js";
import { authMiddleware, requireRole } from "../../../common/middleware/auth.js";

export default async function inventoryRoutes(fastify: FastifyInstance): Promise<void> {
  // Products
  fastify.get("/api/v1/products", {
    preHandler: [authMiddleware],
    handler: inventoryController.listProducts.bind(inventoryController),
  });

  fastify.get("/api/v1/products/:id", {
    preHandler: [authMiddleware],
    handler: inventoryController.getProductById.bind(inventoryController),
  });

  fastify.post("/api/v1/products", {
    preHandler: [authMiddleware, requireRole("SUPER_ADMIN", "ADMIN", "MANAGER")],
    handler: inventoryController.createProduct.bind(inventoryController),
  });

  fastify.put("/api/v1/products/:id", {
    preHandler: [authMiddleware, requireRole("SUPER_ADMIN", "ADMIN", "MANAGER")],
    handler: inventoryController.updateProduct.bind(inventoryController),
  });

  fastify.delete("/api/v1/products/:id", {
    preHandler: [authMiddleware, requireRole("SUPER_ADMIN", "ADMIN")],
    handler: inventoryController.deleteProduct.bind(inventoryController),
  });

  // Categories
  fastify.get("/api/v1/categories", {
    preHandler: [authMiddleware],
    handler: inventoryController.listCategories.bind(inventoryController),
  });

  fastify.post("/api/v1/categories", {
    preHandler: [authMiddleware, requireRole("SUPER_ADMIN", "ADMIN", "MANAGER")],
    handler: inventoryController.createCategory.bind(inventoryController),
  });

  fastify.put("/api/v1/categories/:id", {
    preHandler: [authMiddleware, requireRole("SUPER_ADMIN", "ADMIN", "MANAGER")],
    handler: inventoryController.updateCategory.bind(inventoryController),
  });

  fastify.delete("/api/v1/categories/:id", {
    preHandler: [authMiddleware, requireRole("SUPER_ADMIN", "ADMIN")],
    handler: inventoryController.deleteCategory.bind(inventoryController),
  });

  // Stock Movements
  fastify.get("/api/v1/stock-movements", {
    preHandler: [authMiddleware],
    handler: inventoryController.listStockMovements.bind(inventoryController),
  });

  fastify.post("/api/v1/stock-movements", {
    preHandler: [authMiddleware, requireRole("SUPER_ADMIN", "ADMIN", "MANAGER")],
    handler: inventoryController.createStockMovement.bind(inventoryController),
  });
}
