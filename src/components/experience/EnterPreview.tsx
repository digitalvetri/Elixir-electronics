"use client";

import Link from "next/link";
import { assetPath } from "@/data/media";

/** Starts fetching the 3D scene's code once a visitor shows intent. */
const warm = () => void import("./Scene");

/**
 * The way into the walk-through: the scene's own first frame, framed like a
 * window, opening the experience page.
 */
export function EnterPreview() {
  return (
    <Link
      href="/experience"
      onPointerEnter={warm}
      onFocus={warm}
      onTouchStart={warm}
      className="group relative block overflow-hidden rounded-[22px] border border-line bg-[#e6e1d7]"
      aria-label="Walk through a connected office"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- static poster, already sized */}
      <img
        src={assetPath("/experience/preview.webp")}
        alt="Cutaway of an office with a lobby, open workspace, meeting room, pantry and security room"
        width={1600}
        height={1000}
        className="aspect-[16/10] w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.035]"
        fetchPriority="high"
      />
      <div className="flex items-center justify-between gap-4 bg-[#f1ede5] p-4 text-[#22201c] sm:absolute sm:inset-x-5 sm:bottom-5 sm:rounded-[16px] sm:bg-[#f1ede5]/88 sm:p-5 sm:backdrop-blur-md">
        <div>
          <p className="text-[15px] font-semibold sm:text-base">Walk through a connected office</p>
          <p className="mt-0.5 text-[13px] text-[#4a463f]">Cameras, access, fire detection and monitoring, working together. About two minutes, sound optional.</p>
        </div>
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[#22201c] text-[#f1ede5] transition-transform duration-500 group-hover:translate-x-1" aria-hidden>
          <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 10h12m-5-5 5 5-5 5" />
          </svg>
        </span>
      </div>
    </Link>
  );
}
