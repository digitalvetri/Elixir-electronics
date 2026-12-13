/** Shared with the server layout, so no "use client" here. */
export const THEME_KEY = "elixir-theme";

/** Runs in <head> before first paint. The site is light only. */
export const themeScript = `document.documentElement.dataset.theme="light"`;
