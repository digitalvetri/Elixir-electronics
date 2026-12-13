"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { getProduct } from "@/data/catalog";
import { site, whatsappLink } from "@/lib/site";

const KEY = "elixir-enquiry";
const EMPTY: string[] = [];
let cache: string[] | null = null;
const listeners = new Set<() => void>();

function read(): string[] {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    cache = raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    cache = [];
  }
  return cache;
}
function write(next: string[]) {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable: keep in memory */
  }
  listeners.forEach((l) => l());
}
function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

interface EnquiryCtx {
  items: string[];
  add: (slug: string) => void;
  remove: (slug: string) => void;
  clear: () => void;
  has: (slug: string) => boolean;
  whatsappUrl: string;
  /** False during server render and hydration, true once the stored list is in use. */
  ready: boolean;
}

const Ctx = createContext<EnquiryCtx | null>(null);

/** Client-side "ask for a quote" list persisted in localStorage. */
export function EnquiryProvider({ children }: { children: ReactNode }) {
  const items = useSyncExternalStore(subscribe, read, () => EMPTY);
  const ready = useSyncExternalStore(subscribe, () => true, () => false);

  const add = useCallback((slug: string) => {
    const cur = read();
    if (!cur.includes(slug)) write([...cur, slug]);
  }, []);
  const remove = useCallback((slug: string) => write(read().filter((x) => x !== slug)), []);
  const clear = useCallback(() => write([]), []);
  const has = useCallback((slug: string) => items.includes(slug), [items]);

  const whatsappUrl = useMemo(() => {
    const names = items
      .map((s) => getProduct(s))
      .filter((p): p is NonNullable<typeof p> => Boolean(p))
      .map((p) => `• ${p.brand} ${p.name}`);
    const msg = names.length
      ? `Hello ${site.name}, I would like a quote for:\n${names.join("\n")}\n\nSite type: \nNumber of users/doors: \nLocation: `
      : `Hello ${site.name}, I would like to discuss a security system for my site.`;
    return whatsappLink(msg);
  }, [items]);

  const value = useMemo(() => ({ items, add, remove, clear, has, whatsappUrl, ready }), [items, add, remove, clear, has, whatsappUrl, ready]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useEnquiry() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useEnquiry outside EnquiryProvider");
  return c;
}

export function AddToEnquiry({ slug, className = "" }: { slug: string; className?: string }) {
  const { add, remove, has, ready } = useEnquiry();
  const inList = ready && has(slug);
  return (
    <button
      type="button"
      onClick={() => (inList ? remove(slug) : add(slug))}
      aria-pressed={inList}
      className={`btn enq inline-flex h-11 items-center justify-center gap-2 rounded-full border px-4 text-sm font-medium ${
        inList ? "border-mist bg-mist text-ink hover:bg-white" : "border-line-strong text-mist hover:border-white hover:bg-white/5"
      } ${className}`}
    >
      {inList ? (
        <>
          <svg key="in" viewBox="0 0 16 16" className="ic-check size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M3.5 8.5 6.5 11.5 12.5 4.5" pathLength={1} />
          </svg>
          In your quote list
        </>
      ) : (
        <>
          <svg key="out" viewBox="0 0 16 16" className="ic-plus size-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
            <path d="M8 3v10M3 8h10" />
          </svg>
          Add to quote list
        </>
      )}
    </button>
  );
}
