"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Button, WhatsAppIcon } from "@/components/site/Buttons";
import { assetPath } from "@/data/media";
import { site, whatsappLink } from "@/lib/site";

/** Spots the camera checks by itself when nobody is moving the pointer (section-relative). */
const PATROL = [
  { x: 0.24, y: 0.36 },
  { x: 0.5, y: 0.72 },
  { x: 0.16, y: 0.7 },
  { x: 0.42, y: 0.22 },
];
/** On upright screens the text sits below the camera, so patrol beside it: offsets from the ball joint, in screen widths. */
const PATROL_NARROW = [
  { x: -0.6, y: 0.1 },
  { x: -0.32, y: 0.2 },
  { x: -0.7, y: -0.06 },
];

/** Photo pixels (1160 × 590): the centre of the ball joint the body turns on, and the lens. */
const PIVOT = { x: 894.4 / 1160, y: 231.8 / 590 };
/** Direction the body points in the photo, from the ball joint to the lens. */
const REST = Math.atan2(325 - 231.8, 145 - 894.4);

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t), 3);

/**
 * Home page opening, built on ZKTeco's own photo of the BL-52T28L bullet camera
 * (upscaled, then cut into the wall flange and the body with its ball joint).
 * The photo slides in, its lens focuses, a beam sweeps the page and the headline
 * appears. Afterwards the body turns a full circle on its ball joint towards the
 * pointer (or a finger), its beam meets a set of focus brackets, and it patrols
 * when left alone. Pointing right, the body rolls over so it never hangs upside down.
 */
