"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { WhatsAppIcon } from "@/components/site/Buttons";
import { useEnquiry } from "@/components/site/enquiry";

export interface ChapterLink {
  id: string;
  label: string;
}

/**
 * Sticky chapter navigator under the header, in the manner of a product page.
 * Highlights the chapter in view; on phones the current chapter is shown as a
 * pill that opens the full list.
 */
export function ChapterNav({ chapters }: { chapters: ChapterLink[] }) {
  const [active, setActive] = useState(chapters[0]?.id ?? "");
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const { whatsappUrl } = useEnquiry();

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

  const idx = Math.max(0, chapters.findIndex((c) => c.id === active));
  const go = (id: string) => {
    setOpen(false);
    const el = document.getElementById(id);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 112;
    window.scrollTo({ top, behavior: "smooth" });
  };

  return (
    <div ref={wrap} className="glass sticky top-16 z-40 border-b border-line">
      <div className="container-x flex h-12 items-center justify-between gap-4">
        {/* desktop: all chapters */}
        <ol className="hidden items-center gap-1 md:flex" aria-label="Chapters">
          {chapters.map((c, i) => (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => go(c.id)}
                aria-current={c.id === active ? "true" : undefined}
                className={`rounded-full px-3 py-1.5 text-[13px] transition-colors ${c.id === active ? "bg-white/10 text-white" : "text-mist-2 hover:text-white"}`}
              >
                <span className="mr-1.5 tabular-nums opacity-60">{i + 1}</span>
                {c.label}
              </button>
            </li>
          ))}
        </ol>
        {/* phone: current chapter pill */}
        <div className="relative md:hidden">
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            className="inline-flex h-8 items-center gap-2 rounded-full bg-white/10 pl-3 pr-2 text-[13px] text-white"
          >
            <span className="tabular-nums opacity-60">{idx + 1}</span>
            {chapters[idx]?.label}
            <svg viewBox="0 0 16 16" className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
              <path d="M4 6l4 4 4-4" />
            </svg>
          </button>
          {open && (
            <ol className="absolute left-0 top-10 z-50 min-w-56 rounded-lg border border-line bg-ink-2 p-1.5 shadow-lift">
              {chapters.map((c, i) => (
                <li key={c.id}>
                  <button type="button" onClick={() => go(c.id)} className={`flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm ${c.id === active ? "bg-white/10 text-white" : "text-mist-2"}`}>
                    <span className="w-4 tabular-nums opacity-60">{i + 1}</span>
                    {c.label}
                  </button>
                </li>
              ))}
            </ol>
          )}
        </div>
        <div className="flex items-center gap-2 sm:gap-4">
          <Link href="/products" className="hidden text-[13px] text-mist-2 hover:text-white sm:inline">
            Products
          </Link>
          <Link href="/solutions" className="hidden text-[13px] text-mist-2 hover:text-white sm:inline">
            Solutions
          </Link>
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-8 items-center gap-1.5 rounded-full bg-beacon px-3.5 text-[13px] font-semibold text-ink hover:bg-beacon-deep">
            <WhatsAppIcon className="size-3.5" /> Get a quote
          </a>
        </div>
      </div>
    </div>
  );
}
