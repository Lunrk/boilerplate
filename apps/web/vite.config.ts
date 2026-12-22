import react from "@vitejs/plugin-react";
import { defineConfig, lazyPlugins } from "vite-plus";

// The browser only talks to this origin, so the API needs no CORS setup. In
// production, a reverse proxy routes `/api` the same way.
const proxy = { "/api": process.env.API_URL ?? "http://127.0.0.1:3000" };

export default defineConfig({
  plugins: lazyPlugins(() => [react()]),
  server: { proxy },
  preview: { proxy },
});
