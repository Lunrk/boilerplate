# Frontend

`apps/web` is a React application that runs entirely in the browser. It uses [TanStack Router](https://tanstack.com/router/latest) and [TanStack Query](https://tanstack.com/query/latest) directly, without wrappers: their documentation applies as it is.

| File in `apps/web/src` | Contents                                                     |
| ---------------------- | ------------------------------------------------------------ |
| `main.tsx`             | Mounts the application                                       |
| `router.tsx`           | Router, query client, and their defaults                     |
| `routes/`              | One file per route. `__root.tsx` is the layout of every page |
| `routeTree.gen.ts`     | Generated from `routes/`                                     |
| `queries/`             | Query definitions, one file per API resource                 |
| `api.ts`               | `getJson`, `ApiError`, and which failures are worth retrying |
| `pages.tsx`            | Default loading, error, and not-found pages                  |

Components, colors, and themes come from `packages/ui`: see [User interface](ui.md).

## Routes

Create a file in `routes/` while `pnpm dev` runs: the plugin fills it in and updates `routeTree.gen.ts`. Commit both. Never edit the generated file.

`pnpm verify` fails when the committed route tree is missing a route or lists a deleted one. To update it without the development server, run `pnpm --filter @workspace/web build`.

Files whose name starts with `-` are not routes. Use this prefix for components or tests that belong next to a route.

Pages that need a signed-in user will go under a `_authenticated.tsx` layout route, which checks the session in `beforeLoad`. This only decides what is shown: the API must check every request itself.

## Data

TanStack Query holds all data from the API. Define a query once, load it in the route, and read it in the component:

```tsx
// queries/health.ts
export const healthQuery = queryOptions({
  queryKey: ["health"],
  queryFn: ({ signal }) => getJson("/api/health", signal),
});

// routes/index.tsx
export const Route = createFileRoute("/")({
  loader: async ({ context }) => {
    await context.queryClient.query({ ...healthQuery, staleTime: "static" });
  },
  component: Home,
});

function Home() {
  const { data } = useSuspenseQuery(healthQuery);
}
```

- **Loaders return nothing.** The router caches what a loader returns, which would be a second copy.
- **`staleTime: "static"`** makes the loader accept any cached data. The component then refreshes it in the background if it is older than 30 seconds.
- **Always pass `signal`.** Query then cancels the request when it no longer needs the result. A request started by a loader continues when the user leaves the page, and its result is cached.
- **`getJson` returns `unknown`**, because nothing has checked the answer. Response schemas will come from `packages/contracts`.

## Errors

| Failure                                       | Behavior                                    |
| --------------------------------------------- | ------------------------------------------- |
| No answer, or status 408 or 5xx               | Asked again twice, after 1 and 2 seconds    |
| Any other 4xx status, or an unreadable answer | Fails at once                               |
| Still failing                                 | Error page. "Try again" repeats the request |
| Unknown address                               | Not-found page                              |
| Loading takes more than a second              | Loading page                                |

A route can replace each page with its own `errorComponent`, `notFoundComponent`, or `pendingComponent`.

TanStack Query does not read the `Retry-After` header. A rate-limited request (429) is therefore never repeated automatically, because one or two seconds would be too soon. A 5xx answer is repeated even if it has this header.

## Environment

The browser needs no environment variables, because it only talks to its own origin. `API_URL` configures the development proxy and never reaches the browser. Set it in the shell or in `apps/web/.env`.

If browser code does need a value, give it a `VITE_` prefix and declare it in `env.d.ts`; reading an undeclared variable is a type error. The value is fixed at build time and public, so it can never be a secret.

## Tests

Tests open an address with a stubbed `fetch` and check what the user sees; `router.test.tsx` shows how. They run in jsdom, which simulates a browser without layout or real navigation. Tests in real browsers will come with Playwright.

## Hosting

`pnpm build` writes static files to `apps/web/dist`. The server in front of them must follow these rules:

| Request       | Answer                                                                                                                    |
| ------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `/api/*`      | Forward to the API                                                                                                        |
| `/assets/*`   | The file, cacheable forever because its name contains a hash. **404 if it does not exist**, never `index.html`            |
| Anything else | The file if it exists, otherwise `index.html` with status 200, not cached, so that every address in the app can be opened |

After a deployment, an open tab may ask for a file that no longer exists. With a 404, the router reloads the page once and gets the new version. `vite preview` does not follow the 404 rule, so test this on the real server.

The build has no inline scripts or styles, so it works with a strict policy such as `Content-Security-Policy: default-src 'self'`. Two lines in `index.html` keep it that way:

- `theme.js` is a separate file because an inline script would be blocked.
- `<meta property="csp-nonce" />` is a setting for UI SDK, not a nonce. Components such as dialogs add styles while the page runs. Without the tag, they use `<style>` elements, which the policy blocks. With the tag and no nonce, they use [constructed style sheets](https://developer.mozilla.org/en-US/docs/Web/API/CSSStyleSheet/CSSStyleSheet), which the policy does not restrict. `@layer ui-sdk;` must stay first in `globals.css`, or these styles override ours.

UI SDK [documents this tag](https://ui-sdk.dev/docs/react/styling-and-animation#content-security-policy) and tests it, but it is in beta: when you update it, open a dialog under a strict policy and look for errors in the console. The components in use today need no such styles, so nothing would fail before the first popup is added.

Never put a fixed value in the tag or add `'unsafe-inline'` to the policy. A nonce only protects if the server creates a new one for every response.

There is no server rendering. Public pages that depend on search engines or link previews would need [TanStack Start](https://tanstack.com/start/latest).
