import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import jwt from "jsonwebtoken";
import { JwtPayload } from "../types/index.js";
import { UnauthorizedError, ForbiddenError } from "../utils/errors.js";

const JWT_SECRET = process.env.JWT_SECRET || "super-secret-key-change-in-production";

export function extractToken(request: FastifyRequest): string | null {
  const authHeader = request.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }
  return authHeader.substring(7);
}

export function verifyToken(token: string): JwtPayload {
  try {
    return jwt.verify(token, JWT_SECRET) as JwtPayload;
  } catch {
    throw new UnauthorizedError("Invalid or expired token");
  }
}

export async function authMiddleware(request: FastifyRequest, _reply: FastifyReply): Promise<void> {
  const token = extractToken(request);
  if (!token) {
    throw new UnauthorizedError("Missing authorization token");
  }
  const payload = verifyToken(token);
  request.user = payload;
}

export function requireRole(...roles: string[]) {
  return async (request: FastifyRequest, _reply: FastifyReply): Promise<void> => {
    if (!request.user) {
      throw new UnauthorizedError("Not authenticated");
    }
    if (!roles.includes(request.user.role)) {
      throw new ForbiddenError("Insufficient permissions");
    }
  };
}

export default async function authPlugin(fastify: FastifyInstance): Promise<void> {
  fastify.decorate("authenticate", authMiddleware);
  fastify.decorate("requireRole", requireRole);
}

declare module "fastify" {
  interface FastifyInstance {
    authenticate: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
    requireRole: (...roles: string[]) => (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }
}
