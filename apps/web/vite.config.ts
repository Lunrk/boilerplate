import { tanstackRouter } from "@tanstack/router-plugin/vite";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, lazyPlugins, loadEnv } from "vite-plus";

export default defineConfig(({ mode }) => {
  // Read here only: browser code never sees variables without a VITE_ prefix.
  const { API_URL = "http://127.0.0.1:3000" } = loadEnv(mode, import.meta.dirname, "API_");
  if (!/^https?:\/\//.test(API_URL) || !URL.canParse(API_URL)) {
    throw new Error(`API_URL must be an HTTP URL, but is "${API_URL}"`);
  }
  // The browser only talks to this origin, so the API needs no CORS setup. In
  // production, a reverse proxy routes `/api` the same way.
  const proxy = { "/api": API_URL };

  return {
    plugins: lazyPlugins(() => [
      // Generates src/routeTree.gen.ts. Must come before React.
      tanstackRouter({ target: "react", autoCodeSplitting: true }),
      react(),
      tailwindcss(),
    ]),
    server: { proxy },
    preview: { proxy },
    test: { environment: "jsdom" },
  };
});
