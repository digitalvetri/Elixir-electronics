import stage from "@/data/stage.json";
import { assetPath } from "@/data/media";

interface Shot {
  src: string;
  width: number;
  height: number;
}
const shots = stage as Record<string, { first: Shot; second?: Shot }>;

export const hasStage = (slug: string) => Boolean(shots[slug]);

/**
 * The manufacturer's own cut-out photo standing on a lit dark stage, with a
 * floor reflection. Inside a ScrollScene the product rises and settles with
 * the scroll and, where a second official angle exists, turns to it halfway.
 * Fills its parent; renders nothing when the product has no cut-out.
 */
export function ProductStage({ slug, alt, size = 0.56, turn = true, priority = false }: { slug: string; alt: string; size?: number; turn?: boolean; priority?: boolean }) {
  const s = shots[slug];
  if (!s) return null;
  const second = turn ? s.second : undefined;
  return (
    <div className="absolute inset-0 overflow-hidden" aria-label={alt} role="img">
      <div className="stage-light absolute inset-0" aria-hidden />
      <div className="stage-floor absolute inset-x-[12%] top-[74%] h-[14%]" aria-hidden />
      <div className="stage-move absolute inset-0">
        <Figure shot={s.first} size={size} className={second ? "stage-a" : ""} priority={priority} />
        {second && <Figure shot={second} size={size} className="stage-b" />}
      </div>
    </div>
  );
}

function Figure({ shot, size, className, priority = false }: { shot: Shot; size: number; className: string; priority?: boolean }) {
  const src = assetPath(shot.src);
  // Never upscale a small cut-out past its own pixels.
  const h = `min(${Math.round(size * 100)}%, ${shot.height}px)`;
  return (
    <div className={`absolute inset-x-0 top-0 flex h-[76%] items-end justify-center ${className}`}>
      <div className="relative max-w-[80%]" style={{ height: h, aspectRatio: `${shot.width} / ${shot.height}` }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- static export, base path handled by assetPath */}
        <img src={src} alt="" width={shot.width} height={shot.height} loading={priority ? "eager" : "lazy"} decoding="async" className="relative h-full w-full object-contain" />
        {/* eslint-disable-next-line @next/next/no-img-element -- mirrored copy for the floor reflection */}
        <img src={src} alt="" aria-hidden width={shot.width} height={shot.height} loading="lazy" decoding="async" className="stage-reflection absolute left-0 top-full h-full w-full object-contain" />
      </div>
    </div>
  );
}
