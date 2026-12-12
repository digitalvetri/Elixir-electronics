import type { ProductMedia } from "@/data/media";
import { assetPath } from "@/data/media";

/**
 * Official manufacturer photo on a white card. The photos are small cutouts
 * (400 to 1250 px), so they are shown contained, never stretched.
 */
export function ProductPhoto({
  media,
  alt,
  className = "",
  sizes = "(min-width: 1024px) 33vw, 100vw",
  priority = false,
}: {
  media: ProductMedia;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  if (!media.image) return null;
  const pos = /\babsolute\b/.test(className) ? "" : "relative";
  return (
    <div className={`${pos} overflow-hidden bg-photo ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- static export, plain img keeps the base path logic in one place */}
      <img
        src={assetPath(media.image)}
        alt={alt}
        width={media.width}
        height={media.height}
        sizes={sizes}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        className="absolute inset-0 h-full w-full object-contain p-[8%] transition-transform duration-700 ease-out group-hover:scale-[1.04]"
      />
    </div>
  );
}
