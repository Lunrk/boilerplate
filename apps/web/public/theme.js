// Applies the saved theme before the first paint: index.html loads this file
// before the app. ThemeProvider in packages/ui uses the same key and classes.
(() => {
  let theme;
  try {
    theme = localStorage.getItem("theme");
  } catch {
    // Storage is blocked: follow the system.
  }
  const system = matchMedia("(prefers-color-scheme: dark)").matches;
  const dark = theme === "dark" || (theme !== "light" && system);
  document.documentElement.classList.add(dark ? "dark" : "light");
})();
