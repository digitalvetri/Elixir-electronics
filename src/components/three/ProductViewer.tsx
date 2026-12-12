"use client";

import { useTheme } from "@/lib/theme";

import { PresentationControls } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import type { DeviceModel } from "@/data/catalog";
import { Device } from "./Device";
import { SceneCanvas, useReducedMotion } from "./SceneCanvas";
import { Shadowed } from "./Shadowed";
import { Studio } from "./Studio";

function Turntable({ children }: { children: React.ReactNode }) {
  const g = useRef<THREE.Group>(null);
  const reduced = useReducedMotion();
  useFrame((_, dt) => {
    if (g.current && !reduced) g.current.rotation.y += dt * 0.22;
  });
  return <group ref={g}>{children}</group>;
}

/** Drag-to-rotate product viewer on a reflective studio floor. Fills its parent. */
export function ProductViewer({ model, className, idle = true }: { model: DeviceModel; className?: string; idle?: boolean }) {
  const light = useTheme() === "light";
  const wide = model === "boom-barrier" || model === "flap-barrier" || model === "xray-scanner" || model === "software";
  return (
    <SceneCanvas
      className={className}
      camera={{ position: [0, 1.3, wide ? 6.4 : 5.2], fov: 32 }}
      effects={{ ao: true, bloom: 0.45, vignette: 0.2 }}
      poster={<div className="h-full w-full bg-[radial-gradient(50%_50%_at_50%_55%,rgba(255,255,255,0.06),transparent_70%)]" />}
    >
      <fog attach="fog" args={[light ? "#f4f6f8" : "#07090d", 8, 24]} />
      <Studio shadowY={-0.9} shadowScale={9} shadowOpacity={light ? 0.4 : 0.7} floor floorColor={light ? "#e4e8ed" : "#0c1016"} />
      <PresentationControls global snap={false} speed={1.2} zoom={1} polar={[-0.2, Math.PI / 4]} azimuth={[-Infinity, Infinity]} cursor>
        <group position={[0, -0.9, 0]}>
          <Shadowed>
            {idle ? (
              <Turntable>
                <Device model={model} />
              </Turntable>
            ) : (
              <Device model={model} />
            )}
          </Shadowed>
        </group>
      </PresentationControls>
    </SceneCanvas>
  );
}
