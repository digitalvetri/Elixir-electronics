"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { Arrow } from "@/components/site/Buttons";
import { assetPath } from "@/data/media";
import { site, whatsappLink } from "@/lib/site";

/** Frames rendered from the 3D camera exhibition, one per step of the scroll. */
const COUNT = 150;
/** desk: 1600 × 900, mob: 768 × 1366 */
type SetName = "desk" | "mob";
const frameUrl = (set: SetName, i: number) => assetPath(`/film/${set}/${String(i).padStart(3, "0")}.webp`);
/** Portrait screens get the portrait render. */
const PORTRAIT = "(max-aspect-ratio: 9/10)";

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ramp = (t: number, a: number, b: number) => clamp((t - a) / (b - a));

/** Text that rides over the film: [fade in from, fully in, fade out from, gone]. */
type Beat = { at: [number, number, number, number]; big: string; small: [string, string]; light?: boolean };
const BEATS: Beat[] = [
  { at: [0.115, 0.135, 0.225, 0.245], big: "4 MP.", small: ["2560 × 1440 picture.", "H.265+ keeps the recordings small."] },
  { at: [0.275, 0.29, 0.33, 0.345], big: "2.8 mm lens.", small: ["A wide view of the room", "from one corner."] },
  { at: [0.38, 0.4, 0.49, 0.51], big: "Built to take a hit.", small: ["IK10 vandal-resistant.", "IP67 weatherproof."] },
  { at: [0.585, 0.605, 0.715, 0.735], big: "Crossed the line? You’ll know.", small: ["Motion detection and", "line-crossing alerts."] },
  { at: [0.775, 0.79, 0.85, 0.865], big: "30 m in the dark.", small: ["Infrared night vision,", "built into the dome."], light: true },
];

/**
 * The opening of the home page: a film of the ZKTeco dome camera, played by
 * scrolling. Each step of the scroll draws one pre-rendered frame on a canvas.
 */
