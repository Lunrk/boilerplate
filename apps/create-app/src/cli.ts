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
  scripts: { build: "vp build", dev: "vp dev", preview: "vp preview" },
  compilerOptions: {
    lib: ["es2024", "dom", "dom.iterable"],
    module: "preserve",
    types: ["vite-plus/client"],
  },
  files: (name) => ({
    "index.html": `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${name}</title>
  </head>
  <body>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
`,
    src: {
      "main.ts": `import { greet } from "#/greet.ts";

document.body.textContent = greet("${name}");
`,
      ...exampleSource("#/greet.ts"),
    },
  }),
};

assertScriptable(definition);
process.exitCode = await runTemplateCli(workspaceTemplate(definition));
