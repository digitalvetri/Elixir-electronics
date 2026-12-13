"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { P } from "../palette";
import { useReducedMotion } from "../SceneCanvas";

/** Walk-through metal detector with zone indicators. */
export function MetalDetector({ animate = true, scale = 1 }: { animate?: boolean; scale?: number }) {
  const reduced = useReducedMotion();
  const zones = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!zones.current) return;
    const t = clock.getElapsedTime();
    const hot = animate && !reduced ? Math.floor((t * 1.5) % 9) : 4;
    zones.current.children.forEach((m, i) => {
      const mat = (m as THREE.Mesh).material as THREE.MeshStandardMaterial;
      const on = i === hot;
      mat.emissive.set(on ? P.denied : P.granted);
      mat.emissiveIntensity = on ? 2.2 : 0.5;
    });
  });
  const pillar = (x: number) => (
    <RoundedBox args={[0.22, 2.2, 0.6]} radius={0.03} position={[x, 1.1, 0]}>
      <meshStandardMaterial color={P.white} roughness={0.4} />
    </RoundedBox>
  );
  return (
    <group scale={scale}>
      {pillar(-0.55)}
      {pillar(0.55)}
      {/* top beam with display */}
      <RoundedBox args={[1.32, 0.22, 0.6]} radius={0.03} position={[0, 2.31, 0]}>
        <meshStandardMaterial color={P.body} roughness={0.4} />
      </RoundedBox>
      <mesh position={[0, 2.31, 0.305]}>
        <planeGeometry args={[0.9, 0.12]} />
        <meshStandardMaterial color="#3a3230" emissive="#2ba3b5" emissiveIntensity={0.8} toneMapped={false} />
      </mesh>
      {/* zone LEDs on left pillar front */}
      <group ref={zones}>
        {Array.from({ length: 9 }, (_, i) => (
          <mesh key={i} position={[-0.55, 0.25 + i * 0.22, 0.305]}>
            <boxGeometry args={[0.1, 0.12, 0.01]} />
            <meshStandardMaterial color="#2a2424" emissive={P.granted} emissiveIntensity={0.5} toneMapped={false} />
          </mesh>
        ))}
      </group>
      {/* base */}
      <mesh position={[0, 0.01, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[1.5, 0.8]} />
        <meshStandardMaterial color={P.steelDark} metalness={0.6} roughness={0.5} />
      </mesh>
    </group>
  );
}

/** Compact X-ray baggage scanner with conveyor and monitor. */
export function XrayScanner({ animate = true, scale = 1 }: { animate?: boolean; scale?: number }) {
  const reduced = useReducedMotion();
  const bag = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!bag.current) return;
    const t = clock.getElapsedTime();
    bag.current.position.x = animate && !reduced ? ((t * 0.35) % 2.6) - 1.3 : 0;
  });
  return (
    <group scale={scale}>
      {/* tunnel body */}
      <RoundedBox args={[1.6, 1.1, 0.9]} radius={0.04} position={[0, 0.9, 0]}>
        <meshStandardMaterial color={P.white} roughness={0.4} />
      </RoundedBox>
      <mesh position={[0, 0.95, 0.455]}>
        <planeGeometry args={[0.7, 0.5]} />
        <meshStandardMaterial color="#111722" roughness={0.6} />
      </mesh>
      {/* lead curtain */}
      {[-0.28, -0.14, 0, 0.14, 0.28].map((x) => (
        <mesh key={x} position={[x, 1.0, 0.46]}>
          <boxGeometry args={[0.12, 0.42, 0.01]} />
          <meshStandardMaterial color="#39342f" roughness={0.9} />
        </mesh>
      ))}
      {/* legs + conveyor */}
      <mesh position={[0, 0.3, 0]}>
        <boxGeometry args={[1.4, 0.6, 0.7]} />
        <meshStandardMaterial color={P.body} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.6, 0]}>
        <boxGeometry args={[3.0, 0.08, 0.55]} />
        <meshStandardMaterial color="#20262f" roughness={0.9} />
      </mesh>
      <mesh ref={bag} position={[0, 0.78, 0]}>
        <boxGeometry args={[0.45, 0.3, 0.3]} />
        <meshStandardMaterial color="#6b4a2b" roughness={0.7} />
      </mesh>
      {/* monitor */}
      <group position={[0.9, 1.7, -0.1]}>
        <mesh position={[0, -0.3, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.5, 12]} />
          <meshStandardMaterial color={P.steelDark} metalness={0.8} />
        </mesh>
        <RoundedBox args={[0.9, 0.56, 0.05]} radius={0.02}>
          <meshStandardMaterial color={P.body} roughness={0.4} />
        </RoundedBox>
        <mesh position={[0, 0, 0.03]}>
          <planeGeometry args={[0.82, 0.48]} />
          <meshStandardMaterial color="#3a3230" emissive="#2ba3b5" emissiveIntensity={0.6} toneMapped={false} />
        </mesh>
        <mesh position={[-0.1, 0, 0.035]}>
          <planeGeometry args={[0.3, 0.2]} />
          <meshBasicMaterial color="#ff8a3d" />
        </mesh>
      </group>
    </group>
  );
}
