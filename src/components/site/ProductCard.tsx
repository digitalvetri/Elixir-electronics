import Link from "next/link";
import type { Product } from "@/data/catalog";
import { getMedia } from "@/data/media";
import { Arrow } from "./Buttons";
import { DeviceGlyph } from "./DeviceGlyph";
import { ProductPhoto } from "./ProductPhoto";

export function ProductCard({ p }: { p: Product }) {
  const media = getMedia(p.slug);
  return (
    <Link
      href={`/products/${p.category}/${p.slug}`}
      data-cursor="View"
      className="card group flex flex-col overflow-hidden"
    >
      <div className="relative overflow-hidden rounded-t-lg">
        {media ? (
          <ProductPhoto
            media={media}
            alt={`${p.brand} ${p.name}`}
            className="h-52 rounded-t-lg"
            sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
          />
        ) : (
          <div className="flex h-52 items-center justify-center border-b border-line bg-ink-3 text-mist-2">
            <DeviceGlyph model={p.model} className="size-16" />
          </div>
        )}
        {p.highlights[2] && <span className="card-peek">{p.highlights[2]}</span>}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-4">
          <span className="text-xs text-mist-2">
            {media?.substitute && media.officialName
              ? `Supplied as ${media.officialName}`
              : p.brand}
          </span>
          <span className="rounded-full border border-line px-2.5 py-0.5 text-xs text-mist-2">
            {p.brand}
          </span>
        </div>
        <h3 className="mt-3 text-lg font-semibold tracking-tight">{p.name}</h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-mist-2">
          {p.summary}
        </p>
        <ul className="mt-4 space-y-1 text-sm">
          {p.highlights.slice(0, 2).map((h) => (
            <li key={h} className="flex gap-2">
              <span
                className="mt-2 inline-block size-1 shrink-0 rounded-full bg-beacon"
                aria-hidden
              />
              <span>{h}</span>
            </li>
          ))}
        </ul>
        <span className="card-cta mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-beacon">
          View and request a quote
          <Arrow className="size-3.5" />
        </span>
      </div>
    </Link>
  );
}
