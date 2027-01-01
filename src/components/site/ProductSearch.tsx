"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

export type SearchItem = { slug: string; name: string; category: string; range: string; words: string };

/** Find a product by model name or range across the whole catalogue. Filters in the browser; nothing is sent anywhere. */
export function ProductSearch({ items }: { items: SearchItem[] }) {
  const [q, setQ] = useState("");
  const results = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length || q.trim().length < 2) return [];
    return items.filter((i) => words.every((w) => `${i.name} ${i.words}`.toLowerCase().includes(w))).slice(0, 24);
  }, [q, items]);
  const active = q.trim().length >= 2;

  return (
    <div className="mt-10">
      <label htmlFor="product-search" className="block text-sm font-medium">
        Search {items.length} products
      </label>
      <input
        id="product-search"
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Model name or type, for example X990 or boom barrier"
        autoComplete="off"
        className="mt-2 h-12 w-full max-w-xl rounded-full border border-line-strong bg-ink-2 px-5 text-[0.9375rem] outline-none focus:border-beacon"
      />
      {active && (
        <div className="mt-5" aria-live="polite">
          {results.length === 0 ? (
            <p className="text-sm text-mist-2">No product matches that. Try a shorter word, or browse the ranges below.</p>
          ) : (
            <ul className="grid gap-x-8 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((r) => (
                <li key={r.slug} className="border-b border-line">
                  <Link href={`/products/${r.category}/${r.slug}`} className="flex items-baseline justify-between gap-4 py-2.5 hover:text-beacon">
                    <span className="font-medium">{r.name}</span>
                    <span className="shrink-0 text-xs text-mist-2">{r.range}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
