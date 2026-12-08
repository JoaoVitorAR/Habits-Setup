import cors from "@fastify/cors";
import Fastify from "fastify";
import { ZodError } from "zod";
import { appRoutes } from "./routes";

export function buildApp() {
  const app = Fastify({ logger: process.env.NODE_ENV !== "test" });

  app.register(cors, {
    origin: process.env.CORS_ORIGIN?.split(",").map((origin) => origin.trim()) ?? "*",
    methods: ["GET", "POST", "PATCH"],
  });
  app.register(appRoutes);

  app.setErrorHandler((error, _request, reply) => {
    if (error instanceof ZodError) {
      return reply.status(400).send({
        message: "Dados inválidos.",
        issues: error.issues,
      });
    }

    if (error instanceof Error && "statusCode" in error &&
        typeof error.statusCode === "number" && error.statusCode < 500) {
      return reply.status(error.statusCode).send({ message: error.message });
    }

    app.log.error(error);
    return reply.status(500).send({ message: "Erro interno do servidor." });
  });

  return app;
}
