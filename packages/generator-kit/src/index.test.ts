import { produceTemplate } from "bingo";
import { expect, test } from "vite-plus/test";

import { workspaceTemplate } from "#/index.ts";

const template = workspaceTemplate({
  parent: "packages",
  exports: { ".": "./src/index.ts" },
  devDependencies: { "@types/node": "catalog:" },
  files: () => ({}),
});

async function producePackageJson(options: Parameters<typeof template.produce>[0]["options"]) {
  const { files } = await produceTemplate(template, { options });
  const text = files?.["package.json"];
  return typeof text === "string" ? (JSON.parse(text) as unknown) : undefined;
}

test("creates a private workspace package", async () => {
  expect(await producePackageJson({ directory: "math" })).toEqual({
    name: "@workspace/math",
    private: true,
    type: "module",
    imports: { "#/*": "./src/*" },
    exports: { ".": "./src/index.ts" },
    scripts: { test: "vp test", typecheck: "tsc" },
    devDependencies: { "@types/node": "catalog:" },
  });
});

test("re-applying keeps what a published package changed", async () => {
  const manifest = {
    name: "@acme/math",
    version: "1.2.3",
    imports: { "#config": "./config.ts" },
    exports: { "./extra": "./src/extra.ts" },
    scripts: { build: "vp pack", test: "custom" },
    dependencies: { zod: "catalog:" },
    devDependencies: { typescript: "catalog:" },
  };
  expect(await producePackageJson({ directory: ".", manifest })).toEqual({
    ...manifest,
    type: "module",
    imports: { "#config": "./config.ts", "#/*": "./src/*" },
    scripts: { build: "vp pack", test: "vp test", typecheck: "tsc" },
    devDependencies: { typescript: "catalog:", "@types/node": "catalog:" },
  });
});
