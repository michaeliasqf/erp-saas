import { FastifyRequest, FastifyReply } from "fastify";
import { dashboardService } from "../services/dashboard.service.js";
import { sendSuccess, sendError } from "../../../common/utils/response.js";
import { AuthenticatedRequest } from "../../../common/types/index.js";

export class DashboardController {
  async getSummary(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    try {
      const user = (request as AuthenticatedRequest).user;
      const result = await dashboardService.getSummary(user.tenantId, user.companyId);
      sendSuccess(reply, result, "Dashboard summary retrieved");
    } catch (error: unknown) {
      if (error instanceof Error) {
        sendError(reply, error.message, (error as { statusCode?: number }).statusCode || 400);
      } else {
        sendError(reply, "Failed to get dashboard summary", 400);
      }
    }
  }
}

export const dashboardController = new DashboardController();
