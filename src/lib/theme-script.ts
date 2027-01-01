/** Shared with the server layout, so no "use client" here. */
export const THEME_KEY = "elixir-theme";
export const INTRO_KEY = "elixir-intro";

/**
 * Runs in <head> before first paint. Sets the theme (the visitor's saved choice, else
 * dark) and, on the home page, plays the
 * opening once per visit. The whole opening is timed here, not in React, so it never
 * waits on hydration: the mark draws by CSS, the sky clears at 2.6 s, and "Skip intro"
 * or Escape ends it early.
 */
export const themeScript = `(function(){var d=document.documentElement,c=d.classList;var t="dark";try{if(localStorage.getItem("${THEME_KEY}")==="light")t="light"}catch(e){}d.dataset.theme=t;try{var b=${JSON.stringify(
  process.env.NEXT_PUBLIC_BASE_PATH ?? "",
)};var p=location.pathname.replace(/\\/$/,"");if(p!==b||sessionStorage.getItem("${INTRO_KEY}")||matchMedia("(prefers-reduced-motion: reduce)").matches)return;c.add("intro-on");var done=false;var end=function(){if(done)return;done=true;c.add("intro-exit");try{sessionStorage.setItem("${INTRO_KEY}","1")}catch(e){}setTimeout(function(){c.remove("intro-on","intro-exit")},1100)};setTimeout(end,2600);addEventListener("keydown",function(e){if(e.key==="Escape")end()});addEventListener("click",function(e){if(e.target&&e.target.id==="intro-skip")end()})}catch(e){c.remove("intro-on")}})()`;
