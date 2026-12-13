"use client";

import { ContactShadows, Environment, Lightformer, MeshReflectorMaterial } from "@react-three/drei";

/**
 * Product-photography lighting: one large soft key from above-left, a cool
 * fill, a warm rim, and a reflective floor. The environment is built from
 * light-former panels, so nothing is downloaded and reflections on glass and
 * steel look like a real softbox set-up.
 */
export function Studio({
  shadowY = -1,
  shadowScale = 6,
  shadowOpacity = 0.5,
  warm = true,
  floor = false,
  floorColor = "#3a3230",
}: {
  shadowY?: number;
  shadowScale?: number;
  shadowOpacity?: number;
  warm?: boolean;
  /** Add a reflective studio floor at shadowY. */
  floor?: boolean;
  floorColor?: string;
}) {
  return (
    <>
      <hemisphereLight intensity={0.25} color="#eee9e4" groundColor="#1a1f2a" />
      {/* key light with a real shadow map */}
      <directionalLight
        position={[3.5, 6, 4.5]}
        intensity={2.4}
        color={warm ? "#fff3e0" : "#eef3ff"}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-radius={6}
      >
        <orthographicCamera attach="shadow-camera" args={[-5, 5, 5, -5, 0.5, 20]} />
      </directionalLight>
      {/* cool fill from the opposite side, no shadow */}
      <directionalLight position={[-5, 2, 2]} intensity={0.6} color="#e5e0db" />
      <Environment resolution={512} frames={1}>
        <Lightformer form="rect" intensity={3.6} position={[0, 6, -1]} scale={[9, 5, 1]} rotation-x={Math.PI / 2} />
        <Lightformer form="rect" intensity={2.4} position={[-6, 2, 3]} scale={[3, 7, 1]} rotation-y={Math.PI / 3} color="#fff1ea" />
        <Lightformer
          form="rect"
          intensity={warm ? 1.8 : 1.1}
          position={[6, 1, 2]}
          scale={[2, 6, 1]}
          rotation-y={-Math.PI / 3}
          color={warm ? "#ffe0b0" : "#fff1ea"}
        />
        <Lightformer form="ring" intensity={0.7} position={[0, -3, 4]} scale={5} color="#2ba3b5" />
        {/* thin strip lights give long highlights on brushed steel */}
        <Lightformer form="rect" intensity={1.2} position={[0, 3, 6]} scale={[12, 0.4, 1]} color="#ffffff" />
      </Environment>
      {floor && (
        <mesh position={[0, shadowY - 0.002, 0]} rotation-x={-Math.PI / 2} receiveShadow>
          <planeGeometry args={[40, 40]} />
          <MeshReflectorMaterial
            color={floorColor}
            roughness={0.55}
            metalness={0.2}
            mirror={0.35}
            blur={[400, 120]}
            resolution={768}
            mixBlur={1}
            mixStrength={1.6}
            depthScale={0.6}
            minDepthThreshold={0.6}
            maxDepthThreshold={1.2}
          />
        </mesh>
      )}
      <ContactShadows position={[0, shadowY, 0]} opacity={shadowOpacity} scale={shadowScale} blur={2.2} far={4} resolution={768} color="#15100b" />
    </>
  );
}
