import { renderToString } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { App } from "#/app.tsx";

test("renders the page", () => {
  expect(renderToString(<App />)).toContain("Boilerplate");
});
