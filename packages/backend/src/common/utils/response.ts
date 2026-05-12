import { FastifyReply } from "fastify";
import { ApiResponse, PaginatedResult } from "../types/index.js";

export function sendSuccess<T>(reply: FastifyReply, data: T, message: string = "Success", statusCode: number = 200): void {
  const response: ApiResponse<T> = {
    success: true,
    message,
    data,
  };
  reply.status(statusCode).send(response);
}

export function sendError(reply: FastifyReply, message: string, statusCode: number = 500, error?: string): void {
  const response: ApiResponse = {
    success: false,
    message,
    error,
  };
  reply.status(statusCode).send(response);
}

export function sendPaginated<T>(reply: FastifyReply, result: PaginatedResult<T>, message: string = "Success"): void {
  const response: ApiResponse<T[]> = {
    success: true,
    message,
    data: result.items,
    pagination: {
      page: result.page,
      limit: result.limit,
      total: result.total,
      totalPages: result.totalPages,
    },
  };
  reply.status(200).send(response);
}
