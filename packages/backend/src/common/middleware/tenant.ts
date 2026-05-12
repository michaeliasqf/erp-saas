import { FastifyRequest, FastifyReply } from "fastify";
import { ForbiddenError } from "../utils/errors.js";

export async function tenantGuard(request: FastifyRequest, _reply: FastifyReply): Promise<void> {
  if (!request.user) {
    return;
  }
  const bodyTenantId = (request.body as Record<string, string | undefined>)?.tenantId;
  const paramsTenantId = (request.params as Record<string, string | undefined>)?.tenantId;
  const queryTenantId = (request.query as Record<string, string | undefined>)?.tenantId;

  const requestedTenantId = bodyTenantId || paramsTenantId || queryTenantId;

  if (requestedTenantId && requestedTenantId !== request.user.tenantId) {
    throw new ForbiddenError("Tenant mismatch");
  }
}

export function withTenant<T extends Record<string, unknown>>(data: T, tenantId: string): T & { tenantId: string } {
  return { ...data, tenantId };
}

export function withCompany<T extends Record<string, unknown>>(data: T, companyId: string): T & { companyId: string } {
  return { ...data, companyId };
}
