#!/usr/bin/env node
import {
  assertScriptable,
  exampleSource,
  workspaceTemplate,
  type Definition,
} from "@workspace/generator-kit";
import { runTemplateCli } from "bingo";

const definition: Definition = {
  parent: "apps",
  exports: {}, // Apps cannot be imported.
  scripts: { build: "vp pack", dev: "node --watch src/main.ts", start: "node dist/main.mjs" },
  devDependencies: { "@types/node": "catalog:" },
  compilerOptions: { types: ["node"] },
  files: (name) => ({
    "vite.config.ts": `import { defineConfig } from "vite-plus";

export default defineConfig({
  pack: {
    entry: ["src/main.ts"],
    // Internal packages are TypeScript source, which Node.js refuses to run
    // from node_modules once deployed, so the build includes them.
    deps: { alwaysBundle: [/^@workspace\\//] },
  },
});
`,
    src: {
      "main.ts": `import { createServer } from "node:http";

import { greet } from "#/greet.ts";

createServer((_request, response) => {
  response.end(greet("${name}"));
}).listen(Number(process.env.PORT ?? 3000));
`,
      ...exampleSource("#/greet.ts"),
    },
  }),
};

assertScriptable(definition);
process.exitCode = await runTemplateCli(workspaceTemplate(definition));
