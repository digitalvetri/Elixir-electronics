"use client";

import gsap from "gsap";
import { useEffect, useRef } from "react";

const INTERACTIVE = "a, button, [role='button'], [role='tab'], summary, label, [data-cursor]";
const TEXT_FIELD = "input, textarea, select, [contenteditable='true']";

/**
 * Desktop pointer layer. A small ring follows the system cursor (which stays
 * visible, so clicking and selecting text work as usual), grows over things
 * that can be used, and shows a short label where an element asks for one
 * with data-cursor. Elements marked data-magnetic lean toward the pointer, and
 * cards (.card, data-glow) get the pointer position as --mx / --my for their
 * border light. Nothing here runs on touch screens or with reduced motion.
 */
export function Pointer() {
  const root = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const hoverable = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const el = root.current;
    const text = label.current;
    if (!el || !text) return;

    // border light follows the pointer on any mouse, even with reduced motion: it does not move anything
    let glowEl: HTMLElement | null = null;
    let gx = 0;
    let gy = 0;
    let glowFrame = 0;
    const paintGlow = () => {
      glowFrame = 0;
      if (!glowEl) return;
      const r = glowEl.getBoundingClientRect();
      glowEl.style.setProperty("--mx", `${(gx - r.left).toFixed(0)}px`);
      glowEl.style.setProperty("--my", `${(gy - r.top).toFixed(0)}px`);
    };

    const motion = hoverable.matches && !reduced.matches;
    document.documentElement.toggleAttribute("data-cursor-on", motion);

    const toX = gsap.quickTo(el, "x", { duration: 0.42, ease: "power3.out" });
    const toY = gsap.quickTo(el, "y", { duration: 0.42, ease: "power3.out" });
    const magnets = new WeakMap<HTMLElement, { x: (v: number) => void; y: (v: number) => void }>();
    let magnet: HTMLElement | null = null;
    let shown = false;

    const pull = (m: HTMLElement) => {
      let q = magnets.get(m);
      if (!q) {
        q = { x: gsap.quickTo(m, "x", { duration: 0.6, ease: "power3.out" }), y: gsap.quickTo(m, "y", { duration: 0.6, ease: "power3.out" }) };
        magnets.set(m, q);
      }
      return q;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      gx = e.clientX;
      gy = e.clientY;
      if (glowEl && !glowFrame) glowFrame = requestAnimationFrame(paintGlow);
      if (!motion) return;
      if (!shown) {
        shown = true;
        gsap.set(el, { x: gx, y: gy });
        el.dataset.shown = "";
      }
      let tx = gx;
      let ty = gy;
      if (magnet) {
        const r = magnet.getBoundingClientRect();
        // measure from where the element sits without its own lean
        const q = pull(magnet);
        const cx = r.left + r.width / 2 - (Number(gsap.getProperty(magnet, "x")) || 0);
        const cy = r.top + r.height / 2 - (Number(gsap.getProperty(magnet, "y")) || 0);
        const dx = gx - cx;
        const dy = gy - cy;
        const lim = Math.min(8, r.height * 0.18);
        q.x(Math.max(-lim, Math.min(lim, dx * 0.18)));
        q.y(Math.max(-lim, Math.min(lim, dy * 0.28)));
        // the ring is drawn toward the middle of the control
        tx = gx + (cx - gx) * 0.35;
        ty = gy + (cy - gy) * 0.35;
      }
      toX(tx);
      toY(ty);
    };

    const release = (m: HTMLElement | null) => {
      if (!m) return;
      const q = pull(m);
      q.x(0);
      q.y(0);
    };

    const onOver = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const t = e.target instanceof Element ? e.target : null;
      glowEl = (t?.closest("[data-glow], .btn-ghost, .card, .tiles a") as HTMLElement | null) ?? null;
      if (!motion) return;
      const m = (t?.closest("[data-magnetic]") as HTMLElement | null) ?? null;
      if (m !== magnet) {
        release(magnet);
        magnet = m;
      }
      const field = t?.closest(TEXT_FIELD);
      const hit = t?.closest(INTERACTIVE) as HTMLElement | null;
      const named = (t?.closest("[data-cursor]") as HTMLElement | null)?.dataset.cursor ?? "";
      el.dataset.state = field ? "text" : named ? "label" : hit ? "link" : "";
      if (named) text.textContent = named;
    };

    const onLeave = (e: PointerEvent) => {
      if (e.relatedTarget) return;
      shown = false;
      delete el.dataset.shown;
      release(magnet);
      magnet = null;
    };
    const onDown = () => el.toggleAttribute("data-down", true);
    const onUp = () => el.toggleAttribute("data-down", false);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    document.addEventListener("pointerout", onLeave, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerout", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      if (glowFrame) cancelAnimationFrame(glowFrame);
      release(magnet);
      document.documentElement.removeAttribute("data-cursor-on");
    };
  }, []);

  return (
    <div ref={root} className="cursor" aria-hidden>
      <span className="cursor-ring" />
      <span ref={label} className="cursor-label" />
    </div>
  );
}
