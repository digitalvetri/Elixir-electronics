"use client";

import { ContactShadows, Environment, Lightformer } from "@react-three/drei";

/**
 * Procedural studio lighting. No HDR download: the environment is built from
 * light-former rectangles so the scene works offline and loads instantly.
 */
export function Studio({
  shadowY = -1,
  shadowScale = 6,
  shadowOpacity = 0.5,
  warm = true,
}: {
  shadowY?: number;
  shadowScale?: number;
  shadowOpacity?: number;
  warm?: boolean;
}) {
  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight position={[4, 7, 5]} intensity={1.2} />
      <Environment resolution={256} frames={1}>
        {/* soft top light */}
        <Lightformer form="rect" intensity={3.2} position={[0, 6, -1]} scale={[9, 5, 1]} rotation-x={Math.PI / 2} />
        {/* cool key, left */}
        <Lightformer form="rect" intensity={2.2} position={[-6, 2, 3]} scale={[3, 7, 1]} rotation-y={Math.PI / 3} color="#dbe7ff" />
        {/* warm rim, right */}
        <Lightformer
          form="rect"
          intensity={warm ? 1.6 : 1}
          position={[6, 1, 2]}
          scale={[2, 6, 1]}
          rotation-y={-Math.PI / 3}
          color={warm ? "#ffe0b0" : "#dbe7ff"}
        />
        {/* floor bounce */}
        <Lightformer form="ring" intensity={0.8} position={[0, -3, 4]} scale={5} color="#8fb3ff" />
      </Environment>
      <ContactShadows
        position={[0, shadowY, 0]}
        opacity={shadowOpacity}
        scale={shadowScale}
        blur={2.6}
        far={4}
        resolution={512}
        color="#04101f"
      />
    </>
  );
}
