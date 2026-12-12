"use client";

import { Environment, Lightformer, Sky } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import { BoomBarrier, GATE_CYCLE } from "./devices/BoomBarrier";
import { BulletCamera, DomeCamera } from "./devices/Cameras";
import { FaceTerminal } from "./devices/FaceTerminal";
import { FlapBarrier } from "./devices/FlapBarrier";
import { SmartLock } from "./devices/SmartLock";
import { motorMove } from "./motion";
import { P } from "./palette";
import { SceneCanvas, useReducedMotion } from "./SceneCanvas";
import { Shadowed } from "./Shadowed";
import { asphaltTexture, concreteTexture, makeGrainTexture, pavingTexture } from "./textures";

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
    camera: [1.9, 1.4, 2.5],
    look: [-0.5, 0.8, 2.0],
    marker: [0, 0, 2.1],
  },
  {
    id: "office",
    title: "Each door knows who may open it",
    body: "A face terminal at the cabin door, wired to a controller in the server room. Access by person, door and time of day.",
    productSlug: "zkteco-speedface-v5l",
    productName: "SpeedFace V5L",
    camera: [6.0, 1.5, 1.7],
    look: [5.1, 1.3, -1.6],
    marker: [5.8, 0, -1.9],
  },
  {
    id: "server",
    title: "The server room stays shut",
    body: "A fingerprint lock with an audit trail, so you know exactly who went in on Saturday night.",
    productSlug: "zkteco-al40b",
    productName: "AL40B smart lock",
    camera: [-6.5, 1.5, 0.7],
    look: [-6.1, 1.0, -1.9],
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
  const aspectRef = useRef(0);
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

  useFrame((state, dt) => {
    // keep roughly the same horizontal field of view on portrait phones
    const cam = state.camera as THREE.PerspectiveCamera;
    const aspect = state.size.width / Math.max(1, state.size.height);
    if (aspect !== aspectRef.current) {
      aspectRef.current = aspect;
      cam.fov = THREE.MathUtils.clamp(
        THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(29)) / aspect)),
        38,
        68,
      );
      cam.updateProjectionMatrix();
    }
    const p = THREE.MathUtils.clamp(progress.current, 0, 1);
    // getPoint (not getPointAt): chapter i sits exactly at p = i / (n - 1)
    posCurve.getPoint(p, target);
    lookCurve.getPoint(p, tmp);
    const k = 1 - Math.exp(-dt * 3.2);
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
      mat.current.opacity = Math.max(0, active) * 0.6;
      mat.current.emissiveIntensity = 0.85 + Math.sin(clock.getElapsedTime() * 3) * 0.2;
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


/* ------------------------------------------------------------------ */
/* Materials                                                           */
/* ------------------------------------------------------------------ */

