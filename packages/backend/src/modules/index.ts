import { FastifyInstance } from "fastify";
import authRoutes from "./auth/routes/auth.routes.js";
import userRoutes from "./users/routes/user.routes.js";
import companyRoutes from "./companies/routes/company.routes.js";
import inventoryRoutes from "./inventory/routes/inventory.routes.js";
import salesRoutes from "./sales/routes/sales.routes.js";
import purchaseRoutes from "./purchases/routes/purchase.routes.js";
import dashboardRoutes from "./dashboard/routes/dashboard.routes.js";

export async function registerRoutes(fastify: FastifyInstance): Promise<void> {
  await fastify.register(authRoutes);
  await fastify.register(userRoutes);
  await fastify.register(companyRoutes);
  await fastify.register(inventoryRoutes);
  await fastify.register(salesRoutes);
  await fastify.register(purchaseRoutes);
  await fastify.register(dashboardRoutes);
}
