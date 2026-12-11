"use client";

import { Float } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { DomeCamera } from "./devices/Cameras";
import { FaceTerminal } from "./devices/FaceTerminal";
import { SmartLock } from "./devices/SmartLock";
import { SceneCanvas, useReducedMotion } from "./SceneCanvas";
import { Studio } from "./Studio";

function Rig({ children }: { children: React.ReactNode }) {
  const g = useRef<THREE.Group>(null);
  const reduced = useReducedMotion();
  useFrame((state, dt) => {
    if (!g.current) return;
    const tx = reduced ? 0 : state.pointer.x * 0.18;
    const ty = reduced ? 0 : -state.pointer.y * 0.1;
    g.current.rotation.y = THREE.MathUtils.damp(g.current.rotation.y, -0.42 + tx, 3, dt);
    g.current.rotation.x = THREE.MathUtils.damp(g.current.rotation.x, 0.04 + ty, 3, dt);
  });
  return <group ref={g}>{children}</group>;
}

export function HeroScene() {
  return (
    <SceneCanvas
      eager
      className="absolute inset-0"
      camera={{ position: [0, 0.1, 5.4], fov: 32 }}
      poster={<div className="absolute inset-0 bg-[radial-gradient(60%_60%_at_65%_45%,rgba(46,229,157,0.14),transparent_70%)]" />}
    >
      <Studio shadowY={-1.55} shadowScale={7} shadowOpacity={0.55} />
      <Rig>
        <Float speed={1.2} rotationIntensity={0.08} floatIntensity={0.35}>
          <group position={[0.35, 0.05, 0]}>
            <FaceTerminal scale={1.5} />
          </group>
        </Float>
        <Float speed={1.6} rotationIntensity={0.2} floatIntensity={0.6}>
          <group position={[-1.25, 1.1, -0.6]} rotation={[0.4, 0.5, 0]}>
            <DomeCamera scale={0.75} />
          </group>
        </Float>
        <Float speed={1.4} rotationIntensity={0.15} floatIntensity={0.5}>
          <group position={[-0.95, -0.9, 0.55]} rotation={[0.1, 0.55, 0]}>
            <SmartLock scale={0.6} withDoor={false} />
          </group>
        </Float>
      </Rig>
    </SceneCanvas>
  );
}
