"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { motorMove, Spring } from "../motion";
import { P } from "../palette";
import { useReducedMotion } from "../SceneCanvas";

/** Shared gate timing so the car, the arm and the beacon agree. */
export const GATE_CYCLE = 16;
export const GATE_OPEN_AT = 3.4;
export const GATE_OPEN_TIME = 1.6;
export const GATE_CLOSE_AT = 8.6;
export const GATE_CLOSE_TIME = 1.9;

/** 0..1 target arm position as a function of cycle time. */
export function gateTarget(t: number) {
  const c = t % GATE_CYCLE;
  if (c < GATE_OPEN_AT) return 0;
  if (c < GATE_CLOSE_AT) return motorMove(c, GATE_OPEN_AT, GATE_OPEN_TIME, 0.35);
  return 1 - motorMove(c, GATE_CLOSE_AT, GATE_CLOSE_TIME, 0.35);
}

/**
 * Boom barrier. The arm follows a motor profile through a spring, so it
 * ramps up, runs, and settles with the small bounce a real 4 m arm has.
 */
export function BoomBarrier({ animate = true, scale = 1, armLength = 3 }: { animate?: boolean; scale?: number; armLength?: number }) {
  const reduced = useReducedMotion();
  const arm = useRef<THREE.Group>(null);
  const tip = useRef<THREE.Mesh>(null);
  const beacon = useRef<THREE.MeshStandardMaterial>(null);
  const spring = useMemo(() => new Spring(0.85, 90, 11), []);
  const ARM_UP = Math.PI / 2 - 0.1;

  useFrame(({ clock }, dt) => {
    const t = clock.getElapsedTime();
    const target = animate && !reduced ? gateTarget(t) : 0.85;
    const x = spring.step(target, dt);
    const moving = Math.abs(spring.v) > 0.02 || Math.abs(target - x) > 0.01;
    if (arm.current) {
      arm.current.rotation.z = x * ARM_UP;
      // long arms flex under their own weight when horizontal
      arm.current.rotation.y = 0;
    }
    if (tip.current) tip.current.position.y = -(1 - x) * 0.025 * armLength;
    if (beacon.current) beacon.current.emissiveIntensity = moving ? 1.6 + Math.sin(t * 16) * 1.4 : 0.25;
  });
  const stripes = Math.round(armLength / 0.5);
  return (
    <group scale={scale}>
      {/* housing: powder-coated steel with a slight sheen */}
      <RoundedBox args={[0.42, 1.05, 0.36]} radius={0.03} smoothness={4} position={[0, 0.525, 0]} castShadow receiveShadow>
        <meshPhysicalMaterial color={P.beacon} roughness={0.42} metalness={0.15} clearcoat={0.4} clearcoatRoughness={0.3} />
      </RoundedBox>
      {/* door seam + vents */}
      <mesh position={[0, 0.5, 0.181]}>
        <planeGeometry args={[0.34, 0.9]} />
        <meshStandardMaterial color="#d08f1c" roughness={0.5} />
      </mesh>
      {[0.2, 0.26, 0.32].map((y) => (
        <mesh key={y} position={[0, y, 0.182]}>
          <planeGeometry args={[0.26, 0.012]} />
          <meshStandardMaterial color="#5a3d08" roughness={0.8} />
        </mesh>
      ))}
      <RoundedBox args={[0.46, 0.06, 0.4]} radius={0.015} position={[0, 1.06, 0]} castShadow>
        <meshStandardMaterial color={P.body} roughness={0.5} metalness={0.3} />
      </RoundedBox>
      {/* beacon */}
      <mesh position={[0, 1.14, 0]}>
        <cylinderGeometry args={[0.07, 0.08, 0.1, 24]} />
        <meshPhysicalMaterial ref={beacon} color="#ff6b1a" emissive="#ff6b1a" emissiveIntensity={0.25} roughness={0.15} transmission={0.2} thickness={0.2} toneMapped={false} />
      </mesh>
      {/* pivot + arm */}
      <group ref={arm} position={[0.21, 0.85, 0]}>
        <mesh rotation-x={Math.PI / 2} castShadow>
          <cylinderGeometry args={[0.09, 0.09, 0.3, 32]} />
          <meshStandardMaterial color={P.body} roughness={0.4} metalness={0.5} />
        </mesh>
        {/* arm: octagonal aluminium profile */}
        <mesh position={[armLength / 2 + 0.1, 0, 0]} rotation-z={Math.PI / 2} castShadow>
          <cylinderGeometry args={[0.045, 0.045, armLength, 8]} />
          <meshStandardMaterial color={P.white} roughness={0.35} metalness={0.3} />
        </mesh>
        {Array.from({ length: stripes }, (_, i) => i).map((i) =>
          i % 2 === 0 ? (
            <mesh key={i} position={[0.1 + i * 0.5 + 0.25, 0, 0]} rotation-z={Math.PI / 2}>
              <cylinderGeometry args={[0.0465, 0.0465, 0.5, 8]} />
              <meshStandardMaterial color={P.denied} roughness={0.35} metalness={0.3} />
            </mesh>
          ) : null,
        )}
        {/* tip light */}
        <mesh ref={tip} position={[armLength + 0.1, 0, 0]}>
          <sphereGeometry args={[0.035, 16, 16]} />
          <meshStandardMaterial color={P.denied} emissive={P.denied} emissiveIntensity={1.4} toneMapped={false} />
        </mesh>
      </group>
      {/* base plate with anchor bolts */}
      <mesh position={[0, 0.01, 0]} rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[0.7, 0.6]} />
        <meshStandardMaterial color={P.steelDark} metalness={0.7} roughness={0.5} />
      </mesh>
      {[-0.28, 0.28].map((x) =>
        [-0.23, 0.23].map((z) => (
          <mesh key={`${x}${z}`} position={[x, 0.02, z]}>
            <cylinderGeometry args={[0.02, 0.02, 0.03, 12]} />
            <meshStandardMaterial color="#78736e" metalness={0.9} roughness={0.35} />
          </mesh>
        )),
      )}
    </group>
  );
}
