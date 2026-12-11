"use client";

import { Canvas, type CanvasProps } from "@react-three/fiber";
import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

/** True when the user asked for reduced motion; devices stop idling animations. */
export const MotionContext = createContext<{ reduced: boolean }>({ reduced: false });
export const useReducedMotion = () => useContext(MotionContext).reduced;

let webglCache: boolean | null = null;
function supportsWebGL() {
  if (webglCache !== null) return webglCache;
  try {
    const c = document.createElement("canvas");
    webglCache = !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    webglCache = false;
  }
  return webglCache;
}
const noop = () => () => {};
const motionQuery = () => window.matchMedia("(prefers-reduced-motion: reduce)");
function subscribeMotion(cb: () => void) {
  const mq = motionQuery();
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

interface SceneCanvasProps extends Omit<CanvasProps, "children" | "frameloop"> {
  children: ReactNode;
  /** Shown instead of the canvas when WebGL is unavailable, and as a poster before it mounts. */
  poster?: ReactNode;
  className?: string;
  /** Mount even before the element scrolls near the viewport. Use for the hero. */
  eager?: boolean;
}

/**
 * Canvas that only mounts when near the viewport, pauses its render loop when
 * off-screen, caps pixel ratio on phones and falls back to a poster when
 * WebGL is missing. Every 3D scene on the site goes through this.
 */
export function SceneCanvas({ children, poster, className, eager = false, dpr, ...rest }: SceneCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(eager);
  const [visible, setVisible] = useState(eager);
  const webgl = useSyncExternalStore(noop, supportsWebGL, () => null);
  const reduced = useSyncExternalStore(subscribeMotion, () => motionQuery().matches, () => false);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const nearObs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          nearObs.disconnect();
        }
      },
      { rootMargin: "400px 0px" },
    );
    const visObs = new IntersectionObserver((entries) => setVisible(entries.some((e) => e.isIntersecting)), {
      rootMargin: "80px 0px",
    });
    nearObs.observe(el);
    visObs.observe(el);
    return () => {
      nearObs.disconnect();
      visObs.disconnect();
    };
  }, []);

  const showCanvas = webgl === true && near;

  return (
    <div ref={hostRef} className={className} aria-hidden="true">
      {!showCanvas && poster}
      {showCanvas && (
        <MotionContext.Provider value={{ reduced }}>
          <Canvas
            dpr={dpr ?? [1, 1.5]}
            frameloop={visible ? "always" : "never"}
            gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
            {...rest}
          >
            {children}
          </Canvas>
        </MotionContext.Provider>
      )}
    </div>
  );
}
