import { FastifyInstance } from "fastify";
import { salesController } from "../controllers/sales.controller.js";
import { authMiddleware, requireRole } from "../../../common/middleware/auth.js";

export default async function salesRoutes(fastify: FastifyInstance): Promise<void> {
  // Customers
  fastify.get("/api/v1/customers", {
    preHandler: [authMiddleware],
    handler: salesController.listCustomers.bind(salesController),
  });

  fastify.post("/api/v1/customers", {
    preHandler: [authMiddleware],
    handler: salesController.createCustomer.bind(salesController),
  });

  fastify.put("/api/v1/customers/:id", {
    preHandler: [authMiddleware],
    handler: salesController.updateCustomer.bind(salesController),
  });

  fastify.delete("/api/v1/customers/:id", {
    preHandler: [authMiddleware, requireRole("SUPER_ADMIN", "ADMIN")],
    handler: salesController.deleteCustomer.bind(salesController),
  });

  // Invoices
  fastify.get("/api/v1/invoices", {
    preHandler: [authMiddleware],
    handler: salesController.listInvoices.bind(salesController),
  });

  fastify.get("/api/v1/invoices/:id", {
    preHandler: [authMiddleware],
    handler: salesController.getInvoiceById.bind(salesController),
  });

  fastify.post("/api/v1/invoices", {
    preHandler: [authMiddleware, requireRole("SUPER_ADMIN", "ADMIN", "MANAGER")],
    handler: salesController.createInvoice.bind(salesController),
  });

  fastify.put("/api/v1/invoices/:id", {
    preHandler: [authMiddleware, requireRole("SUPER_ADMIN", "ADMIN", "MANAGER")],
    handler: salesController.updateInvoice.bind(salesController),
  });

  fastify.patch("/api/v1/invoices/:id/status", {
    preHandler: [authMiddleware, requireRole("SUPER_ADMIN", "ADMIN", "MANAGER")],
    handler: salesController.updateInvoiceStatus.bind(salesController),
  });
}
