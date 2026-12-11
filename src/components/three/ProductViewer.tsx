"use client";

import { PresentationControls } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import type { DeviceModel } from "@/data/catalog";
import { Device } from "./Device";
import { SceneCanvas, useReducedMotion } from "./SceneCanvas";
import { Studio } from "./Studio";

function Turntable({ children }: { children: React.ReactNode }) {
  const g = useRef<THREE.Group>(null);
  const reduced = useReducedMotion();
  useFrame((_, dt) => {
    if (g.current && !reduced) g.current.rotation.y += dt * 0.25;
  });
  return <group ref={g}>{children}</group>;
}

/** Drag-to-rotate product viewer. Fills its parent; parent sets the size. */
export function ProductViewer({ model, className, idle = true }: { model: DeviceModel; className?: string; idle?: boolean }) {
  const wide = model === "boom-barrier" || model === "flap-barrier" || model === "xray-scanner" || model === "software";
  return (
    <SceneCanvas
      className={className}
      camera={{ position: [0, 1.4, wide ? 6.4 : 5.2], fov: 32 }}
      poster={<div className="h-full w-full bg-[radial-gradient(50%_50%_at_50%_55%,rgba(11,27,51,0.08),transparent_70%)]" />}
    >
      <Studio shadowY={0} shadowScale={8} shadowOpacity={0.45} />
      <PresentationControls global snap={false} speed={1.2} zoom={1} polar={[-0.2, Math.PI / 4]} azimuth={[-Infinity, Infinity]} cursor>
        <group position={[0, -0.9, 0]}>
          {idle ? (
            <Turntable>
              <Device model={model} />
            </Turntable>
          ) : (
            <Device model={model} />
          )}
        </group>
      </PresentationControls>
    </SceneCanvas>
  );
}
