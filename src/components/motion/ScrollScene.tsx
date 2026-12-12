"use client";

import { useEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from "react";

type Mode = "through" | "pin" | "exit";

/**
 * Writes the element's scroll progress to the CSS variable --p once per frame,
 * without re-rendering React. Effects are then plain CSS transforms and
 * opacity driven by var(--p), so they track the scroll exactly and stay on the
 * compositor.
 *
 * through: 0 when the top meets the viewport bottom, 1 when the bottom leaves the top.
 * pin:     0 when the top reaches the viewport top, 1 when the bottom reaches the viewport bottom.
 * exit:    0 at rest at the top of the page, 1 once scrolled one element height.
 */
export function ScrollScene({
  as: Tag = "div",
  mode = "through",
  className,
  style,
  id,
  children,
  ...rest
}: {
  as?: ElementType;
  mode?: Mode;
  className?: string;
  style?: CSSProperties;
  id?: string;
  children: ReactNode;
  [data: `data-${string}`]: string | undefined;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.setProperty("--p", mode === "exit" ? "0" : mode === "pin" ? "1" : "0.3");
      return;
    }
    let raf = 0;
    const read = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p =
        mode === "pin" ? -r.top / Math.max(1, r.height - vh) : mode === "exit" ? -r.top / Math.max(1, r.height) : (vh - r.top) / (r.height + vh);
      el.style.setProperty("--p", Math.min(1, Math.max(0, p)).toFixed(4));
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [mode]);

  return (
    <Tag ref={ref} id={id} className={className} style={{ "--p": mode === "exit" ? 0 : mode === "pin" ? 0 : 0.3, ...style } as CSSProperties} {...rest}>
      {children}
    </Tag>
  );
}
