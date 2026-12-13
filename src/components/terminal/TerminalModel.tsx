"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { brushedSteelTexture, makeGrainTexture } from "@/components/three/textures";
import { bellLegend, createScreen, esslMark, fKeyLegend, keyLegend, navRingLegend, okLegend, type Punch } from "./textures";

/*
 * eSSL iClock 990, modelled from eSSL's product photo and datasheet:
 * 210 × 157 × 40 mm (1 unit = 100 mm), black gloss upper panel with a 3.5"
 * colour screen, F1–F8 keys and an optical fingerprint sensor; brushed
 * silver lower plate with a 4 × 4 keypad and a navigation ring.
 */

const W = 2.1;
const H = 1.57;

/** Centred rounded rectangle, as a shape or as a hole in one. */
function rr<T extends THREE.Shape | THREE.Path>(p: T, cx: number, cy: number, w: number, h: number, r: number): T {
  const x = cx - w / 2;
  const y = cy - h / 2;
  p.moveTo(x + r, y);
  p.lineTo(x + w - r, y);
  p.quadraticCurveTo(x + w, y, x + w, y + r);
  p.lineTo(x + w, y + h - r);
  p.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  p.lineTo(x + r, y + h);
  p.quadraticCurveTo(x, y + h, x, y + h - r);
  p.lineTo(x, y + r);
  p.quadraticCurveTo(x, y, x + r, y);
  return p;
}

const SCREEN = { x: -0.3, y: 0.215, w: 0.71, h: 0.53 };
const SENSOR = { x: 0.575, y: 0.294, w: 0.34, h: 0.48 };
const PRISM = { x: 0.567, y: 0.229, w: 0.19, h: 0.19 };
const F_ROWS = [0.457, 0.33, 0.2, 0.073];
const KEY_X = [-0.642, -0.438, -0.23, 0.01];
const KEY_Y = [-0.308, -0.408, -0.51, -0.615];
const NAV = { x: 0.577, y: -0.5, r: 0.175 };
const KEYS: [string, string][][] = [
  [["1", ""], ["2", "ABC"], ["3", "DEF"], ["ESC", ""]],
  [["4", "GHI"], ["5", "JKL"], ["6", "MNO"], ["M/↵", ""]],
  [["7", "PQRS"], ["8", "TUV"], ["9", "WXYZ"], ["←", ""]],
  [["*", ""], ["0", ""], ["#", ""], ["bell", ""]],
];

/** How far each part travels (along the depth) in the exploded view. */
const EXPLODE = { wall: -1.25, shell: -0.82, board: -0.34, screen: 0.26, keys: 0.44, sensor: 0.44, face: 0.9 };
type PartKey = keyof typeof EXPLODE;

export interface TerminalState {
  exploded: boolean;
  /** performance.now() of the last punch demo start, or 0. */
  punchAt: number;
  /** performance.now() of the last 360° showcase start, or 0. */
  spinAt: number;
  reduced: boolean;
}

