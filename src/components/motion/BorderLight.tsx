"use client";

import { useEffect } from "react";

/**
 * Gives the card under the mouse the pointer position (--mx, --my), which its
 * border light in globals.css is centred on. Mouse only; nothing moves.
 */
export function BorderLight() {
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let el: HTMLElement | null = null;
    let x = 0;
    let y = 0;
    let frame = 0;
    const paint = () => {
      frame = 0;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${Math.round(x - r.left)}px`);
      el.style.setProperty("--my", `${Math.round(y - r.top)}px`);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      el = e.target instanceof Element ? (e.target.closest(".card, .tiles a") as HTMLElement | null) : null;
      x = e.clientX;
      y = e.clientY;
      if (el && !frame) frame = requestAnimationFrame(paint);
    };
    document.addEventListener("pointermove", move, { passive: true });
    return () => {
      document.removeEventListener("pointermove", move);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
  return null;
}
