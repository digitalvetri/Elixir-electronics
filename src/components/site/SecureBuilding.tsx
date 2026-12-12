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
export function SecureBuilding({ id = "tour" }: { id?: string }) {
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
    <section id={id} ref={outer} className="relative bg-ink text-mist" style={{ height: `${chapters.length * 100}vh` }} aria-label="Tour of a secured site">
      <div className="sticky top-0 h-screen overflow-hidden">
        <LazyBuildingScene progress={progress} />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-ink to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-ink via-ink/70 to-transparent" />

        <div className="container-x pointer-events-none absolute inset-x-0 bottom-10 flex items-end justify-between gap-6 sm:bottom-16">
          <div key={c.id} className="fade-in pointer-events-auto max-w-2xl">
            <p className="text-sm font-medium text-beacon">
              <span className="mr-2 tabular-nums text-mist-2">{String(idx + 1).padStart(2, "0")}</span>
              Stop {idx + 1} of {chapters.length}
            </p>
            <h3 className="display mt-3 text-[34px] font-semibold leading-[0.98] text-balance sm:text-5xl lg:text-6xl">{c.title}</h3>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-mist-2 sm:text-lg">{c.body}</p>
            {c.productSlug && (
              <Link
                href={`/products/${productCategory(c.productSlug)}/${c.productSlug}`}
                className="group mt-5 inline-flex items-center gap-3 text-sm font-medium text-white"
              >
                <span className="inline-block size-1.5 rounded-full bg-beacon transition-transform group-hover:scale-150" aria-hidden />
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
                  className={`block h-1.5 rounded-full transition-all duration-500 ${i === idx ? "w-10 bg-beacon" : "w-1.5 bg-white/30 hover:bg-white/70"}`}
                />
              </li>
            ))}
          </ol>
        </div>

        <p className="absolute left-1/2 top-32 -translate-x-1/2 text-xs font-medium text-mist-2 sm:top-36">Scroll to walk through the site</p>
      </div>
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
