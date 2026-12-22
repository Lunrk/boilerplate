import { QueryClient } from "@tanstack/react-query";
import { afterEach, expect, test, vi } from "vite-plus/test";
import { ApiError, isTransient } from "#/api.ts";
import { healthQuery } from "#/queries/health.ts";

afterEach(() => {
  vi.unstubAllGlobals();
});

test.each([
  [new ApiError("/api/x", 500), true],
  [new ApiError("/api/x", 503), true],
  [new ApiError("/api/x", 408), true],
  [new TypeError("Failed to fetch"), true],
  [new ApiError("/api/x", 400), false],
  [new ApiError("/api/x", 401), false],
  [new ApiError("/api/x", 404), false],
  [new ApiError("/api/x", 429), false],
  [new SyntaxError("Unexpected token"), false],
])("%s: transient is %s", (error, transient) => {
  expect(isTransient(error)).toBe(transient);
});

test("cancelling a query aborts its request", async () => {
  let signal: AbortSignal | null | undefined;
  vi.stubGlobal("fetch", (_path: string, init: RequestInit) => {
    signal = init.signal;
    return new Promise(() => {});
  });
  const queryClient = new QueryClient();
  const result = queryClient.query(healthQuery);
  const cancelled = expect(result).rejects.toThrow();

  await queryClient.cancelQueries(healthQuery);

  await cancelled;
  expect(signal?.aborted).toBe(true);
});
