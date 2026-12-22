import { existsSync, rmdirSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { parseArgs } from "node:util";

import { createTemplate } from "bingo";
import { z } from "zod";

const StringRecord = z.record(z.string(), z.string());
const Manifest = z.looseObject({
  name: z.string(),
  private: z.boolean().optional(),
  imports: z.record(z.string(), z.unknown()).optional(),
  exports: z.unknown().optional(),
  scripts: StringRecord.optional(),
  devDependencies: StringRecord.optional(),
});

export interface Definition {
  /** Workspace directory for the generated packages: the generator's own parent. */
  parent: "apps" | "packages";
  exports: Record<string, string>;
  scripts?: Record<string, string>;
  devDependencies?: Record<string, string>;
  compilerOptions?: Record<string, unknown>;
  /** Starting files of a new package. `--transition` never touches them. */
  files: (name: string) => Record<string, string | Record<string, string>>;
}

const json = (value: unknown): string => JSON.stringify(value, null, 2);

/** A template whose only input is the directory name. */
export function workspaceTemplate(definition: Definition) {
  return createTemplate({
    options: {
      directory: z.string().describe("Directory name"),
      manifest: Manifest.optional().describe("Existing package.json"),
    },
    prepare({ files }) {
      const file = files?.["package.json"];
      const text = Array.isArray(file) ? file[0] : file;
      return { manifest: typeof text === "string" ? Manifest.parse(JSON.parse(text)) : undefined };
    },
    // Written for new packages and again by `--transition`, so everything the
    // package may have changed in its package.json has to be carried over.
    produce({ options: { directory, manifest } }) {
      return {
        files: {
          "package.json": json({
            ...manifest,
            name: manifest?.name ?? `@workspace/${directory}`,
            private: manifest ? manifest.private : true,
            type: "module",
            imports: { ...manifest?.imports, "#/*": "./src/*" },
            exports: manifest?.exports ?? definition.exports,
            scripts: {
              ...manifest?.scripts,
              ...definition.scripts,
              test: "vp test",
              typecheck: "tsc",
            },
            ...(definition.devDependencies && {
              devDependencies: { ...manifest?.devDependencies, ...definition.devDependencies },
            }),
          }),
          "tsconfig.json": json({
            extends: "../../tsconfig.base.json",
            compilerOptions: definition.compilerOptions,
          }),
        },
      };
    },
    setup({ options: { directory } }) {
      const problem = findProblem(definition, directory);
      if (problem) {
        rmdirSync(directory); // Bingo has already created it, still empty.
        throw new Error(problem);
      }
      return { files: definition.files(directory) };
    },
    transition() {
      if (basename(dirname(process.cwd())) !== definition.parent) {
        throw new Error(`This generator only updates packages in ${definition.parent}/`);
      }
      return {};
    },
  });
}

/**
 * Stops `vp create --no-interactive` with a clear message before anything is
 * written. Bingo would wait for the answer to a prompt instead.
 */
export function assertScriptable(definition: Definition): void {
  const { values } = parseArgs({
    strict: false,
    options: { directory: { type: "string" }, mode: { type: "string" } },
  });
  if (process.env.VP_CREATE_INTERACTIVE !== "0" || values.mode === "transition") return;

  const directory = typeof values.directory === "string" ? values.directory : "";
  const problem = existsSync(directory)
    ? `${definition.parent}/${directory} already exists`
    : findProblem(definition, directory);
  if (problem) {
    console.error(problem);
    process.exit(1);
  }
}

function findProblem({ parent }: Definition, directory: string): string | undefined {
  if (!directory) return "Pass the directory name: -- --directory <name>";
  if (!/^[a-z][a-z0-9-]*$/.test(directory)) return `"${directory}" is not a kebab-case name`;
  if (basename(process.cwd()) !== parent)
    return `This generator only creates packages in ${parent}/`;
  const sibling = parent === "apps" ? "packages" : "apps";
  if (existsSync(join("..", sibling, directory))) {
    return `@workspace/${directory} already exists in ${sibling}/`;
  }
  return undefined;
}

/** A module and its test, which imports `entry` so that new exports are used. */
export function exampleSource(entry: string): Record<string, string> {
  return {
    "greet.ts": `export function greet(name: string): string {
  return \`Hello, \${name}!\`;
}
`,
    "greet.test.ts": `import { expect, test } from "vite-plus/test";

import { greet } from "${entry}";

test("greets by name", () => {
  expect(greet("Ada")).toBe("Hello, Ada!");
});
`,
  };
}
