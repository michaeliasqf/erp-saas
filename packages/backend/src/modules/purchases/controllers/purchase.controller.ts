import { FastifyRequest, FastifyReply } from "fastify";
import { purchaseService } from "../services/purchase.service.js";
import {
  createSupplierSchema,
  updateSupplierSchema,
  listSuppliersSchema,
  createPurchaseSchema,
  updatePurchaseSchema,
  updatePurchaseStatusSchema,
  listPurchasesSchema,
} from "../schemas/purchase.schema.js";
import { sendSuccess, sendPaginated } from "../../../common/utils/response.js";
import { AuthenticatedRequest } from "../../../common/types/index.js";

export class PurchaseController {
  async listSuppliers(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const user = (request as AuthenticatedRequest).user;
    const params = listSuppliersSchema.parse(request.query);
    const result = await purchaseService.listSuppliers(user.tenantId, user.companyId, params);
    sendPaginated(reply, result, "Suppliers retrieved");
  }

  async createSupplier(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const user = (request as AuthenticatedRequest).user;
    const body = createSupplierSchema.parse(request.body);
    const result = await purchaseService.createSupplier(user.tenantId, user.companyId, body);
    sendSuccess(reply, result, "Supplier created", 201);
  }

  async updateSupplier(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const user = (request as AuthenticatedRequest).user;
    const { id } = request.params as { id: string };
    const body = updateSupplierSchema.parse(request.body);
    const result = await purchaseService.updateSupplier(id, user.tenantId, user.companyId, body);
    sendSuccess(reply, result, "Supplier updated");
  }

  async deleteSupplier(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const user = (request as AuthenticatedRequest).user;
    const { id } = request.params as { id: string };
    await purchaseService.softDeleteSupplier(id, user.tenantId, user.companyId);
    sendSuccess(reply, null, "Supplier deleted");
  }

  async listPurchases(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const user = (request as AuthenticatedRequest).user;
    const params = listPurchasesSchema.parse(request.query);
    const result = await purchaseService.listPurchases(user.tenantId, user.companyId, params);
    sendPaginated(reply, result, "Purchases retrieved");
  }

  async getPurchaseById(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const user = (request as AuthenticatedRequest).user;
    const { id } = request.params as { id: string };
    const result = await purchaseService.getPurchaseById(id, user.tenantId);
    sendSuccess(reply, result, "Purchase retrieved");
  }

  async createPurchase(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const user = (request as AuthenticatedRequest).user;
    const body = createPurchaseSchema.parse(request.body);
    const result = await purchaseService.createPurchase(user.tenantId, user.companyId, body);
    sendSuccess(reply, result, "Purchase created", 201);
  }

  async updatePurchase(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const user = (request as AuthenticatedRequest).user;
    const { id } = request.params as { id: string };
    const body = updatePurchaseSchema.parse(request.body);
    const result = await purchaseService.updatePurchase(id, user.tenantId, user.companyId, body);
    sendSuccess(reply, result, "Purchase updated");
  }

  async updatePurchaseStatus(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const user = (request as AuthenticatedRequest).user;
    const { id } = request.params as { id: string };
    const body = updatePurchaseStatusSchema.parse(request.body);
    const result = await purchaseService.updatePurchaseStatus(id, user.tenantId, user.companyId, body);
    sendSuccess(reply, result, "Purchase status updated");
  }
}

export const purchaseController = new PurchaseController();
