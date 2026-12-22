# User interface

`packages/ui` contains [shadcn/ui](https://ui.shadcn.com/docs) components built on [UI SDK](https://ui-sdk.dev), styled with Tailwind CSS 4. shadcn/ui copies component source into the repository, so the code is ours to read and change.

| File in `packages/ui`                        | Contents                                                      |
| -------------------------------------------- | ------------------------------------------------------------- |
| `components.json`                            | Settings of the shadcn CLI                                    |
| `src/components/`                            | Components from shadcn, and the two below                     |
| `src/components/theme-{provider,switch}.tsx` | Our own: light, dark, and system themes                       |
| `src/styles/globals.css`                     | Theme tokens and base styles. An app imports it once          |
| `src/styles/shadcn.css`                      | Copy of `shadcn/tailwind.css`, which shadcn components expect |

```tsx
import { Button } from "@workspace/ui/components/button";
```

## Add a component

```bash
cd packages/ui
pnpm shadcn docs dialog   # links to its documentation
pnpm shadcn add dialog
pnpm fix                  # from the root: formats the new files
```

The CLI version is pinned in the catalog, so everyone runs the same one, and pnpm's release-age and trust policies apply to it.

- **Existing files.** `add` asks before it replaces a file. Answer no, or restore your version with Git. Without a terminal, such as in CI or for an agent, it stops at that question: use `--overwrite`, then review the Git diff.
- **Packages.** `add` does not always declare what a component imports. `pnpm verify` reports what is missing.
- **Lint errors** in upstream code: turn off that one rule for that one file in `vite.config.ts`, as for `label.tsx`.
- **Unused parts** are fine. Knip ignores unused exports in `src/components`, so it does not report components that nothing uses. Remove those by hand.

## Review what the CLI writes

**The registry has no versions.** The pinned CLI downloads whatever [ui.shadcn.com](https://ui.shadcn.com) serves at that moment, so the same command can give different code tomorrow. No lockfile, release-age, or trust policy covers that code, and Renovate does not report its changes. The commit is the only record, so treat it like code from an outside contributor:

1. Start from a clean Git tree, and change one component at a time.
2. Read the whole diff, including other components, `globals.css`, and `package.json`. Look for new packages, network requests, `dangerouslySetInnerHTML`, and changes to accessibility attributes.
3. Restore our own changes, listed below.
4. Run `pnpm verify`, then check the component in both themes and with the keyboard.
5. Commit it separately from other work.

The same applies to any other registry or theme address, which can contain any code. Use only those you trust.

## Update a component

```bash
pnpm shadcn add button --diff
```

This shows what differs from upstream. It ignores formatting, except in a file that we changed. Apply the difference by hand, or use `--overwrite` and restore our changes. We changed one component:

| File        | Change                                                                              | Reason                                                                                     |
| ----------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `field.tsx` | `Field`, `FieldLabel`, `FieldDescription`, and `FieldError` use the UI SDK versions | Connects a control to its label, description, and error. Upstream leaves this to each form |

`field.test.tsx` fails if an update removes this change.

When Renovate updates the CLI, also replace `src/styles/shadcn.css` with `dist/tailwind.css` from the new `shadcn` package. It is an exact copy, so do not edit or format it.

## Themes

Tokens are standard shadcn variables: `:root` for light, `.dark` for dark, and `@theme inline` to make them Tailwind classes. To change the design, edit them in `globals.css`, paste a shadcn theme over them, or install one with `pnpm shadcn add <url>`.

Use the tokens, such as `bg-card` or `text-muted-foreground`, rather than fixed colors such as `bg-white`. They follow the theme without `dark:` classes.

Three tokens differ from shadcn's neutral theme, because the originals do not have the contrast that WCAG AA requires:

| Token           | Used for               | Minimum contrast |
| --------------- | ---------------------- | ---------------- |
| `--input`       | Borders of form fields | 3:1              |
| `--ring`        | Keyboard focus         | 3:1              |
| `--destructive` | Errors, delete buttons | 4.5:1            |

Check these again after installing another theme.

`ThemeProvider` puts `light` or `dark` on `<html>`, saves the choice in `localStorage`, and follows the system and other tabs. `useTheme()` reads and changes it. It is based on shadcn's Vite template, without the parts that break a strict Content Security Policy or fail when storage is blocked.

`apps/web/public/theme.js` sets the same class before the first paint, so that the page never flashes in the wrong theme. It repeats the storage key and rules of `ThemeProvider`; `theme.test.tsx` fails if the two disagree.

## Accessibility

`globals.css` handles two preferences for every component:

- **Reduced motion:** animations and transitions end at once.
- **Forced colors**, such as Windows contrast themes: focus and pressed buttons stay visible, although the browser removes shadows and backgrounds.

Give every form control a `Field` with a `FieldLabel`, and every icon-only button an `aria-label`.
