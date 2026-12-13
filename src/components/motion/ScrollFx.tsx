"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * Two scroll effects for the whole site:
 * a thin progress line along the top of the window, and cards and tiles
 * that rise into view one after another as their row scrolls in.
 */
export function ScrollFx() {
  const bar = useRef<HTMLDivElement>(null);
  const path = usePathname();

  // Progress line
  useEffect(() => {
    let frame = 0;
    const paint = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
    };
    const on = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    paint();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [path]);

  // Staggered cards
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = Array.from(document.querySelectorAll<HTMLElement>("main .card, main .tiles > li")).filter(
      (el) => !el.closest("[data-reveal]") && !el.hasAttribute("data-rise"),
    );
    const io = new IntersectionObserver(
      (entries) => {
        // Cards entering together get delays in reading order
        const shown = entries.filter((e) => e.isIntersecting).map((e) => e.target as HTMLElement);
        shown.forEach((el, i) => {
          el.style.setProperty("--rd", `${Math.min(i, 5) * 80}ms`);
          el.setAttribute("data-rise", "in");
          io.unobserve(el);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    for (const el of items) {
      el.setAttribute("data-rise", "");
      io.observe(el);
    }
    return () => {
      io.disconnect();
      // Leave nothing hidden behind: a card still waiting goes back to plain, so a re-run can pick it up again
      for (const el of items) if (el.getAttribute("data-rise") === "") el.removeAttribute("data-rise");
    };
  }, [path]);

  return <div ref={bar} className="scroll-line" aria-hidden />;
}