const PUNCH_SCAN = 1300;
const PUNCH_END = 4600;
const SPIN = 3400;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function TerminalModel({ exploded, punchAt, spinAt, reduced }: TerminalState) {
  const root = useRef<THREE.Group>(null);
  const wall = useRef<THREE.Group>(null);
  const shell = useRef<THREE.Group>(null);
  const board = useRef<THREE.Group>(null);
  const lcd = useRef<THREE.Group>(null);
  const keys = useRef<THREE.Group>(null);
  const sensor = useRef<THREE.Group>(null);
  const face = useRef<THREE.Group>(null);
  const prismMat = useRef<THREE.MeshStandardMaterial>(null);
  const ledMat = useRef<THREE.MeshStandardMaterial>(null);
  const scan = useRef<THREE.Mesh>(null);
  const scanMat = useRef<THREE.MeshBasicMaterial>(null);
  const motion = useRef({ e: 0, turn: -0.34, last: "", phase: "idle" as Punch });
  const [screen] = useState(() => createScreen());

  const geo = useMemo(() => {
    const bevel = { bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2, curveSegments: 10 };
    const panel = rr(new THREE.Shape(), 0, 0, W, H, 0.09);
    panel.holes.push(rr(new THREE.Path(), SCREEN.x, SCREEN.y, SCREEN.w + 0.08, SCREEN.h + 0.06, 0.03));
    panel.holes.push(rr(new THREE.Path(), SENSOR.x, SENSOR.y, SENSOR.w + 0.01, SENSOR.h + 0.01, 0.04));
    for (const y of F_ROWS) {
      panel.holes.push(rr(new THREE.Path(), -0.83, y, 0.16, 0.074, 0.02));
      panel.holes.push(rr(new THREE.Path(), 0.288, y, 0.16, 0.074, 0.02));
    }
    const plate = rr(new THREE.Shape(), 0, -0.415, 1.94, 0.64, 0.05);
    for (const y of KEY_Y) for (const x of KEY_X) plate.holes.push(rr(new THREE.Path(), x, y, 0.166, 0.08, 0.02));
    const ring = new THREE.Path();
    ring.absarc(NAV.x, NAV.y, NAV.r + 0.012, 0, Math.PI * 2, false);
    plate.holes.push(ring);

    // a braided cable leaving the back through the gland, dropping out of view
    const cable = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.5, -0.36),
      new THREE.Vector3(0, -0.6, -0.5),
      new THREE.Vector3(0.06, -0.82, -0.85),
      new THREE.Vector3(0.14, -1.05, -1.5),
    ]);
    return {
      panel: new THREE.ExtrudeGeometry(panel, { depth: 0.052, ...bevel }),
      plate: new THREE.ExtrudeGeometry(plate, { depth: 0.018, ...bevel, bevelThickness: 0.004, bevelSize: 0.005 }),
      cable: new THREE.TubeGeometry(cable, 40, 0.035, 12, false),
    };
  }, []);

  const tex = useMemo(
    () => ({
      steel: brushedSteelTexture(),
      zinc: makeGrainTexture({ key: "zinc", base: "#b9bfc3", speckle: ["rgba(0,0,0,0.08)", "rgba(255,255,255,0.22)"], density: 0.5, repeat: [2, 2] }),
      braid: makeGrainTexture({ key: "braid", base: "#1c1f22", speckle: ["rgba(0,0,0,0.5)", "rgba(255,255,255,0.12)"], density: 0.9, streaks: 300, repeat: [1, 8] }),
      essl: esslMark(),
      ring: navRingLegend(),
      ok: okLegend(),
      bell: bellLegend(),
    }),
    [],
  );

  useFrame(({ clock }) => {
    const now = performance.now();
    const t = clock.getElapsedTime();
    const m = motion.current;

    // exploded view: every layer slides along the depth axis
    m.e += ((exploded ? 1 : 0) - m.e) * (reduced ? 1 : 0.075);
    const layers: [THREE.Group | null, PartKey][] = [
      [wall.current, "wall"],
      [shell.current, "shell"],
      [board.current, "board"],
      [lcd.current, "screen"],
      [keys.current, "keys"],
      [sensor.current, "sensor"],
      [face.current, "face"],
    ];
    for (const [layer, k] of layers) if (layer) layer.position.z = EXPLODE[k] * m.e;

    // resting three-quarter view, turned further when apart so the layers show
    const want = exploded ? -1.08 : -0.34;
    m.turn += (want - m.turn) * (reduced ? 1 : 0.05);
    const sp = spinAt ? (now - spinAt) / SPIN : 1;
    const spin = sp < 1 ? easeInOut(sp) * Math.PI * 2 : 0;
    const g = root.current;
    if (g) {
      g.rotation.y = m.turn + spin + (reduced ? 0 : Math.sin(t * 0.5) * 0.05);
      g.rotation.x = 0.06 + (reduced ? 0 : Math.sin(t * 0.37) * 0.02);
      g.position.y = 0.16 + (reduced ? 0 : Math.sin(t * 0.8) * 0.025);
      g.scale.setScalar(1 - m.e * 0.2);
    }

    // punch demo: scan, then verified, then back to the clock
    const dt = punchAt ? now - punchAt : Infinity;
    const phase: Punch = dt < PUNCH_SCAN ? "scanning" : dt < PUNCH_END ? "verified" : "idle";
    const date = new Date();
    const key = `${phase}-${date.getSeconds()}-${phase === "scanning" ? Math.floor(dt / 40) : 0}`;
    if (key !== m.last) {
      m.last = key;
      screen.draw(date, phase, phase === "scanning" ? Math.min(1, dt / PUNCH_SCAN) : 0);
    }
    m.phase = phase;

    // sensor glow and the laser line sweeping the prism
    const flash = phase === "verified" ? Math.max(0, 1 - (dt - PUNCH_SCAN) / 1400) : 0;
    if (prismMat.current) prismMat.current.emissiveIntensity = phase === "scanning" ? 2.6 : 1.1 + flash * 1.6 + (reduced ? 0 : Math.sin(t * 2) * 0.12);
    if (ledMat.current) {
      ledMat.current.emissiveIntensity = phase === "idle" ? (reduced ? 0.8 : 0.5 + 0.5 * Math.max(0, Math.sin(t * 2.4))) : 1.5 + flash * 3;
    }
    const s = scan.current;
    if (s && scanMat.current) {
      const cycle = phase === "scanning" ? (dt / 520) % 1 : reduced ? 0.5 : (t / 3.2) % 1;
      const yy = Math.sin(cycle * Math.PI * 2) * 0.5;
      s.position.y = PRISM.y + yy * (PRISM.h - 0.02);
      scanMat.current.opacity = phase === "scanning" ? 0.95 : phase === "idle" && !reduced ? 0.35 : 0;
    }
  });

  return (
    <group ref={root}>
      {/* galvanised wall plate with its mounting holes and cable gland */}
      <group ref={wall}>
        <mesh position={[0, 0, -0.345]} castShadow receiveShadow>
          <boxGeometry args={[1.62, 1.22, 0.03]} />
          <meshStandardMaterial color="#c9ced2" map={tex.zinc} metalness={0.75} roughness={0.48} />
        </mesh>
        {[
          [-0.66, 0.46],
          [0.66, 0.46],
          [-0.66, -0.46],
          [0.66, -0.46],
        ].map(([x, y]) => (
          <mesh key={`${x}${y}`} position={[x!, y!, -0.329]} rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[0.045, 0.045, 0.004, 20]} />
            <meshStandardMaterial color="#3b4043" metalness={0.6} roughness={0.4} />
          </mesh>
        ))}
        <mesh position={[0, -0.5, -0.36]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.07, 0.08, 0.06, 24]} />
          <meshStandardMaterial color="#2a2d30" roughness={0.6} />
        </mesh>
        <mesh geometry={geo.cable} castShadow>
          <meshStandardMaterial color="#ffffff" map={tex.braid} roughness={0.7} metalness={0.2} />
        </mesh>
      </group>

      {/* charcoal rear housing: side vents and Torx screws */}
      <group ref={shell}>
        <RoundedBox args={[W, H, 0.3]} radius={0.07} smoothness={5} position={[0, 0, -0.15]} castShadow receiveShadow>
          <meshStandardMaterial color="#25282b" roughness={0.82} metalness={0.05} />
        </RoundedBox>
        {[-1, 1].map((side) =>
          [-0.36, -0.24, -0.12, 0, 0.12, 0.24, 0.36].map((y) => (
            <mesh key={`${side}${y}`} position={[side * 1.052, y, -0.15]}>
              <boxGeometry args={[0.01, 0.035, 0.17]} />
              <meshStandardMaterial color="#0c0d0e" roughness={1} />
            </mesh>
          )),
        )}
        {[
          [-0.88, 0.62],
          [0.88, 0.62],
          [-0.88, -0.62],
          [0.88, -0.62],
        ].map(([x, y]) => (
          <mesh key={`${x}${y}`} position={[x!, y!, -0.302]} rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[0.032, 0.032, 0.012, 6]} />
            <meshStandardMaterial color="#8d9397" metalness={0.9} roughness={0.3} />
          </mesh>
        ))}
      </group>

      {/* main board with the processor, memory, lock relay and terminal blocks */}
      <group ref={board}>
        <mesh position={[0, 0, -0.1]} castShadow>
          <boxGeometry args={[1.84, 1.34, 0.025]} />
          <meshStandardMaterial color="#1d5c3a" roughness={0.55} metalness={0.15} />
        </mesh>
        <mesh position={[-0.35, 0.2, -0.075]}>
          <boxGeometry args={[0.26, 0.26, 0.03]} />
          <meshStandardMaterial color="#141516" roughness={0.4} />
        </mesh>
        {[
          [0.1, 0.32],
          [0.1, 0.12],
        ].map(([x, y]) => (
          <mesh key={`${x}${y}`} position={[x!, y!, -0.078]}>
            <boxGeometry args={[0.22, 0.1, 0.02]} />
            <meshStandardMaterial color="#1b1c1e" roughness={0.45} />
          </mesh>
        ))}
        {/* lock relay */}
        <mesh position={[0.55, -0.2, -0.04]} castShadow>
          <boxGeometry args={[0.2, 0.14, 0.1]} />
          <meshStandardMaterial color="#1f4f8a" roughness={0.5} />
        </mesh>
        {/* screw terminal blocks along the bottom edge */}
        {[-0.6, -0.25, 0.1].map((x) => (
          <mesh key={x} position={[x, -0.56, -0.05]}>
            <boxGeometry args={[0.3, 0.1, 0.08]} />
            <meshStandardMaterial color="#2f8a4e" roughness={0.6} />
          </mesh>
        ))}
        {[
          [-0.75, 0.45],
          [-0.62, 0.45],
          [0.6, 0.35],
        ].map(([x, y]) => (
          <mesh key={`${x}${y}`} position={[x!, y!, -0.05]} rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[0.04, 0.04, 0.08, 16]} />
            <meshStandardMaterial color="#202326" metalness={0.5} roughness={0.35} />
          </mesh>
        ))}
        <mesh position={[0.62, 0.05, -0.07]}>
          <boxGeometry args={[0.2, 0.1, 0.04]} />
          <meshStandardMaterial color="#c8ccd0" metalness={0.8} roughness={0.3} />
        </mesh>
      </group>

      {/* 3.5" colour screen module */}
      <group ref={lcd}>
        <mesh position={[SCREEN.x, SCREEN.y, 0.015]}>
          <boxGeometry args={[SCREEN.w + 0.09, SCREEN.h + 0.07, 0.035]} />
          <meshStandardMaterial color="#0a0b0c" roughness={0.5} />
        </mesh>
        <mesh position={[SCREEN.x, SCREEN.y, 0.0335]}>
          <planeGeometry args={[SCREEN.w, SCREEN.h]} />
          <meshBasicMaterial map={screen.tex} toneMapped={false} />
        </mesh>
      </group>

      {/* keypad, function keys and navigation ring */}
      <group ref={keys}>
        {KEYS.map((row, r) =>
          row.map(([main, sub], c) => (
            <group key={main} position={[KEY_X[c]!, KEY_Y[r]!, 0.085]}>
              <RoundedBox args={[0.15, 0.064, 0.05]} radius={0.014} smoothness={3} castShadow>
                <meshPhysicalMaterial color="#eef1f3" metalness={0.3} roughness={0.3} clearcoat={0.6} clearcoatRoughness={0.25} />
              </RoundedBox>
              <mesh position={[0, 0, 0.0255]}>
                <planeGeometry args={[0.15, 0.0656]} />
                <meshBasicMaterial map={main === "bell" ? tex.bell : keyLegend(main, sub)} transparent toneMapped={false} />
              </mesh>
            </group>
          )),
        )}
        {F_ROWS.flatMap((y, i) =>
          [
            [-0.83, `F${i + 1}`],
            [0.288, `F${i + 5}`],
          ].map(([x, label]) => (
            <group key={label as string} position={[x as number, y, 0.068]}>
              <RoundedBox args={[0.14, 0.058, 0.04]} radius={0.012} smoothness={3}>
                <meshPhysicalMaterial color="#e2e6e9" metalness={0.35} roughness={0.3} clearcoat={0.5} />
              </RoundedBox>
              <mesh position={[0, 0, 0.0205]}>
                <planeGeometry args={[0.11, 0.055]} />
                <meshBasicMaterial map={fKeyLegend(label as string)} transparent color="#2a2f33" toneMapped={false} />
              </mesh>
            </group>
          )),
        )}
        <group position={[NAV.x, NAV.y, 0.082]}>
          <mesh rotation-x={Math.PI / 2} castShadow>
            <cylinderGeometry args={[NAV.r, NAV.r, 0.04, 48]} />
            <meshPhysicalMaterial color="#eef1f3" metalness={0.35} roughness={0.28} clearcoat={0.6} />
          </mesh>
          <mesh position={[0, 0, 0.0205]}>
            <circleGeometry args={[NAV.r, 48]} />
            <meshBasicMaterial map={tex.ring} transparent toneMapped={false} />
          </mesh>
          <mesh position={[0, 0, 0.03]} rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[0.062, 0.062, 0.03, 32]} />
            <meshPhysicalMaterial color="#f3f5f6" metalness={0.3} roughness={0.25} clearcoat={0.8} />
          </mesh>
          <mesh position={[0, 0, 0.046]}>
            <planeGeometry args={[0.12, 0.12]} />
            <meshBasicMaterial map={tex.ok} transparent toneMapped={false} />
          </mesh>
        </group>
      </group>

      {/* optical fingerprint module: housing, green-lit prism, scan line */}
      <group ref={sensor}>
        <RoundedBox args={[SENSOR.w, SENSOR.h, 0.1]} radius={0.035} smoothness={4} position={[SENSOR.x, SENSOR.y, 0.03]} castShadow>
          <meshPhysicalMaterial color="#121416" roughness={0.3} clearcoat={1} clearcoatRoughness={0.1} />
        </RoundedBox>
        <mesh position={[SENSOR.x, SENSOR.y + 0.165, 0.081]}>
          <planeGeometry args={[0.22, 0.07]} />
          <meshStandardMaterial color="#060707" roughness={0.6} />
        </mesh>
        <RoundedBox args={[PRISM.w + 0.03, PRISM.h + 0.03, 0.02]} radius={0.01} position={[PRISM.x, PRISM.y, 0.074]}>
          <meshStandardMaterial color="#050606" roughness={0.4} />
        </RoundedBox>
        <mesh position={[PRISM.x, PRISM.y, 0.0855]}>
          <planeGeometry args={[PRISM.w, PRISM.h]} />
          <meshStandardMaterial ref={prismMat} color="#0b3a1e" emissive="#2fe07c" emissiveIntensity={1.1} roughness={0.08} metalness={0.1} toneMapped={false} />
        </mesh>
        <mesh ref={scan} position={[PRISM.x, PRISM.y, 0.087]}>
          <planeGeometry args={[PRISM.w, 0.012]} />
          <meshBasicMaterial ref={scanMat} color="#b6ffd2" transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
        </mesh>
      </group>

      {/* faceplate: black gloss panel, silver keypad plate, status light, camera eye and the eSSL mark */}
      <group ref={face}>
        <mesh geometry={geo.panel} castShadow receiveShadow>
          <meshPhysicalMaterial color="#0e1113" roughness={0.16} metalness={0.15} clearcoat={1} clearcoatRoughness={0.06} />
        </mesh>
        <mesh geometry={geo.plate} position={[0, 0, 0.06]} castShadow receiveShadow>
          <meshPhysicalMaterial color="#f4f7f9" map={tex.steel} metalness={0.5} roughness={0.3} anisotropy={0.6} />
        </mesh>
        <mesh position={[0.58, -0.215, 0.0875]}>
          <planeGeometry args={[0.42, 0.164]} />
          <meshBasicMaterial map={tex.essl} transparent toneMapped={false} />
        </mesh>
        <mesh position={[0.58, 0.625, 0.061]}>
          <planeGeometry args={[0.26, 0.022]} />
          <meshStandardMaterial ref={ledMat} color="#0b2a17" emissive="#36f08a" emissiveIntensity={0.8} toneMapped={false} />
        </mesh>
        <mesh position={[-0.294, 0.625, 0.061]}>
          <circleGeometry args={[0.03, 24]} />
          <meshPhysicalMaterial color="#050607" roughness={0.05} clearcoat={1} />
        </mesh>
        <mesh position={[-0.294, 0.625, 0.0615]}>
          <ringGeometry args={[0.03, 0.04, 24]} />
          <meshStandardMaterial color="#5b6166" metalness={0.8} roughness={0.3} />
        </mesh>
      </group>
    </group>
  );
}
