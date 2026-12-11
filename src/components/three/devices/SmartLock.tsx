"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { P } from "../palette";
import { useReducedMotion } from "../SceneCanvas";

/** Smart lock on a door slab. Fingerprint pad glows and handle dips on unlock. */
export function SmartLock({ animate = true, scale = 1, withDoor = true }: { animate?: boolean; scale?: number; withDoor?: boolean }) {
  const reduced = useReducedMotion();
  const handle = useRef<THREE.Group>(null);
  const pad = useRef<THREE.MeshStandardMaterial>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const cycle = t % 5;
    const press = animate && !reduced ? THREE.MathUtils.smoothstep(cycle, 1.2, 1.5) * (1 - THREE.MathUtils.smoothstep(cycle, 2.2, 2.6)) : 0;
    if (handle.current) handle.current.rotation.z = -press * 0.5;
    if (pad.current) {
      const scanning = cycle > 0.4 && cycle < 1.2;
      pad.current.emissive.set(scanning ? P.glow : press > 0.1 ? P.granted : "#1f3a63");
      pad.current.emissiveIntensity = scanning || press > 0.1 ? 1.6 : 0.6;
    }
  });
  return (
    <group scale={scale}>
      {withDoor && (
        <>
          <RoundedBox args={[1.6, 2.6, 0.1]} radius={0.02} position={[0.45, 0.3, -0.08]}>
            <meshStandardMaterial color="#3a2a1f" roughness={0.6} />
          </RoundedBox>
          {/* door panel lines */}
          <RoundedBox args={[1.2, 1.9, 0.01]} radius={0.01} position={[0.45, 0.4, -0.025]}>
            <meshStandardMaterial color="#47332a" roughness={0.6} />
          </RoundedBox>
        </>
      )}
      {/* lock body */}
      <RoundedBox args={[0.3, 1.5, 0.1]} radius={0.05} smoothness={4} position={[-0.1, 0.1, 0.02]}>
        <meshStandardMaterial color={P.body} metalness={0.5} roughness={0.35} />
      </RoundedBox>
      <RoundedBox args={[0.26, 1.46, 0.02]} radius={0.04} position={[-0.1, 0.1, 0.075]}>
        <meshPhysicalMaterial color={P.glass} roughness={0.08} clearcoat={1} />
      </RoundedBox>
      {/* keypad dots */}
      {Array.from({ length: 12 }, (_, i) => (
        <mesh key={i} position={[-0.16 + (i % 3) * 0.06, 0.62 - Math.floor(i / 3) * 0.08, 0.087]}>
          <circleGeometry args={[0.012, 12]} />
          <meshStandardMaterial color="#9bb6e8" emissive="#9bb6e8" emissiveIntensity={0.7} toneMapped={false} />
        </mesh>
      ))}
      {/* fingerprint pad */}
      <RoundedBox args={[0.16, 0.2, 0.02]} radius={0.03} position={[-0.1, -0.15, 0.085]}>
        <meshStandardMaterial ref={pad} color="#0c1626" emissive="#1f3a63" emissiveIntensity={0.6} toneMapped={false} />
      </RoundedBox>
      {/* handle */}
      <group ref={handle} position={[-0.1, -0.45, 0.08]}>
        <mesh rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.035, 0.035, 0.1, 20]} />
          <meshStandardMaterial color={P.steel} metalness={0.95} roughness={0.2} />
        </mesh>
        <mesh position={[0.2, 0, 0.05]} rotation-z={Math.PI / 2}>
          <capsuleGeometry args={[0.025, 0.36, 8, 16]} />
          <meshStandardMaterial color={P.steel} metalness={0.95} roughness={0.2} />
        </mesh>
      </group>
      {/* key cover */}
      <mesh position={[-0.1, -0.62, 0.085]}>
        <circleGeometry args={[0.03, 20]} />
        <meshStandardMaterial color={P.steelDark} metalness={0.8} roughness={0.3} />
      </mesh>
    </group>
  );
}
