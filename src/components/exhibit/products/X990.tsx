"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { drawFingerprint, keyLegend, materials, rbox, rrect, wordmark } from "../kit";
import { anchor, chapterT, crossed, isCurrent } from "../rig";
import { sound } from "../sound";
import { ex, manual, oneShot } from "../state";
import { range, smooth } from "../timeline";

/**
 * eSSL X990, 210 × 157 × 40 mm (2.1 × 1.57 × 0.4 units), laid out from the
 * maker's photograph: gloss black upper fascia with a 3" colour screen and the
 * optical fingerprint sensor, brushed steel lower panel with keypad and
 * navigation ring.
 */

const W = 2.1;
const H = 1.57;
const D = 0.4;
const FRONT = D / 2;
const SENSOR = new THREE.Vector3(0.59, 0.3, FRONT);
const KEYS = [
  ["1", "2", "3", "ESC"],
  ["4", "5", "6", "F1"],
  ["7", "8", "9", "F2"],
  ["*", "0", "#", "OK"],
];

type ScreenState = { mode: "idle" | "scan" | "match" | "ok"; k: number };

function drawScreen(c: CanvasRenderingContext2D, s: ScreenState) {
  const w = 320;
  const h = 240;
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#1f3550");
  g.addColorStop(1, "#0e1a2b");
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  c.fillStyle = "rgba(255,255,255,0.75)";
  c.font = "600 15px Arial, Helvetica, sans-serif";
  c.textAlign = "left";
  c.fillText("eSSL", 12, 22);
  c.textAlign = "right";
  c.fillText("12-12  Fri", w - 12, 22);
  if (s.mode === "idle") {
    // analogue clock face and digital time, as on the maker's photo
    c.strokeStyle = "rgba(255,255,255,0.85)";
    c.lineWidth = 3;
    c.beginPath();
    c.arc(82, 128, 52, 0, Math.PI * 2);
    c.stroke();
    c.beginPath();
    c.moveTo(82, 128);
    c.lineTo(82, 92);
    c.moveTo(82, 128);
    c.lineTo(112, 140);
    c.stroke();
    c.fillStyle = "#fff";
    c.font = "700 46px Arial, Helvetica, sans-serif";
    c.textAlign = "left";
    c.fillText("17:59", 160, 138);
    c.font = "600 18px Arial, Helvetica, sans-serif";
    c.fillText("Check-In", 172, 172);
    return;
  }
  // fingerprint panel
  c.fillStyle = "#e9edf1";
  c.fillRect(20, 40, 120, 180);
  const reveal = s.mode === "scan" ? s.k : 1;
  c.save();
  c.beginPath();
  c.rect(20, 40, 120, 180 * reveal);
  c.clip();
  drawFingerprint(c, 80, 130, 68, "#26313d", null);
  c.restore();
  if (s.mode === "scan") {
    c.fillStyle = "rgba(120,200,255,0.9)";
    c.fillRect(20, 40 + 180 * reveal - 2, 120, 3);
  }
  if (s.mode === "match" || s.mode === "ok") {
    // ridge endings and splits picked out for matching
    const pts = [
      [62, 92],
      [98, 104],
      [70, 140],
      [104, 150],
      [84, 176],
      [56, 162],
      [110, 126],
      [76, 116],
    ];
    const n = s.mode === "ok" ? pts.length : Math.round(pts.length * s.k);
    c.strokeStyle = "#e0a030";
    c.lineWidth = 2;
    for (let i = 0; i < n; i++) {
      c.beginPath();
      c.arc(pts[i]![0]!, pts[i]![1]!, 6, 0, Math.PI * 2);
      c.stroke();
    }
  }
  c.textAlign = "left";
  c.fillStyle = "#fff";
  if (s.mode === "scan") {
    c.font = "600 20px Arial, Helvetica, sans-serif";
    c.fillText("Reading…", 160, 120);
  } else if (s.mode === "match") {
    c.font = "600 20px Arial, Helvetica, sans-serif";
    c.fillText("Matching…", 160, 120);
    c.font = "15px Arial, Helvetica, sans-serif";
    c.fillStyle = "rgba(255,255,255,0.7)";
    c.fillText("10,000 stored", 160, 146);
  } else {
    c.fillStyle = "#3ccf7a";
    c.beginPath();
    c.arc(184, 104, 18, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#fff";
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(175, 104);
    c.lineTo(182, 111);
    c.lineTo(194, 97);
    c.stroke();
    c.fillStyle = "#fff";
    c.font = "700 22px Arial, Helvetica, sans-serif";
    c.fillText("Verified", 160, 150);
    c.font = "15px Arial, Helvetica, sans-serif";
    c.fillStyle = "rgba(255,255,255,0.75)";
    c.fillText("Check-In  17:59", 160, 174);
  }
}

export function X990({ index }: { index: number }) {
  const m = materials();
  const optics = useRef<THREE.Group>(null);
  const finger1 = useRef<THREE.Group>(null);
  const finger2 = useRef<THREE.Group>(null);
  const rays = useRef<THREE.LineSegments>(null);
  const capture = useRef<THREE.Mesh>(null);
  const prev = useRef(0);
  const screenKey = useRef("");
  const lastManual = useRef(-1);

  const screen = useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = 320;
    cv.height = 240;
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    drawScreen(cv.getContext("2d")!, { mode: "idle", k: 0 });
    return { cv, tex };
  }, []);

  const captureTex = useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = 160;
    cv.height = 200;
    const c = cv.getContext("2d")!;
    c.fillStyle = "#eef1f3";
    c.fillRect(0, 0, 160, 200);
    drawFingerprint(c, 80, 100, 74, "#1e252c", null);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  const mats = useMemo(
    () => ({
      led: new THREE.MeshStandardMaterial({ color: "#0a120c", emissive: new THREE.Color("#2fe07a"), emissiveIntensity: 0.25 }),
      window: new THREE.MeshPhysicalMaterial({ color: "#0b1a12", roughness: 0.05, clearcoat: 1, emissive: new THREE.Color("#33e07f"), emissiveIntensity: 0.15 }),
      screen: new THREE.MeshBasicMaterial({ map: screen.tex, toneMapped: false }),
      rays: new THREE.LineBasicMaterial({ color: "#ffd9a6", transparent: true, opacity: 0 }),
      capture: new THREE.MeshBasicMaterial({ map: captureTex, transparent: true, opacity: 0, toneMapped: false }),
      emitter: new THREE.MeshStandardMaterial({ color: "#3a2a12", emissive: new THREE.Color("#ffb766"), emissiveIntensity: 0 }),
    }),
    [screen.tex, captureTex],
  );

  const raysGeo = useMemo(() => {
    // light path in the enlarged sensor module: LED → prism contact face → lens → image sensor
    const g = new THREE.BufferGeometry();
    const p: number[] = [];
    const led = [0, -0.21, -0.16];
    const lens = [0, 0.2, -0.17];
    const cmos = [0, 0.3, -0.27];
    for (let i = 0; i < 5; i++) {
      const y = -0.09 + i * 0.045;
      const x = -0.05 + (i % 3) * 0.05;
      p.push(led[0]! + x * 0.3, led[1]!, led[2]!, x, y, 0, x, y, 0, lens[0]! + x * 0.2, lens[1]!, lens[2]!, lens[0]! + x * 0.2, lens[1]!, lens[2]!, cmos[0]! + x * 0.3, cmos[1]!, cmos[2]!);
    }
    g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
    return g;
  }, []);

  const prismGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.16, 0);
    s.lineTo(0.16, 0);
    s.lineTo(0, -0.17);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: false });
    g.translate(0, 0, -0.1);
    // the shape was drawn in x–y; move it into y–z with the contact face facing +z
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      pos.setXYZ(i, z, x, y);
    }
    g.computeVertexNormals();
    return g;
  }, []);

  useFrame(() => {
    const t = chapterT(index);
    const current = isCurrent(index);

    // optical sensor, pulled out of the terminal and enlarged to show the light path
    const pull = smooth(t, 0.505, 0.545) * (1 - smooth(t, 0.655, 0.69));
    if (optics.current) {
      optics.current.visible = pull > 0.001;
      optics.current.position.set(SENSOR.x + pull * 0.35, SENSOR.y, SENSOR.z - 0.12 + pull * 0.62);
      optics.current.scale.setScalar(0.4 + pull * 1.4);
    }
    const press1 = smooth(t, 0.55, 0.585) * (1 - smooth(t, 0.64, 0.66));
    if (finger1.current) {
      finger1.current.visible = pull > 0.2;
      finger1.current.position.z = 0.105 + (1 - press1) * 0.5;
    }
    const light = range(t, 0.57, 0.6) * (1 - range(t, 0.645, 0.66));
    mats.rays.opacity = light * 0.9;
    mats.emitter.emissiveIntensity = light * 3;
    mats.capture.opacity = smooth(t, 0.58, 0.625) * (1 - smooth(t, 0.645, 0.665));
    if (rays.current) rays.current.visible = light > 0.01;
    if (capture.current) capture.current.visible = mats.capture.opacity > 0.01;

    // check-in on the real sensor: scripted on scroll, or run by the visitor
    const mm = current ? oneShot(manual.finger, 3.4) : -1;
    let press2: number;
    let state: ScreenState;
    let ok: number;
    if (mm >= 0) {
      press2 = smooth(mm, 0.02, 0.2) * (1 - smooth(mm, 0.82, 0.98));
      ok = range(mm, 0.6, 0.62) * (1 - range(mm, 0.97, 1));
      state = mm < 0.22 ? { mode: "idle", k: 0 } : mm < 0.45 ? { mode: "scan", k: range(mm, 0.22, 0.43) } : mm < 0.6 ? { mode: "match", k: range(mm, 0.45, 0.58) } : { mode: "ok", k: 1 };
      if (lastManual.current < 0.6 && mm >= 0.6) {
        sound.play("verify");
        window.setTimeout(() => sound.play("unlock"), 180);
      }
      lastManual.current = mm;
    } else {
      lastManual.current = -1;
      press2 = smooth(t, 0.685, 0.705) * (1 - smooth(t, 0.8, 0.825));
      ok = range(t, 0.775, 0.78) * (1 - range(t, 0.95, 0.97));
      state =
        t < 0.705 || t > 0.97
          ? { mode: "idle", k: 0 }
          : t < 0.74
            ? { mode: "scan", k: range(t, 0.705, 0.735) }
            : t < 0.775
              ? { mode: "match", k: range(t, 0.74, 0.77) }
              : { mode: "ok", k: 1 };
      if (current && crossed(prev.current, t, 0.775)) {
        sound.play("verify");
        window.setTimeout(() => sound.play("unlock"), 180);
      }
    }
    if (finger2.current) {
      finger2.current.visible = press2 > 0.001;
      finger2.current.position.z = FRONT + 0.115 + (1 - press2) * 0.6;
    }
    const key = `${state.mode}|${Math.round(state.k * 12)}`;
    if (key !== screenKey.current) {
      screenKey.current = key;
      drawScreen(screen.cv.getContext("2d")!, state);
      screen.tex.needsUpdate = true;
    }
    // the sensor lights while reading; the status light turns green on a match
    const reading = state.mode === "scan" || state.mode === "match" ? 1 : 0;
    mats.window.emissiveIntensity = 0.15 + reading * 1.2 + press1 * 0.4;
    mats.led.emissiveIntensity = 0.25 + ok * 3.2;
    if (current && crossed(prev.current, t, 0.6) && !ex.reduced) sound.play("tap");
    prev.current = t;
  });

  return (
    <group>
      {/* body: gloss black shell */}
      <mesh geometry={rbox(W, H, D, 0.11)} material={m.glossBlack} castShadow />
      {/* brushed steel lower panel */}
      <mesh geometry={rbox(1.98, 0.74, 0.03, 0.03)} material={m.steel} position={[0, -0.4, FRONT + 0.004]} />
      <mesh geometry={rrect(0.5, 0.17, 0.01)} position={[0.6, -0.2, FRONT + 0.021]}>
        <meshStandardMaterial map={wordmark("essl-x990", "eSSL", "italic 700 104px Georgia, 'Times New Roman', serif", "#15181c", 512, 176, { text: "Security at Fingertips", font: "600 30px Arial, Helvetica, sans-serif" })} transparent roughness={0.4} depthWrite={false} />
      </mesh>

      {/* keypad */}
      {KEYS.map((row, r) =>
        row.map((label, c) => {
          const x = -0.6 + c * 0.205;
          const y = -0.25 - r * 0.123;
          return (
            <group key={label} position={[x, y, FRONT + 0.03]}>
              <mesh geometry={rbox(0.16, 0.09, 0.035, 0.018)} material={m.keyCap} />
              <mesh position={[0, 0, 0.0185]}>
                <planeGeometry args={[0.14, 0.085]} />
                <meshBasicMaterial map={keyLegend(label)} transparent depthWrite={false} />
              </mesh>
            </group>
          );
        }),
      )}
      <object3D ref={anchor("x990-keypad")} position={[-0.72, -0.42, FRONT + 0.05]} />

      {/* navigation ring */}
      <group position={[0.6, -0.5, FRONT + 0.022]}>
        <mesh material={m.satinBlack} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.2, 0.205, 0.03, 64]} />
        </mesh>
        <mesh material={m.chrome} position={[0, 0, 0.018]}>
          <torusGeometry args={[0.2, 0.008, 12, 64]} />
        </mesh>
        <mesh material={m.keyCap} position={[0, 0, 0.022]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.075, 0.078, 0.02, 48]} />
        </mesh>
      </group>

      {/* screen */}
      <mesh geometry={rrect(0.82, 0.66, 0.03)} position={[-0.3, 0.32, FRONT + 0.001]}>
        <meshPhysicalMaterial color="#050607" roughness={0.12} clearcoat={1} />
      </mesh>
      <mesh position={[-0.3, 0.32, FRONT + 0.003]} material={mats.screen}>
        <planeGeometry args={[0.62, 0.465]} />
      </mesh>
      <object3D ref={anchor("x990-screen")} position={[-0.58, 0.5, FRONT]} />
      <object3D ref={anchor("x990-match")} position={[-0.02, 0.36, FRONT]} />

      {/* fingerprint sensor: chrome-rimmed well with a glass window */}
      <group position={[SENSOR.x, SENSOR.y, FRONT]}>
        <mesh geometry={rrect(0.36, 0.5, 0.05)} position={[0, 0, 0.002]}>
          <meshStandardMaterial color="#9ea2a7" metalness={1} roughness={0.2} />
        </mesh>
        <mesh geometry={rrect(0.32, 0.46, 0.04)} position={[0, 0, 0.004]} material={m.satinBlack} />
        <mesh geometry={rrect(0.2, 0.27, 0.02)} position={[0, -0.02, 0.006]} material={mats.window} />
        <object3D ref={anchor("x990-sensor")} position={[0.12, 0.0, 0.01]} />
      </group>
      {/* status light above the sensor */}
      <mesh geometry={rrect(0.24, 0.028, 0.012)} position={[SENSOR.x, 0.66, FRONT + 0.003]} material={mats.led}>
        <object3D ref={anchor("x990-led")} position={[0.12, 0, 0]} />
      </mesh>

      {/* wall plate */}
      <mesh geometry={rbox(1.3, 1.0, 0.06, 0.03)} material={m.satinBlack} position={[0, 0, -FRONT - 0.03]} />

      {/* finger on the real sensor */}
      <group ref={finger2} position={[SENSOR.x, SENSOR.y + 0.06, FRONT + 0.7]} rotation={[0.15, 0, 0]} visible={false}>
        <Finger material={m.skin} />
      </group>

      {/* enlarged optical module: prism, light source, lens, image sensor */}
      <group ref={optics} visible={false}>
        <mesh geometry={prismGeo} material={m.clearGlass} renderOrder={2}>
          <object3D ref={anchor("x990-prism")} position={[0.1, 0.1, -0.02]} />
        </mesh>
        <mesh geometry={rbox(0.3, 0.22, 0.04, 0.01)} position={[0, -0.21, -0.17]} rotation={[0.8, 0, 0]} material={m.pcb} />
        <mesh position={[0, -0.2, -0.15]} material={mats.emitter}>
          <sphereGeometry args={[0.025, 16, 16]} />
          <object3D ref={anchor("x990-led-ir")} />
        </mesh>
        <mesh position={[0, 0.2, -0.17]} rotation={[0.9, 0, 0]} material={m.satinBlack}>
          <cylinderGeometry args={[0.045, 0.045, 0.06, 32]} />
        </mesh>
        <group position={[0, 0.3, -0.27]} rotation={[0.9, 0, 0]}>
          <mesh geometry={rbox(0.16, 0.03, 0.16, 0.01)} material={m.pcb} />
          <mesh position={[0, 0.02, 0]} geometry={rbox(0.08, 0.012, 0.08, 0.004)} material={m.gold} />
          <object3D ref={anchor("x990-cmos")} />
        </group>
        <lineSegments ref={rays} geometry={raysGeo} material={mats.rays} visible={false} />
        <mesh ref={capture} position={[-0.42, 0.3, -0.2]} rotation={[0, 0.5, 0]} material={mats.capture} visible={false}>
          <planeGeometry args={[0.2, 0.25]} />
        </mesh>
        <group ref={finger1} position={[0, 0.05, 0.6]} rotation={[0.15, 0, 0]}>
          <Finger material={m.skin} scale={0.55} />
        </group>
      </group>
    </group>
  );
}

/** A fingertip, pad towards -z, pointing up. */
function Finger({ material, scale = 1 }: { material: THREE.Material; scale?: number }) {
  return (
    <group scale={scale}>
      <mesh material={material} rotation={[0, 0, 0]} position={[0, 0.22, 0]} scale={[1, 1, 0.82]}>
        <capsuleGeometry args={[0.11, 0.5, 12, 32]} />
      </mesh>
    </group>
  );
}
