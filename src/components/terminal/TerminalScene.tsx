"use client";

import { OrbitControls, PerspectiveCamera } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useEffect, type ReactNode } from "react";
import { SceneCanvas, useReducedMotion } from "@/components/three/SceneCanvas";
import { Studio } from "@/components/three/Studio";
import { TerminalModel, type TerminalState } from "./TerminalModel";

/** Lets vertical swipes over the card keep scrolling the page on phones; sideways drags turn the terminal. */
function TouchScroll() {
  const el = useThree((s) => s.gl.domElement);
  useEffect(() => {
    const id = window.setTimeout(() => (el.style.touchAction = "pan-y"), 60);
    return () => window.clearTimeout(id);
  }, [el]);
  return null;
}

/** Steps the camera back on narrow cards so the whole terminal stays in frame. */
function Camera() {
  const aspect = useThree((s) => s.size.width / Math.max(1, s.size.height));
  const z = aspect < 1.15 ? 5.6 * Math.min(1.5, 1.15 / aspect) : 5.6;
  return <PerspectiveCamera makeDefault position={[0, 0.2, z]} fov={30} />;
}

function Model(props: Omit<TerminalState, "reduced">) {
  const reduced = useReducedMotion();
  return <TerminalModel {...props} reduced={reduced} />;
}

export default function TerminalScene({ poster, ...state }: Omit<TerminalState, "reduced"> & { poster: ReactNode }) {
  return (
    <SceneCanvas
      eager
      className="absolute inset-0"
      poster={poster}
      effects={{ ao: false, bloom: 0.55, vignette: 0 }}
      exposure={1.15}
    >
      <Camera />
      <Studio warm={false} shadowY={-1.2} shadowScale={5} shadowOpacity={0.32} />
      <Model {...state} />
      <OrbitControls
        makeDefault
        target={[0, -0.12, 0]}
        enablePan={false}
        enableZoom={false}
        enableDamping
        dampingFactor={0.08}
        rotateSpeed={0.7}
        minPolarAngle={Math.PI / 2 - 0.55}
        maxPolarAngle={Math.PI / 2 + 0.3}
      />
      <TouchScroll />
    </SceneCanvas>
  );
}
