import helmet from "@fastify/helmet";
import Fastify from "fastify";

export async function createApp({ logger = false }: { logger?: boolean } = {}) {
  const app = Fastify({ logger });
  await app.register(helmet);
  app.get("/api/health", () => ({ status: "ok" }));
  return app;
}
