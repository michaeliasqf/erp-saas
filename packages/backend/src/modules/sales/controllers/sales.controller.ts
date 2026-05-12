import { FastifyRequest, FastifyReply } from "fastify";
import { salesService } from "../services/sales.service.js";
import {
  createCustomerSchema,
  updateCustomerSchema,
  listCustomersSchema,
  createInvoiceSchema,
  updateInvoiceSchema,
  updateInvoiceStatusSchema,
  listInvoicesSchema,
} from "../schemas/sales.schema.js";
import { sendSuccess, sendPaginated } from "../../../common/utils/response.js";
import { AuthenticatedRequest } from "../../../common/types/index.js";

export class SalesController {
  async listCustomers(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const user = (request as AuthenticatedRequest).user;
    const params = listCustomersSchema.parse(request.query);
    const result = await salesService.listCustomers(user.tenantId, user.companyId, params);
    sendPaginated(reply, result, "Customers retrieved");
  }

  async createCustomer(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const user = (request as AuthenticatedRequest).user;
    const body = createCustomerSchema.parse(request.body);
    const result = await salesService.createCustomer(user.tenantId, user.companyId, body);
    sendSuccess(reply, result, "Customer created", 201);
  }

  async updateCustomer(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const user = (request as AuthenticatedRequest).user;
    const { id } = request.params as { id: string };
    const body = updateCustomerSchema.parse(request.body);
    const result = await salesService.updateCustomer(id, user.tenantId, user.companyId, body);
    sendSuccess(reply, result, "Customer updated");
  }

  async deleteCustomer(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const user = (request as AuthenticatedRequest).user;
    const { id } = request.params as { id: string };
    await salesService.softDeleteCustomer(id, user.tenantId, user.companyId);
    sendSuccess(reply, null, "Customer deleted");
  }

  async listInvoices(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const user = (request as AuthenticatedRequest).user;
    const params = listInvoicesSchema.parse(request.query);
    const result = await salesService.listInvoices(user.tenantId, user.companyId, params);
    sendPaginated(reply, result, "Invoices retrieved");
  }

  async getInvoiceById(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const user = (request as AuthenticatedRequest).user;
    const { id } = request.params as { id: string };
    const result = await salesService.getInvoiceById(id, user.tenantId);
    sendSuccess(reply, result, "Invoice retrieved");
  }

  async createInvoice(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const user = (request as AuthenticatedRequest).user;
    const body = createInvoiceSchema.parse(request.body);
    const result = await salesService.createInvoice(user.tenantId, user.companyId, body);
    sendSuccess(reply, result, "Invoice created", 201);
  }

  async updateInvoice(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const user = (request as AuthenticatedRequest).user;
    const { id } = request.params as { id: string };
    const body = updateInvoiceSchema.parse(request.body);
    const result = await salesService.updateInvoice(id, user.tenantId, user.companyId, body);
    sendSuccess(reply, result, "Invoice updated");
  }

  async updateInvoiceStatus(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const user = (request as AuthenticatedRequest).user;
    const { id } = request.params as { id: string };
    const body = updateInvoiceStatusSchema.parse(request.body);
    const result = await salesService.updateInvoiceStatus(id, user.tenantId, user.companyId, body);
    sendSuccess(reply, result, "Invoice status updated");
  }
}

export const salesController = new SalesController();
