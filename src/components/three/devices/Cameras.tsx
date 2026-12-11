"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { P } from "../palette";
import { useReducedMotion } from "../SceneCanvas";

/** Vandal-resistant dome camera. */
export function DomeCamera({ scale = 1, animate = true }: { scale?: number; animate?: boolean }) {
  const reduced = useReducedMotion();
  const ir = useRef<THREE.MeshStandardMaterial>(null);
  useFrame(({ clock }) => {
    if (ir.current) ir.current.emissiveIntensity = animate && !reduced ? 0.5 + 0.4 * Math.sin(clock.getElapsedTime() * 1.5) : 0.7;
  });
  return (
    <group scale={scale}>
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[0.52, 0.56, 0.12, 48]} />
        <meshStandardMaterial color={P.white} roughness={0.35} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.44, 0.52, 0.06, 48]} />
        <meshStandardMaterial color={P.white} roughness={0.35} metalness={0.1} />
      </mesh>
      {/* dome */}
      <mesh position={[0, 0.14, 0]}>
        <sphereGeometry args={[0.42, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial color="#0d1a2c" transparent opacity={0.55} roughness={0.05} clearcoat={1} metalness={0.1} />
      </mesh>
      {/* inner lens unit */}
      <group position={[0, 0.2, 0]} rotation-x={0.6}>
        <mesh>
          <sphereGeometry args={[0.2, 32, 32]} />
          <meshStandardMaterial color="#1a1f2b" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.215]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.09, 0.1, 0.08, 32]} />
          <meshStandardMaterial color="#05080f" roughness={0.1} />
        </mesh>
        <mesh position={[0, 0, 0.255]}>
          <circleGeometry args={[0.07, 32]} />
          <meshStandardMaterial color="#09182e" emissive="#3b7bd6" emissiveIntensity={0.5} roughness={0.05} toneMapped={false} />
        </mesh>
        {/* IR ring */}
        <mesh position={[0, 0, 0.2]}>
          <ringGeometry args={[0.12, 0.17, 32]} />
          <meshStandardMaterial ref={ir} color="#2a0b0b" emissive="#8a1b1b" emissiveIntensity={0.7} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

/** Outdoor bullet camera with sun hood and bracket. */
export function BulletCamera({ scale = 1 }: { scale?: number }) {
  return (
    <group scale={scale} rotation-y={-0.4}>
      {/* bracket */}
      <mesh position={[0, 0.55, -0.3]}>
        <boxGeometry args={[0.16, 0.04, 0.5]} />
        <meshStandardMaterial color={P.white} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.35, -0.1]} rotation-x={0.5}>
        <cylinderGeometry args={[0.035, 0.035, 0.45, 16]} />
        <meshStandardMaterial color={P.white} roughness={0.4} />
      </mesh>
      {/* body */}
      <group position={[0, 0.1, 0.1]} rotation-x={Math.PI / 2}>
        <mesh>
          <cylinderGeometry args={[0.17, 0.2, 0.9, 40]} />
          <meshStandardMaterial color={P.white} roughness={0.35} metalness={0.1} />
        </mesh>
        {/* hood */}
        <mesh position={[0, 0.25, 0]}>
          <cylinderGeometry args={[0.235, 0.22, 0.55, 40, 1, true, Math.PI * 0.95, Math.PI * 1.1]} />
          <meshStandardMaterial color={P.white} roughness={0.35} side={THREE.DoubleSide} />
        </mesh>
        {/* front glass */}
        <mesh position={[0, 0.46, 0]}>
          <cylinderGeometry args={[0.185, 0.185, 0.02, 40]} />
          <meshPhysicalMaterial color="#0d1a2c" roughness={0.05} clearcoat={1} />
        </mesh>
        <mesh position={[0, 0.47, 0]} rotation-x={-Math.PI / 2}>
          <circleGeometry args={[0.08, 32]} />
          <meshStandardMaterial color="#09182e" emissive="#3b7bd6" emissiveIntensity={0.6} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0.465, 0]} rotation-x={-Math.PI / 2}>
          <ringGeometry args={[0.1, 0.16, 32]} />
          <meshStandardMaterial color="#2a0b0b" emissive="#8a1b1b" emissiveIntensity={0.6} toneMapped={false} />
        </mesh>
        {/* rear cap */}
        <mesh position={[0, -0.5, 0]}>
          <cylinderGeometry args={[0.2, 0.17, 0.12, 40]} />
          <meshStandardMaterial color={P.body} roughness={0.5} />
        </mesh>
      </group>
    </group>
  );
}
