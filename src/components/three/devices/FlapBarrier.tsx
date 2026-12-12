"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { motorMove, Spring } from "../motion";
import { P } from "../palette";
import { useReducedMotion } from "../SceneCanvas";

/** Per-lane timing: badge tap, wings swing, person walks through, wings close. */
export const LANE_CYCLE = 6;
export const LANE_TAP_AT = 0.8;
export const LANE_OPEN_AT = 1.1;
export const LANE_CLOSE_AT = 3.6;

export function laneTarget(t: number) {
  const c = t % LANE_CYCLE;
  if (c < LANE_OPEN_AT) return 0;
  if (c < LANE_CLOSE_AT) return motorMove(c, LANE_OPEN_AT, 0.55, 0.4);
  return 1 - motorMove(c, LANE_CLOSE_AT, 0.7, 0.4);
}

/**
 * Brushed-steel cabinets with acrylic wings. Wings are servo-driven and
 * settle through a spring; lane lights switch from red to green as they open.
 */
export function FlapBarrier({
  animate = true,
  scale = 1,
  lanes = 1,
  people = false,
}: {
  animate?: boolean;
  scale?: number;
  lanes?: number;
  /** Render people walking through each lane (building scene). */
  people?: boolean;
}) {
  return (
    <group scale={scale}>
      {Array.from({ length: lanes + 1 }, (_, i) => (
        <Cabinet key={i} x={(i - lanes / 2) * 1.1} left={i < lanes} right={i > 0} animate={animate} phaseL={i * 2.3} phaseR={(i - 1) * 2.3} />
      ))}
      {Array.from({ length: lanes }, (_, i) => (
        <LaneLight key={i} x={(i - lanes / 2 + 0.5) * 1.1} phase={i * 2.3} animate={animate} />
      ))}
      {people &&
        Array.from({ length: lanes }, (_, i) => <Walker key={i} x={(i - lanes / 2 + 0.5) * 1.1} phase={i * 2.3} animate={animate} />)}
    </group>
  );
}

const steelMat = new THREE.MeshPhysicalMaterial({ color: P.steel, metalness: 0.92, roughness: 0.3, clearcoat: 0.2 });
const wingMat = new THREE.MeshPhysicalMaterial({
  color: "#dbeeff",
  transparent: true,
  opacity: 0.6,
  roughness: 0.04,
  metalness: 0,
  clearcoat: 1,
  transmission: 0.35,
  thickness: 0.04,
  ior: 1.49,
});

function Cabinet({
  x,
  left,
  right,
  animate,
  phaseL,
  phaseR,
}: {
  x: number;
  left: boolean;
  right: boolean;
  animate: boolean;
  phaseL: number;
  phaseR: number;
}) {
  const reduced = useReducedMotion();
  const wingL = useRef<THREE.Group>(null);
  const wingR = useRef<THREE.Group>(null);
  const puck = useRef<THREE.MeshStandardMaterial>(null);
  const sL = useMemo(() => new Spring(0, 160, 14), []);
  const sR = useMemo(() => new Spring(0, 160, 14), []);
  useFrame(({ clock }, dt) => {
    const t = clock.getElapsedTime();
    const live = animate && !reduced;
    const aL = sL.step(live ? laneTarget(t + phaseL) : 0.9, dt) * 1.35;
    const aR = sR.step(live ? laneTarget(t + phaseR) : 0.9, dt) * 1.35;
    if (wingL.current) wingL.current.rotation.y = -aL;
    if (wingR.current) wingR.current.rotation.y = aR;
    if (puck.current) {
      const c = (t + phaseL) % LANE_CYCLE;
      const tapped = c > LANE_TAP_AT && c < LANE_TAP_AT + 0.5;
      puck.current.emissive.set(tapped ? P.granted : P.glow);
      puck.current.emissiveIntensity = tapped ? 2.4 : 0.5;
    }
  });
  return (
    <group position={[x, 0, 0]}>
      <RoundedBox args={[0.34, 1.0, 1.5]} radius={0.04} smoothness={4} position={[0, 0.5, 0]} material={steelMat} castShadow receiveShadow />
      {/* dark acrylic top panel */}
      <RoundedBox args={[0.3, 0.04, 1.44]} radius={0.015} position={[0, 1.01, 0]} castShadow>
        <meshPhysicalMaterial color={P.body} roughness={0.2} clearcoat={1} clearcoatRoughness={0.1} />
      </RoundedBox>
      {/* card reader puck */}
      <mesh position={[0, 1.04, 0.45]}>
        <cylinderGeometry args={[0.07, 0.07, 0.02, 32]} />
        <meshStandardMaterial ref={puck} color={P.glass} emissive={P.glow} emissiveIntensity={0.5} toneMapped={false} />
      </mesh>
      {/* direction indicator */}
      <mesh position={[0.171, 0.8, 0.45]} rotation-y={Math.PI / 2}>
        <circleGeometry args={[0.05, 24]} />
        <meshStandardMaterial color="#0a1526" emissive={P.granted} emissiveIntensity={1.2} toneMapped={false} />
      </mesh>
      {/* wings */}
      {left && (
        <group ref={wingL} position={[0.17, 0.62, 0.05]}>
          <mesh position={[0.3, 0, 0]} material={wingMat} castShadow>
            <boxGeometry args={[0.6, 0.55, 0.025]} />
          </mesh>
        </group>
      )}
      {right && (
        <group ref={wingR} position={[-0.17, 0.62, 0.05]}>
          <mesh position={[-0.3, 0, 0]} material={wingMat} castShadow>
            <boxGeometry args={[0.6, 0.55, 0.025]} />
          </mesh>
        </group>
      )}
    </group>
  );
}

