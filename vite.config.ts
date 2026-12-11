import { defineConfig } from "vite-plus";

export default defineConfig({
  staged: {
    "*": "vp check --fix",
  },
  fmt: {},
  lint: {
    // Oxlint reports rules for code that is definitely wrong only as warnings
    // by default, and warnings don't fail `vp check`. Make them errors.
    categories: { correctness: "error" },
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    rules: { "vite-plus/prefer-vite-plus-imports": "error" },
    options: { typeAware: true, typeCheck: true },
  },
  run: {
    // Cache package.json scripts as well as tasks (local only). Give tasks with
    // side effects, such as deploy or publish, `cache: false`.
    cache: true,
  },
});
