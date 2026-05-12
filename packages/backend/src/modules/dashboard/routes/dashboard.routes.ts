import { FastifyInstance } from "fastify";
import { dashboardController } from "../controllers/dashboard.controller.js";
import { authMiddleware } from "../../../common/middleware/auth.js";

export default async function dashboardRoutes(fastify: FastifyInstance): Promise<void> {
  fastify.get("/api/v1/dashboard/summary", {
    preHandler: [authMiddleware],
    handler: dashboardController.getSummary.bind(dashboardController),
  });
}
