"use client";

import { useProgress } from "@react-three/drei";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Fragment, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { scrollToY } from "@/components/motion/SmoothScroll";
import { assetPath } from "@/data/media";
import { chapters } from "./data";
import { calloutDom } from "./dom";
import { fx } from "./rig";
import { sound } from "./sound";
import { drag, emit, ex, getVersion, manual, oneShot, resetManual, subscribe, toggled, trigger } from "./state";
import { N, captionOpacity, local, railT, range } from "./timeline";

const Stage = dynamic(() => import("./Stage"), { ssr: false });

/* ---------- environment ---------- */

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

/* ---------- small pieces ---------- */

function SoundToggle() {
  const on = useSyncExternalStore(sound.subscribe, () => sound.enabled, () => false);
  return (
    <button
      type="button"
      onClick={() => void sound.set(!on)}
      aria-pressed={on}
      className="pointer-events-auto inline-flex h-10 items-center gap-2 rounded-full border border-[#26241f]/15 bg-[#f3efe7]/88 px-4 text-[13px] font-medium text-[#26241f] backdrop-blur-md transition-colors hover:bg-[#f3efe7]"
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

/** Example 26-bit Wiegand frame: even parity, 8-bit facility code, 16-bit card number, odd parity. */
const FACILITY = 12;
const CARD = 34567;
const wiegand = (() => {
  const data = [...FACILITY.toString(2).padStart(8, "0"), ...CARD.toString(2).padStart(16, "0")].map(Number);
  const even = data.slice(0, 12).reduce((a, b) => a + b, 0) % 2;
  const odd = 1 - (data.slice(12).reduce((a, b) => a + b, 0) % 2);
  return [even, ...data, odd];
})();

function WiegandStrip({ refs }: { refs: React.RefObject<(HTMLSpanElement | null)[]> }) {
  return (
    <div className="rounded-[16px] bg-[#f3efe7]/90 p-4 text-[#26241f] backdrop-blur-md">
      <p className="text-[12px] font-medium text-[#6b5236]">26-bit Wiegand frame (example card)</p>
      <div className="mt-2 flex gap-[2px] sm:gap-[3px]" aria-hidden>
        {wiegand.map((b, k) => (
          <span
            key={k}
            ref={(el) => void (refs.current[k] = el)}
            className={`bit grid h-6 min-w-0 flex-1 place-items-center rounded-[3px] text-[9px] font-semibold tabular-nums sm:w-[13px] sm:flex-none ${k === 0 || k === 25 ? "bg-[#d9cdb8]" : k < 9 ? "bg-[#e6dccb]" : "bg-[#efe7da]"}`}
          >
            {b}
          </span>
        ))}
      </div>
      <div className="mt-1.5 flex justify-between text-[11px] text-[#6f6a60]">
        <span>parity</span>
        <span>facility {FACILITY}</span>
        <span>card {CARD.toLocaleString("en-IN")}</span>
        <span>parity</span>
      </div>
    </div>
  );
}

function SmokeMeter({ bar }: { bar: React.RefObject<HTMLDivElement | null> }) {
  return (
    <div className="w-[13rem] rounded-[16px] bg-[#f3efe7]/90 p-3.5 sm:w-[15rem] sm:p-4 text-[#26241f] backdrop-blur-md">
      <p className="text-[12px] font-medium text-[#6b5236]">Light reaching the sensor</p>
      <div className="relative mt-2 h-2 overflow-hidden rounded-full bg-[#d9d2c4]">
        <div ref={bar} className="h-full w-0 rounded-full bg-[#8a6a48]" />
        <span className="absolute inset-y-0 left-[55%] w-px bg-[#26241f]" aria-hidden />
      </div>
      <p className="mt-1.5 flex justify-between text-[11px] text-[#6f6a60]">
        <span>clean air</span>
        <span>alarm level</span>
      </p>
    </div>
  );
}

function Summary({ i }: { i: number }) {
  const c = chapters[i]!;
  const s = c.summary;
  return (
    <>
      <p className="text-[12px] font-medium text-[#7a5d3d]">{c.illustrative ? "Fire detection" : c.brand}</p>
      <h2 className="display mt-1 text-[1.5rem] font-semibold leading-[1.1] text-[#22201c] sm:text-[1.9rem]">{s.title}</h2>
      <ul className="mt-4 space-y-1.5 text-[14px] leading-snug text-[#3d3a34]">
        {s.benefits.map((b) => (
          <li key={b} className="flex gap-2.5">
            <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-[#8a6a48]" aria-hidden />
            {b}
          </li>
        ))}
      </ul>
      <p className="mt-4 text-[12px] font-medium text-[#7a5d3d]">Where it fits</p>
      <ul className="mt-1.5 flex flex-wrap gap-1.5">
        {s.applications.map((a) => (
          <li key={a} className="rounded-full border border-[#26241f]/12 px-2.5 py-0.5 text-[12px] text-[#3d3a34]">
            {a}
          </li>
        ))}
      </ul>
      {s.specs.length > 0 && (
        <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 border-t border-[#26241f]/10 text-[12.5px]">
          {s.specs.map(([k, v]) => (
            <Fragment key={k}>
              <dt className="border-b border-[#26241f]/8 py-1.5 text-[#6f6a60]">{k}</dt>
              <dd className="border-b border-[#26241f]/8 py-1.5 text-[#22201c]">{v}</dd>
            </Fragment>
          ))}
        </dl>
      )}
      {s.note && <p className="mt-4 text-[13px] leading-relaxed text-[#4a463f]">{s.note}</p>}
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px]">
        {s.href && (
          <Link href={s.href} className="pointer-events-auto font-medium text-[#22201c] underline decoration-[#8a6a48]/50 underline-offset-4 hover:decoration-[#8a6a48]">
            Photos and quote
          </Link>
        )}
        {!s.href && (
          <Link href="/contact" className="pointer-events-auto font-medium text-[#22201c] underline decoration-[#8a6a48]/50 underline-offset-4 hover:decoration-[#8a6a48]">
            Ask us about it
          </Link>
        )}
        {c.source && (
          <a href={c.source.url} target="_blank" rel="noopener noreferrer" className="pointer-events-auto text-[#6f6a60] hover:text-[#22201c]">
            Source: {c.source.label}
          </a>
        )}
      </div>
    </>
  );
}

/* ---------- the exhibition ---------- */

export function Exhibit() {
  const root = useRef<HTMLElement>(null);
  const captions = useRef<(HTMLDivElement | null)[]>([]);
  const summaries = useRef<(HTMLDivElement | null)[]>([]);
  const rail = useRef<(HTMLButtonElement | null)[]>([]);
  const controls = useRef<(HTMLButtonElement | null)[]>([]);
  const hint = useRef<HTMLParagraphElement>(null);
  const wiegandBox = useRef<HTMLDivElement>(null);
  const instruments = useRef<HTMLDivElement>(null);
  const bits = useRef<(HTMLSpanElement | null)[]>([]);
  const meterBox = useRef<HTMLDivElement>(null);
  const meterBar = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [active, setActive] = useState(false);
  const mobile = useMedia("(max-width: 767px), (pointer: coarse)");
  const fine = useMedia("(pointer: fine)");
  const reduced = useMedia("(prefers-reduced-motion: reduce)");
  const webgl = useSyncExternalStore(noop, webglAvailable, () => true);
  const version = useSyncExternalStore(subscribe, getVersion, () => 0);
  const { progress, active: loading } = useProgress();
  const ready = mounted && !loading && progress >= 100;

  const allControls = chapters.flatMap((c, i) => c.controls.map((k) => ({ ...k, chapter: i })));
  const allCallouts = chapters.flatMap((c) => c.callouts);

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

  // scroll drives progress; the scrub smooths it, and the tween is reversible
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = root.current;
    if (!el) return;
    ex.p = 0;
    const tween = gsap.to(ex, {
      p: 1,
      ease: "none",
      scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? true : 1, invalidateOnRefresh: true },
    });
    let lastI = -1;
    const tick = () => {
      const { i, t } = local(ex.p);
      const ch = chapters[i]!;
      if (i !== lastI) {
        lastI = i;
        resetManual();
        rail.current.forEach((r, k) => r?.toggleAttribute("data-on", k === i));
        el.toggleAttribute("data-dark", !!ch.dark);
      }
      // captions: five per chapter
      captions.current.forEach((c, n) => {
        if (!c) return;
        const ci = Math.floor(n / 5);
        const k = n % 5;
        const o = ci === i ? captionOpacity(k, t, i === 0) : 0;
        c.style.opacity = o.toFixed(3);
        c.style.transform = `translate3d(0, ${((1 - o) * 12).toFixed(1)}px, 0)`;
        c.style.visibility = o < 0.01 ? "hidden" : "visible";
        c.toggleAttribute("data-on", o > 0.35);
      });
      // closing summary
      summaries.current.forEach((s, n) => {
        if (!s) return;
        const o = n === i ? range(t, 0.848, 0.872) * (1 - range(t, 0.94, 0.956)) : 0;
        s.style.opacity = o.toFixed(3);
        s.style.transform = `translate3d(0, ${((1 - o) * 16).toFixed(1)}px, 0)`;
        s.style.visibility = o < 0.01 ? "hidden" : "visible";
        s.style.pointerEvents = o > 0.5 ? "auto" : "none";
      });
      // demo controls offered while they make sense
      let anyControl = false;
      controls.current.forEach((b, n) => {
        if (!b) return;
        const c = allControls[n]!;
        const on = c.chapter === i && t >= c.from && t <= c.to;
        anyControl ||= on;
        b.style.display = on ? "" : "none";
      });
      if (hint.current) {
        const show = (t > 0.08 && t < 0.3) || anyControl;
        hint.current.style.opacity = show ? "1" : "0";
        const text = anyControl ? (mobile ? "Or tap the product" : "Or click the product") : mobile ? "Swipe sideways on it to turn it" : "Drag the product to turn it";
        if (hint.current.textContent !== text) hint.current.textContent = text;
      }
      // Wiegand frame leaving the card reader
      if (wiegandBox.current) {
        const mm = i === 2 ? oneShot(manual.card, 2.8) : -1;
        const show = i === 2 && ((t > 0.675 && t < 0.835) || mm >= 0);
        const sent = mm >= 0 ? range(mm, 0.44, 0.75) : range(t, 0.7, 0.78);
        wiegandBox.current.style.opacity = show ? "1" : "0";
        wiegandBox.current.style.visibility = show ? "visible" : "hidden";
        const lit = Math.round(sent * 26);
        bits.current.forEach((b, k) => b?.toggleAttribute("data-on", k < lit));
      }
      // on phones the readouts sit just above whichever caption is showing
      if (mobile && instruments.current) {
        const cap = captions.current.find((c) => c && c.style.visibility === "visible" && +c.style.opacity > 0.5);
        if (cap) instruments.current.style.bottom = `${Math.round(window.innerHeight - cap.getBoundingClientRect().top + 10)}px`;
      }
      // light at the smoke detector's sensor
      if (meterBox.current) {
        const show = i === 3 && ((t > 0.5 && t < 0.84) || manual.smoke);
        meterBox.current.style.opacity = show ? "1" : "0";
        meterBox.current.style.visibility = show ? "visible" : "hidden";
        if (meterBar.current) meterBar.current.style.width = `${Math.min(100, fx.signal * 100).toFixed(1)}%`;
        meterBar.current?.toggleAttribute("data-alarm", fx.alarm > 0);
      }
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      tween.scrollTrigger?.kill();
      tween.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- controls list is static
  }, [mobile]);

  // drag sideways on the stage to turn the product; vertical movement still scrolls the page
  useEffect(() => {
    const el = root.current?.querySelector<HTMLElement>("[data-stage]");
    if (!el) return;
    let x0 = 0;
    let id = -1;
    const down = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest("button,a,[data-panel]")) return;
      id = e.pointerId;
      x0 = e.clientX;
      drag.active = true;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      drag.yaw += (e.clientX - x0) * 0.009;
      drag.yaw = Math.max(-2.6, Math.min(2.6, drag.yaw));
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

  const go = (i: number) => {
    const el = root.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const span = el.offsetHeight - window.innerHeight;
    scrollToY(top + span * ((i + (i === 0 ? 0 : railT)) / N), 2.4);
  };

  const press = (id: string) => {
    trigger(id);
    if (id === "zoom" && sound.enabled) sound.play("servo");
    if (id === "night" || id === "smoke") sound.play("tap");
    emit();
  };

  return (
    <section ref={root} aria-label="Product exhibition" className="exhibit relative bg-[#d9d6d0] text-[#26241f]">
      <div data-stage className="sticky top-0 h-[100svh] touch-pan-y overflow-hidden">
        {/* poster: shown while the stage loads, and kept when WebGL is not available */}
        <div
          className="absolute inset-0 bg-cover bg-center transition-opacity duration-700"
          style={{ backgroundImage: `url(${assetPath("/experience/poster.webp")})`, opacity: ready && webgl ? 0 : 1 }}
          aria-hidden
        />
        {mounted && webgl && <Stage active={active} mobile={mobile} parallax={fine && !reduced} />}
        {!ready && webgl && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-[#26241f]/10" aria-hidden>
            <div className="h-full bg-[#8a6a48] transition-[width] duration-300" style={{ width: `${Math.max(4, progress)}%` }} />
          </div>
        )}

        {/* callouts: label, leader line and dot, positioned by the render loop */}
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          {allCallouts.map((c) => (
            <div
              key={c.id}
              className="callout absolute inset-0"
              style={{ opacity: 0, visibility: "hidden" }}
              ref={(el) => {
                if (!el) return void calloutDom.delete(c.id);
                const path = el.querySelector("path");
                const dot = el.querySelector("circle");
                const label = el.querySelector<HTMLElement>("span");
                if (path && dot && label) calloutDom.set(c.id, { root: el, path, dot, label });
              }}
            >
              <svg className="absolute inset-0 h-full w-full overflow-visible">
                <path fill="none" strokeWidth="1" />
                <circle r="3.5" />
              </svg>
              <span className="absolute left-0 top-0 whitespace-nowrap rounded-full px-2.5 py-1 text-[12px] font-medium sm:text-[13px]">{c.text}</span>
            </div>
          ))}
        </div>

        {/* captions */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 top-[60px]">
          {chapters.map((ch, ci) =>
            ch.captions.map((b, k) => {
              const Title = ci === 0 && k === 0 ? "h1" : "h2";
              return (
                <div
                  key={`${ch.id}-${k}`}
                  ref={(el) => void (captions.current[ci * 5 + k] = el)}
                  className="caption absolute bottom-[8.75rem] left-4 right-4 max-w-[29rem] rounded-[20px] bg-[#f3efe7]/88 p-5 backdrop-blur-md sm:bottom-24 sm:left-8 sm:right-auto sm:p-7 lg:left-12"
                  style={{ opacity: ci === 0 && k === 0 ? 1 : 0, visibility: ci === 0 && k === 0 ? "visible" : "hidden" }}
                >
                  <p className="text-[13px] font-medium text-[#7a5d3d]">{b.kicker}</p>
                  <Title className="display mt-2 text-[1.6rem] font-semibold leading-[1.08] text-[#22201c] sm:text-[2.3rem]" aria-label={b.title} style={{ "--n": b.title.split(" ").length } as React.CSSProperties}>
                    {b.title.split(" ").map((w, n) => (
                      <Fragment key={n}>
                        <span className="w" style={{ "--i": n } as React.CSSProperties} aria-hidden>
                          {w}
                        </span>{" "}
                      </Fragment>
                    ))}
                  </Title>
                  <p className="line mt-3 text-[14px] leading-relaxed text-[#4a463f] sm:text-[15px]">{b.line}</p>
                </div>
              );
            }),
          )}
        </div>

        {/* closing summary: benefits, uses and specifications */}
        {chapters.map((c, i) => (
          <div
            key={c.id}
            ref={(el) => void (summaries.current[i] = el)}
            data-panel
            data-lenis-prevent
            className="summary absolute inset-x-3 bottom-[8.5rem] max-h-[52svh] overflow-y-auto rounded-[20px] bg-[#f3efe7]/94 p-5 backdrop-blur-md sm:inset-x-auto sm:bottom-auto sm:right-[13.5rem] sm:top-1/2 sm:max-h-[calc(100svh-9rem)] sm:w-[26rem] sm:-translate-y-1/2 sm:p-7"
            style={{ opacity: 0, visibility: "hidden" }}
          >
            <Summary i={i} />
          </div>
        ))}

        {/* beat rail */}
        <nav aria-label="Products" className="rail-nav absolute right-4 top-1/2 hidden -translate-y-1/2 flex-col items-end gap-1 sm:flex lg:right-8">
          {chapters.map((c, i) => (
            <button
              key={c.id}
              ref={(el) => void (rail.current[i] = el)}
              type="button"
              onClick={() => go(i)}
              className="rail group flex h-8 items-center gap-3 text-[12px] font-medium transition-colors"
            >
              <span className="opacity-0 transition-opacity group-hover:opacity-100 group-data-[on]:opacity-100">{c.rail}</span>
              <span className="block h-px w-4 bg-current transition-[width] group-data-[on]:w-8" />
            </button>
          ))}
        </nav>

        {/* instruments: what the demo is doing, in numbers */}
        <div ref={instruments} className="pointer-events-none absolute inset-x-4 bottom-[22rem] flex flex-col items-end gap-2 sm:inset-x-auto sm:bottom-24! sm:right-24 lg:right-28">
          <div ref={wiegandBox} className="w-full transition-opacity duration-300 sm:w-auto" style={{ opacity: 0, visibility: "hidden" }}>
            <WiegandStrip refs={bits} />
          </div>
          <div ref={meterBox} className="transition-opacity duration-300" style={{ opacity: 0, visibility: "hidden" }}>
            <SmokeMeter bar={meterBar} />
          </div>
        </div>

        {/* bottom bar: demo controls, hint, sound */}
        <div className="pointer-events-none absolute inset-x-4 bottom-[5.25rem] flex items-center justify-between gap-3 sm:inset-x-8 sm:bottom-5 lg:inset-x-12">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            {allControls.map((c, n) => (
              <button
                key={`${c.chapter}-${c.id}`}
                ref={(el) => void (controls.current[n] = el)}
                type="button"
                onClick={() => press(c.id)}
                aria-pressed={c.alt ? toggled(c.id) : undefined}
                data-v={version}
                className="pointer-events-auto inline-flex h-10 items-center gap-2 rounded-full bg-[#22201c] px-4 text-[13px] font-medium text-[#f3efe7] transition-colors hover:bg-[#3a362f]"
                style={{ display: "none" }}
              >
                <span className="size-1.5 rounded-full bg-[#d8b27e]" aria-hidden />
                {c.alt && toggled(c.id) ? c.alt : c.label}
              </button>
            ))}
            <p ref={hint} className="hint hidden text-[12px] font-medium opacity-0 transition-opacity duration-300 sm:block sm:text-[13px]" />
          </div>
          <SoundToggle />
        </div>
      </div>
    </section>
  );
}
