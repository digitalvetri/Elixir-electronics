"use client";

import { useProgress } from "@react-three/drei";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import dynamic from "next/dynamic";
import { Fragment, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { scrollToY } from "@/components/motion/SmoothScroll";
import { assetPath } from "@/data/media";
import { beatAt, beatHolds, beats, eventsUpTo, range } from "./journey";
import { sound } from "./sound";
import { getVersion, journey, manualEvents, subscribe } from "./state";

const Scene = dynamic(() => import("./Scene"), { ssr: false });

const short = ["Arrive", "The site", "Cameras", "Access", "Fire", "Monitoring", "System"];

let webglCache: boolean | undefined;
/** Checked once: getSnapshot runs on every render, and each probe would cost a WebGL context. */
function webglAvailable() {
  if (webglCache === undefined) {
    try {
      const c = document.createElement("canvas");
      const gl = c.getContext("webgl2");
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
      className="pointer-events-auto inline-flex h-10 items-center gap-2 rounded-full border border-[#26241f]/15 bg-[#f3efe7]/85 px-4 text-[13px] font-medium text-[#26241f] backdrop-blur-md transition-colors hover:bg-[#f3efe7]"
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

/** The latest event from any device, the same feed the monitoring wall shows. */
function Ticker() {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    let key = "";
    const tick = () => {
      const list = eventsUpTo(journey.p, manualEvents());
      const e = list[list.length - 1];
      const k = `${list.length}|${getVersion()}`;
      if (k === key || !ref.current) return;
      key = k;
      ref.current.dataset.level = e?.level ?? "";
      ref.current.textContent = e ? `${e.time}   ${e.device}   ${e.text}` : "";
      ref.current.style.opacity = e ? "1" : "0";
    };
    gsap.ticker.add(tick);
    const off = subscribe(tick);
    return () => {
      gsap.ticker.remove(tick);
      off();
    };
  }, []);
  return (
    <p
      ref={ref}
      aria-live="polite"
      className="ticker whitespace-pre rounded-full bg-[#1b1a18]/80 px-4 py-2 text-[12px] font-medium tabular-nums text-[#ece6da] opacity-0 backdrop-blur-md transition-opacity duration-300 sm:text-[13px]"
    />
  );
}

export function Experience() {
  const root = useRef<HTMLElement>(null);
  const captions = useRef<(HTMLDivElement | null)[]>([]);
  const rail = useRef<(HTMLButtonElement | null)[]>([]);
  const hint = useRef<HTMLParagraphElement>(null);
  const [mounted, setMounted] = useState(false);
  const [active, setActive] = useState(false);
  const mobile = useMedia("(max-width: 767px), (pointer: coarse)");
  const fine = useMedia("(pointer: fine)");
  const reduced = useMedia("(prefers-reduced-motion: reduce)");
  const webgl = useSyncExternalStore(noop, webglAvailable, () => true);
  const env = { mobile, parallax: fine && !reduced, webgl };
  const { progress, active: loading } = useProgress();
  const ready = mounted && !loading && progress >= 100;

  // environment checks, sound preference, lazy mount and visibility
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
    journey.reduced = reduced;
  }, [reduced]);

  // scroll drives progress; the scrub smooths it, and the tween is reversible
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = root.current;
    if (!el) return;
    journey.p = 0;
    const tween = gsap.to(journey, {
      p: 1,
      ease: "none",
      scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? true : 0.9, invalidateOnRefresh: true },
    });
    let lastBeat = -1;
    const tick = () => {
      const p = journey.p;
      const b = beatAt(p);
      captions.current.forEach((c, i) => {
        if (!c) return;
        const start = beats[i]!.at;
        const end = beats[i + 1]?.at ?? 1.2;
        const fadeIn = i === 0 ? 1 : range(p, start + 0.004, start + 0.022);
        const fadeOut = 1 - range(p, end - 0.014, end + 0.002);
        const o = Math.min(fadeIn, fadeOut);
        c.style.opacity = String(o);
        c.style.transform = `translate3d(0, ${(1 - fadeIn) * 14 - (1 - fadeOut) * 10}px, 0)`;
        c.style.visibility = o < 0.01 ? "hidden" : "visible";
        c.toggleAttribute("data-on", o > 0.35);
      });
      if (b !== lastBeat) {
        lastBeat = b;
        rail.current.forEach((r, i) => r?.toggleAttribute("data-on", i === b));
      }
      if (hint.current) {
        const dev = document.body.dataset.device;
        const show = dev || (b >= 2 && b <= 5);
        hint.current.style.opacity = show ? "1" : "0";
        const text = dev ?? (env.mobile ? "Tap a device to test it" : "Click a device to test it");
        if (hint.current.textContent !== text) hint.current.textContent = text;
      }
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [env.mobile]);

  const go = (i: number) => {
    const el = root.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const span = el.offsetHeight - window.innerHeight;
    scrollToY(top + span * (i === 0 ? 0 : beatHolds[i]!), 2.4);
  };

  return (
    <section ref={root} aria-label="Walk through a connected office" className="experience relative bg-[#e6e1d7] text-[#26241f]">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* poster: shown while the scene loads, and kept when WebGL is not available */}
        <div
          className="absolute inset-0 bg-cover bg-center transition-opacity duration-700"
          style={{ backgroundImage: `url(${assetPath("/experience/poster.webp")})`, opacity: ready && env.webgl ? 0 : 1 }}
          aria-hidden
        />
        {mounted && env.webgl && <Scene active={active} mobile={env.mobile} parallax={env.parallax} />}

        {!ready && env.webgl && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-[#26241f]/10" aria-hidden>
            <div className="h-full bg-[#8a6a48] transition-[width] duration-300" style={{ width: `${Math.max(4, progress)}%` }} />
          </div>
        )}

        {/* captions */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 top-[60px]">
          {beats.map((b, i) => {
            const Title = i === 0 ? "h1" : "h2";
            return (
              <div
                key={b.id}
                ref={(el) => void (captions.current[i] = el)}
                className="caption absolute bottom-[8.5rem] left-4 right-4 max-w-[30rem] rounded-[20px] bg-[#f1ede5]/85 p-5 backdrop-blur-md sm:bottom-24 sm:left-8 sm:right-auto sm:p-7 lg:left-12"
                style={{ opacity: i === 0 ? 1 : 0, visibility: i === 0 ? "visible" : "hidden" }}
              >
                <p className="text-[13px] font-medium text-[#7a5d3d]">{b.kicker}</p>
                <Title className="display mt-2 text-[1.75rem] leading-[1.05] font-semibold text-[#22201c] sm:text-[2.6rem]" aria-label={b.title} style={{ "--n": b.title.split(" ").length } as React.CSSProperties}>
                  {b.title.split(" ").map((w, k) => (
                    <Fragment key={k}>
                      <span className="w" style={{ "--i": k } as React.CSSProperties} aria-hidden>
                        {w}
                      </span>{" "}
                    </Fragment>
                  ))}
                </Title>
                <p className="line mt-3 text-[15px] leading-relaxed text-[#4a463f]">{b.line}</p>
              </div>
            );
          })}
        </div>

        {/* beat rail */}
        <nav aria-label="Journey" className="absolute right-4 top-1/2 hidden -translate-y-1/2 flex-col items-end gap-1 sm:flex lg:right-8">
          {short.map((label, i) => (
            <button
              key={label}
              ref={(el) => void (rail.current[i] = el)}
              type="button"
              onClick={() => go(i)}
              className="rail group flex h-8 items-center gap-3 text-[12px] font-medium text-[#26241f]/55 transition-colors hover:text-[#26241f] data-[on]:text-[#26241f]"
            >
              <span className="opacity-0 transition-opacity group-hover:opacity-100 group-data-[on]:opacity-100">{label}</span>
              <span className="block h-px w-4 bg-current transition-[width] group-data-[on]:w-8" />
            </button>
          ))}
        </nav>

        {/* bottom bar: live event, hint, sound */}
        <div className="pointer-events-none absolute inset-x-4 bottom-[5.25rem] flex sm:bottom-5 items-center justify-between gap-3 sm:inset-x-8 lg:inset-x-12">
          <div className="hidden min-w-0 sm:block">
            <Ticker />
          </div>
          <p ref={hint} className="text-[12px] font-medium text-[#26241f]/70 opacity-0 transition-opacity duration-300 sm:text-[13px]" />
          <SoundToggle />
        </div>
      </div>
    </section>
  );
}
