import type { QueryClient } from "@tanstack/react-query";
import { createRootRouteWithContext, HeadContent, Link, Outlet } from "@tanstack/react-router";
import { ThemeProvider } from "@workspace/ui/components/theme-provider";
import { ThemeSwitch } from "@workspace/ui/components/theme-switch";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({ meta: [{ title: "Boilerplate" }] }),
  component: RootLayout,
});

function RootLayout() {
  return (
    <ThemeProvider>
      <HeadContent />
      <header className="border-b">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4">
          <Link to="/" className="font-semibold tracking-tight">
            Boilerplate
          </Link>
          <ThemeSwitch />
        </div>
      </header>
      <main className="mx-auto flex max-w-3xl flex-col items-start gap-6 px-4 py-12">
        <Outlet />
      </main>
    </ThemeProvider>
  );
}
