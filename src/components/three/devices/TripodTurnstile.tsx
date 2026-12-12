"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { motorMove, Spring } from "../motion";
import { P } from "../palette";
import { useReducedMotion } from "../SceneCanvas";

/** Tripod turnstile: cabinet and three rotating arms. */
export function TripodTurnstile({ animate = true, scale = 1 }: { animate?: boolean; scale?: number }) {
  const reduced = useReducedMotion();
  const hub = useRef<THREE.Group>(null);
  const spring = useMemo(() => new Spring(0, 120, 9), []);
  useFrame(({ clock }, dt) => {
    if (!hub.current) return;
    const t = clock.getElapsedTime();
    // a person pushes one third of a turn every 3 s; the hub coasts and
    // drops into its detent with a small clack
    const seg = Math.floor(t / 3);
    const target = seg + motorMove(t, seg * 3 + 0.4, 0.8, 0.2);
    const x = spring.step(animate && !reduced ? target : 0, dt);
    hub.current.rotation.x = -x * ((Math.PI * 2) / 3);
  });
  return (
    <group scale={scale}>
      <RoundedBox args={[0.32, 1.0, 1.3]} radius={0.05} smoothness={3} position={[0, 0.5, 0]}>
        <meshStandardMaterial color={P.steel} metalness={0.9} roughness={0.28} />
      </RoundedBox>
      <RoundedBox args={[0.3, 0.04, 1.26]} radius={0.015} position={[0, 1.01, 0]}>
        <meshStandardMaterial color={P.body} roughness={0.4} />
      </RoundedBox>
      {/* reader */}
      <RoundedBox args={[0.16, 0.02, 0.22]} radius={0.01} position={[0, 1.04, 0.35]}>
        <meshStandardMaterial color={P.glass} emissive={P.glow} emissiveIntensity={0.5} toneMapped={false} />
      </RoundedBox>
      {/* hub + arms */}
      <group ref={hub} position={[0.3, 0.86, 0]}>
        <mesh rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.07, 0.07, 0.2, 24]} />
          <meshStandardMaterial color={P.steel} metalness={0.9} roughness={0.25} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <group key={i} rotation-x={(i * Math.PI * 2) / 3}>
            <mesh position={[0.08, 0, 0.3]} rotation-x={Math.PI / 2}>
              <cylinderGeometry args={[0.025, 0.025, 0.6, 16]} />
              <meshStandardMaterial color={P.steel} metalness={0.9} roughness={0.25} />
            </mesh>
            <mesh position={[0.08, 0, 0.6]}>
              <sphereGeometry args={[0.035, 16, 16]} />
              <meshStandardMaterial color={P.steel} metalness={0.9} roughness={0.25} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}