function useSiteMaterials() {
  return useMemo(() => {
    const concrete = concreteTexture();
    const asphalt = asphaltTexture();
    const paving = pavingTexture();
    const ground = makeGrainTexture({ key: "ground", base: "#6d6660", speckle: ["rgba(0,0,0,0.25)", "rgba(255,255,255,0.12)"], density: 0.5, repeat: [30, 30] });
    return {
      wall: new THREE.MeshStandardMaterial({ map: concrete, color: "#e3e1dc", roughness: 0.9 }),
      wallDark: new THREE.MeshStandardMaterial({ map: concrete, color: "#9a9ca3", roughness: 0.9 }),
      dark: new THREE.MeshStandardMaterial({ color: "#20262f", roughness: 0.55, metalness: 0.35 }),
      glass: new THREE.MeshPhysicalMaterial({ color: "#a7c7ee", transparent: true, opacity: 0.3, roughness: 0.03, metalness: 0, clearcoat: 1, transmission: 0.25, thickness: 0.1 }),
      windowLit: new THREE.MeshStandardMaterial({ color: "#2a2316", emissive: "#ffd39a", emissiveIntensity: 1.1, roughness: 0.1, toneMapped: false }),
      windowDark: new THREE.MeshPhysicalMaterial({ color: "#1b2433", roughness: 0.05, metalness: 0.2, clearcoat: 1 }),
      asphalt: new THREE.MeshStandardMaterial({ map: asphalt, color: "#5a5d63", roughness: 0.95 }),
      driveway: new THREE.MeshStandardMaterial({ map: asphalt, color: "#4a4d54", roughness: 0.95 }),
      paving: new THREE.MeshStandardMaterial({ map: paving, color: "#c9c7c2", roughness: 0.85 }),
      ground: new THREE.MeshStandardMaterial({ map: ground, color: "#8a847c", roughness: 1 }),
      kerb: new THREE.MeshStandardMaterial({ color: "#d9d6cf", roughness: 0.8 }),
      marking: new THREE.MeshStandardMaterial({ color: "#d3cfc4", roughness: 0.9 }),
      pole: new THREE.MeshStandardMaterial({ color: "#8d949c", metalness: 0.75, roughness: 0.38 }),
      lamp: new THREE.MeshStandardMaterial({ color: "#fff1d6", emissive: "#ffd58a", emissiveIntensity: 1.6, toneMapped: false }),
      leaf: new THREE.MeshStandardMaterial({ color: "#2f5a37", roughness: 0.95 }),
      leafLight: new THREE.MeshStandardMaterial({ color: "#3d6d3f", roughness: 0.95 }),
      trunk: new THREE.MeshStandardMaterial({ color: "#4a3a2c", roughness: 1 }),
      carBody: new THREE.MeshPhysicalMaterial({ color: "#cfd3d8", roughness: 0.25, metalness: 0.6, clearcoat: 1, clearcoatRoughness: 0.08 }),
      carGlass: new THREE.MeshPhysicalMaterial({ color: "#0f1a2a", roughness: 0.05, metalness: 0.1, clearcoat: 1 }),
      carTrim: new THREE.MeshStandardMaterial({ color: "#16191f", roughness: 0.6 }),
      tyre: new THREE.MeshStandardMaterial({ color: "#14171c", roughness: 0.95 }),
      rim: new THREE.MeshStandardMaterial({ color: "#aeb4bb", metalness: 0.9, roughness: 0.3 }),
    };
  }, []);
}
type Mats = ReturnType<typeof useSiteMaterials>;

/* ------------------------------------------------------------------ */
/* Car                                                                 */
/* ------------------------------------------------------------------ */

const carPath = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(-0.3, 0, 23),
    new THREE.Vector3(-0.3, 0, 15),
    new THREE.Vector3(-0.3, 0, 8.6),
    new THREE.Vector3(-0.3, 0, 5.8),
    new THREE.Vector3(1.4, 0, 5.0),
    new THREE.Vector3(4.8, 0, 3.6),
    new THREE.Vector3(7.9, 0, 1.0),
    new THREE.Vector3(7.9, 0, -7),
    new THREE.Vector3(7.9, 0, -18),
  ],
  false,
  "centripetal",
  0.5,
);
const CAR_STOP_U = (23 - 8.6) / carPath.getLength();
const CAR_APPROACH_END = 4.6;
const CAR_DEPART_AT = 5.5;
const CAR_DEPART_TIME = 9.2;

/**
 * A hatchback that drives in from the road, brakes to a stop at the barrier,
 * waits for the arm, then drives through and out by the service gate behind
 * the building. Motion comes from a velocity profile along a spline, so it
 * brakes, accelerates and steers like a car rather than sliding.
 */
