import { FastifyRequest, FastifyReply } from "fastify";
import { inventoryService } from "../services/inventory.service.js";
import {
  createProductSchema,
  updateProductSchema,
  listProductsSchema,
  createCategorySchema,
  updateCategorySchema,
  createStockMovementSchema,
  listStockMovementsSchema,
} from "../schemas/inventory.schema.js";
import { sendSuccess, sendPaginated } from "../../../common/utils/response.js";
import { AuthenticatedRequest } from "../../../common/types/index.js";

export class InventoryController {
  async listProducts(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const user = (request as AuthenticatedRequest).user;
    const params = listProductsSchema.parse(request.query);
    const result = await inventoryService.listProducts(user.tenantId, user.companyId, params);
    sendPaginated(reply, result, "Products retrieved");
  }

  async getProductById(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const user = (request as AuthenticatedRequest).user;
    const { id } = request.params as { id: string };
    const result = await inventoryService.getProductById(id, user.tenantId);
    sendSuccess(reply, result, "Product retrieved");
  }

  async createProduct(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const user = (request as AuthenticatedRequest).user;
    const body = createProductSchema.parse(request.body);
    const result = await inventoryService.createProduct(user.tenantId, user.companyId, body);
    sendSuccess(reply, result, "Product created", 201);
  }

  async updateProduct(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const user = (request as AuthenticatedRequest).user;
    const { id } = request.params as { id: string };
    const body = updateProductSchema.parse(request.body);
    const result = await inventoryService.updateProduct(id, user.tenantId, body);
    sendSuccess(reply, result, "Product updated");
  }

  async deleteProduct(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const user = (request as AuthenticatedRequest).user;
    const { id } = request.params as { id: string };
    await inventoryService.softDeleteProduct(id, user.tenantId);
    sendSuccess(reply, null, "Product deleted");
  }

  async listCategories(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const user = (request as AuthenticatedRequest).user;
    const result = await inventoryService.listCategories(user.tenantId, user.companyId);
    sendSuccess(reply, result, "Categories retrieved");
  }

  async createCategory(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const user = (request as AuthenticatedRequest).user;
    const body = createCategorySchema.parse(request.body);
    const result = await inventoryService.createCategory(user.tenantId, user.companyId, body);
    sendSuccess(reply, result, "Category created", 201);
  }

  async updateCategory(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const user = (request as AuthenticatedRequest).user;
    const { id } = request.params as { id: string };
    const body = updateCategorySchema.parse(request.body);
    const result = await inventoryService.updateCategory(id, user.tenantId, user.companyId, body);
    sendSuccess(reply, result, "Category updated");
  }

  async deleteCategory(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const user = (request as AuthenticatedRequest).user;
    const { id } = request.params as { id: string };
    await inventoryService.softDeleteCategory(id, user.tenantId, user.companyId);
    sendSuccess(reply, null, "Category deleted");
  }

  async listStockMovements(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const user = (request as AuthenticatedRequest).user;
    const params = listStockMovementsSchema.parse(request.query);
    const result = await inventoryService.listStockMovements(user.tenantId, user.companyId, params);
    sendPaginated(reply, result, "Stock movements retrieved");
  }

  async createStockMovement(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const user = (request as AuthenticatedRequest).user;
    const body = createStockMovementSchema.parse(request.body);
    const result = await inventoryService.createStockMovement(user.tenantId, user.companyId, body);
    sendSuccess(reply, result, "Stock movement recorded");
  }
}

export const inventoryController = new InventoryController();
