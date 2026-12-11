"use client";

import { Grid } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import { BoomBarrier } from "./devices/BoomBarrier";
import { BulletCamera, DomeCamera } from "./devices/Cameras";
import { FaceTerminal } from "./devices/FaceTerminal";
import { FlapBarrier } from "./devices/FlapBarrier";
import { SmartLock } from "./devices/SmartLock";
import { P } from "./palette";
import { SceneCanvas } from "./SceneCanvas";
import { Studio } from "./Studio";

/** One stop on the scroll tour. Order matters: it maps to scroll progress. */
export interface Chapter {
  id: string;
  title: string;
  body: string;
  productSlug: string;
  productName: string;
  camera: [number, number, number];
  look: [number, number, number];
  marker: [number, number, number];
}

export const chapters: Chapter[] = [
  {
    id: "overview",
    title: "One partner for the whole site",
    body: "Gate, lobby, every door and every corridor, supplied and installed by one team, running on one software.",
    productSlug: "",
    productName: "",
    camera: [15, 11, 17],
    look: [0, 0.4, 0.5],
    marker: [0, -10, 0],
  },
  {
    id: "gate",
    title: "The gate opens for the right vehicles",
    body: "A number-plate camera reads the car, the boom barrier lifts for residents and staff, and every entry is logged with a photo.",
    productSlug: "zkteco-bg300",
    productName: "BG300 boom barrier",
    camera: [-4.6, 2.6, 11.8],
    look: [-0.4, 0.8, 6.3],
    marker: [0, 0, 6.2],
  },
  {
    id: "lobby",
    title: "Walk through, no card to fumble",
    body: "Face terminals on the flap barriers recognise employees in under a second. Visitors get a QR code on their phone.",
    productSlug: "zkteco-fbl5000",
    productName: "FBL5000 flap barrier",
    camera: [1.9, 1.6, 7.6],
    look: [0, 0.55, 2.0],
    marker: [0, 0, 2.1],
  },
  {
    id: "office",
    title: "Each door knows who may open it",
    body: "A face terminal at the cabin door, wired to a controller in the server room. Access by person, door and time of day.",
    productSlug: "zkteco-speedface-v5l",
    productName: "SpeedFace V5L",
    camera: [7.3, 1.75, 0.3],
    look: [5.05, 1.25, -1.9],
    marker: [5.8, 0, -1.9],
  },
  {
    id: "server",
    title: "The server room stays shut",
    body: "A fingerprint lock with an audit trail, so you know exactly who went in on Saturday night.",
    productSlug: "zkteco-al40b",
    productName: "AL40B smart lock",
    camera: [-4.6, 1.8, 1.4],
    look: [-6.1, 1.05, -2],
    marker: [-6.1, 0, -1.3],
  },
  {
    id: "cctv",
    title: "Cameras cover what people miss",
    body: "Dome cameras inside, bullets on the perimeter, one recorder you can open on your phone from anywhere.",
    productSlug: "zkteco-dome-4mp",
    productName: "4 MP dome camera",
    camera: [-13, 7.5, 11],
    look: [0, 1.6, 0],
    marker: [0, -10, 0],
  },
];

function CameraRig({ progress }: { progress: MutableRefObject<number> }) {
  const { camera } = useThree();
  const posCurve = useMemo(
    () => new THREE.CatmullRomCurve3(chapters.map((c) => new THREE.Vector3(...c.camera)), false, "centripetal", 0.4),
    [],
  );
  const lookCurve = useMemo(
    () => new THREE.CatmullRomCurve3(chapters.map((c) => new THREE.Vector3(...c.look)), false, "centripetal", 0.4),
    [],
  );
  const target = useMemo(() => new THREE.Vector3(), []);
  const look = useMemo(() => new THREE.Vector3(0, 0.4, 0.5), []);
  const tmp = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, dt) => {
    const p = THREE.MathUtils.clamp(progress.current, 0, 1);
    posCurve.getPointAt(p, target);
    lookCurve.getPointAt(p, tmp);
    const k = 1 - Math.exp(-dt * 4.5);
    camera.position.lerp(target, k);
    look.lerp(tmp, k);
    camera.lookAt(look);
  });
  return null;
}

function Marker({ progress, index }: { progress: MutableRefObject<number>; index: number }) {
  const mat = useRef<THREE.MeshStandardMaterial>(null);
  const ring = useRef<THREE.Mesh>(null);
  const c = chapters[index]!;
  useFrame(({ clock }) => {
    const n = chapters.length - 1;
    const active = 1 - Math.min(1, Math.abs(progress.current * n - index) * 2.2);
    if (mat.current) {
      mat.current.opacity = Math.max(0, active) * 0.9;
      mat.current.emissiveIntensity = 1 + Math.sin(clock.getElapsedTime() * 3) * 0.4;
    }
    if (ring.current) {
      const s = 1 + ((clock.getElapsedTime() * 0.6) % 1) * 0.6;
      ring.current.scale.setScalar(s);
    }
  });
  return (
    <mesh ref={ring} position={[c.marker[0], c.marker[1] + 0.02, c.marker[2]]} rotation-x={-Math.PI / 2}>
      <ringGeometry args={[0.9, 1.0, 48]} />
      <meshStandardMaterial ref={mat} color={P.granted} emissive={P.granted} transparent opacity={0} toneMapped={false} />
    </mesh>
  );
}

