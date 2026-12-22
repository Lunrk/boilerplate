import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { ThemeProvider } from "@workspace/ui/components/theme-provider";
import { ThemeSwitch } from "@workspace/ui/components/theme-switch";
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";

const root = document.documentElement;
let system: EventTarget & { matches: boolean };

beforeEach(() => {
  system = Object.assign(new EventTarget(), { matches: false });
  vi.stubGlobal("matchMedia", () => system); // To change it in a test.
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  root.className = "";
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function open() {
  render(
    <ThemeProvider>
      <ThemeSwitch />
    </ThemeProvider>,
  );
}

/** Runs the script that index.html loads before the app. */
async function runEarlyScript() {
  vi.resetModules();
  await vi.importActual("./public/theme.js");
}

function choose(name: string) {
  fireEvent.click(screen.getByRole("button", { name }));
}

test.each(["Light", "Dark", "System"])(
  "restores %s before and after the app starts",
  async (name) => {
    system.matches = name === "System";
    open();
    choose(name);
    const expected = root.className;
    expect(expected).toBe(name === "Light" ? "light" : "dark");
    cleanup();

    root.className = "";
    await runEarlyScript();
    expect(root.className).toBe(expected);
    open();
    expect(root.className).toBe(expected);
    expect(screen.getByRole("button", { name }).getAttribute("aria-pressed")).toBe("true");
  },
);

test("follows the system until a theme is chosen", () => {
  open();
  expect(root.className).toBe("light");

  system.matches = true;
  system.dispatchEvent(new Event("change"));
  expect(root.className).toBe("dark");

  choose("Light");
  system.dispatchEvent(new Event("change"));
  expect(root.className).toBe("light");
});
