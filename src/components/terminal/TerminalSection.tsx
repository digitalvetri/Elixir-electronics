"use client";

import "@fontsource-variable/plus-jakarta-sans";
import dynamic from "next/dynamic";
import { ArrowRight, Fingerprint, Layers, Move3d, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { WhatsAppIcon } from "@/components/site/Buttons";
import { assetPath } from "@/data/media";
import { site, whatsappLink } from "@/lib/site";
import { playChime, playRelay, unlockAudio } from "./sound";

const TerminalScene = dynamic(() => import("./TerminalScene"), { ssr: false });

const PUNCH_VERIFIED = 1300;
const PUNCH_LENGTH = 4600;

/**
 * Who we are, next to a hands-on 3D model of the eSSL iClock 990 factory
 * attendance terminal: drag it round, run a fingerprint punch, or take it apart.
 */
export function TerminalSection() {
  const card = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const [exploded, setExploded] = useState(false);
  const [punchAt, setPunchAt] = useState(0);
  const [punching, setPunching] = useState<"" | "scan" | "done">("");
  const [spinAt, setSpinAt] = useState(0);
  const [sound, setSound] = useState(false);

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));

  const showcase = () => {
    setSpinAt(performance.now());
    const r = card.current?.getBoundingClientRect();
    if (r && (r.top < 0 || r.bottom > window.innerHeight)) card.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const punch = () => {
    if (punching) return;
    setExploded(false);
    setPunching("scan");
    setPunchAt(performance.now());
    if (sound) {
      later(playChime, PUNCH_VERIFIED);
      later(playRelay, PUNCH_VERIFIED + 260);
    }
    later(() => setPunching("done"), PUNCH_VERIFIED);
    later(() => setPunching(""), PUNCH_LENGTH);
  };

  const toggleSound = () => {
    if (!sound) unlockAudio();
    setSound(!sound);
  };

  const poster = (
    // eslint-disable-next-line @next/next/no-img-element -- static export; eSSL's own product photo until the 3D model loads
    <img src={assetPath("/products/essl-iclock-990.webp")} alt="" className="absolute left-1/2 top-[40%] w-[58%] -translate-x-1/2 -translate-y-1/2 mix-blend-multiply" />
  );

  return (
    <section className="terminal-hero relative overflow-hidden border-t border-[rgba(15,76,84,0.08)]" aria-labelledby="terminal-title">
      <div className="mx-auto grid max-w-[1200px] items-center gap-12 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-[46fr_54fr] lg:gap-14 lg:py-28">
        <div>
          <p className="text-[13.5px] font-medium text-[#4b6164]">Authorised ZKTeco and eSSL partner, Coimbatore, since {site.foundedYear}</p>
          <h2 id="terminal-title" className="mt-5 text-[2.6rem] font-bold leading-[1.07] tracking-[-0.025em] text-[#0b2528] sm:text-[3rem] xl:text-[3.625rem]">
            Security systems, supplied and installed by one team.
          </h2>
          <p className="mt-6 max-w-[34rem] text-base leading-relaxed text-[#3e5659]">
            CCTV cameras, biometric attendance, access control, turnstiles, boom barriers and smart locks from ZKTeco and eSSL, for offices, factories, campuses and apartments in Coimbatore.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <button type="button" onClick={showcase} className="th-btn bg-[#0e4f58] text-[#fff] hover:bg-[#0b3f46]">
              Turn it yourself in 3D
            </button>
            <a
              href={whatsappLink(`Hello ${site.name}, I would like to discuss a security system for my site.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="th-btn border border-[rgba(15,76,84,0.22)] bg-[#fff] text-[#0b2528] hover:border-[#0e4f58]"
            >
              <WhatsAppIcon /> Talk to us on WhatsApp
            </a>
          </div>
        </div>

        <div ref={card} className="th-card">
          <TerminalScene poster={poster} exploded={exploded} punchAt={punchAt} spinAt={spinAt} />

          <div className="pointer-events-none absolute inset-x-4 top-4 flex items-start justify-between gap-3">
            <div className="pointer-events-auto flex flex-wrap gap-2">
              <button type="button" onClick={punch} disabled={!!punching} className="th-pill" data-on={punching ? "" : undefined}>
                <Fingerprint className="size-3.5" aria-hidden /> {punching === "scan" ? "Scanning…" : punching === "done" ? "Verified" : "Live punch demo"}
              </button>
              <button type="button" onClick={() => setExploded(!exploded)} aria-pressed={exploded} className="th-pill" data-on={exploded ? "" : undefined}>
                <Layers className="size-3.5" aria-hidden /> Exploded view
              </button>
            </div>
            <span className="hidden items-center gap-1.5 pt-2 text-xs font-medium text-[#3e5659] sm:flex">
              <Move3d className="size-3.5" aria-hidden /> Drag to turn
            </span>
          </div>

          <div className="th-caption">
            <div className="min-w-0">
              <p className="text-[15px] font-semibold text-[#0b2528]">See the factory terminal in 3D</p>
              <p className="mt-0.5 text-[13px] leading-snug text-[#3e5659]">
                The eSSL iClock 990 fingerprint terminal, taken apart and put back together. Sound optional.
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button type="button" onClick={toggleSound} aria-pressed={sound} aria-label={sound ? "Turn sound off" : "Turn sound on"} className="th-icon-btn">
                {sound ? <Volume2 className="size-4" aria-hidden /> : <VolumeX className="size-4" aria-hidden />}
              </button>
              <button
                type="button"
                onClick={() => setExploded(!exploded)}
                aria-label={exploded ? "Put the terminal back together" : "Take the terminal apart"}
                className="flex size-11 items-center justify-center rounded-full bg-[#0e4f58] text-[#fff] transition-colors hover:bg-[#0b3f46]"
              >
                {exploded ? <RotateCcw className="size-4" aria-hidden /> : <ArrowRight className="size-4" aria-hidden />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
