import Link from "next/link";
import type { Product } from "@/data/catalog";
import { DeviceGlyph } from "./DeviceGlyph";

export function ProductCard({ p }: { p: Product }) {
  return (
    <Link
      href={`/products/${p.category}/${p.slug}`}
      className="group flex flex-col rounded-lg border border-line bg-white p-5 transition-colors hover:border-navy"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="text-navy">
          <DeviceGlyph model={p.model} className="size-11" />
        </div>
        <span className="rounded-full border border-line px-2.5 py-0.5 text-xs text-steel">{p.brand}</span>
      </div>
      <h3 className="mt-5 text-lg font-semibold tracking-tight">{p.name}</h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-steel">{p.summary}</p>
      <ul className="mt-4 space-y-1 text-sm">
        {p.highlights.slice(0, 2).map((h) => (
          <li key={h} className="flex gap-2">
            <span className="mt-2 inline-block size-1 shrink-0 rounded-full bg-beacon" aria-hidden />
            <span>{h}</span>
          </li>
        ))}
      </ul>
      <span className="mt-5 text-sm font-medium text-navy group-hover:underline">View and request a quote</span>
    </Link>
  );
}
