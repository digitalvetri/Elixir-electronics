"use client";

import { useEffect, useRef } from "react";
import { assetPath } from "@/lib/asset";

/** Photo pixels (1160 × 590): the centre of the ball joint, and the lens. */
const PIVOT = { x: 894.4 / 1160, y: 231.8 / 590 };
const REST = Math.atan2(325 - 231.8, 145 - 894.4);

/**
 * The bullet camera on the hero disc. Its body turns on the ball joint to
 * follow the pointer, rolls over when it faces right so it never hangs upside
 * down, and settles back when left alone.
 */
export function OrbCamera() {
  const root = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const state = { a: REST, roll: 1, side: 1, target: REST, at: -1e9 };
    let frame = 0;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const px = r.left + r.width * PIVOT.x;
      const py = r.top + r.height * PIVOT.y;
      if (Math.hypot(e.clientX - px, e.clientY - py) < r.width * 0.12) return;
      state.target = Math.atan2(e.clientY - py, e.clientX - px);
      state.at = performance.now();
    };
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const idle = now - state.at > 2600;
      const goal = idle ? REST + Math.sin(now / 1700) * 0.07 : state.target;
      const d = goal - state.a;
      state.a += Math.atan2(Math.sin(d), Math.cos(d)) * 0.07;
      const c = Math.cos(state.a);
      if (c > 0.15) state.side = -1;
      else if (c < -0.15) state.side = 1;
      state.roll += (state.side - state.roll) * 0.16;
      if (body.current) body.current.style.transform = `rotate(${state.a}rad) scaleY(${state.roll}) rotate(${-REST}rad)`;
    };
    frame = requestAnimationFrame(tick);
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
    };
  }, []);

  return (
    <div ref={root} className="orb-cam">
      {/* eslint-disable-next-line @next/next/no-img-element -- static export; the wall flange */}
      <img src={assetPath("/hero/bl-mount.webp")} width={1160} height={590} alt="" draggable={false} />
      <div ref={body} className="orb-cam-body">
        {/* eslint-disable-next-line @next/next/no-img-element -- static export; the camera body */}
        <img src={assetPath("/hero/bl-body.webp")} width={1160} height={590} alt="" fetchPriority="high" draggable={false} />
      </div>
    </div>
  );
}