function LaneLight({ x, phase, animate }: { x: number; phase: number; animate: boolean }) {
  const reduced = useReducedMotion();
  const mat = useRef<THREE.MeshStandardMaterial>(null);
  useFrame(({ clock }) => {
    if (!mat.current) return;
    const open = animate && !reduced ? laneTarget(clock.getElapsedTime() + phase) > 0.5 : true;
    mat.current.emissive.set(open ? P.granted : P.denied);
    mat.current.color.set(open ? P.granted : P.denied);
  });
  return (
    <mesh position={[x, 0.012, 0.9]} rotation-x={-Math.PI / 2}>
      <planeGeometry args={[0.7, 0.06]} />
      <meshStandardMaterial ref={mat} color={P.granted} emissive={P.granted} emissiveIntensity={1.3} toneMapped={false} />
    </mesh>
  );
}

const skin = new THREE.MeshStandardMaterial({ color: "#8d6748", roughness: 0.8 });
const shirt = new THREE.MeshStandardMaterial({ color: "#2d3a52", roughness: 0.9 });
const trousers = new THREE.MeshStandardMaterial({ color: "#1c2130", roughness: 0.9 });
const hair = new THREE.MeshStandardMaterial({ color: "#1a1410", roughness: 0.9 });

/**
 * A person walking through a lane: approaches, pauses to tap a badge, walks
 * on once the wings open. Legs and arms swing with the stride.
 */
function Walker({ x, phase, animate }: { x: number; phase: number; animate: boolean }) {
  const reduced = useReducedMotion();
  const g = useRef<THREE.Group>(null);
  const legL = useRef<THREE.Group>(null);
  const legR = useRef<THREE.Group>(null);
  const armL = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!g.current) return;
    if (!animate || reduced) {
      g.current.visible = false;
      return;
    }
    const c = (clock.getElapsedTime() + phase) % LANE_CYCLE;
    // z: start 2.4 m out, stop at 0.75 (reader), walk through to -2.6
    let z: number;
    let speed = 0;
    if (c < LANE_TAP_AT) {
      const u = c / LANE_TAP_AT;
      z = 2.4 - (2.4 - 0.75) * (1 - (1 - u) * (1 - u)); // decelerate to the reader
      speed = 1 - u;
    } else if (c < LANE_OPEN_AT + 0.35) {
      z = 0.75;
    } else if (c < LANE_OPEN_AT + 0.35 + 2.0) {
      const u = (c - LANE_OPEN_AT - 0.35) / 2.0;
      z = 0.75 - 3.35 * u * (0.4 + 0.6 * u); // accelerate away
      speed = Math.min(1, u * 3);
    } else {
      g.current.visible = false;
      return;
    }
    g.current.visible = true;
    g.current.position.set(x, 0, z);
    const stride = Math.sin(clock.getElapsedTime() * 7.5) * 0.55 * speed;
    if (legL.current) legL.current.rotation.x = stride;
    if (legR.current) legR.current.rotation.x = -stride;
    if (armL.current) armL.current.rotation.x = -stride * 0.6;
    if (armR.current) armR.current.rotation.x = stride * 0.6;
    // badge tap: raise right arm
    const tap = c > LANE_TAP_AT - 0.2 && c < LANE_TAP_AT + 0.5;
    if (armR.current && tap) armR.current.rotation.x = -1.2;
    g.current.position.y = Math.abs(Math.sin(clock.getElapsedTime() * 7.5)) * 0.02 * speed;
  });
  return (
    <group ref={g} rotation-y={Math.PI}>
      {/* torso */}
      <mesh position={[0, 1.2, 0]} material={shirt} castShadow>
        <capsuleGeometry args={[0.16, 0.42, 6, 12]} />
      </mesh>
      {/* head */}
      <mesh position={[0, 1.66, 0]} material={skin} castShadow>
        <sphereGeometry args={[0.11, 20, 16]} />
      </mesh>
      <mesh position={[0, 1.7, -0.01]} material={hair}>
        <sphereGeometry args={[0.112, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      {/* legs */}
      <group ref={legL} position={[-0.09, 0.9, 0]}>
        <mesh position={[0, -0.42, 0]} material={trousers} castShadow>
          <capsuleGeometry args={[0.07, 0.7, 4, 10]} />
        </mesh>
      </group>
      <group ref={legR} position={[0.09, 0.9, 0]}>
        <mesh position={[0, -0.42, 0]} material={trousers} castShadow>
          <capsuleGeometry args={[0.07, 0.7, 4, 10]} />
        </mesh>
      </group>
      {/* arms */}
      <group ref={armL} position={[-0.23, 1.4, 0]}>
        <mesh position={[0, -0.3, 0]} material={shirt} castShadow>
          <capsuleGeometry args={[0.05, 0.5, 4, 10]} />
        </mesh>
      </group>
      <group ref={armR} position={[0.23, 1.4, 0]}>
        <mesh position={[0, -0.3, 0]} material={shirt} castShadow>
          <capsuleGeometry args={[0.05, 0.5, 4, 10]} />
        </mesh>
      </group>
    </group>
  );
}
