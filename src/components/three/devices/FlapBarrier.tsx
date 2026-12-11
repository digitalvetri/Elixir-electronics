"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { P } from "../palette";
import { useReducedMotion } from "../SceneCanvas";

/**
 * Two stainless cabinets with acrylic wings that swing open on a cycle.
 * `lane` renders a second lane to the right for the building scene.
 */
export function FlapBarrier({ animate = true, scale = 1, lanes = 1 }: { animate?: boolean; scale?: number; lanes?: number }) {
  return (
    <group scale={scale}>
      {Array.from({ length: lanes + 1 }, (_, i) => (
        <Cabinet key={i} x={(i - lanes / 2) * 1.1} left={i < lanes} right={i > 0} animate={animate} phase={i * 0.6} />
      ))}
      {Array.from({ length: lanes }, (_, i) => (
        <LaneLight key={i} x={(i - lanes / 2 + 0.5) * 1.1} />
      ))}
    </group>
  );
}

function Cabinet({ x, left, right, animate, phase }: { x: number; left: boolean; right: boolean; animate: boolean; phase: number }) {
  const reduced = useReducedMotion();
  const wingL = useRef<THREE.Group>(null);
  const wingR = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() + phase;
    // open for ~1.5s every 4s
    const cycle = t % 4;
    const open = animate && !reduced ? THREE.MathUtils.smoothstep(cycle, 0.6, 1.1) * (1 - THREE.MathUtils.smoothstep(cycle, 2.4, 2.9)) : 0.9;
    const a = open * 1.35;
    if (wingL.current) wingL.current.rotation.y = -a;
    if (wingR.current) wingR.current.rotation.y = a;
  });
  return (
    <group position={[x, 0, 0]}>
      <RoundedBox args={[0.34, 1.0, 1.5]} radius={0.05} smoothness={3} position={[0, 0.5, 0]}>
        <meshStandardMaterial color={P.steel} metalness={0.9} roughness={0.28} />
      </RoundedBox>
      {/* dark top panel */}
      <RoundedBox args={[0.3, 0.04, 1.44]} radius={0.015} position={[0, 1.01, 0]}>
        <meshStandardMaterial color={P.body} roughness={0.4} />
      </RoundedBox>
      {/* reader puck */}
      <mesh position={[0, 1.04, 0.45]}>
        <cylinderGeometry args={[0.07, 0.07, 0.02, 24]} />
        <meshStandardMaterial color={P.glass} emissive={P.glow} emissiveIntensity={0.4} toneMapped={false} />
      </mesh>
      {/* wings */}
      {left && (
        <group ref={wingL} position={[0.17, 0.62, 0.05]}>
          <mesh position={[0.3, 0, 0]}>
            <boxGeometry args={[0.6, 0.55, 0.03]} />
            <meshPhysicalMaterial color="#cfe7ff" transparent opacity={0.45} roughness={0.05} metalness={0} clearcoat={1} />
          </mesh>
        </group>
      )}
      {right && (
        <group ref={wingR} position={[-0.17, 0.62, 0.05]}>
          <mesh position={[-0.3, 0, 0]}>
            <boxGeometry args={[0.6, 0.55, 0.03]} />
            <meshPhysicalMaterial color="#cfe7ff" transparent opacity={0.45} roughness={0.05} metalness={0} clearcoat={1} />
          </mesh>
        </group>
      )}
    </group>
  );
}

function LaneLight({ x }: { x: number }) {
  return (
    <mesh position={[x, 0.01, 0.9]} rotation-x={-Math.PI / 2}>
      <planeGeometry args={[0.7, 0.08]} />
      <meshStandardMaterial color={P.granted} emissive={P.granted} emissiveIntensity={1.2} toneMapped={false} />
    </mesh>
  );
}
