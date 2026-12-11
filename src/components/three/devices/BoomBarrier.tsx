"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { P } from "../palette";
import { useReducedMotion } from "../SceneCanvas";

/** Boom barrier with striped arm and beacon. Arm lifts on a cycle. */
export function BoomBarrier({ animate = true, scale = 1, armLength = 3 }: { animate?: boolean; scale?: number; armLength?: number }) {
  const reduced = useReducedMotion();
  const arm = useRef<THREE.Group>(null);
  const beacon = useRef<THREE.MeshStandardMaterial>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const cycle = t % 7;
    const up = animate && !reduced ? THREE.MathUtils.smoothstep(cycle, 1, 3) * (1 - THREE.MathUtils.smoothstep(cycle, 4.5, 6.5)) : 0.85;
    if (arm.current) arm.current.rotation.z = up * (Math.PI / 2 - 0.12);
    if (beacon.current) beacon.current.emissiveIntensity = up > 0.02 && up < 0.98 ? 1 + Math.sin(t * 14) * 1 : 0.3;
  });
  const stripes = Math.round(armLength / 0.5);
  return (
    <group scale={scale}>
      {/* housing */}
      <RoundedBox args={[0.42, 1.05, 0.36]} radius={0.04} smoothness={3} position={[0, 0.525, 0]}>
        <meshStandardMaterial color={P.beacon} roughness={0.45} metalness={0.2} />
      </RoundedBox>
      <RoundedBox args={[0.46, 0.06, 0.4]} radius={0.02} position={[0, 1.06, 0]}>
        <meshStandardMaterial color={P.body} roughness={0.5} />
      </RoundedBox>
      {/* beacon */}
      <mesh position={[0, 1.14, 0]}>
        <cylinderGeometry args={[0.07, 0.08, 0.1, 20]} />
        <meshStandardMaterial ref={beacon} color="#ff6b1a" emissive="#ff6b1a" emissiveIntensity={0.3} toneMapped={false} />
      </mesh>
      {/* pivot + arm */}
      <group ref={arm} position={[0.21, 0.85, 0]}>
        <mesh rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.09, 0.09, 0.3, 24]} />
          <meshStandardMaterial color={P.body} roughness={0.4} />
        </mesh>
        <mesh position={[armLength / 2 + 0.1, 0, 0]}>
          <boxGeometry args={[armLength, 0.09, 0.05]} />
          <meshStandardMaterial color={P.white} roughness={0.4} />
        </mesh>
        {Array.from({ length: stripes }, (_, i) => i).map((i) =>
          i % 2 === 0 ? (
            <mesh key={i} position={[0.1 + i * 0.5 + 0.25, 0, 0.001]}>
              <boxGeometry args={[0.5, 0.092, 0.052]} />
              <meshStandardMaterial color={P.denied} roughness={0.4} />
            </mesh>
          ) : null,
        )}
        {/* arm tip light */}
        <mesh position={[armLength + 0.08, 0, 0]}>
          <sphereGeometry args={[0.035, 12, 12]} />
          <meshStandardMaterial color={P.denied} emissive={P.denied} emissiveIntensity={1.2} toneMapped={false} />
        </mesh>
      </group>
      {/* base plate */}
      <mesh position={[0, 0.01, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[0.7, 0.6]} />
        <meshStandardMaterial color={P.steelDark} metalness={0.7} roughness={0.5} />
      </mesh>
    </group>
  );
}
