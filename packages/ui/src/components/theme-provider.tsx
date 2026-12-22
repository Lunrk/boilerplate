import * as React from "react";

const THEMES = ["light", "dark", "system"] as const;
type Theme = (typeof THEMES)[number];

// apps/web/public/theme.js reads the same key before the app starts.
const STORAGE_KEY = "theme";

const ThemeContext = React.createContext<
  { theme: Theme; setTheme: (theme: Theme) => void } | undefined
>(undefined);

function parseTheme(value: string | null): Theme {
  return THEMES.find((theme) => theme === value) ?? "system";
}

function readTheme(): Theme {
  try {
    return parseTheme(localStorage.getItem(STORAGE_KEY));
  } catch {
    return "system"; // Storage is blocked.
  }
}

/**
 * Sets the `light` or `dark` class on <html>. Based on the provider of
 * shadcn's Vite template: same `useTheme`, storage key, and classes.
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = React.useState(readTheme);

  // Before the paint, so that a page never shows the previous theme.
  React.useLayoutEffect(() => {
    const system = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const dark = theme === "dark" || (theme === "system" && system.matches);
      document.documentElement.classList.toggle("dark", dark);
      document.documentElement.classList.toggle("light", !dark);
    };
    apply();
    system.addEventListener("change", apply);
    return () => system.removeEventListener("change", apply);
  }, [theme]);

  // Follows a choice made in another tab. The key is null after `clear()`.
  React.useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY || event.key === null) {
        setThemeState(parseTheme(event.newValue));
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const value = React.useMemo(
    () => ({
      theme,
      setTheme: (next: Theme) => {
        setThemeState(next);
        try {
          localStorage.setItem(STORAGE_KEY, next);
        } catch {
          // Storage is blocked: the choice lasts until the page is closed.
        }
      },
    }),
    [theme],
  );

  return <ThemeContext value={value}>{children}</ThemeContext>;
}

export function useTheme() {
  const context = React.useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within a ThemeProvider");
  return context;
}