export function Film() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const beats = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = root.current;
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    if (!el || !cv || !ctx) return;

    const set: SetName = window.matchMedia(PORTRAIT).matches ? "mob" : "desk";
    const frames: (HTMLImageElement | null)[] = Array.from({ length: COUNT }, () => null);
    let target = 0;
    let drawn = -1;
    let alive = true;

    const draw = () => {
      // nearest frame that has arrived
      let img: HTMLImageElement | null = null;
      let idx = -1;
      for (let d = 0; d < COUNT && !img; d++) {
        for (const i of [target - d, target + d]) {
          const f = i >= 0 && i < COUNT ? frames[i] : null;
          if (f) {
            img = f;
            idx = i;
            break;
          }
        }
      }
      if (!img || idx === drawn) return;
      drawn = idx;
      const { width: W, height: H } = cv;
      const s = Math.max(W / img.naturalWidth, H / img.naturalHeight);
      const w = img.naturalWidth * s;
      const h = img.naturalHeight * s;
      ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
      cv.style.opacity = "1";
    };

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(cv.clientWidth * dpr);
      cv.height = Math.round(cv.clientHeight * dpr);
      drawn = -1;
      draw();
    };

    // load the first frame, then a coarse pass across the film, then the gaps
    const order: number[] = [];
    for (const step of [COUNT, 15, 5, 1]) for (let i = 0; i < COUNT; i += step) if (!order.includes(i)) order.push(i);
    let next = 0;
    const pump = () => {
      const i = order[next++];
      if (i === undefined || !alive) return;
      const img = new Image();
      img.decoding = "async";
      img.src = frameUrl(set, i);
      img
        .decode()
        .then(() => {
          if (!alive) return;
          frames[i] = img;
          drawn = -1;
          draw();
        })
        .catch(() => {})
        .finally(pump);
    };
    for (let k = 0; k < 6; k++) pump();

    const show = (node: HTMLElement | null, o: number, lift = 0) => {
      if (!node) return;
      node.style.opacity = o.toFixed(3);
      node.style.visibility = o < 0.01 ? "hidden" : "visible";
      node.style.transform = `translate3d(0, ${(lift * 24).toFixed(1)}px, 0)`;
    };
    const update = (t: number) => {
      target = Math.round(t * (COUNT - 1));
      draw();
      show(intro.current, 1 - ramp(t, 0.045, 0.075), -ramp(t, 0.045, 0.075));
      BEATS.forEach((b, k) => {
        const [a, b1, c, d] = b.at;
        const o = Math.min(ramp(t, a, b1), 1 - ramp(t, c, d));
        show(beats.current[k] ?? null, o, (1 - ramp(t, a, b1)) - ramp(t, c, d));
      });
      const c = ramp(t, 0.905, 0.94);
      show(card.current, c, 1 - c);
      if (card.current) card.current.style.pointerEvents = c > 0.5 ? "auto" : "none";
    };

    // the view leans a little toward the pointer, as if the visitor stepped to one side
    const lean = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches;
    const toX = gsap.quickTo(cv, "x", { duration: 1.2, ease: "power3.out" });
    const toY = gsap.quickTo(cv, "y", { duration: 1.2, ease: "power3.out" });
    const stage = cv.parentElement;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      toX(-(e.clientX / window.innerWidth - 0.5) * 16);
      toY(-(e.clientY / window.innerHeight - 0.5) * 10);
    };
    const onLeave = () => {
      toX(0);
      toY(0);
    };
    if (lean && stage) {
      gsap.set(cv, { scale: 1.02 });
      stage.addEventListener("pointermove", onMove, { passive: true });
      stage.addEventListener("pointerleave", onLeave);
    }

    const st = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: "bottom bottom",
      invalidateOnRefresh: true,
      onUpdate: (self) => update(self.progress),
    });
    size();
    update(st.progress);
    const ro = new ResizeObserver(size);
    ro.observe(cv);
    return () => {
      stage?.removeEventListener("pointermove", onMove);
      stage?.removeEventListener("pointerleave", onLeave);
      alive = false;
      ro.disconnect();
      st.kill();
    };
  }, []);

  return (
    <section ref={root} className="film relative" aria-label="The ZKTeco 4 MP dome camera">
      <div className="sticky top-0 h-svh overflow-hidden bg-[#d9d6d0] text-[#1d1b18]" data-cursor="Scroll">
        <picture>
          <source media={PORTRAIT} srcSet={frameUrl("mob", 0)} />
          <img src={frameUrl("desk", 0)} alt="" className="absolute inset-0 size-full object-cover" fetchPriority="high" />
        </picture>
        <canvas ref={canvas} className="absolute inset-0 size-full opacity-0" aria-hidden />

        {/* opening */}
        <div ref={intro} className="film-text absolute inset-x-0 bottom-0 top-[60px] flex flex-col justify-between px-6 pb-10 pt-6 sm:px-10 sm:pb-12 lg:px-16">
          <div className="flex justify-between gap-6 text-[13px] font-medium leading-snug sm:text-sm">
            <p className="max-w-[15rem]">ZKTeco and eSSL security systems, supplied and installed by one team.</p>
            <p className="text-right">Coimbatore,<br />since {site.foundedYear}.</p>
          </div>
          <div>
            <h1 className="film-big max-w-[11ch]">Every corner, covered.</h1>
            <p className="mt-6 flex items-center gap-3 text-[13px] font-medium opacity-70">
              <span className="scroll-cue inline-block h-px w-10 bg-current" aria-hidden />
              Scroll to play
            </p>
          </div>
        </div>

        {BEATS.map((b, k) => (
          <div
            key={b.big}
            ref={(n) => {
              beats.current[k] = n;
            }}
            className={`film-text absolute inset-x-0 bottom-0 top-[60px] flex flex-col justify-between px-6 pb-10 pt-6 sm:px-10 sm:pb-12 lg:px-16`}
            style={{ opacity: 0, visibility: "hidden", color: b.light ? "#f4f1ea" : undefined }}
          >
            <div className="flex justify-between gap-6 text-[13px] font-medium leading-snug sm:text-sm">
              <p>{b.small[0]}</p>
              <p className="text-right">{b.small[1]}</p>
            </div>
            <p className="film-big max-w-[12ch]">{b.big}</p>
          </div>
        ))}

        {/* close: the product and what to do next */}
        <div
          ref={card}
          className="absolute inset-x-4 bottom-24 rounded-[20px] bg-[#f4f1ea]/92 p-5 text-[#1d1b18] shadow-[0_30px_60px_-30px_rgb(0_0_0/0.45)] backdrop-blur-md sm:inset-x-auto sm:bottom-auto sm:left-10 sm:top-1/2 sm:w-[25rem] sm:-translate-y-1/2 sm:p-7 lg:left-16"
          style={{ opacity: 0, visibility: "hidden" }}
        >
          <p className="text-[13px] font-medium text-[#5a554c]">ZKTeco DL-854N28B-E3</p>
          <h2 className="mt-1 text-[1.75rem] font-semibold leading-[1.05] tracking-[-0.03em] sm:text-[2.2rem]">4 MP IP dome camera</h2>
          <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-1.5 text-[13.5px] text-[#3d3933]">
            <li>2.8 mm fixed lens</li>
            <li>30 m infrared</li>
            <li>IP67 and IK10</li>
            <li>PoE or 12 V DC</li>
          </ul>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link href="/quote" data-magnetic className="btn btn-solid relative inline-flex h-11 items-center gap-2 overflow-hidden rounded-full bg-[#1d1b18] px-5 text-[14px] font-semibold text-[#f4f1ea] hover:bg-black">
              <span className="relative z-[1]">Get a quote</span>
              <Arrow />
            </Link>
            <Link href="/products/video-surveillance/zkteco-dome-4mp" className="inline-flex h-11 items-center rounded-full border border-[#1d1b18]/25 px-5 text-[14px] font-semibold transition-colors hover:border-[#1d1b18]">
              See the camera
            </Link>
            <a
              href={whatsappLink("Hello, I would like a quote for the ZKTeco 4 MP dome camera (DL-854N28B-E3).")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center rounded-full px-3 text-[14px] font-semibold underline underline-offset-4"
            >
              Ask on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
