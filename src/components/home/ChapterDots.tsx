"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

type Dot = { id: string; label: string };

/** The dots down the right edge: one per chapter on the page, the current one lit. Pages without chapters show none. */
export function ChapterDots() {
  const [dots, setDots] = useState<Dot[]>([]);
  const [current, setCurrent] = useState("");
  const path = usePathname();

  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-dot]"));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the chapters are read from the page once it exists
    setDots(els.map((e) => ({ id: e.id, label: e.dataset.dot ?? "" })));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setCurrent(e.target.id);
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [path]);

  if (!dots.length) return null;
  return (
    <nav className="dots" aria-label="Chapters">
      {dots.map((d) => (
        <a key={d.id} href={`#${d.id}`} aria-current={current === d.id ? "true" : undefined} aria-label={d.label}>
          <span>{d.label}</span>
        </a>
      ))}
    </nav>
  );
}
