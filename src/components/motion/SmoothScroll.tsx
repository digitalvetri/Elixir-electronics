"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect } from "react";

let instance: Lenis | null = null;
/** Set by a back/forward navigation, so the next page change leaves the scroll position alone. */
let restored = false;

/** Scroll to a position, through Lenis when it is running so the glide matches wheel scrolling. */
export function scrollToY(y: number, duration = 1.8) {
  if (instance) instance.scrollTo(y, { duration });
  else window.scrollTo({ top: y, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}

/**
 * Inertial scrolling on fine-pointer devices, synced to GSAP's ticker so
 * ScrollTrigger-driven scenes read the same scroll position. Touch devices
 * and people who prefer reduced motion keep native scrolling.
 */
export function SmoothScroll() {
  const path = usePathname();

  // Back and forward keep the browser's restored position; every other navigation starts at the top.
  useEffect(() => {
    const pop = () => {
      restored = true;
    };
    window.addEventListener("popstate", pop);
    return () => window.removeEventListener("popstate", pop);
  }, []);

  // A new page opens at its top. Lenis keeps its own scroll position, so it has to be told too,
  // or it puts the page back where the last one was.
  useLayoutEffect(() => {
    if (restored) {
      restored = false;
      return;
    }
    if (window.location.hash) return;
    instance?.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);
  }, [path]);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (reduced || !fine) return;
    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, anchors: true });
    instance = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      instance = null;
    };
  }, []);
  return null;
}
