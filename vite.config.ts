import { defineConfig } from "vite-plus";

// A relative path is the only way around another package's `exports` and the
// dependencies declared in package.json.
const noParentImports = {
  regex: "^\\.\\.(/|$)",
  message: "Use `#/` inside a package and the package name across packages.",
};

// Written by the TanStack Router plugin. Knip still checks its imports.
const generated = ["apps/web/src/routeTree.gen.ts"];

// Exact copy of a file in the shadcn package, so that updates are easy to compare.
const copied = ["packages/ui/src/styles/shadcn.css"];

export default defineConfig({
  staged: {
    "*": "vp check --fix",
  },
  fmt: { ignorePatterns: [...generated, ...copied] },
  lint: {
    ignorePatterns: generated,
    // Oxlint reports rules for code that is definitely wrong only as warnings
    // by default, and warnings don't fail `vp check`. Make them errors.
    categories: { correctness: "error" },
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    rules: {
      "vite-plus/prefer-vite-plus-imports": "error",
      "no-restricted-imports": ["error", { patterns: [noParentImports] }],
    },
    overrides: [
      {
        // Browser code. An override replaces the rule, so it repeats the pattern.
        files: ["apps/web/src/**", "packages/ui/src/**"],
        plugins: ["react", "jsx-a11y"],
        rules: {
          "react/rules-of-hooks": "error",
          "no-restricted-imports": [
            "error",
            {
              patterns: [
                noParentImports,
                {
                  regex: "^node:|^@workspace/(api|db)(/|$)|^@workspace/[^/]+/server(/|$)",
                  message: "Server-only code must not reach the browser.",
                },
              ],
            },
          ],
        },
      },
      // Upstream shadcn components, one rule each: a label gets its control, and
      // a spinner its role, from the code that uses it.
      {
        files: ["packages/ui/src/components/label.tsx"],
        plugins: ["react", "jsx-a11y"],
        rules: { "jsx-a11y/label-has-associated-control": "off" },
      },
      {
        files: ["packages/ui/src/components/spinner.tsx"],
        plugins: ["react", "jsx-a11y"],
        rules: { "jsx-a11y/prefer-tag-over-role": "off" },
      },
    ],
    options: { typeAware: true, typeCheck: true },
  },
  run: {
    // Cache package.json scripts as well as tasks (local only). Give tasks with
    // side effects, such as deploy or publish, `cache: false`.
    cache: true,
  },
});
