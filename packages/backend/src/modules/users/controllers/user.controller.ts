import { FastifyRequest, FastifyReply } from "fastify";
import { userService } from "../services/user.service.js";
import { createUserSchema, updateUserSchema, listUsersSchema } from "../schemas/user.schema.js";
import { sendSuccess, sendPaginated } from "../../../common/utils/response.js";
import { AuthenticatedRequest } from "../../../common/types/index.js";

export class UserController {
  async list(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const user = (request as AuthenticatedRequest).user;
    const params = listUsersSchema.parse(request.query);
    const result = await userService.list(user.tenantId, user.companyId, params);
    sendPaginated(reply, result, "Users retrieved");
  }

  async getById(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const user = (request as AuthenticatedRequest).user;
    const { id } = request.params as { id: string };
    const result = await userService.getById(id, user.tenantId);
    sendSuccess(reply, result, "User retrieved");
  }

  async create(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const user = (request as AuthenticatedRequest).user;
    const body = createUserSchema.parse(request.body);
    const result = await userService.create(user.tenantId, body);
    sendSuccess(reply, result, "User created", 201);
  }

  async update(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const user = (request as AuthenticatedRequest).user;
    const { id } = request.params as { id: string };
    const body = updateUserSchema.parse(request.body);
    const result = await userService.update(id, user.tenantId, body);
    sendSuccess(reply, result, "User updated");
  }

  async delete(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const user = (request as AuthenticatedRequest).user;
    const { id } = request.params as { id: string };
    await userService.softDelete(id, user.tenantId);
    sendSuccess(reply, null, "User deleted");
  }
}

export const userController = new UserController();
