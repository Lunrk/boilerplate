import { defineConfig } from "vite-plus";

export default defineConfig({
  create: {
    // `vp create` writes new packages next to their generator, so generators
    // live in the directory they generate into.
    templates: [
      {
        name: "package",
        description: "Internal TypeScript package",
        template: "./packages/create-package",
      },
      { name: "app", description: "Browser application", template: "./apps/create-app" },
      { name: "service", description: "Node.js service", template: "./apps/create-service" },
    ],
  },
  staged: {
    "*": "vp check --fix",
  },
  fmt: {},
  lint: {
    // Oxlint reports rules for code that is definitely wrong only as warnings
    // by default, and warnings don't fail `vp check`. Make them errors.
    categories: { correctness: "error" },
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    rules: {
      "vite-plus/prefer-vite-plus-imports": "error",
      // A relative path is the only way around another package's `exports` and
      // the dependencies declared in package.json.
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              regex: "^\\.\\.(/|$)",
              message: "Use `#/` inside a package and the package name across packages.",
            },
          ],
        },
      ],
    },
    options: { typeAware: true, typeCheck: true },
  },
  run: {
    // Cache package.json scripts as well as tasks (local only). Give tasks with
    // side effects, such as deploy or publish, `cache: false`.
    cache: true,
  },
});
