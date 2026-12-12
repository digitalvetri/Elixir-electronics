"use client";

import { useEffect, useRef, type ElementType, type ReactNode } from "react";

type Props = {
  children: ReactNode;
  /** Element to render. */
  as?: ElementType;
  className?: string;
  /** Delay in ms, applied through the --d custom property. */
  delay?: number;
  id?: string;
  style?: React.CSSProperties;
};

/** Fades and lifts its content once it enters the viewport. */
export function Reveal({ children, as: Tag = "div", className = "", delay = 0, id, style }: Props) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            el.setAttribute("data-in", "");
            io.disconnect();
          }
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.05 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag ref={ref} id={id} data-reveal="" className={className} style={{ ...style, ["--d" as string]: `${delay}ms` }}>
      {children}
    </Tag>
  );
}

/**
 * Headline whose words rise into view one after another. Pass plain text;
 * line breaks in the text become real breaks.
 */
export function RevealText({ text, as: Tag = "h2", className = "", delay = 0 }: { text: string; as?: ElementType; className?: string; delay?: number }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            el.setAttribute("data-in", "");
            io.disconnect();
          }
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.1 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  let i = 0;
  const lines = text.split("\n");
  const n = lines.reduce((sum, l) => sum + l.split(" ").length, 0);
  return (
    <Tag ref={ref} className={className} style={{ ["--d" as string]: `${delay}ms`, ["--n" as string]: n }}>
      {lines.map((line, li) => (
        <span key={li} className="block">
          {line.split(" ").map((w, wi) => (
            <span key={wi} className="rt-w">
              <span className="rt-i" style={{ ["--i" as string]: i++ }}>
                {w}
              </span>
              {wi < line.split(" ").length - 1 ? " " : ""}
            </span>
          ))}
        </span>
      ))}
    </Tag>
  );
}
