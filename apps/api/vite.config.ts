import { defineConfig } from "vite-plus";

export default defineConfig({
  pack: {
    entry: ["src/main.ts"],
    // Workspace packages export TypeScript source, so they go into the bundle.
    // npm packages stay external and are installed next to it.
    deps: { alwaysBundle: [/^@workspace\//] },
  },
});
