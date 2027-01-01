import Link from "next/link";
import { getCategory, type Product } from "@/data/catalog";
import { getMedia } from "@/data/media";
import { DeviceGlyph } from "./DeviceGlyph";
import { ProductPhoto } from "./ProductPhoto";

export function ProductCard({ p }: { p: Product }) {
  const media = getMedia(p.slug);
  return (
    <Link
      href={`/products/${p.category}/${p.slug}`}
      className="card group flex h-full flex-col overflow-hidden"
    >
      {media ? (
        <ProductPhoto
          media={media}
          alt={p.name}
          className="h-52 rounded-t-lg"
          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
        />
      ) : (
        <div className="flex h-52 items-center justify-center border-b border-line bg-ink-3 text-mist-2">
          <DeviceGlyph model={p.model} className="size-16" />
        </div>
      )}
      <div className="flex flex-1 flex-col p-5">
        <span className="text-xs text-mist-2">{getCategory(p.category)?.short}</span>
        <h3 className="mt-2 text-lg font-semibold tracking-tight">{p.name}</h3>
        {/* Three lines for every summary and two points below, so cards in a row line up */}
        <p className="mt-2 line-clamp-3 min-h-[4.875em] text-sm leading-relaxed text-mist-2">{p.summary}</p>
        <ul className="mt-4 flex-1 space-y-1 text-sm">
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
        <span className="mt-5 block text-sm font-medium text-beacon">
          View and request a quote
        </span>
      </div>
    </Link>
  );
}
