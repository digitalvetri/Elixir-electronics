"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Button, WhatsAppIcon } from "@/components/site/Buttons";
import { site, whatsappLink } from "@/lib/site";
import { hs } from "./state";

const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false });

/** Spots the camera checks by itself when nobody is moving the pointer (section-relative). */
const PATROL = [
  { x: 0.24, y: 0.36 },
  { x: 0.5, y: 0.72 },
  { x: 0.16, y: 0.7 },
  { x: 0.42, y: 0.22 },
];
/** On phones the text fills the lower half, so patrol the space above it. */
const PATROL_NARROW = [
  { x: 0.2, y: 0.16 },
  { x: 0.36, y: 0.24 },
  { x: 0.14, y: 0.26 },
];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
const easeInOut = (t: number) => {
  const x = clamp(t);
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
};

/**
 * Home page opening: a wall-mounted bullet camera slides in, focuses, sweeps
 * the page with its beam and reveals the headline. Afterwards it follows the
 * pointer (or a finger) with focus brackets, and patrols when left alone.
 */
export function CameraHero() {
  const root = useRef<HTMLElement>(null);
  const sweep = useRef<HTMLDivElement>(null);
  const reticle = useRef<HTMLDivElement>(null);
  const status = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(true);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    hs.reduced = reduced;
    const ptr = { x: 0.3, y: 0.4, at: -1e9 };
    const start = performance.now();
    let patrolAt = 0;
    let patrolIx = 0;
    let focusUntil = 0;
    let revealed = false;
    let frame = 0;
    let visible = true;

    const measure = () => {
      const r = el.getBoundingClientRect();
      hs.w = r.width;
      hs.h = r.height;
      hs.scroll = clamp(-r.top / Math.max(1, r.height));
    };
    const onMove = (cx: number, cy: number) => {
      const r = el.getBoundingClientRect();
      if (cy < r.top || cy > r.bottom) return;
      ptr.x = clamp((cx - r.left) / r.width, 0.04, 0.96);
      ptr.y = clamp((cy - r.top) / r.height, 0.1, 0.92);
      ptr.at = performance.now();
    };
    const mouse = (e: PointerEvent) => onMove(e.clientX, e.clientY);
    const touch = (e: TouchEvent) => e.touches[0] && onMove(e.touches[0].clientX, e.touches[0].clientY);

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (!visible) return;
      const t = reduced ? 99 : (now - start) / 1000;
      hs.t = t;
      // 0.4–2.0 s slide in; 1.6–3.1 s lens calibrates; 2.7–4.5 s beam sweeps
      hs.enter = easeOut((t - 0.4) / 1.6);
      const cal = (t - 1.6) / 1.5;
      if (cal < 1) {
        hs.lens = Math.sin(clamp(cal) * Math.PI) * 0.9 + easeInOut(cal) * 0.4;
        hs.ring = easeInOut(cal) * Math.PI * 1.5;
      }
      const sw = (t - 2.7) / 1.8;
      if (sw >= 0 && sw < 1) {
        hs.scan = Math.sin(sw * Math.PI);
        hs.aimX = 0.72 - Math.sin(sw * Math.PI * 0.5) * 0.6;
        hs.aimY = 0.45 + Math.sin(sw * Math.PI * 2) * 0.06;
        if (sweep.current) {
          sweep.current.style.opacity = String(Math.sin(sw * Math.PI) * 0.9);
          sweep.current.style.transform = `translateX(${(1 - sw) * hs.w}px)`;
        }
      } else if (sw >= 1) {
        hs.scan += ((reduced ? 0 : 0.22 + Math.sin(t * 2) * 0.04) - hs.scan) * 0.05;
        if (sweep.current) sweep.current.style.opacity = "0";
      }
      if (!revealed && t >= 3.4) {
        revealed = true;
        setShown(true);
      }

      // After the intro: follow the pointer, or patrol when it has been still for a while
      if (t >= 4.4) {
        let tx: number;
        let ty: number;
        let label: string;
        if (now - ptr.at < 2800) {
          tx = ptr.x;
          ty = ptr.y;
          label = "Tracking";
        } else {
          if (now - patrolAt > 3200) {
            patrolAt = now;
            patrolIx = (patrolIx + 1) % PATROL.length;
            focusUntil = now + 450;
            hs.ring += 0.8;
          }
          const list = hs.w < hs.h ? PATROL_NARROW : PATROL;
          const p = list[patrolIx % list.length] ?? list[0]!;
          tx = p.x + (reduced ? 0 : Math.sin(t * 1.5) * 0.01);
          ty = p.y + (reduced ? 0 : Math.cos(t * 1.3) * 0.01);
          label = now < focusUntil ? "Focusing" : "Focus locked";
        }
        const k = reduced ? 1 : 0.12;
        hs.aimX += (tx - hs.aimX) * k;
        hs.aimY += (ty - hs.aimY) * k;
        hs.lens += ((now < focusUntil ? 0.9 : 0.4) - hs.lens) * 0.12;
        const rt = reticle.current;
        if (rt) {
          rt.style.transform = `translate3d(${hs.aimX * hs.w}px, ${hs.aimY * hs.h}px, 0) translate(-50%, -50%)`;
          rt.dataset.on = "";
          rt.toggleAttribute("data-focusing", now < focusUntil);
        }
        if (status.current && status.current.textContent !== label) status.current.textContent = label;
      }
    };

    measure();
    frame = requestAnimationFrame(tick);
    const io = new IntersectionObserver((entries) => {
      const on = entries.some((e) => e.isIntersecting);
      visible = on;
      setActive(on);
    });
    io.observe(el);
    const onScroll = () => measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    window.addEventListener("pointermove", mouse, { passive: true });
    window.addEventListener("pointerdown", mouse, { passive: true });
    window.addEventListener("touchmove", touch, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      window.removeEventListener("pointermove", mouse);
      window.removeEventListener("pointerdown", mouse);
      window.removeEventListener("touchmove", touch);
    };
  }, []);

  return (
    <section ref={root} className="hero-cam relative isolate flex min-h-[100svh] overflow-hidden" data-shown={shown ? "" : undefined} aria-label="Elixir Electronics">
      <div className="blueprint absolute inset-0 -z-10" aria-hidden />
      <div className="hero-cam-glow absolute inset-0 -z-10" aria-hidden />
      <div className="pointer-events-none absolute inset-0">
        <HeroScene active={active} />
      </div>
      <div ref={sweep} className="hero-sweep" aria-hidden />
      <div ref={reticle} className="hero-reticle" aria-hidden>
        <i />
        <i />
        <i />
        <i />
        <span className="hero-reticle-tag">
          <span ref={status}>Focus locked</span>
          <span>5 MP · 3.6 mm</span>
        </span>
      </div>

      <div className="container-x relative flex flex-col justify-end pb-14 pt-[calc(60px+30svh)] sm:pb-20 landscape:justify-center landscape:pt-[60px]">
        <div className="hero-copy max-w-xl">
          <p className="hero-in text-sm font-medium text-mist-2" style={{ ["--i" as string]: 0 }}>
            Authorised ZKTeco and eSSL partner, Coimbatore, since {site.foundedYear}
          </p>
          <h1 className="hero-in display h-hero mt-4 font-semibold" style={{ ["--i" as string]: 1 }}>
            Every corner, covered.
          </h1>
          <p className="hero-in hero-lead mt-6 max-w-md text-base leading-relaxed text-mist-2 sm:text-lg" style={{ ["--i" as string]: 2 }}>
            CCTV, biometric access and attendance systems, supplied, installed and looked after by one team across Tamil Nadu.
          </p>
          <div className="hero-in mt-8 flex flex-wrap gap-3" style={{ ["--i" as string]: 3 }}>
            <Button href={whatsappLink(`Hello ${site.name}, I would like a quote for CCTV cameras.`)} external>
              <WhatsAppIcon /> Get a quote
            </Button>
            <Button href="/products/video-surveillance" variant="ghost">
              See our cameras
            </Button>
          </div>
          <Link
            href="/products/video-surveillance/zkteco-bullet-5mp"
            className="hero-in hero-stats mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-line pt-5 text-sm"
            style={{ ["--i" as string]: 4 }}
          >
            <span>
              <span className="block text-xs text-mist-2">Resolution</span>
              <span className="mt-0.5 block font-semibold text-white">5 MP</span>
            </span>
            <span>
              <span className="block text-xs text-mist-2">Night vision</span>
              <span className="mt-0.5 block font-semibold text-white">50 m IR</span>
            </span>
            <span>
              <span className="block text-xs text-mist-2">Weatherproof</span>
              <span className="mt-0.5 block font-semibold text-white">IP67</span>
            </span>
            <span className="col-span-3 text-xs text-mist-2">ZKTeco 5 MP IP bullet camera: see full specifications</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
