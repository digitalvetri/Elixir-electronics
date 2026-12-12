"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Counts from 0 to `to` once in view. Formats with the user's locale and keeps
 * any prefix or suffix static, so "≤ 0.5 s" and "10,000" both work.
 */
export function CountUp({ to, decimals = 0, prefix = "", suffix = "", duration = 1400, className = "" }: { to: number; decimals?: number; prefix?: string; suffix?: string; duration?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [v, setV] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        if (reduced) {
          setV(to);
          return;
        }
        const t0 = performance.now();
        const step = (t: number) => {
          const u = Math.min(1, (t - t0) / duration);
          const e = 1 - Math.pow(1 - u, 3);
          setV(to * e);
          if (u < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [to, duration]);
  const text = v.toLocaleString("en-IN", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}
      {text}
      {suffix}
    </span>
  );
}
