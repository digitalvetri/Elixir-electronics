"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { P } from "../palette";
import { useReducedMotion } from "../SceneCanvas";

/** Fingerprint and card attendance terminal (X990 / K90 class). */
export function FingerprintTerminal({ animate = true, scale = 1 }: { animate?: boolean; scale?: number }) {
  const reduced = useReducedMotion();
  const sensor = useRef<THREE.MeshStandardMaterial>(null);
  useFrame(({ clock }) => {
    if (!sensor.current) return;
    const t = clock.getElapsedTime();
    const pulse = animate && !reduced ? 0.6 + 0.5 * Math.max(0, Math.sin(t * 2.2)) : 0.9;
    sensor.current.emissiveIntensity = pulse;
  });
  const keys: [number, number][] = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) keys.push([c, r]);

  return (
    <group scale={scale}>
      <RoundedBox args={[1.5, 1.1, 0.16]} radius={0.07} smoothness={4}>
        <meshStandardMaterial color={P.body} metalness={0.3} roughness={0.5} />
      </RoundedBox>
      {/* silver rim */}
      <RoundedBox args={[1.42, 1.02, 0.02]} radius={0.05} position={[0, 0, 0.08]}>
        <meshStandardMaterial color={P.steel} metalness={0.9} roughness={0.25} />
      </RoundedBox>
      <RoundedBox args={[1.36, 0.96, 0.02]} radius={0.04} position={[0, 0, 0.085]}>
        <meshStandardMaterial color={P.glass} roughness={0.2} />
      </RoundedBox>
      {/* screen */}
      <mesh position={[-0.33, 0.14, 0.097]}>
        <planeGeometry args={[0.6, 0.46]} />
        <meshStandardMaterial color="#0e2a55" emissive="#1e4fa8" emissiveIntensity={0.7} toneMapped={false} />
      </mesh>
      <mesh position={[-0.33, 0.24, 0.099]}>
        <planeGeometry args={[0.5, 0.05]} />
        <meshBasicMaterial color="#9fd3ff" />
      </mesh>
      <mesh position={[-0.4, 0.1, 0.099]}>
        <planeGeometry args={[0.36, 0.03]} />
        <meshBasicMaterial color="#5e8fd6" />
      </mesh>
      <mesh position={[-0.44, 0.02, 0.099]}>
        <planeGeometry args={[0.28, 0.03]} />
        <meshBasicMaterial color="#5e8fd6" />
      </mesh>
      {/* keypad */}
      {keys.map(([c, r]) => (
        <RoundedBox key={`${c}${r}`} args={[0.14, 0.1, 0.02]} radius={0.02} position={[0.22 + c * 0.18, 0.3 - r * 0.14, 0.095]}>
          <meshStandardMaterial color={P.bodyLight} roughness={0.6} />
        </RoundedBox>
      ))}
      {/* fingerprint sensor */}
      <RoundedBox args={[0.36, 0.28, 0.04]} radius={0.04} position={[-0.33, -0.3, 0.1]}>
        <meshStandardMaterial color="#0c1626" roughness={0.3} />
      </RoundedBox>
      <mesh position={[-0.33, -0.3, 0.122]}>
        <planeGeometry args={[0.26, 0.19]} />
        <meshStandardMaterial ref={sensor} color="#0f3a66" emissive="#2e9bff" emissiveIntensity={0.9} toneMapped={false} />
      </mesh>
      {/* LED */}
      <mesh position={[0.6, -0.4, 0.097]}>
        <circleGeometry args={[0.025, 24]} />
        <meshStandardMaterial color={P.granted} emissive={P.granted} emissiveIntensity={2} toneMapped={false} />
      </mesh>
    </group>
  );
}
