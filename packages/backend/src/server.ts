import Fastify, { FastifyError } from "fastify";
import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import rateLimit from "@fastify/rate-limit";
import cookie from "@fastify/cookie";
import swagger from "@fastify/swagger";
import swaggerUi from "@fastify/swagger-ui";
import { registerRoutes } from "./modules/index.js";
import { AppError } from "./common/utils/errors.js";

const PORT = parseInt(process.env.PORT || "4000", 10);
const NODE_ENV = process.env.NODE_ENV || "development";
const CORS_ORIGIN = process.env.CORS_ORIGIN || "http://localhost:3000";

const fastify = Fastify({
  logger: {
    enabled: true,
    transport: NODE_ENV === "development" ? { target: "pino-pretty", options: { colorize: true } } : undefined,
  },
});

async function bootstrap(): Promise<void> {
  await fastify.register(cors, {
    origin: CORS_ORIGIN,
    credentials: true,
    // El frontend usa estos métodos para editar, cambiar estados y eliminar.
    // Declararlos evita que el navegador bloquee la petición CORS preflight.
    methods: ["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  });

  await fastify.register(helmet, {
    contentSecurityPolicy: false,
  });

  await fastify.register(rateLimit, {
    max: 100,
    timeWindow: "1 minute",
  });

  await fastify.register(cookie, {
    secret: process.env.JWT_SECRET || "cookie-secret",
  });

  await fastify.register(swagger, {
    openapi: {
      info: {
        title: "ERP SaaS API",
        description: "Enterprise Resource Planning SaaS Backend",
        version: "1.0.0",
      },
      servers: [{ url: `http://localhost:${PORT}` }],
      components: {
        securitySchemes: {
          bearerAuth: {
            type: "http",
            scheme: "bearer",
            bearerFormat: "JWT",
          },
        },
      },
    },
  });

  await fastify.register(swaggerUi, {
    routePrefix: "/docs",
  });

  await registerRoutes(fastify);

  fastify.setErrorHandler((error, request, reply) => {
    if (error instanceof AppError) {
      reply.status(error.statusCode).send({
        success: false,
        message: error.message,
        error: error.name,
      });
      return;
    }

    const fastifyError = error as FastifyError;

    if (fastifyError.validation) {
      reply.status(400).send({
        success: false,
        message: "Validation error",
        error: fastifyError.message,
        validation: fastifyError.validation,
      });
      return;
    }

    if (fastifyError.statusCode === 429) {
      reply.status(429).send({
        success: false,
        message: "Too many requests, please try again later",
      });
      return;
    }

    fastify.log.error(error);
    reply.status(500).send({
      success: false,
      message: "Internal server error",
    });
  });

  fastify.get("/health", async () => {
    return { status: "ok", timestamp: new Date().toISOString() };
  });

  try {
    await fastify.listen({ port: PORT, host: "0.0.0.0" });
    fastify.log.info(`Server running on port ${PORT} in ${NODE_ENV} mode`);
    fastify.log.info(`API docs available at http://localhost:${PORT}/docs`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
}

process.on("unhandledRejection", (err) => {
  fastify.log.error(err);
  process.exit(1);
});

process.on("SIGTERM", async () => {
  await fastify.close();
  process.exit(0);
});

bootstrap();