function Car({ m }: { m: Mats }) {
  const g = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const wheels = useRef<THREE.Mesh[]>([]);
  const brake = useRef<THREE.MeshStandardMaterial>(null);
  const head = useRef<THREE.MeshStandardMaterial>(null);
  const reduced = useReducedMotion();
  const pos = useMemo(() => new THREE.Vector3(), []);
  const tan = useMemo(() => new THREE.Vector3(), []);
  const prev = useRef({ u: 0, v: 0, pitch: 0 });

  useFrame(({ clock }, dt) => {
    if (!g.current) return;
    const c = clock.getElapsedTime() % GATE_CYCLE;
    let u: number;
    if (c < CAR_APPROACH_END) u = CAR_STOP_U * motorMove(c, 0, CAR_APPROACH_END, 0.48);
    else if (c < CAR_DEPART_AT) u = CAR_STOP_U;
    else u = CAR_STOP_U + (1 - CAR_STOP_U) * motorMove(c, CAR_DEPART_AT, CAR_DEPART_TIME, 0.3);
    if (reduced) u = CAR_STOP_U;
    const visible = u < 0.995;
    g.current.visible = visible;
    if (!visible) return;

    carPath.getPointAt(u, pos);
    carPath.getTangentAt(u, tan);
    g.current.position.copy(pos);
    g.current.rotation.y = Math.atan2(tan.x, tan.z);

    const L = carPath.getLength();
    const ds = (u - prev.current.u) * L;
    const v = dt > 0 ? THREE.MathUtils.lerp(prev.current.v, ds / dt, 0.3) : 0;
    const a = dt > 0 ? (v - prev.current.v) / dt : 0;
    // nose dips under braking, lifts a little under acceleration
    const pitchTarget = THREE.MathUtils.clamp(a * 0.012, -0.045, 0.03);
    prev.current.pitch = THREE.MathUtils.damp(prev.current.pitch, pitchTarget, 6, dt);
    if (body.current) body.current.rotation.x = prev.current.pitch;
    for (const w of wheels.current) w.rotation.x += ds / 0.3;
    if (brake.current) brake.current.emissiveIntensity = a < -0.4 ? 2.2 : 0.8;
    if (head.current) head.current.emissiveIntensity = 1.3;
    prev.current.v = u < prev.current.u ? 0 : v; // new lap: forget the old speed
    prev.current.u = u;
  });

  const wheel = (x: number, z: number, i: number) => (
    <group key={i} position={[x, 0.3, z]}>
      <mesh
        ref={(el) => {
          if (el) wheels.current[i] = el;
        }}
        rotation-z={Math.PI / 2}
        castShadow
      >
        <cylinderGeometry args={[0.3, 0.3, 0.2, 24]} />
        <primitive object={m.tyre} attach="material" />
      </mesh>
      <mesh position={[x > 0 ? 0.101 : -0.101, 0, 0]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.18, 0.18, 0.01, 16]} />
        <primitive object={m.rim} attach="material" />
      </mesh>
    </group>
  );

  const bodyGeo = useMemo(() => {
    // side profile, x along the car (nose at +x), y up; extruded across the width
    const sh = new THREE.Shape();
    sh.moveTo(-1.65, 0.36);
    sh.lineTo(-1.65, 0.78);
    sh.lineTo(-1.5, 0.9);
    sh.lineTo(-1.15, 1.24);
    sh.lineTo(0.15, 1.3);
    sh.lineTo(0.78, 0.96);
    sh.lineTo(1.5, 0.82);
    sh.lineTo(1.65, 0.62);
    sh.lineTo(1.65, 0.36);
    sh.closePath();
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 1.44, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 4 });
    geo.translate(0, 0, -0.72);
    return geo;
  }, []);
  const glassGeo = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(-1.28, 0.86);
    sh.lineTo(-1.1, 1.2);
    sh.lineTo(0.12, 1.25);
    sh.lineTo(0.72, 0.93);
    sh.lineTo(0.72, 0.86);
    sh.closePath();
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 1.5, bevelEnabled: false });
    geo.translate(0, 0, -0.75);
    return geo;
  }, []);

  return (
    <group ref={g}>
      <group ref={body}>
        <mesh geometry={bodyGeo} material={m.carBody} rotation-y={-Math.PI / 2} castShadow />
        <mesh geometry={glassGeo} material={m.carGlass} rotation-y={-Math.PI / 2} />
        {/* B pillars / door seams */}
        {[-0.2, -0.95].map((z) => (
          <mesh key={z} position={[0, 1.02, z]} material={m.carTrim}>
            <boxGeometry args={[1.53, 0.34, 0.03]} />
          </mesh>
        ))}
        {/* sills, bumpers */}
        <mesh position={[0, 0.3, 0]} material={m.carTrim}>
          <boxGeometry args={[1.5, 0.12, 3.26]} />
        </mesh>
        {/* headlights */}
        {[-0.52, 0.52].map((x) => (
          <mesh key={x} position={[x, 0.66, 1.655]} rotation-x={0.3}>
            <boxGeometry args={[0.36, 0.1, 0.02]} />
            <meshStandardMaterial ref={x < 0 ? head : undefined} color="#fff8e8" emissive="#fff2cc" emissiveIntensity={1.3} toneMapped={false} />
          </mesh>
        ))}
        {/* tail lights */}
        {[-0.55, 0.55].map((x) => (
          <mesh key={x} position={[x, 0.72, -1.655]}>
            <boxGeometry args={[0.3, 0.12, 0.02]} />
            <meshStandardMaterial ref={x < 0 ? brake : undefined} color="#7a0a0a" emissive="#ff2a2a" emissiveIntensity={0.9} toneMapped={false} />
          </mesh>
        ))}
        {/* plates */}
        <mesh position={[0, 0.46, 1.66]}>
          <boxGeometry args={[0.5, 0.12, 0.01]} />
          <meshStandardMaterial color="#f5f5f0" />
        </mesh>
        <mesh position={[0, 0.5, -1.66]}>
          <boxGeometry args={[0.5, 0.12, 0.01]} />
          <meshStandardMaterial color="#f5f5f0" />
        </mesh>
      </group>
      {wheel(-0.72, 1.05, 0)}
      {wheel(0.72, 1.05, 1)}
      {wheel(-0.72, -1.05, 2)}
      {wheel(0.72, -1.05, 3)}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Scenery                                                             */
/* ------------------------------------------------------------------ */

/** Flat asphalt ribbon built along the car spline so the lane and the car agree. */
function RoadRibbon({ m, width = 4.4 }: { m: Mats; width?: number }) {
  const geo = useMemo(() => {
    const L = carPath.getLength();
    const u0 = 13 / L; // start just outside the gate; the public road has its own surface
    const n = 90;
    const pos: number[] = [];
    const uv: number[] = [];
    const idx: number[] = [];
    const pt = new THREE.Vector3();
    const tn = new THREE.Vector3();
    for (let i = 0; i <= n; i++) {
      const u = u0 + (1 - u0) * (i / n);
      carPath.getPointAt(u, pt);
      carPath.getTangentAt(u, tn);
      const nx = tn.z;
      const nz = -tn.x;
      pos.push(pt.x + nx * width * 0.5, 0.004, pt.z + nz * width * 0.5, pt.x - nx * width * 0.5, 0.004, pt.z - nz * width * 0.5);
      uv.push(0, i * 0.4, 1, i * 0.4);
      if (i < n) {
        const a = i * 2;
        idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, [width]);
  return <mesh geometry={geo} material={m.driveway} receiveShadow />;
}

function Tree({ position, s = 1, m }: { position: [number, number, number]; s?: number; m: Mats }) {
  return (
    <group position={position} scale={s}>
      <mesh position={[0, 0.9, 0]} material={m.trunk} castShadow>
        <cylinderGeometry args={[0.08, 0.13, 1.8, 10]} />
      </mesh>
      <mesh position={[0, 2.1, 0]} material={m.leaf} castShadow>
        <icosahedronGeometry args={[0.95, 1]} />
      </mesh>
      <mesh position={[0.5, 2.5, 0.2]} material={m.leafLight} castShadow>
        <icosahedronGeometry args={[0.7, 1]} />
      </mesh>
      <mesh position={[-0.45, 2.55, -0.25]} material={m.leaf} castShadow>
        <icosahedronGeometry args={[0.65, 1]} />
      </mesh>
      <mesh position={[0.05, 3.0, -0.05]} material={m.leafLight} castShadow>
        <icosahedronGeometry args={[0.55, 1]} />
      </mesh>
    </group>
  );
}

function Lamp({ position, m, rot = 0 }: { position: [number, number, number]; m: Mats; rot?: number }) {
  return (
    <group position={position} rotation-y={rot}>
      <mesh position={[0, 2.2, 0]} material={m.pole} castShadow>
        <cylinderGeometry args={[0.05, 0.08, 4.4, 12]} />
      </mesh>
      <mesh position={[0.45, 4.35, 0]} rotation-z={-0.25} material={m.pole}>
        <cylinderGeometry args={[0.04, 0.045, 1.0, 10]} />
      </mesh>
      <mesh position={[0.9, 4.42, 0]} material={m.dark} castShadow>
        <boxGeometry args={[0.6, 0.1, 0.26]} />
      </mesh>
      <mesh position={[0.9, 4.36, 0]} material={m.lamp}>
        <boxGeometry args={[0.5, 0.02, 0.2]} />
      </mesh>
    </group>
  );
}

function Window({ position, rotationY = 0, lit, m }: { position: [number, number, number]; rotationY?: number; lit: boolean; m: Mats }) {
  return (
    <group position={position} rotation-y={rotationY}>
      {/* reveal */}
      <mesh position={[0, 0, -0.06]} material={m.dark}>
        <boxGeometry args={[0.8, 0.7, 0.12]} />
      </mesh>
      <mesh position={[0, 0, 0.001]} material={lit ? m.windowLit : m.windowDark}>
        <planeGeometry args={[0.7, 0.6]} />
      </mesh>
      {/* mullion */}
      <mesh position={[0, 0, 0.005]} material={m.dark}>
        <boxGeometry args={[0.02, 0.6, 0.01]} />
      </mesh>
      {/* sill */}
      <mesh position={[0, -0.33, 0.04]} material={m.kerb}>
        <boxGeometry args={[0.84, 0.04, 0.1]} />
      </mesh>
    </group>
  );
}

function Compound() {
  const m = useSiteMaterials();
  const litPattern = [1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0];
  return (
    <Shadowed>
      {/* open ground around the plot */}
      <mesh position={[0, -0.03, 0]} rotation-x={-Math.PI / 2} material={m.ground}>
        <planeGeometry args={[160, 160]} />
      </mesh>
      {/* public road outside the gate */}
      <mesh position={[0, -0.01, 24]} rotation-x={-Math.PI / 2} material={m.asphalt}>
        <planeGeometry args={[7, 34]} />
      </mesh>
      {[-3.3, 3.3].map((x) => (
        <mesh key={x} position={[x, 0.0, 24]} rotation-x={-Math.PI / 2} material={m.marking}>
          <planeGeometry args={[0.12, 34]} />
        </mesh>
      ))}
      {/* compound surface: paving everywhere inside the walls */}
      <mesh position={[0, -0.005, -1.5]} rotation-x={-Math.PI / 2} material={m.paving}>
        <planeGeometry args={[19, 17]} />
      </mesh>
      {/* driveway and service lane follow the car's path exactly */}
      <RoadRibbon m={m} />
      {/* stop line before the barrier, and centre dashes on the road */}
      <mesh position={[-0.3, 0.008, 7.3]} rotation-x={-Math.PI / 2} material={m.marking}>
        <planeGeometry args={[2.6, 0.18]} />
      </mesh>
      {Array.from({ length: 10 }, (_, i) => (
        <mesh key={i} position={[0, 0.004, 12 + i * 3]} rotation-x={-Math.PI / 2} material={m.marking}>
          <planeGeometry args={[0.1, 1.4]} />
        </mesh>
      ))}

      {/* compound walls with coping */}
      {(
        [
          [-5.5, 6, 7, 0.22, 0],
          [5.5, 6, 7, 0.22, 0],
          [-9.5, -1.5, 0.22, 17, 0],
          [9.5, -1.5, 0.22, 17, 0],
          [-2.5, -10, 14, 0.22, 0],
          [9, -10, 1, 0.22, 0],
        ] as [number, number, number, number, number][]
      ).map(([x, z, w, d], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 0.8, 0]} material={m.wallDark}>
            <boxGeometry args={[w, 1.6, d]} />
          </mesh>
          <mesh position={[0, 1.63, 0]} material={m.kerb}>
            <boxGeometry args={[w + 0.06, 0.06, d + 0.08]} />
          </mesh>
        </group>
      ))}
      {/* gate pillars, front and service exit */}
      {[-2.2, 2.2].map((x) => (
        <mesh key={x} position={[x, 0.95, 6]} material={m.wall}>
          <boxGeometry args={[0.45, 1.9, 0.45]} />
        </mesh>
      ))}
      {[5.3, 9.3].map((x) => (
        <mesh key={x} position={[x, 0.95, -10]} material={m.wall}>
          <boxGeometry args={[0.4, 1.9, 0.4]} />
        </mesh>
      ))}
      {/* sliding service gate, parked open along the wall */}
      <mesh position={[3.0, 0.85, -9.75]} material={m.pole}>
        <boxGeometry args={[4, 1.5, 0.05]} />
      </mesh>

      {/* guard booth */}
      <group position={[3.6, 0, 7.1]}>
        <mesh position={[0, 1.1, 0]} material={m.wall}>
          <boxGeometry args={[1.6, 2.2, 1.6]} />
        </mesh>
        <mesh position={[0, 1.35, 0.81]} material={m.glass}>
          <boxGeometry args={[1.1, 0.7, 0.02]} />
        </mesh>
        <mesh position={[-0.81, 1.35, 0]} material={m.glass}>
          <boxGeometry args={[0.02, 0.7, 1.1]} />
        </mesh>
        <mesh position={[0, 2.28, 0]} material={m.dark}>
          <boxGeometry args={[1.9, 0.16, 1.9]} />
        </mesh>
      </group>

      {/* main building */}
      <mesh position={[0, 1.65, -2]} material={m.wall}>
        <boxGeometry args={[10, 3.3, 6]} />
      </mesh>
      {/* plinth and parapet */}
      <mesh position={[0, 0.2, -2]} material={m.wallDark}>
        <boxGeometry args={[10.1, 0.4, 6.1]} />
      </mesh>
      <mesh position={[0, 3.36, -2]} material={m.dark}>
        <boxGeometry args={[10.3, 0.16, 6.3]} />
      </mesh>
      <mesh position={[0, 3.3, -2]} material={m.wallDark}>
        <boxGeometry args={[9.9, 0.1, 5.9]} />
      </mesh>
      {/* roof plant: AC units */}
      {([[-3.2, -3.2], [-1.9, -3.4], [3.4, -4]] as [number, number][]).map(([x, z], i) => (
        <mesh key={i} position={[x, 3.68, z]} material={m.kerb}>
          <boxGeometry args={[0.9, 0.6, 0.9]} />
        </mesh>
      ))}
      {/* front windows, two rows */}
      {litPattern.map((lit, i) => (
        <Window key={i} position={[-4.4 + (i % 9) * 1.1, i < 9 ? 1.1 : 2.4, 1.0]} lit={!!lit} m={m} />
      ))}
      {/* east windows */}
      {[1.1, 2.4].map((y, r) =>
        [-4.2, -3.1, -0.4, 0.6].map((z, i) => <Window key={`${y}${z}`} position={[5.0, y, z]} rotationY={Math.PI / 2} lit={(r + i) % 3 !== 1} m={m} />),
      )}
      {/* signage band */}
      <mesh position={[0, 2.95, 1.02]} material={m.dark}>
        <boxGeometry args={[3.2, 0.4, 0.06]} />
      </mesh>

      {/* lobby glass box */}
      <mesh position={[0, 1.35, 2]} material={m.glass}>
        <boxGeometry args={[4.4, 2.7, 2.1]} />
      </mesh>
      {/* mullions */}
      {[-2.2, -1.1, 0, 1.1, 2.2].map((x) => (
        <mesh key={x} position={[x, 1.35, 3.05]} material={m.dark}>
          <boxGeometry args={[0.06, 2.7, 0.06]} />
        </mesh>
      ))}
      <mesh position={[0, 2.72, 2]} material={m.dark}>
        <boxGeometry args={[4.7, 0.14, 2.4]} />
      </mesh>
      <mesh position={[0, 0.006, 2]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[4.3, 2.0]} />
        <meshPhysicalMaterial color="#e6e9ee" roughness={0.18} metalness={0.05} clearcoat={0.6} />
      </mesh>
      {/* ceiling panel with downlights */}
      <mesh position={[0, 2.64, 2]} rotation-x={Math.PI / 2}>
        <planeGeometry args={[4.3, 2.0]} />
        <meshStandardMaterial color="#f2f3f5" roughness={0.9} />
      </mesh>
      {[-1.4, 0, 1.4].map((x) => (
        <mesh key={x} position={[x, 2.62, 2.2]} rotation-x={Math.PI / 2}>
          <circleGeometry args={[0.1, 20]} />
          <meshStandardMaterial color="#fff6e6" emissive="#fff0d0" emissiveIntensity={1.5} toneMapped={false} />
        </mesh>
      ))}
      {/* flap barriers in lobby, with people */}
      <group position={[0, 0, 2.1]} scale={0.62}>
        <FlapBarrier lanes={2} people />
      </group>
      {/* entrance steps */}
      <mesh position={[0, 0.06, 3.35]} material={m.kerb}>
        <boxGeometry args={[4.8, 0.12, 0.6]} />
      </mesh>

      {/* office door, east face */}
      <group position={[5.05, 0, -1.9]}>
        <mesh position={[-0.02, 1.1, 0]} rotation-y={Math.PI / 2} material={m.dark}>
          <boxGeometry args={[1.1, 2.25, 0.12]} />
        </mesh>
        <mesh position={[0.02, 1.05, 0]} rotation-y={Math.PI / 2}>
          <boxGeometry args={[0.96, 2.1, 0.06]} />
          <meshPhysicalMaterial color="#5a4030" roughness={0.45} clearcoat={0.5} clearcoatRoughness={0.3} />
        </mesh>
        <mesh position={[0.06, 1.05, -0.33]} rotation-y={Math.PI / 2} material={m.pole}>
          <boxGeometry args={[0.03, 0.3, 0.03]} />
        </mesh>
        <group position={[0.1, 1.4, 0.9]} rotation-y={Math.PI / 2} scale={0.24}>
          <FaceTerminal />
        </group>
        {/* canopy over the door */}
        <mesh position={[0.4, 2.35, 0]} material={m.dark}>
          <boxGeometry args={[0.9, 0.06, 1.8]} />
        </mesh>
      </group>

      {/* server room annex */}
      <mesh position={[-6.1, 1.2, -3.1]} material={m.wall}>
        <boxGeometry args={[1.8, 2.4, 2.2]} />
      </mesh>
      <mesh position={[-6.1, 2.46, -3.1]} material={m.dark}>
        <boxGeometry args={[2.0, 0.14, 2.4]} />
      </mesh>
      <group position={[-6.1, 0, -1.98]}>
        <mesh position={[0, 1.0, 0]}>
          <boxGeometry args={[0.95, 2.0, 0.08]} />
          <meshStandardMaterial color="#39434f" roughness={0.45} metalness={0.5} />
        </mesh>
        <group position={[0.3, 1.05, 0.06]} scale={0.36}>
          <SmartLock withDoor={false} />
        </group>
      </group>
      {[0.5, 0.9, 1.3, 1.7].map((y) => (
        <mesh key={y} position={[-7.01, y, -3.1]} rotation-y={-Math.PI / 2} material={m.pole}>
          <boxGeometry args={[1.4, 0.06, 0.02]} />
        </mesh>
      ))}
      {/* outdoor AC condenser by the annex */}
      <mesh position={[-7.5, 0.4, -4.6]} material={m.kerb}>
        <boxGeometry args={[0.8, 0.7, 0.3]} />
      </mesh>

      <Car m={m} />
      <Tree position={[-7.6, 0, 3.8]} m={m} />
      <Tree position={[-6.4, 0, 5.1]} s={0.8} m={m} />
      <Tree position={[-8.2, 0, -7.6]} s={1.1} m={m} />
      <Tree position={[2.2, 0, -8.6]} s={0.9} m={m} />
      <Tree position={[-6.6, 0, 9.4]} s={1.05} m={m} />
      <Tree position={[6.8, 0, 9.8]} s={0.9} m={m} />
      <Lamp position={[-5.8, 0, 9.4]} m={m} />
      <Lamp position={[-8.6, 0, 1.2]} m={m} rot={0.2} />
      <Lamp position={[8.6, 0, 6.4]} m={m} rot={Math.PI} />

      {/* boom barrier at the gate */}
      <group position={[-2.6, 0, 6.6]}>
        <BoomBarrier armLength={4.2} scale={0.95} />
      </group>
      {/* LPR camera pole at gate */}
      <group position={[2.7, 0, 5.3]}>
        <mesh position={[0, 1.4, 0]} material={m.pole}>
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
      {/* dome cameras under the lobby ceiling */}
      <group position={[-1.7, 2.6, 2.7]} rotation-x={Math.PI} scale={0.5}>
        <DomeCamera />
      </group>
      <group position={[1.7, 2.6, 2.7]} rotation-x={Math.PI} scale={0.5}>
        <DomeCamera />
      </group>
    </Shadowed>
  );
}

/** Late-afternoon sun with long shadows; the sky also lights the ground. */
function Daylight() {
  // a 4k shadow map keeps shadow edges clean on desktop; phones get 2k
  const mapSize = useMemo(() => (typeof navigator !== "undefined" && /Android|iPhone|iPad|Mobi/i.test(navigator.userAgent) ? 2048 : 4096), []);
  return (
    <>
      <Sky distance={4500} sunPosition={[-34, 14, 20]} turbidity={6} rayleigh={2.6} mieCoefficient={0.006} mieDirectionalG={0.85} />
      <hemisphereLight intensity={0.8} color="#a9bfdd" groundColor="#5a4d44" />
      <directionalLight
        position={[-34, 20, 20]}
        intensity={3}
        color="#ffdcb8"
        castShadow
        shadow-mapSize-width={mapSize}
        shadow-mapSize-height={mapSize}
        shadow-bias={-0.0003}
        shadow-normalBias={0.05}
        shadow-radius={4}
      >
        <orthographicCamera attach="shadow-camera" args={[-15, 15, 15, -15, 10, 90]} />
      </directionalLight>
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={1.4} position={[0, 10, 0]} scale={[30, 30, 1]} rotation-x={Math.PI / 2} color="#aac2e6" />
        <Lightformer form="rect" intensity={3} position={[-12, 4, 7]} scale={[6, 4, 1]} rotation-y={Math.PI / 3} color="#ffc48a" />
        <Lightformer form="ring" intensity={0.5} position={[0, -4, 0]} scale={30} color="#6b5f55" />
      </Environment>
    </>
  );
}

export function BuildingScene({ progress }: { progress: MutableRefObject<number> }) {
  return (
    <SceneCanvas
      className="absolute inset-0"
      camera={{ position: [15, 11, 17], fov: 38, near: 0.1, far: 220 }}
      dpr={[1, 1.4]}
      effects={{ ao: true, bloom: 0.3, vignette: 0.4 }}
      exposure={1.05}
      poster={<div className="absolute inset-0 blueprint" />}
    >
      <fog attach="fog" args={["#d7d0ca", 30, 115]} />
      <Daylight />
      <Compound />
      {chapters.map((_, i) => (
        <Marker key={i} progress={progress} index={i} />
      ))}
      <CameraRig progress={progress} />
    </SceneCanvas>
  );
}
