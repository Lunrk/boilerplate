import { expect, test } from "vite-plus/test";
import { createApp } from "#/app.ts";

test("answers health checks with security headers", async () => {
  const app = await createApp();
  const response = await app.inject("/api/health");
  expect(response.json()).toEqual({ status: "ok" });
  expect(response.headers["x-content-type-options"]).toBe("nosniff");
});
