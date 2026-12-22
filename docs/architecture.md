# Architecture

## Stack

| Area           | Choice                                           | Status  |
| -------------- | ------------------------------------------------ | ------- |
| Web            | React, built with Vite+                          | Ready   |
| Routing, data  | TanStack Router, TanStack Query                  | Ready   |
| UI             | shadcn/ui on UI SDK (beta), Tailwind CSS 4       | Ready   |
| API            | Fastify 5                                        | Ready   |
| Contracts      | Zod 4                                            | Planned |
| Database       | PostgreSQL, Drizzle 1.0 (release candidate)      | Planned |
| Authentication | Better Auth                                      | Planned |
| Tests          | Vitest through Vite+; Playwright for the browser | Partial |

## Workspaces

Packages are added when they are first needed. These are the boundaries they will follow:

| Workspace            | Contents                                | May import                               |
| -------------------- | --------------------------------------- | ---------------------------------------- |
| `apps/web`           | React application                       | `ui`, `contracts`, `core`, `auth/client` |
| `apps/api`           | HTTP API                                | `contracts`, `core`, `db`, `auth/server` |
| `packages/auth`      | Better Auth: `./server` and `./client`  | `db`, from `./server` only               |
| `packages/contracts` | API schemas shared by web and API       | Nothing internal                         |
| `packages/core`      | Logic that runs in browsers and Node.js | Nothing internal, no DOM or Node.js APIs |
| `packages/db`        | Schema, client, and migrations          | Nothing internal                         |
| `packages/ui`        | Components and design tokens            | Nothing internal                         |

Enforced today:

- A package can only import what it declares in `package.json` and what the other package lists in `exports`.
- Web code cannot import `node:*`, `@workspace/api`, `@workspace/db`, or the `./server` entry of any package. This is a lint rule in `vite.config.ts`.
- `tsconfig.base.json` includes no DOM or Node.js types, so using either in a package that must run anywhere is a type error.

## One origin

The browser only talks to the web origin. In development, Vite forwards `/api` to the API. In production, a reverse proxy will do the same. The API therefore needs no CORS, and session cookies can stay on one site.

The API does not depend on this: it builds to its own bundle and can be deployed, scaled, or replaced on its own.

| Variable  | Read by                      | Default                 |
| --------- | ---------------------------- | ----------------------- |
| `HOST`    | API                          | `127.0.0.1`             |
| `PORT`    | API                          | `3000`                  |
| `API_URL` | Web, development and preview | `http://127.0.0.1:3000` |

The browser itself needs no variables. See [Frontend](frontend.md#environment) before adding one.

## Prerelease dependencies

Drizzle 1.0 and UI SDK are used before their stable release, on purpose. Expect breaking changes, and read the release notes before merging an update.

- **Pin exact versions** in the catalog, such as `1.0.0-rc.6`. Drizzle also publishes branch builds such as `1.0.0-rc.5-5935859`. By version ordering they come after every later `rc.N`, so a `^` range would accept them.
- **Renovate** has one rule for each in `.github/renovate.json5`: Drizzle moves through `rc.N` versions to stable, never to a branch build; UI SDK follows its betas up to npm's `latest` tag. All other packages stay on stable versions.
- The release-age and trust policies in `pnpm-workspace.yaml` apply to them unchanged.

## Trade-offs

- **TanStack Router and Query over plain React.** This took the web app's JavaScript from 68 to 108 kB gzipped. The components and theme switch bring it to 140 kB.
- **Fastify over Elysia and NestJS.** Elysia's Node.js adapter cannot provide the client IP address, which rate limiting needs. NestJS decorators do not work with `erasableSyntaxOnly` or with Node.js running TypeScript directly.
- **Drizzle over Prisma.** Current Prisma releases fail the pnpm trust policy, and older ones need install scripts.
- **UI SDK over Base UI.** It replaces Base UI under the shadcn/ui components. In our test, the button code was 37 kB gzipped instead of 26 kB. Its own theming is not used: it is experimental, and shadcn themes would not work with it.
