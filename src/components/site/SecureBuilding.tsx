"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { chapters } from "@/components/three/BuildingScene";
import { LazyBuildingScene } from "@/components/three/lazy";

/**
 * Scroll-driven tour of a secured site. The outer section is tall; the inner
 * frame sticks while scroll progress drives the 3D camera along its path.
 */
export function SecureBuilding() {
  const outer = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const st = ScrollTrigger.create({
      trigger: outer.current,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        progress.current = self.progress;
        const i = Math.round(self.progress * (chapters.length - 1));
        setIdx((prev) => (prev === i ? prev : i));
      },
    });
    return () => st.kill();
  }, []);

  const c = chapters[idx]!;

  return (
    <section ref={outer} className="dark-section relative bg-navy text-white" style={{ height: `${chapters.length * 100}vh` }} aria-label="Tour of a secured site">
      <div className="sticky top-0 h-screen overflow-hidden">
        <LazyBuildingScene progress={progress} />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-navy to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-navy/90 to-transparent" />

        {/* chapter card */}
        <div className="container-x pointer-events-none absolute inset-x-0 bottom-8 flex items-end justify-between gap-6 sm:bottom-12">
          <div key={c.id} className="pointer-events-auto max-w-md rounded-lg border border-white/12 bg-navy/70 p-5 backdrop-blur-md sm:p-6 animate-[fade_.5s_ease-out]">
            <p className="text-xs font-medium text-white/55">
              Stop {idx + 1} of {chapters.length}
            </p>
            <h3 className="display mt-2 text-2xl font-semibold sm:text-3xl">{c.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-white/75 sm:text-[15px]">{c.body}</p>
            {c.productSlug && (
              <Link
                href={`/products/${productCategory(c.productSlug)}/${c.productSlug}`}
                className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-beacon hover:text-white"
              >
                <span className="inline-block size-1.5 rounded-full bg-granted" aria-hidden />
                See the {c.productName}
              </Link>
            )}
          </div>
          <ol className="pointer-events-auto hidden flex-col gap-2 sm:flex" aria-label="Tour stops">
            {chapters.map((ch, i) => (
              <li key={ch.id}>
                <button
                  type="button"
                  onClick={() => {
                    const el = outer.current;
                    if (!el) return;
                    const top = el.offsetTop + (i / (chapters.length - 1)) * (el.offsetHeight - window.innerHeight);
                    window.scrollTo({ top, behavior: "smooth" });
                  }}
                  aria-label={`Go to stop ${i + 1}: ${ch.title}`}
                  aria-current={i === idx ? "step" : undefined}
                  className={`block h-2 rounded-full transition-all ${i === idx ? "w-10 bg-beacon" : "w-2 bg-white/35 hover:bg-white/70"}`}
                />
              </li>
            ))}
          </ol>
        </div>

        <p className="absolute left-1/2 top-20 -translate-x-1/2 text-xs font-medium text-white/55 sm:top-24">Scroll to walk through the site</p>
      </div>
      <style jsx global>{`
        @keyframes fade {
          from {
            opacity: 0;
            transform: translateY(8px);
          }
          to {
            opacity: 1;
            transform: none;
          }
        }
      `}</style>
    </section>
  );
}

function productCategory(slug: string) {
  // Avoid importing the whole catalogue into this client bundle for one lookup.
  if (slug.includes("bg300") || slug.includes("fbl5000")) return "entrance-control";
  if (slug.includes("dome") || slug.includes("bullet")) return "video-surveillance";
  if (slug.includes("al40b") || slug.includes("tl400")) return "smart-locks";
  return "time-attendance";
}
