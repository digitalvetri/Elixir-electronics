"use client";

import { RoundedBox } from "@react-three/drei";
import { useEffect, useMemo } from "react";
import { P } from "../palette";
import { makeDashboardScreen } from "../screen-texture";

/** Laptop showing the attendance dashboard. */
export function SoftwareScreen({ scale = 1 }: { scale?: number }) {
  const tex = useMemo(() => makeDashboardScreen(), []);
  useEffect(() => () => tex.dispose(), [tex]);
  return (
    <group scale={scale}>
      {/* base */}
      <RoundedBox args={[2.2, 0.08, 1.5]} radius={0.03} position={[0, 0.04, 0.2]}>
        <meshStandardMaterial color={P.steel} metalness={0.9} roughness={0.3} />
      </RoundedBox>
      <mesh position={[0, 0.085, 0.3]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[1.9, 0.9]} />
        <meshStandardMaterial color={P.body} roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.085, 0.85]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[0.8, 0.45]} />
        <meshStandardMaterial color={P.steelDark} roughness={0.5} />
      </mesh>
      {/* lid */}
      <group position={[0, 0.08, -0.55]} rotation-x={-1.25}>
        <RoundedBox args={[2.2, 0.06, 1.42]} radius={0.03} position={[0, 0, -0.71]}>
          <meshStandardMaterial color={P.steel} metalness={0.9} roughness={0.3} />
        </RoundedBox>
        <mesh position={[0, 0.035, -0.71]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[2.02, 1.26]} />
          <meshStandardMaterial map={tex} emissiveMap={tex} emissive="#ffffff" emissiveIntensity={0.55} roughness={0.35} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}
