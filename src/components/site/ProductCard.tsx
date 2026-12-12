import Link from "next/link";
import type { Product } from "@/data/catalog";
import { getMedia } from "@/data/media";
import { DeviceGlyph } from "./DeviceGlyph";
import { ProductPhoto } from "./ProductPhoto";

export function ProductCard({ p }: { p: Product }) {
  const media = getMedia(p.slug);
  return (
    <Link
      href={`/products/${p.category}/${p.slug}`}
      className="group flex flex-col overflow-hidden rounded-lg border border-line bg-white transition-colors hover:border-navy"
    >
      {media ? (
        <ProductPhoto
          media={media}
          alt={`${p.brand} ${p.name}`}
          className="h-52 border-b border-line"
          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
        />
      ) : (
        <div className="flex h-52 items-center justify-center border-b border-line bg-paper text-navy">
          <DeviceGlyph model={p.model} className="size-16" />
        </div>
      )}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-4">
          <span className="text-xs text-steel">
            {media?.substitute && media.officialName
              ? `Supplied as ${media.officialName}`
              : p.brand}
          </span>
          <span className="rounded-full border border-line px-2.5 py-0.5 text-xs text-steel">
            {p.brand}
          </span>
        </div>
        <h3 className="mt-3 text-lg font-semibold tracking-tight">{p.name}</h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-steel">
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
        <span className="mt-5 text-sm font-medium text-navy group-hover:underline">
          View and request a quote
        </span>
      </div>
    </Link>
  );
}
