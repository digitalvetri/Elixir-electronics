"use client";

import { useEffect, useRef, useState } from "react";

export interface ChapterLink {
  id: string;
  label: string;
}

const BARS = 60 + 44; // header + this strip

/**
 * Sticky chapter strip under the header, in the manner of a product page:
 * plain chapter names, the one in view marked by an amber hairline. On phones
 * the row scrolls sideways and keeps the current chapter in view.
 */
export function ChapterNav({ chapters }: { chapters: ChapterLink[] }) {
  const [active, setActive] = useState(chapters[0]?.id ?? "");
  const row = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const els = chapters.map((c) => document.getElementById(c.id)).filter((e): e is HTMLElement => Boolean(e));
    if (!els.length) return;
    const onScroll = () => {
      const line = window.innerHeight * 0.4;
      let cur = els[0]!.id;
      for (const el of els) {
        if (el.getBoundingClientRect().top <= line) cur = el.id;
      }
      setActive((p) => (p === cur ? p : cur));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [chapters]);

  // Keep the current chapter visible when the row scrolls sideways on phones.
  useEffect(() => {
    const el = row.current?.querySelector<HTMLElement>(`[data-id="${active}"]`);
    if (!el || !row.current) return;
    const r = row.current;
    const left = el.offsetLeft - (r.clientWidth - el.offsetWidth) / 2;
    r.scrollTo({ left, behavior: "smooth" });
  }, [active]);

  const go = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - BARS;
    window.scrollTo({ top, behavior: "smooth" });
  };

  return (
    <div className="glass sticky top-[60px] z-40 border-b border-line">
      <div className="container-x">
        <ol
          ref={row}
          className="no-scrollbar -mx-5 flex h-11 items-stretch gap-6 overflow-x-auto px-5 sm:mx-0 sm:gap-8 sm:px-0 md:justify-center"
          aria-label="Chapters"
        >
          {chapters.map((c) => {
            const on = c.id === active;
            return (
              <li key={c.id} data-id={c.id} className="relative flex shrink-0 items-center">
                <button
                  type="button"
                  onClick={() => go(c.id)}
                  aria-current={on ? "true" : undefined}
                  className={`whitespace-nowrap text-[13px] font-medium transition-colors duration-200 ${on ? "text-white" : "text-mist-2 hover:text-white"}`}
                >
                  {c.label}
                </button>
                <span
                  aria-hidden
                  className={`absolute inset-x-0 bottom-0 h-px bg-beacon transition-opacity duration-300 ${on ? "opacity-100" : "opacity-0"}`}
                />
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
