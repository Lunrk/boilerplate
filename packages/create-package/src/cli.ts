#!/usr/bin/env node
import {
  assertScriptable,
  exampleSource,
  workspaceTemplate,
  type Definition,
} from "@workspace/generator-kit";
import { runTemplateCli } from "bingo";

const definition: Definition = {
  parent: "packages",
  exports: { ".": "./src/index.ts" },
  files: () => ({
    src: {
      "index.ts": `export { greet } from "#/greet.ts";\n`,
      ...exampleSource("#/index.ts"),
    },
  }),
};

assertScriptable(definition);
process.exitCode = await runTemplateCli(workspaceTemplate(definition));
