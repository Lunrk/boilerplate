# Workspace packages

| Directory         | Contents                                                        |
| ----------------- | --------------------------------------------------------------- |
| `apps/<name>`     | Applications: the web app and the API. Never imported.          |
| `packages/<name>` | Libraries, private to this repository unless they are published |

[Architecture](architecture.md) lists the planned packages and what each may import. To publish a package to npm, see [Releases](releases.md).

## Conventions

- **Names.** Private packages are `@workspace/<directory>`. Published packages use their npm scope.
- **Source first.** `exports` of an internal package points to TypeScript source, so nothing has to be built before it is used. Apps include `@workspace/*` code in their build.
- **Imports.** Use `#/file.ts` inside a package and the package name across packages. `../` is an error, because it can reach into another package.
- **Public API.** Other packages can only import what `exports` lists. Apps export nothing.
- **Server code.** A package used by both sides puts its server code behind a `./server` export. Browser code cannot import it, nor `node:*`, the API, or the database package.
- **Dependencies.** Declare everything the package's own code imports: `catalog:` for npm packages, `workspace:*` for workspace packages. For npm packages, `pnpm add` writes `catalog:` by itself. The root owns `vite-plus`, `typescript`, and the other repository tools.
- **Agent skills.** `pnpm install` may list packages whose skills, which are instructions for AI agents, await approval. None are approved yet: do not run `pnpm approve` for them without reading their content. Installs work without them.
- **Environment variables.** Only apps read them. Packages receive values as arguments.
- **TypeScript.** Extend `tsconfig.base.json` and add only what the environment needs, such as DOM or Node.js types.
- **Scripts.** Name them `typecheck`, `test`, and `build`, so that `pnpm verify` runs them. `pnpm dev` runs every `dev` script.

Not enforced: a version range written by hand instead of `catalog:` passes every check.

## Add a package

Add one when something needs it, not in advance: Knip fails on unused dependencies, exports, and catalog entries. Create `packages/<name>` with:

- `src/index.ts`, and a test next to the code it covers.
- `tsconfig.json`: `{ "extends": "../../tsconfig.base.json" }`
- `package.json`:

  ```json
  {
    "name": "@workspace/<name>",
    "private": true,
    "type": "module",
    "imports": { "#/*": "./src/*" },
    "exports": { ".": "./src/index.ts" },
    "scripts": { "test": "vp test", "typecheck": "tsc" }
  }
  ```

To use it, add `"@workspace/<name>": "workspace:*"` to the `dependencies` of the consumer, then run `pnpm install` and `pnpm verify`. Do not use `pnpm add` for this: it would also add the package to the catalog.

If browser code uses the package, add its directory to the browser rule in `vite.config.ts`.
