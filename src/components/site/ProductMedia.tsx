"use client";

import { useState } from "react";
import type { DeviceModel } from "@/data/ranges";
import type { ProductMedia as Media } from "@/data/media";
import { assetPath } from "@/lib/asset";
import { LazyProductViewer } from "@/components/three/lazy";
import { ProductPhoto } from "./ProductPhoto";

/**
 * Product hero media: the official photo first, the interactive 3D model as a
 * second view. Thumbnails switch between photo angles and the model.
 */
export function ProductMediaGallery({ media, model, name, show3d = true }: { media?: Media; model: DeviceModel; name: string; show3d?: boolean }) {
  const views: { id: string; label: string; src?: string }[] = [];
  if (media?.image) views.push({ id: "photo", label: "Photo", src: media.image });
  if (media?.image2) views.push({ id: "photo2", label: "Second angle", src: media.image2 });
  if (show3d || views.length === 0) views.push({ id: "3d", label: "3D view" });
  const [active, setActive] = useState(views[0]!.id);
  const current = views.find((v) => v.id === active) ?? views[0]!;

  return (
    <div className="lg:sticky lg:top-24">
      <div className={`relative h-[70vw] min-h-[20rem] overflow-hidden rounded-xl border border-line lg:h-[35rem] ${current.id === "3d" ? "bg-ink-2" : "bg-photo"}`}>
        {current.id === "3d" ? (
          <>
            <LazyProductViewer model={model} className="absolute inset-0" />
            <p className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-ink/70 px-3 py-1 text-xs text-mist-2 backdrop-blur">
              Drag to rotate. Illustrative model, not to scale.
            </p>
          </>
        ) : (
          <ProductPhoto media={{ ...media!, image: current.src ?? media!.image }} alt={`${name}, product photo`} className="absolute inset-0" sizes="(min-width: 1024px) 58vw, 100vw" priority />
        )}
      </div>
      {views.length > 1 && (
        <div className="mt-3 flex gap-2" role="tablist" aria-label="Product views">
          {views.map((v) => (
            <button
              key={v.id}
              role="tab"
              aria-selected={v.id === active}
              onClick={() => setActive(v.id)}
              className={`relative size-16 overflow-hidden rounded-lg border text-[0.6875rem] font-medium transition-colors ${v.src ? "bg-photo" : "bg-ink-2"} ${
                v.id === active ? "border-beacon" : "border-line hover:border-line-strong"
              }`}
            >
              {v.src ? (
                // eslint-disable-next-line @next/next/no-img-element -- static export thumbnail
                <img src={assetPath(v.src)} alt="" className="h-full w-full object-contain p-1.5" loading="lazy" />
              ) : (
                <span className="flex h-full w-full items-center justify-center text-mist">{v.label}</span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
