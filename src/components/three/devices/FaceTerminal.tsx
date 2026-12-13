"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { P } from "../palette";
import { makeTerminalScreen, type ScreenState } from "../screen-texture";
import { useReducedMotion } from "../SceneCanvas";

/**
 * Visible-light face terminal (SpeedFace / AiFace class).
 * Cycles idle → scanning → granted every few seconds unless reduced motion.
 */
export function FaceTerminal({ animate = true, scale = 1 }: { animate?: boolean; scale?: number }) {
  const reduced = useReducedMotion();
  const screenMat = useRef<THREE.MeshStandardMaterial>(null);
  const ledMat = useRef<THREE.MeshStandardMaterial>(null);
  const scanLine = useRef<THREE.Mesh>(null);

  const textures = useMemo(
    () => ({
      idle: makeTerminalScreen("idle"),
      scanning: makeTerminalScreen("scanning"),
      granted: makeTerminalScreen("granted"),
    }),
    [],
  );
  useEffect(() => () => Object.values(textures).forEach((t) => t.dispose()), [textures]);

  const stateRef = useRef<ScreenState>("granted");
  const ledColor = useMemo(() => new THREE.Color(), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const cycle = animate && !reduced ? t % 6 : 4; // frozen on "granted" when static
    const state: ScreenState = cycle < 2.2 ? "idle" : cycle < 3.6 ? "scanning" : "granted";
    if (state !== stateRef.current && screenMat.current) {
      stateRef.current = state;
      screenMat.current.map = textures[state];
      screenMat.current.emissiveMap = textures[state];
      screenMat.current.needsUpdate = true;
    }
    if (ledMat.current) {
      const target = state === "granted" ? P.granted : state === "scanning" ? P.glow : "#4f4a45";
      ledColor.set(target);
      ledMat.current.emissive.lerp(ledColor, 0.12);
      ledMat.current.emissiveIntensity = state === "idle" ? 0.6 : 1.8 + Math.sin(t * 6) * 0.2;
    }
    if (scanLine.current) {
      const m = scanLine.current.material as THREE.MeshBasicMaterial;
      if (state === "scanning") {
        const p = (cycle - 2.2) / 1.4;
        scanLine.current.position.y = 0.55 - p * 1.1;
        m.opacity = 0.75;
      } else {
        m.opacity = 0;
      }
    }
  });

  return (
    <group scale={scale}>
      {/* back plate */}
      <RoundedBox args={[0.98, 1.92, 0.08]} radius={0.06} smoothness={4} position={[0, 0, -0.06]}>
        <meshStandardMaterial color={P.bodyLight} metalness={0.4} roughness={0.5} />
      </RoundedBox>
      {/* body */}
      <RoundedBox args={[1, 1.9, 0.12]} radius={0.08} smoothness={4}>
        <meshStandardMaterial color={P.body} metalness={0.35} roughness={0.45} />
      </RoundedBox>
      {/* front glass */}
      <RoundedBox args={[0.92, 1.82, 0.02]} radius={0.06} smoothness={4} position={[0, 0, 0.065]}>
        <meshPhysicalMaterial color={P.glass} metalness={0.1} roughness={0.08} clearcoat={1} clearcoatRoughness={0.05} />
      </RoundedBox>
      {/* screen */}
      <mesh position={[0, -0.08, 0.078]}>
        <planeGeometry args={[0.78, 1.07]} />
        <meshStandardMaterial
          ref={screenMat}
          map={textures.granted}
          emissiveMap={textures.granted}
          emissive="#ffffff"
          emissiveIntensity={0.9}
          roughness={0.3}
          toneMapped={false}
        />
      </mesh>
      {/* scan line */}
      <mesh ref={scanLine} position={[0, 0, 0.082]}>
        <planeGeometry args={[0.78, 0.012]} />
        <meshBasicMaterial color={P.glow} transparent opacity={0} toneMapped={false} />
      </mesh>
      {/* camera module */}
      <group position={[0, 0.74, 0.08]}>
        <mesh position={[-0.16, 0, 0]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.05, 0.05, 0.02, 32]} />
          <meshStandardMaterial color="#1f1a1a" roughness={0.1} metalness={0.6} />
        </mesh>
        <mesh position={[0.16, 0, 0]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.05, 0.05, 0.02, 32]} />
          <meshStandardMaterial color="#1f1a1a" roughness={0.1} metalness={0.6} />
        </mesh>
        {/* lens glints */}
        <mesh position={[-0.145, 0.015, 0.012]}>
          <sphereGeometry args={[0.012, 12, 12]} />
          <meshBasicMaterial color="#9ed8e0" />
        </mesh>
        <mesh position={[0.175, 0.015, 0.012]}>
          <sphereGeometry args={[0.012, 12, 12]} />
          <meshBasicMaterial color="#9ed8e0" />
        </mesh>
        {/* IR array */}
        {[-0.05, -0.017, 0.017, 0.05].map((x) => (
          <mesh key={x} position={[x, 0, 0.011]}>
            <sphereGeometry args={[0.008, 8, 8]} />
            <meshStandardMaterial color="#3a0d0d" emissive="#6b1111" emissiveIntensity={0.6} />
          </mesh>
        ))}
      </group>
      {/* status LED ring */}
      <mesh position={[0, 0.74, 0.082]}>
        <ringGeometry args={[0.3, 0.315, 64]} />
        <meshStandardMaterial ref={ledMat} color="#2a2424" emissive={P.granted} emissiveIntensity={1.5} toneMapped={false} />
      </mesh>
      {/* fingerprint sensor */}
      <RoundedBox args={[0.3, 0.2, 0.02]} radius={0.03} position={[0, -0.78, 0.075]}>
        <meshStandardMaterial color="#1f1a15" roughness={0.3} />
      </RoundedBox>
      <mesh position={[0, -0.78, 0.087]}>
        <planeGeometry args={[0.22, 0.13]} />
        <meshStandardMaterial color="#3a3530" emissive="#2ba3b5" emissiveIntensity={0.5} toneMapped={false} />
      </mesh>
      {/* card reader mark */}
      <mesh position={[0, -0.6, 0.082]}>
        <ringGeometry args={[0.05, 0.058, 32]} />
        <meshBasicMaterial color="#6f6a65" />
      </mesh>
    </group>
  );
}
