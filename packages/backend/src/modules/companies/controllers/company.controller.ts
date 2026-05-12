import { FastifyRequest, FastifyReply } from "fastify";
import { companyService } from "../services/company.service.js";
import { createCompanySchema, updateCompanySchema, listCompaniesSchema } from "../schemas/company.schema.js";
import { sendSuccess, sendPaginated } from "../../../common/utils/response.js";
import { AuthenticatedRequest } from "../../../common/types/index.js";

export class CompanyController {
  async list(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const user = (request as AuthenticatedRequest).user;
    const params = listCompaniesSchema.parse(request.query);
    const result = await companyService.list(user.tenantId, params);
    sendPaginated(reply, result, "Companies retrieved");
  }

  async getById(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const user = (request as AuthenticatedRequest).user;
    const { id } = request.params as { id: string };
    const result = await companyService.getById(id, user.tenantId);
    sendSuccess(reply, result, "Company retrieved");
  }

  async create(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const user = (request as AuthenticatedRequest).user;
    const body = createCompanySchema.parse(request.body);
    const result = await companyService.create(user.tenantId, body);
    sendSuccess(reply, result, "Company created", 201);
  }

  async update(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const user = (request as AuthenticatedRequest).user;
    const { id } = request.params as { id: string };
    const body = updateCompanySchema.parse(request.body);
    const result = await companyService.update(id, user.tenantId, body);
    sendSuccess(reply, result, "Company updated");
  }

  async delete(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const user = (request as AuthenticatedRequest).user;
    const { id } = request.params as { id: string };
    await companyService.softDelete(id, user.tenantId);
    sendSuccess(reply, null, "Company deleted");
  }
}

export const companyController = new CompanyController();
