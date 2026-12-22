# Workspace packages

| Directory         | Contents                                                        |
| ----------------- | --------------------------------------------------------------- |
| `apps/<name>`     | Browser applications and Node.js services. Never imported.      |
| `packages/<name>` | Libraries, private to this repository unless they are published |

`apps/create-*`, `packages/create-package`, and `packages/generator-kit` are the generators. They are development tools: no other package should depend on them.

## Create a package

```bash
pnpm new          # choose a template
pnpm new package  # internal TypeScript package
pnpm new app      # browser application, no framework
pnpm new service  # Node.js service
```

Accept the suggested parent directory: generators refuse any other. The name is the directory name, in kebab-case.

In scripts, pass the directory after `--`:

```bash
pnpm new package --no-interactive -- --directory math
```

The generator installs dependencies and formats the new files. `pnpm verify` passes right away, unless you selected workspace dependencies in the prompt: Knip reports those until the code imports them.

Use these templates instead of `vite:application` and `vite:library`, which do not follow the conventions below.

## Conventions

- **Names.** Private packages are `@workspace/<directory>`. Published packages use their npm scope.
- **Source first.** `exports` of an internal package points to TypeScript source, so nothing has to be built before it is used. Services include `@workspace/*` code in their build.
- **Imports.** Use `#/file.ts` inside a package and the package name across packages. `../` is an error, because it can reach into another package.
- **Public API.** Other packages can only import what `exports` lists. Apps export nothing.
- **Dependencies.** Declare everything the package's own code imports: `catalog:` for npm packages, `workspace:*` for workspace packages. `pnpm add` writes `catalog:` by itself. The root owns `vite-plus`, `typescript`, and the other repository tools.
- **TypeScript.** Extend `tsconfig.base.json` and add only what the environment needs, such as DOM or Node.js types.
- **Scripts.** Name them `typecheck`, `test`, and `build`, so that `pnpm verify` runs them.

Not enforced: a version range written by hand instead of `catalog:` passes every check.

## Re-apply a generator

After changing a generator, you can apply the change to an existing package:

```bash
pnpm exec vp create package --transition --directory packages/math
```

(`pnpm new` does not work here: its `--no-agent` option conflicts with `--transition`.)

This is a convenience for spreading a convention, **not a safe migration tool**. Review the diff and run `pnpm verify` before committing.

- It rewrites `tsconfig.json` completely. Custom compiler options and comments are lost.
- In `package.json`, it resets the fields and scripts the generator defines, including a `test` or `build` script you customized. It keeps all other fields.
- It never updates or removes anything else, such as source files, `vite.config.ts`, `index.html`, or scripts from older versions of the generator.
- It cannot tell an app from a service. Using the wrong one mixes both configurations.
- It needs a clean Git working tree. With `--no-interactive`, it keeps the changes without asking.

## Publish a package

There is no generator for this. Start from `pnpm new package`, then:

1. In `package.json`, remove `private`, use your npm scope in `name`, and add:

   ```json
   {
     "version": "0.1.0",
     "description": "…",
     "license": "MIT",
     "repository": {
       "type": "git",
       "url": "git+https://github.com/<owner>/<repo>.git",
       "directory": "packages/<name>"
     },
     "files": ["dist", "CHANGELOG.md"],
     "exports": { ".": "./src/index.ts" },
     "publishConfig": {
       "access": "public",
       "exports": { ".": "./dist/index.mjs" }
     },
     "scripts": { "build": "vp pack" }
   }
   ```

   The workspace keeps using the source. pnpm swaps in `publishConfig.exports` and replaces `catalog:` and `workspace:` with versions when it packs. `repository.url` must match the GitHub repository exactly: npm checks it for trusted publishing.

2. Add a `vite.config.ts`:

   ```ts
   import { defineConfig } from "vite-plus";

   export default defineConfig({ pack: { dts: true } });
   ```

3. In the `knip` section of the root `package.json`, allow exports that nothing in the repository uses:

   ```json
   { "workspaces": { "packages/<name>": { "includeEntryExports": false } } }
   ```

A published package can only depend on published packages. Internal packages have no `version`, so `pnpm pack` and `pnpm publish` fail if one is a dependency.

## Release

Optional: nothing in this repository is versioned or published until you set this up. pnpm does all of it, so there is no release dependency to install.

### Set up versioning

In `pnpm-workspace.yaml`, add:

```yaml
versioning:
  # Apps and internal packages have no version and are never released.
  includePrivatePackages: false
  changelog:
    # Commit a CHANGELOG.md in each published package.
    storage: repository
```

Versions are independent: only changed packages are released, along with the published packages that depend on them. When packages only work together at the same version, such as a library and its plugins, make them a fixed group. Releasing one then releases all of them, at the same new version:

```yaml
versioning:
  fixed:
    - ["@scope/core", "@scope/plugin"]
```

### Prepare a release

1. In each pull request that changes a published package, run `pnpm change` and commit the note it writes in `.changeset/`. The note sets the version bump and becomes the changelog entry; commit messages do not affect versions. Renovate does not write notes, so add one when it updates a dependency of a published package.
2. To release, create a branch and run `pnpm version -r` (add `--dry-run` to preview). It updates versions and changelogs, and records the release in `.changeset/ledger.yaml`. The first release of a package keeps the version already in its `package.json`.
3. Open a pull request titled `chore: release` and merge it.

pnpm creates no Git tags or GitHub releases.

### Publish to npm

Packages are staged first. They become public when a maintainer approves them with two-factor authentication, so CI cannot publish on its own and needs no npm token.

**First release of a package.** npm only accepts a trusted publisher for a package that exists, so stage the first version by hand. Until you approve it, npm shows a public `0.0.0-stage` placeholder. From an up-to-date `main`:

```bash
pnpm build
pnpm login
pnpm stage publish -r --dry-run --json # check that every package contains dist
pnpm stage publish -r
pnpm stage approve
```

**Later releases.** [`examples/npm-release.yml`](examples/npm-release.yml) stages packages when a release is merged. To activate it:

1. Review the pinned actions, then copy the file to `.github/workflows/`. Renovate ignores the example, so its pins may be outdated; it maintains the copy.
2. On GitHub, create an environment named `npm` that only allows the `main` branch.
3. On npm, add a trusted publisher to each package: this repository, workflow `npm-release.yml`, environment `npm`. Allow staged publishing only. Do this just before a release: the configuration expires if nothing is published within two days.
4. On npm, set each package's publishing access to require two-factor authentication and disallow tokens.

After each run, check the staged packages, then run `pnpm stage approve`.

### What has been tested

Tested with pnpm 12.29 in disposable copies of this repository:

- The recipe above, versioning, changelogs, fixed groups, and publishing to a local registry.
- Exchanging a GitHub OIDC token and staging packages without npm credentials, against a local imitation of npm.
- The commands of the example's `stage` job, including its failure when build output is missing.

**Not verified**, because it needs a real npm package:

- npm accepting the trusted publisher, and staging, approving, and attaching provenance to a package.
- The example running on GitHub, including the artifact transfer and the `npm` environment.
- Running the workflow again while a version is staged but not yet approved.

Treat your first automated release as the test, and inspect the staged packages before approving them.