export function CameraHero() {
  const root = useRef<HTMLElement>(null);
  const photo = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const logo = useRef<HTMLImageElement>(null);
  const lens = useRef<HTMLSpanElement>(null);
  const beam = useRef<HTMLDivElement>(null);
  const sweep = useRef<HTMLDivElement>(null);
  const reticle = useRef<HTMLDivElement>(null);
  const status = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ptr = { x: 0.3, y: 0.4, at: -1e9 };
    const aim = { x: 0.7, y: 0.45 };
    const turn = { a: REST, roll: 1, side: 1 };
    const start = performance.now();
    let patrolAt = 0;
    let patrolIx = 0;
    let focusUntil = 0;
    let glint = 0;
    let scan = 0;
    let revealed = false;
    let visible = true;
    let frame = 0;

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
      const r = el.getBoundingClientRect();
      const W = r.width;
      const H = r.height;
      const t = reduced ? 99 : (now - start) / 1000;
      const portrait = W < H;

      // 0.3–1.9 s: slide in from the right
      const enter = easeOut((t - 0.3) / 1.6);
      // 1.5–2.9 s: lens focuses; 2.6–4.4 s: beam sweeps right to left
      if (t > 1.5 && t < 2.9) glint = Math.sin(((t - 1.5) / 1.4) * Math.PI);
      const sw = (t - 2.6) / 1.8;
      if (sw >= 0 && sw < 1) {
        scan = Math.sin(sw * Math.PI);
        aim.x = 0.7 - Math.sin(sw * Math.PI * 0.5) * 0.6;
        aim.y = 0.48 + Math.sin(sw * Math.PI * 2) * 0.05;
      } else if (sw >= 1) {
        scan += ((reduced ? 0.25 : 0.32 + Math.sin(t * 2) * 0.05) - scan) * 0.05;
      }
      if (sweep.current) {
        const on = sw >= 0 && sw < 1;
        sweep.current.style.opacity = on ? String(Math.sin(sw * Math.PI) * 0.9) : "0";
        if (on) sweep.current.style.transform = `translateX(${(1 - sw) * W}px)`;
      }
      if (!revealed && t >= 3.3) {
        revealed = true;
        setShown(true);
      }

      // The ball joint the body turns on, in section pixels
      const pr = photo.current?.getBoundingClientRect();
      const px = pr ? pr.left + pr.width * PIVOT.x - r.left : W * 0.8;
      const py = pr ? pr.top + pr.height * PIVOT.y - r.top : H * 0.4;

      // After the intro: follow the pointer, or patrol when it has been still
      if (t >= 4.3) {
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
            patrolIx += 1;
            focusUntil = now + 450;
          }
          let p = PATROL[patrolIx % PATROL.length] ?? PATROL[0]!;
          if (portrait) {
            const o = PATROL_NARROW[patrolIx % PATROL_NARROW.length] ?? PATROL_NARROW[0]!;
            p = { x: (px + o.x * W) / W, y: (py + o.y * W) / H };
          }
          tx = p.x + (reduced ? 0 : Math.sin(t * 1.5) * 0.01);
          ty = p.y + (reduced ? 0 : Math.cos(t * 1.3) * 0.01);
          label = now < focusUntil ? "Focusing" : "Focus locked";
        }
        const k = reduced ? 1 : 0.1;
        aim.x += (tx - aim.x) * k;
        aim.y += (ty - aim.y) * k;
        glint += ((now < focusUntil ? 1 : 0.25) - glint) * 0.15;
        const rt = reticle.current;
        if (rt) {
          rt.style.transform = `translate3d(${aim.x * W}px, ${aim.y * H}px, 0) translate(-50%, -50%)`;
          rt.dataset.on = "";
          rt.toggleAttribute("data-focusing", now < focusUntil);
        }
        if (status.current && status.current.textContent !== label) status.current.textContent = label;
      }

      // Turn the body on its ball joint towards the aim point, any direction
      const ease = reduced ? 1 : 0.08;
      const ax = aim.x * W - px;
      const ay = aim.y * H - py;
      if (Math.hypot(ax, ay) > 30) {
        const d = Math.atan2(ay, ax) - turn.a;
        turn.a += Math.atan2(Math.sin(d), Math.cos(d)) * ease;
      }
      // Facing right, roll the body over its own axis so its top stays up
      const c = Math.cos(turn.a);
      if (c > 0.15) turn.side = -1;
      else if (c < -0.15) turn.side = 1;
      turn.roll += (turn.side - turn.roll) * (reduced ? 1 : 0.16);
      if (photo.current) photo.current.style.transform = `translate3d(${(1 - enter) * 70}vw, ${reduced ? 0 : Math.sin(t * 1.2) * 3}px, 0)`;
      if (body.current) body.current.style.transform = `rotate(${turn.a}rad) scaleY(${turn.roll}) rotate(${-REST}rad)`;
      if (logo.current) logo.current.style.transform = turn.roll < 0 ? "scaleX(-1)" : "";

      const lr = lens.current?.getBoundingClientRect();
      const lx = lr ? lr.left + lr.width / 2 - r.left : W * 0.6;
      const ly = lr ? lr.top + lr.height / 2 - r.top : H * 0.4;
      const dx = aim.x * W - lx;
      const dy = aim.y * H - ly;
      if (lens.current) lens.current.style.opacity = String(clamp(glint));

      // Beam from the lens to the aim point
      const b = beam.current;
      if (b) {
        b.style.width = `${Math.hypot(dx, dy)}px`;
        b.style.transform = `translate3d(${lx}px, ${ly}px, 0) rotate(${Math.atan2(dy, dx)}rad) translateY(-50%)`;
        b.style.opacity = String(clamp(scan) * enter);
      }
    };

    frame = requestAnimationFrame(tick);
    const io = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
    });
    io.observe(el);
    window.addEventListener("pointermove", mouse, { passive: true });
    window.addEventListener("pointerdown", mouse, { passive: true });
    window.addEventListener("touchmove", touch, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      window.removeEventListener("pointermove", mouse);
      window.removeEventListener("pointerdown", mouse);
      window.removeEventListener("touchmove", touch);
    };
  }, []);

  return (
    <section ref={root} className="hero-cam relative isolate flex min-h-[100svh] overflow-hidden" data-shown={shown ? "" : undefined} aria-label="Elixir Electronics">
      <div className="blueprint absolute inset-0 -z-10" aria-hidden />
      <div className="hero-cam-glow absolute inset-0 -z-10" aria-hidden />

      <div ref={beam} className="hero-beam" aria-hidden />
      <div ref={photo} className="hero-photo" role="img" aria-label="ZKTeco BL-52T28L outdoor bullet camera">
        {/* eslint-disable-next-line @next/next/no-img-element -- static export; ZKTeco's own photo, wall mount */}
        <img src={assetPath("/hero/bl-mount.webp")} srcSet={`${assetPath("/hero/bl-mount-640.webp")} 640w, ${assetPath("/hero/bl-mount.webp")} 1160w`} sizes="(orientation: portrait) 62vw, 37vw" width={1160} height={590} alt="" draggable={false} />
        <div ref={body} className="hero-body">
          {/* eslint-disable-next-line @next/next/no-img-element -- static export; ZKTeco's own photo, camera body */}
          <img src={assetPath("/hero/bl-body.webp")} srcSet={`${assetPath("/hero/bl-body-640.webp")} 640w, ${assetPath("/hero/bl-body.webp")} 1160w`} sizes="(orientation: portrait) 62vw, 37vw" width={1160} height={590} alt="" fetchPriority="high" draggable={false} />
          {/* eslint-disable-next-line @next/next/no-img-element -- static export; ZKTeco wordmark, set where the photo prints it */}
          <img ref={logo} src={assetPath("/hero/bl-logo.webp")} className="hero-logo" width={124} height={64} alt="" draggable={false} />
          <span ref={lens} className="hero-lens" aria-hidden />
        </div>
      </div>
      <div ref={sweep} className="hero-sweep" aria-hidden />
      <div ref={reticle} className="hero-reticle" aria-hidden>
        <i />
        <i />
        <i />
        <i />
        <span className="hero-reticle-tag">
          <span ref={status}>Focus locked</span>
          <span>1080p · 2.8–12 mm</span>
        </span>
      </div>

      <div className="container-x relative flex flex-col justify-end pb-14 pt-[calc(60px+34svh)] sm:pb-20 landscape:justify-center landscape:pt-[60px]">
        <div className="hero-copy max-w-xl">
          <h1>
            <span className="hero-in block text-sm font-medium text-mist-2" style={{ ["--i" as string]: 0 }}>
              Security systems in Coimbatore from an authorised ZKTeco and eSSL partner, since {site.foundedYear}
            </span>{" "}
            <span className="hero-in hero-headline display grad-text h-hero mt-4 block font-semibold" style={{ ["--i" as string]: 1 }}>
              Every corner, covered.
            </span>
          </h1>
          <p className="hero-in hero-lead mt-6 max-w-md text-base leading-relaxed text-mist-2 sm:text-lg" style={{ ["--i" as string]: 2 }}>
            CCTV, biometric access and attendance systems from ZKTeco and eSSL, supplied and installed by one team in Coimbatore.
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
            href="/products/video-surveillance"
            className="hero-in hero-stats mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-line pt-5 text-sm"
            style={{ ["--i" as string]: 4 }}
          >
            <span>
              <span className="block text-xs text-mist-2">Resolution</span>
              <span className="mt-0.5 block font-semibold text-white">2 MP, 1080p</span>
            </span>
            <span>
              <span className="block text-xs text-mist-2">Lens</span>
              <span className="mt-0.5 block font-semibold text-white">2.8–12 mm zoom</span>
            </span>
            <span>
              <span className="block text-xs text-mist-2">Night vision</span>
              <span className="mt-0.5 block font-semibold text-white">20–30 m IR</span>
            </span>
            <span className="col-span-3 text-xs text-mist-2">ZKTeco BL-52T28L bullet camera, IP67. See all our cameras</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
