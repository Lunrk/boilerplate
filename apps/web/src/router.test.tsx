import { createMemoryHistory, RouterProvider } from "@tanstack/react-router";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { createAppRouter } from "#/router.tsx";

const api = vi.fn<typeof fetch>();
// Longer than the first retry delay and the delay before the loading page.
const wait = { timeout: 3_000 };

beforeEach(() => {
  vi.stubGlobal("fetch", api);
  vi.stubGlobal("scrollTo", vi.fn()); // jsdom has no layout.
});

afterEach(() => {
  cleanup();
  api.mockReset();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function answer(status: number) {
  api.mockResolvedValueOnce(Response.json({}, { status }));
}

function open(path: string) {
  const history = createMemoryHistory({ initialEntries: [path] });
  render(<RouterProvider router={createAppRouter(history)} />);
}

test("shows a page once its data has arrived", async () => {
  answer(200);
  open("/");

  expect(await screen.findByText("The API is reachable.")).toBeTruthy();
  expect(document.title).toBe("Boilerplate");
  expect(api).toHaveBeenCalledTimes(1);
});

test("shows a loading page while the API is slow", async () => {
  api.mockReturnValueOnce(new Promise(() => {}));
  open("/");

  expect(await screen.findByText("Loading…", {}, wait)).toBeTruthy();
});

test("hides a short outage by asking again", async () => {
  answer(503);
  answer(200);
  open("/");

  expect(await screen.findByText("The API is reachable.", {}, wait)).toBeTruthy();
});

test("shows a permanent error at once and recovers on request", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {}); // React reports it.
  vi.spyOn(console, "warn").mockImplementation(() => {}); // So does the router.
  answer(400);
  open("/");

  const retry = await screen.findByRole("button", { name: "Try again" });
  expect(api).toHaveBeenCalledTimes(1);

  answer(200);
  fireEvent.click(retry);
  expect(await screen.findByText("The API is reachable.")).toBeTruthy();
});

test("shows a page for unknown addresses", async () => {
  open("/missing");

  expect(await screen.findByRole("heading", { name: "Page not found" })).toBeTruthy();
});