const wall = new THREE.MeshStandardMaterial({ color: "#dfe4ec", roughness: 0.75 });
const dark = new THREE.MeshStandardMaterial({ color: P.body, roughness: 0.6 });
const glass = new THREE.MeshPhysicalMaterial({ color: "#9cc6ff", transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0, clearcoat: 1 });
const windowGlow = new THREE.MeshStandardMaterial({ color: "#163a6b", emissive: "#2f74d8", emissiveIntensity: 0.6, toneMapped: false });
const asphalt = new THREE.MeshStandardMaterial({ color: "#0e1d36", roughness: 0.95 });
const pole = new THREE.MeshStandardMaterial({ color: P.steelDark, metalness: 0.7, roughness: 0.4 });

const carBody = new THREE.MeshStandardMaterial({ color: "#d8dde5", roughness: 0.35, metalness: 0.4 });
const carGlass = new THREE.MeshStandardMaterial({ color: "#0e1a2c", roughness: 0.1, metalness: 0.2 });
const tyre = new THREE.MeshStandardMaterial({ color: "#161a22", roughness: 0.9 });
const leaf = new THREE.MeshStandardMaterial({ color: "#2f7a4e", roughness: 0.8 });
const trunk = new THREE.MeshStandardMaterial({ color: "#5a3f2a", roughness: 0.9 });

/** A car that drives up to the gate, waits for the arm, and goes through. Timed to BoomBarrier's 7 s cycle. */
function Car() {
  const g = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!g.current) return;
    const t = clock.getElapsedTime() % 7;
    // approach 0-1.6s (z 11 -> 7.6), wait until 3.0, pass 3.0-4.6 (7.6 -> 2.8), then hidden
    let z: number;
    let visible = true;
    if (t < 1.6) z = 11 - THREE.MathUtils.smoothstep(t, 0, 1.6) * 3.4;
    else if (t < 3.0) z = 7.6;
    else if (t < 4.6) z = 7.6 - THREE.MathUtils.smoothstep(t, 3.0, 4.6) * 4.8;
    else {
      z = 2.8;
      visible = false;
    }
    g.current.position.z = z;
    g.current.visible = visible;
  });
  return (
    <group ref={g} position={[-0.3, 0, 11]}>
      <mesh position={[0, 0.42, 0]} material={carBody}>
        <boxGeometry args={[1.5, 0.5, 3.2]} />
      </mesh>
      <mesh position={[0, 0.88, -0.1]} material={carBody}>
        <boxGeometry args={[1.3, 0.5, 1.7]} />
      </mesh>
      <mesh position={[0, 0.9, 0.78]} material={carGlass} rotation-x={0.35}>
        <boxGeometry args={[1.2, 0.42, 0.04]} />
      </mesh>
      <mesh position={[0, 0.9, -0.98]} material={carGlass} rotation-x={-0.35}>
        <boxGeometry args={[1.2, 0.42, 0.04]} />
      </mesh>
      {[-0.7, 0.7].map((x) =>
        [1.05, -1.05].map((zz) => (
          <mesh key={`${x}${zz}`} position={[x, 0.3, zz]} rotation-z={Math.PI / 2} material={tyre}>
            <cylinderGeometry args={[0.3, 0.3, 0.22, 20]} />
          </mesh>
        )),
      )}
      {/* headlights */}
      {[-0.5, 0.5].map((x) => (
        <mesh key={x} position={[x, 0.5, 1.61]}>
          <boxGeometry args={[0.3, 0.12, 0.02]} />
          <meshStandardMaterial color="#fff6d6" emissive="#fff0c0" emissiveIntensity={1.5} toneMapped={false} />
        </mesh>
      ))}
      {/* number plate */}
      <mesh position={[0, 0.3, 1.61]}>
        <boxGeometry args={[0.5, 0.12, 0.02]} />
        <meshStandardMaterial color="#f5f5f0" />
      </mesh>
    </group>
  );
}

