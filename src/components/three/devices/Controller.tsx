"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { P } from "../palette";
import { useReducedMotion } from "../SceneCanvas";

/** Multi-door access controller / recorder in a steel enclosure. */
export function Controller({ animate = true, scale = 1 }: { animate?: boolean; scale?: number }) {
  const reduced = useReducedMotion();
  const leds = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!leds.current || reduced || !animate) return;
    const t = clock.getElapsedTime();
    leds.current.children.forEach((m, i) => {
      const mat = (m as THREE.Mesh).material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 0.4 + 1.6 * (Math.sin(t * (2 + i * 0.7) + i) > 0.3 ? 1 : 0.15);
    });
  });
  const blocks = Array.from({ length: 10 }, (_, i) => i);
  return (
    <group scale={scale}>
      {/* enclosure */}
      <RoundedBox args={[1.6, 1.2, 0.5]} radius={0.04} smoothness={3}>
        <meshStandardMaterial color={P.steel} metalness={0.85} roughness={0.35} />
      </RoundedBox>
      {/* open door, hinged left */}
      <group position={[-0.8, 0, 0.25]} rotation-y={-1.25}>
        <RoundedBox args={[1.6, 1.18, 0.03]} radius={0.03} position={[0.8, 0, 0]}>
          <meshStandardMaterial color={P.steel} metalness={0.85} roughness={0.35} />
        </RoundedBox>
      </group>
      {/* PCB */}
      <mesh position={[0, 0, 0.26]}>
        <planeGeometry args={[1.42, 1.02]} />
        <meshStandardMaterial color="#0f4d2e" roughness={0.6} />
      </mesh>
      {/* terminal blocks */}
      {blocks.map((i) => (
        <mesh key={i} position={[-0.6 + i * 0.133, -0.4, 0.3]}>
          <boxGeometry args={[0.1, 0.1, 0.08]} />
          <meshStandardMaterial color="#2e7d4f" roughness={0.5} />
        </mesh>
      ))}
      {/* chips */}
      <mesh position={[-0.3, 0.15, 0.28]}>
        <boxGeometry args={[0.36, 0.36, 0.04]} />
        <meshStandardMaterial color="#111" roughness={0.4} />
      </mesh>
      <mesh position={[0.3, 0.2, 0.28]}>
        <boxGeometry args={[0.22, 0.22, 0.04]} />
        <meshStandardMaterial color="#111" roughness={0.4} />
      </mesh>
      {/* relays */}
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[0.1 + i * 0.16, -0.12, 0.3]}>
          <boxGeometry args={[0.12, 0.14, 0.1]} />
          <meshStandardMaterial color="#2a6bd1" roughness={0.5} />
        </mesh>
      ))}
      {/* LEDs */}
      <group ref={leds}>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} position={[-0.6 + i * 0.09, 0.42, 0.28]}>
            <sphereGeometry args={[0.02, 10, 10]} />
            <meshStandardMaterial color={i % 2 ? P.beacon : P.granted} emissive={i % 2 ? P.beacon : P.granted} emissiveIntensity={1.5} toneMapped={false} />
          </mesh>
        ))}
      </group>
      {/* ethernet port */}
      <mesh position={[0.55, 0.38, 0.29]}>
        <boxGeometry args={[0.16, 0.12, 0.08]} />
        <meshStandardMaterial color="#1a1a1a" />
      </mesh>
    </group>
  );
}
