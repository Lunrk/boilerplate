# boilerplate

AI-ready full-stack TypeScript starter kit.

> Work in progress: the web app and the API are minimal. Authentication, database, and UI components will follow.

## Get started

You need Node.js 26 and pnpm 12.

```bash
pnpm install
pnpm dev     # web on http://localhost:5173, API on http://127.0.0.1:3000
pnpm verify  # every check that CI runs
```

## Documentation

- [Architecture](docs/architecture.md): stack, boundaries, and trade-offs
- [Workspace packages](docs/packages.md): conventions and adding a package
- [Releases](docs/releases.md): publishing a package to npm (optional)
