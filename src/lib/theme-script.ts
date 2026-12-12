/** Shared with the server layout, so no "use client" here. */
export const THEME_KEY = "elixir-theme";

/**
 * Runs in <head> before first paint: stored choice, else the system setting.
 * Also follows system changes until the visitor picks a theme themselves.
 */
export const themeScript = `(function(){try{var k="${THEME_KEY}",d=document.documentElement,m=matchMedia("(prefers-color-scheme: light)");function a(){var t=localStorage.getItem(k);if(t!=="light"&&t!=="dark")t=m.matches?"light":"dark";d.dataset.theme=t}a();m.addEventListener("change",a)}catch(e){}})()`;