function Tree({ position, s = 1 }: { position: [number, number, number]; s?: number }) {
  return (
    <group position={position} scale={s}>
      <mesh position={[0, 0.4, 0]} material={trunk}>
        <cylinderGeometry args={[0.07, 0.1, 0.8, 8]} />
      </mesh>
      <mesh position={[0, 1.25, 0]} material={leaf}>
        <coneGeometry args={[0.75, 1.5, 7]} />
      </mesh>
      <mesh position={[0, 1.9, 0]} material={leaf}>
        <coneGeometry args={[0.5, 1.1, 7]} />
      </mesh>
    </group>
  );
}

function Compound() {
  const windows: [number, number][] = [];
  for (let i = 0; i < 9; i++) windows.push([-4.4 + i * 1.1, 1.0]);
  for (let i = 0; i < 9; i++) windows.push([-4.4 + i * 1.1, 2.25]);
  return (
    <group>
      {/* plot */}
      <mesh position={[0, -0.02, 0]} rotation-x={-Math.PI / 2} material={asphalt}>
        <planeGeometry args={[17, 13]} />
      </mesh>
      {/* driveway */}
      <mesh position={[0, 0.0, 4]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[4.4, 5]} />
        <meshStandardMaterial color="#182b4d" roughness={0.9} />
      </mesh>
      {/* compound walls */}
      <mesh position={[-5, 0.6, 6]} material={wall}>
        <boxGeometry args={[6, 1.2, 0.2]} />
      </mesh>
      <mesh position={[5, 0.6, 6]} material={wall}>
        <boxGeometry args={[6, 1.2, 0.2]} />
      </mesh>
      <mesh position={[-8, 0.6, 0]} material={wall}>
        <boxGeometry args={[0.2, 1.2, 12]} />
      </mesh>
      <mesh position={[8, 0.6, 0]} material={wall}>
        <boxGeometry args={[0.2, 1.2, 12]} />
      </mesh>
      <mesh position={[0, 0.6, -6]} material={wall}>
        <boxGeometry args={[16, 1.2, 0.2]} />
      </mesh>
      {/* gate posts */}
      <mesh position={[-2.2, 0.8, 6]} material={wall}>
        <boxGeometry args={[0.4, 1.6, 0.4]} />
      </mesh>
      <mesh position={[2.2, 0.8, 6]} material={wall}>
        <boxGeometry args={[0.4, 1.6, 0.4]} />
      </mesh>
      {/* guard booth */}
      <group position={[3.4, 0, 6.9]}>
        <mesh position={[0, 0.9, 0]} material={wall}>
          <boxGeometry args={[1.4, 1.8, 1.4]} />
        </mesh>
        <mesh position={[0, 1.2, 0.71]} material={glass}>
          <boxGeometry args={[1, 0.6, 0.02]} />
        </mesh>
        <mesh position={[0, 1.88, 0]} material={dark}>
          <boxGeometry args={[1.6, 0.14, 1.6]} />
        </mesh>
      </group>

      {/* main building */}
      <mesh position={[0, 1.6, -2]} material={wall}>
        <boxGeometry args={[10, 3.2, 6]} />
      </mesh>
      <mesh position={[0, 3.26, -2]} material={dark}>
        <boxGeometry args={[10.3, 0.14, 6.3]} />
      </mesh>
      {windows.map(([x, y], i) => (
        <group key={i} position={[x, y, 1.01]}>
          <mesh material={dark}>
            <boxGeometry args={[0.72, 0.62, 0.02]} />
          </mesh>
          <mesh position={[0, 0, 0.012]} material={windowGlow}>
            <boxGeometry args={[0.62, 0.52, 0.01]} />
          </mesh>
        </group>
      ))}
      {/* side windows east */}
      {[1.0, 2.25].map((y) =>
        [-4.2, -3.2, -0.4, 0.5].map((z) => (
          <group key={`${y}${z}`} position={[5.01, y, z]} rotation-y={Math.PI / 2}>
            <mesh material={dark}>
              <boxGeometry args={[0.72, 0.62, 0.02]} />
            </mesh>
            <mesh position={[0, 0, 0.012]} material={windowGlow}>
              <boxGeometry args={[0.62, 0.52, 0.01]} />
            </mesh>
          </group>
        )),
      )}
      {/* lobby glass box */}
      <mesh position={[0, 1.3, 2]} material={glass}>
        <boxGeometry args={[4.4, 2.6, 2.1]} />
      </mesh>
      <mesh position={[0, 2.62, 2]} material={dark}>
        <boxGeometry args={[4.7, 0.12, 2.4]} />
      </mesh>
      <mesh position={[0, 0.005, 2]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[4.3, 2.0]} />
        <meshStandardMaterial color="#e9edf3" roughness={0.3} metalness={0.1} />
      </mesh>
      {/* flap barriers in lobby */}
      <group position={[0, 0, 2.1]} scale={0.62}>
        <FlapBarrier lanes={2} />
      </group>
      {/* office door, east face */}
      <group position={[5.05, 0, -1.9]}>
        <mesh position={[0, 1.05, 0]} rotation-y={Math.PI / 2}>
          <boxGeometry args={[1.0, 2.1, 0.08]} />
          <meshStandardMaterial color="#3a2a1f" roughness={0.6} />
        </mesh>
        <mesh position={[0.02, 1.05, 0]} rotation-y={Math.PI / 2}>
          <boxGeometry args={[0.7, 1.6, 0.01]} />
          <meshStandardMaterial color="#47332a" roughness={0.6} />
        </mesh>
        <group position={[0.08, 1.35, 0.95]} rotation-y={Math.PI / 2} scale={0.42}>
          <FaceTerminal />
        </group>
      </group>
      {/* server room annex */}
      <mesh position={[-6.1, 1.2, -3.1]} material={wall}>
        <boxGeometry args={[1.8, 2.4, 2.2]} />
      </mesh>
      <mesh position={[-6.1, 2.45, -3.1]} material={dark}>
        <boxGeometry args={[2.0, 0.12, 2.4]} />
      </mesh>
      <group position={[-6.1, 0, -1.98]}>
        <mesh position={[0, 1.0, 0]}>
          <boxGeometry args={[0.95, 2.0, 0.08]} />
          <meshStandardMaterial color="#2f3a4c" roughness={0.5} metalness={0.4} />
        </mesh>
        <group position={[0.28, 1.05, 0.06]} scale={0.42}>
          <SmartLock withDoor={false} />
        </group>
      </group>
      {/* server rack vent lines */}
      {[0.5, 0.9, 1.3, 1.7].map((y) => (
        <mesh key={y} position={[-7.01, y, -3.1]} rotation-y={-Math.PI / 2}>
          <boxGeometry args={[1.4, 0.06, 0.02]} />
          <meshStandardMaterial color={P.steelDark} />
        </mesh>
      ))}

      <Car />
      <Tree position={[-7, 0, 4.6]} />
      <Tree position={[-6.2, 0, 5.2]} s={0.8} />
      <Tree position={[7.1, 0, -5]} s={0.9} />
      <Tree position={[6.6, 0, 4.4]} s={0.85} />
      <Tree position={[-7.2, 0, -5.2]} s={1.05} />
      {/* boom barrier at the gate */}
      <group position={[-2.6, 0, 6.6]} rotation-y={0}>
        <BoomBarrier armLength={4.2} scale={0.95} />
      </group>
      {/* LPR camera pole at gate */}
      <group position={[2.7, 0, 5.3]}>
        <mesh position={[0, 1.4, 0]} material={pole}>
          <cylinderGeometry args={[0.05, 0.06, 2.8, 12]} />
        </mesh>
        <group position={[0, 2.75, 0.1]} rotation-y={Math.PI} scale={0.55}>
          <BulletCamera />
        </group>
      </group>
      {/* perimeter bullet cameras on building corners */}
      {(
        [
          [5.1, 3.0, 1.1, -0.8],
          [-5.1, 3.0, 1.1, 0.8],
          [-5.1, 3.0, -5.1, 2.4],
        ] as [number, number, number, number][]
      ).map(([x, y, z, ry], i) => (
        <group key={i} position={[x, y, z]} rotation-y={ry} scale={0.5}>
          <BulletCamera />
        </group>
      ))}
      {/* dome cameras under lobby ceiling and over the driveway pole */}
      <group position={[-1.7, 2.5, 2.7]} rotation-x={Math.PI} scale={0.5}>
        <DomeCamera />
      </group>
      <group position={[1.7, 2.5, 2.7]} rotation-x={Math.PI} scale={0.5}>
        <DomeCamera />
      </group>
    </group>
  );
}

export function BuildingScene({ progress }: { progress: MutableRefObject<number> }) {
  return (
    <SceneCanvas
      className="absolute inset-0"
      camera={{ position: [15, 11, 17], fov: 38, near: 0.1, far: 120 }}
      dpr={[1, 1.4]}
      poster={<div className="absolute inset-0 blueprint" />}
    >
      <color attach="background" args={["#0b1b33"]} />
      <fog attach="fog" args={["#0b1b33", 22, 46]} />
      <Studio shadowY={0} shadowScale={26} shadowOpacity={0.35} warm={false} />
      <Grid
        position={[0, 0.003, 0]}
        args={[80, 80]}
        cellSize={1}
        cellThickness={0.6}
        cellColor="#1d3358"
        sectionSize={5}
        sectionThickness={1.1}
        sectionColor="#2a4a7d"
        fadeDistance={48}
        fadeStrength={1.5}
        infiniteGrid
      />
      <Compound />
      {chapters.map((_, i) => (
        <Marker key={i} progress={progress} index={i} />
      ))}
      <CameraRig progress={progress} />
    </SceneCanvas>
  );
}
