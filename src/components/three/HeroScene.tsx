"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { DomeCamera } from "./devices/Cameras";
import { FaceTerminal } from "./devices/FaceTerminal";
import { SmartLock } from "./devices/SmartLock";
import { SceneCanvas, useReducedMotion } from "./SceneCanvas";
import { Shadowed } from "./Shadowed";
import { Studio } from "./Studio";

/**
 * Camera rig: a slow dolly-in on load, then a gentle parallax that follows
 * the pointer the way a hand-held camera would, with heavy damping.
 */
function Rig({ children }: { children: React.ReactNode }) {
  const g = useRef<THREE.Group>(null);
  const reduced = useReducedMotion();
  const start = useRef<number | null>(null);
  useFrame((state, dt) => {
    if (!g.current) return;
    const t = state.clock.getElapsedTime();
    if (start.current === null) start.current = t;
    const tx = reduced ? 0 : state.pointer.x * 0.07;
    const ty = reduced ? 0 : -state.pointer.y * 0.04;
    g.current.rotation.y = THREE.MathUtils.damp(g.current.rotation.y, -0.5 + tx, 2.2, dt);
    g.current.rotation.x = THREE.MathUtils.damp(g.current.rotation.x, 0.02 + ty, 2.2, dt);
    // dolly: camera starts 0.7 units further back and settles over ~3 s
    const u = reduced ? 1 : Math.min(1, (t - start.current) / 3.2);
    const ease = 1 - Math.pow(1 - u, 3);
    state.camera.position.set(0.15, 0.12, 4.3 - 0.7 * ease);
    state.camera.lookAt(0.1, 0.1, 0);
  });
  return <group ref={g}>{children}</group>;
}

const wallMat = new THREE.MeshStandardMaterial({ color: "#1d2532", roughness: 0.85, metalness: 0.05 });
const panelMat = new THREE.MeshPhysicalMaterial({ color: "#121826", roughness: 0.35, metalness: 0.4, clearcoat: 0.3, clearcoatRoughness: 0.4 });
const frameMat = new THREE.MeshStandardMaterial({ color: "#8a93a0", metalness: 0.9, roughness: 0.32 });
const doorGlass = new THREE.MeshPhysicalMaterial({
  color: "#9ec4ff",
  transparent: true,
  opacity: 0.28,
  roughness: 0.03,
  metalness: 0,
  clearcoat: 1,
  transmission: 0.3,
  thickness: 0.05,
  ior: 1.5,
});

/**
 * Hero: a real entrance. Dark architectural wall with a face terminal at
 * eye height, a glass door with a smart lock on the left, a dome camera in
 * the soffit above. Nothing floats; the drama comes from light and glass.
 */
export function HeroScene() {
  return (
    <SceneCanvas
      eager
      className="absolute inset-0"
      camera={{ position: [0.15, 0.12, 4.3], fov: 30 }}
      effects={{ ao: true, bloom: 0.5, vignette: 0.35 }}
      poster={<div className="absolute inset-0 bg-[radial-gradient(60%_60%_at_65%_45%,rgba(46,229,157,0.14),transparent_70%)]" />}
    >
      <Studio shadowY={-1.55} shadowScale={9} shadowOpacity={0.5} />
      <Rig>
        <Shadowed>
          {/* wall slab, door height 2.2 so the terminal reads at true size */}
          <mesh position={[0.9, 0.0, -0.55]} material={wallMat}>
            <boxGeometry args={[4.4, 3.1, 0.3]} />
          </mesh>
          {/* feature panel behind the terminal */}
          <RoundedBox args={[1.1, 1.9, 0.05]} radius={0.02} position={[0.55, 0.05, -0.375]} material={panelMat} />
          {/* soffit */}
          <mesh position={[0.4, 1.68, 0.2]} material={wallMat}>
            <boxGeometry args={[5.2, 0.26, 1.8]} />
          </mesh>
          {/* door frame + glass leaf, hinged left, slightly ajar */}
          <group position={[-1.3, -0.45, -0.4]}>
            <mesh position={[-0.55, 0, 0]} material={frameMat}>
              <boxGeometry args={[0.06, 2.3, 0.12]} />
            </mesh>
            <mesh position={[0.6, 0, 0]} material={frameMat}>
              <boxGeometry args={[0.06, 2.3, 0.12]} />
            </mesh>
            <mesh position={[0, 1.13, 0]} material={frameMat}>
              <boxGeometry args={[1.2, 0.06, 0.12]} />
            </mesh>
            <group position={[-0.52, 0, 0]} rotation-y={0.3}>
              <mesh position={[0.54, 0, 0]} material={doorGlass}>
                <boxGeometry args={[1.08, 2.2, 0.02]} />
              </mesh>
              <mesh position={[1.04, 0, 0]} material={frameMat}>
                <boxGeometry args={[0.05, 2.2, 0.05]} />
              </mesh>
              <group position={[0.93, 0.0, 0.07]} scale={0.3}>
                <SmartLock withDoor={false} />
              </group>
            </group>
          </group>
          {/* wall-mounted terminal at eye height, about 40 cm tall */}
          <group position={[0.55, 0.12, -0.28]} scale={0.46}>
            <FaceTerminal />
          </group>
          {/* dome camera in the soffit */}
          <group position={[-0.35, 1.55, 0.55]} rotation-x={Math.PI} scale={0.32}>
            <DomeCamera />
          </group>
          {/* floor */}
          <mesh position={[0.4, -1.55, 0.6]} rotation-x={-Math.PI / 2}>
            <planeGeometry args={[9, 5]} />
            <meshPhysicalMaterial color="#0f1a2b" roughness={0.3} metalness={0.1} clearcoat={0.5} />
          </mesh>
          {/* skirting */}
          <mesh position={[0.9, -1.49, -0.38]} material={frameMat}>
            <boxGeometry args={[4.4, 0.1, 0.04]} />
          </mesh>
        </Shadowed>
      </Rig>
    </SceneCanvas>
  );
}
