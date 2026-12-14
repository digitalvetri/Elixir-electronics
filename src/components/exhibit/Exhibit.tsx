"use client";

import { useProgress } from "@react-three/drei";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { assetPath } from "@/data/media";
import { camera } from "./data";
import { sound } from "./sound";
import { drag, ex, manual, resetManual } from "./state";
import { range } from "./timeline";

const Stage = dynamic(() => import("./Stage"), { ssr: false });

let webglCache: boolean | undefined;
/** Checked once: getSnapshot runs on every render, and each probe would cost a WebGL context. */
function webglAvailable() {
  if (webglCache === undefined) {
    try {
      const gl = document.createElement("canvas").getContext("webgl2");
      webglCache = !!gl;
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      webglCache = false;
    }
  }
  return webglCache;
}
const noop = () => () => {};
function useMedia(query: string) {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

function SoundToggle() {
  const on = useSyncExternalStore(sound.subscribe, () => sound.enabled, () => false);
  return (
    <button
      type="button"
      onClick={() => void sound.set(!on)}
      aria-pressed={on}
      className="pointer-events-auto inline-flex h-10 items-center gap-2 rounded-full border border-current/15 px-4 text-[0.8125rem] font-medium backdrop-blur-md transition-colors"
    >
      <svg viewBox="0 0 20 20" className="size-4" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 8v4h3l4 3V5L6 8H3Z" />
        {on ? (
          <>
            <path d="M13 7.5a3.5 3.5 0 0 1 0 5" />
            <path d="M15.2 5.2a6.5 6.5 0 0 1 0 9.6" />
          </>
        ) : (
          <path d="m13.5 8 4 4m0-4-4 4" />
        )}
      </svg>
      {on ? "Sound on" : "Sound off"}
    </button>
  );
}

/**
 * The camera on its own: a pinned stage that scroll plays like a film. The
 * page adds only the product's name at the start, a progress line, the sound
 * switch and, at the end, the way to the product page and a quote.
 */
export function Exhibit() {
  const root = useRef<HTMLElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const outro = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [active, setActive] = useState(false);
  const mobile = useMedia("(max-width: 767px), (pointer: coarse)");
  const fine = useMedia("(pointer: fine)");
  const reduced = useMedia("(prefers-reduced-motion: reduce)");
  const webgl = useSyncExternalStore(noop, webglAvailable, () => true);
  const { progress, active: loading } = useProgress();
  const ready = mounted && !loading && progress >= 100;

  useEffect(() => {
    sound.init();
    const el = root.current;
    if (!el) return;
    const near = new IntersectionObserver(([e]) => e?.isIntersecting && setMounted(true), { rootMargin: "100% 0px" });
    const seen = new IntersectionObserver(([e]) => {
      const on = !!e?.isIntersecting;
      setActive(on);
      sound.ambient(on);
    });
    near.observe(el);
    seen.observe(el);
    return () => {
      near.disconnect();
      seen.disconnect();
      sound.ambient(false);
    };
  }, []);

  useEffect(() => {
    ex.reduced = reduced;
    ex.mobile = mobile;
  }, [reduced, mobile]);

  // scroll drives progress; the scrub smooths it and plays back in reverse
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = root.current;
    if (!el) return;
    ex.p = 0;
    const tween = gsap.to(ex, {
      p: 1,
      ease: "none",
      scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? true : 1.1, invalidateOnRefresh: true },
    });
    const show = (node: HTMLElement | null, o: number) => {
      if (!node) return;
      node.style.opacity = o.toFixed(3);
      node.style.visibility = o < 0.01 ? "hidden" : "visible";
      node.style.pointerEvents = o > 0.5 ? "auto" : "none";
    };
    const tick = () => {
      const t = ex.p;
      show(intro.current, 1 - range(t, 0.02, 0.05));
      show(outro.current, range(t, 0.93, 0.965));
      if (bar.current) bar.current.style.transform = `scaleX(${t.toFixed(4)})`;
      // the studio is dark during the night pass: switch the page chrome to light ink
      el.toggleAttribute("data-dark", t > 0.745 && t < 0.875);
      // a zoom held by click lets go once the visitor scrolls on
      if (manual.zoom && Math.abs(t - manual.at) > 0.035) resetManual();
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, []);

  // drag sideways to turn the camera; vertical movement still scrolls the page
  useEffect(() => {
    const el = root.current?.querySelector<HTMLElement>("[data-stage]");
    if (!el) return;
    let x0 = 0;
    let id = -1;
    const down = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest("button,a")) return;
      id = e.pointerId;
      x0 = e.clientX;
      drag.active = true;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      drag.yaw = Math.max(-2.6, Math.min(2.6, drag.yaw + (e.clientX - x0) * 0.009));
      x0 = e.clientX;
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      id = -1;
      drag.active = false;
    };
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, []);

  return (
    <section ref={root} aria-label={camera.name} className="exhibit relative bg-[#d3e6e9]">
      <div data-stage className="sticky top-0 h-[100svh] touch-pan-y overflow-hidden">
        {/* poster: shown while the stage loads, and kept when WebGL is not available */}
        <div
          className="absolute inset-0 bg-cover bg-center transition-opacity duration-700"
          style={{ backgroundImage: `url(${assetPath("/experience/poster.webp")})`, opacity: ready && webgl ? 0 : 1 }}
          aria-hidden
        />
        {mounted && webgl && <Stage active={active} mobile={mobile} parallax={fine && !reduced} />}
        {!ready && webgl && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-[#062a33]/10" aria-hidden>
            <div className="h-full bg-[#0e5b6b] transition-[width] duration-300" style={{ width: `${Math.max(4, progress)}%` }} />
          </div>
        )}

        {/* opening: the name, then scroll takes over */}
        <div ref={intro} className="ink pointer-events-none absolute inset-x-0 bottom-36 flex flex-col items-center px-6 text-center sm:bottom-16">
          <p className="text-[0.8125rem] font-medium opacity-70">{camera.model}</p>
          <h1 className="display mt-1 text-balance text-[1.6rem] font-semibold leading-tight sm:text-[2.4rem]">{camera.name}</h1>
          <span className="scroll-cue mt-6 block h-10 w-px bg-current opacity-50" aria-hidden />
        </div>

        {/* close: where to go next */}
        <div
          ref={outro}
          className="ink absolute inset-x-6 bottom-32 sm:bottom-auto sm:left-12 sm:right-auto sm:top-1/2 sm:max-w-sm sm:-translate-y-1/2 lg:left-20"
          style={{ opacity: 0, visibility: "hidden" }}
        >
          <p className="text-[0.8125rem] font-medium opacity-70">{camera.model}</p>
          <h2 className="display mt-1 text-[1.9rem] font-semibold leading-[1.05] sm:text-[2.8rem]">{camera.name}</h2>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={camera.href} className="inline-flex h-11 items-center rounded-full bg-[#0e5b6b] px-5 text-[0.875rem] font-medium text-[#ffffff] transition-colors hover:bg-[#062a33]">
              See the camera
            </Link>
            <Link href="/quote" className="inline-flex h-11 items-center rounded-full border border-[#062a33]/25 px-5 text-[0.875rem] font-medium text-[#062a33] transition-colors hover:bg-[#062a33]/5">
              Get a quote
            </Link>
          </div>
        </div>

        {/* scroll progress and sound */}
        <div className="ink pointer-events-none absolute inset-x-4 bottom-[5.25rem] flex items-center justify-end gap-4 sm:inset-x-8 sm:bottom-5 lg:inset-x-12">
          <div className="h-px flex-1 bg-current/15" aria-hidden>
            <div ref={bar} className="h-full origin-left scale-x-0 bg-current/60" />
          </div>
          <SoundToggle />
        </div>
      </div>
    </section>
  );
}
