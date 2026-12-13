"use client";

import Link from "next/link";
import { useRef, useState, type PointerEvent } from "react";
import { Arrow } from "@/components/site/Buttons";
import { assetPath } from "@/data/media";

/** Starts fetching the 3D scene's code once a visitor shows intent. */
const warm = () => void import("./Stage");

/**
 * Points on the still, as a share of its width and height, with the figures
 * from the product page. `side` places the label on wide screens, `drop`
 * whether it hangs below the point (rather than above) on phones.
 */
const SPOTS = [
  { x: 50.8, y: 61, label: "Lens", value: "2.8 mm fixed, 4 MP", side: "right", drop: false },
  { x: 46.9, y: 66, label: "Night vision", value: "30 m infrared", side: "left", drop: false },
  { x: 62.5, y: 58, label: "Dome cover", value: "IK10 vandal-resistant", side: "right", drop: false },
  { x: 44, y: 31, label: "Housing", value: "IP67, PoE or 12 V DC", side: "left", drop: true },
] as const;

/**
 * The way into the camera exhibition: a still from the exhibition itself.
 * The camera answers the pointer: the view leans toward it, the lens catches
 * light and racks focus, and the marked points open their specifications.
 */
export function EnterPreview() {
  const [open, setOpen] = useState<number | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const via = useRef("");

  const lean = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !stage.current) return;
    const r = stage.current.getBoundingClientRect();
    stage.current.style.setProperty("--lx", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    stage.current.style.setProperty("--ly", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  };
  const settle = () => {
    stage.current?.style.setProperty("--lx", "0");
    stage.current?.style.setProperty("--ly", "0");
    setOpen(null);
  };

  return (
    <div className="lift-shadow group relative overflow-hidden rounded-[22px] border border-line bg-[#e6e1d7]">
      <div
        ref={stage}
        className="preview-stage relative overflow-hidden"
        data-cursor="Explore"
        onPointerMove={lean}
        onPointerEnter={warm}
        onPointerLeave={settle}
        onKeyDown={(e) => e.key === "Escape" && setOpen(null)}
      >
        <div className="preview-view">
          {/* eslint-disable-next-line @next/next/no-img-element -- static poster, already sized */}
          <img
            src={assetPath("/experience/preview.webp")}
            alt="ZKTeco 4 MP dome camera on a studio turntable"
            width={1600}
            height={1000}
            className="preview-drift aspect-[16/10] w-full object-cover"
            fetchPriority="high"
          />
          <span className="preview-lens" style={{ left: `${SPOTS[0].x}%`, top: `${SPOTS[0].y}%` }} aria-hidden />
        </div>
        {SPOTS.map((s, i) => (
          <div key={s.label} className="spot" data-side={s.side} data-drop={s.drop || undefined} data-open={open === i || undefined} style={{ left: `${s.x}%`, top: `${s.y}%` }}>
            <button
              type="button"
              className="spot-dot"
              data-cursor=""
              aria-expanded={open === i}
              aria-label={`${s.label}: ${s.value}`}
              onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(i)}
              onPointerDown={(e) => (via.current = e.pointerType)}
              // keyboard focus opens the label; a tap's focus waits for the tap itself
              onFocus={(e) => e.currentTarget.matches(":focus-visible") && setOpen(i)}
              onBlur={() => setOpen((o) => (o === i ? null : o))}
              onClick={() => setOpen((o) => (via.current === "mouse" ? i : o === i ? null : i))}
            />
            <span className="spot-line" aria-hidden />
            <span className="spot-panel" aria-hidden>
              <span className="block text-[11.5px] font-medium text-[#6a655c]">{s.label}</span>
              <span className="mt-0.5 block text-[13.5px] font-semibold leading-snug text-[#1d1b18]">{s.value}</span>
            </span>
          </div>
        ))}
      </div>

      <Link
        href="/experience"
        onPointerEnter={warm}
        onFocus={warm}
        onTouchStart={warm}
        data-cursor="Rotate"
        className="preview-bar flex items-center justify-between gap-4 bg-[#f1ede5] p-4 text-[#22201c] sm:absolute sm:inset-x-5 sm:bottom-5 sm:rounded-[16px] sm:bg-[#f1ede5]/88 sm:p-5 sm:backdrop-blur-md"
      >
        <span>
          <span className="block text-[15px] font-semibold sm:text-base">See the camera in 3D</span>
          <span className="mt-0.5 block text-[13px] text-[#4a463f]">The ZKTeco 4 MP dome camera, taken apart and put back together. Sound optional.</span>
        </span>
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[#22201c] text-[#f1ede5]" aria-hidden>
          <Arrow />
        </span>
      </Link>
    </div>
  );
}
