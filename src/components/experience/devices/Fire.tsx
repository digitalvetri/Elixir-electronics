"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { timeline } from "../journey";
import type { Mats } from "../materials";
import { B, Cyl, R, type V3 } from "../parts";
import { journey, manual, manualCurves, now, trigger } from "../state";
import { sound } from "../sound";
import { Hit } from "./Hit";

function fireState() {
  const s = timeline.fire(journey.p);
  const mc = manualCurves.fire(now() - manual.fire);
  return { ...s, alarm: s.alarm || mc.alarm, sounder: s.sounder || mc.sounder };
}

/** Soft round puff used for smoke. */
function puffTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, "rgba(255,255,255,0.55)");
  grd.addColorStop(0.45, "rgba(255,255,255,0.22)");
  grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/**
 * Smoke from the toaster: puffs rise, slow under the soffit and drift towards
 * the detector. Their motion loops in time; how much smoke there is follows
 * scroll, so it clears when the alarm is acknowledged or the user scrolls back.
 */
function Smoke({ from, to }: { from: V3; to: V3 }) {
  const N = 16;
  const tex = useMemo(() => puffTexture(), []);
  const mats = useMemo(() => Array.from({ length: N }, () => new THREE.SpriteMaterial({ map: tex, color: "#a8a39a", transparent: true, depthWrite: false, opacity: 0 })), [tex]);
  const group = useRef<THREE.Group>(null);
  useFrame(() => {
    const amount = timeline.fire(journey.p).smoke;
    const g = group.current;
    if (!g) return;
    g.visible = amount > 0.002;
    if (!g.visible) return;
    const t = now();
    g.children.forEach((sp, i) => {
      const life = ((t * 0.16 + i / N) % 1 + 1) % 1; // 0..1
      const rise = Math.min(1, life * 1.6);
      const drift = Math.max(0, life * 1.6 - 1) / 0.6;
      const wob = Math.sin(t * 0.9 + i * 1.7) * 0.06;
      const x = from[0] + (to[0] - from[0]) * drift * 0.8 + wob + (i % 3) * 0.03 - 0.03;
      const y = from[1] + (to[1] - 0.08 - from[1]) * (1 - (1 - rise) * (1 - rise));
      const z = from[2] + (to[2] - from[2]) * drift * 0.8 + Math.cos(t * 0.7 + i) * 0.05;
      sp.position.set(x, y, z);
      const s = 0.22 + life * 0.9;
      sp.scale.set(s, s, s);
      const fade = Math.min(1, life * 6) * (1 - Math.max(0, (life - 0.7) / 0.3));
      (mats[i] as THREE.SpriteMaterial).opacity = fade * amount * 0.85;
    });
  });
  return (
    <group ref={group}>
      {mats.map((mat, i) => (
        <sprite key={i} material={mat} />
      ))}
    </group>
  );
}

/** Optical smoke detector, ceiling mount (faces down). */
function Detector({ m, p }: { m: Mats; p: V3 }) {
  const led = useMemo(() => new THREE.MeshBasicMaterial({ color: "#3a1512", toneMapped: false }), []);
  useFrame(() => {
    const f = fireState();
    const t = now();
    if (f.alarm) led.color.set("#ff3b2e").multiplyScalar(2.5);
    else if (t % 6 < 0.08) led.color.set("#ff3b2e").multiplyScalar(1.2); // normal heartbeat blink
    else led.color.set("#3a1512");
  });
  return (
    <group position={p}>
      <Cyl m={m.ivory} rt={0.06} h={0.012} p={[0, -0.006, 0]} seg={40} />
      <Cyl m={m.ivory} rt={0.055} rb={0.05} h={0.032} p={[0, -0.028, 0]} seg={40} />
      {/* smoke chamber vents */}
      {Array.from({ length: 12 }, (_, i) => (
        <group key={i} rotation={[0, (i / 12) * Math.PI * 2, 0]}>
          <B m={m.charcoal} s={[0.003, 0.014, 0.012]} p={[0.0515, -0.026, 0]} shadow={false} />
        </group>
      ))}
      <Cyl m={m.ivory} rt={0.04} rb={0.036} h={0.01} p={[0, -0.049, 0]} seg={32} />
      <mesh position={[0.03, -0.045, 0.012]} material={led}>
        <sphereGeometry args={[0.0035, 8, 8]} />
      </mesh>
    </group>
  );
}

/** Wall sounder-strobe, faces local +x. */
function Sounder({ m, p }: { m: Mats; p: V3 }) {
  const lens = useMemo(() => new THREE.MeshStandardMaterial({ color: "#efe9df", roughness: 0.2, transparent: true, opacity: 0.85, emissive: new THREE.Color("#fff6ea"), emissiveIntensity: 0 }), []);
  const light = useRef<THREE.PointLight>(null);
  useFrame(() => {
    const f = fireState();
    const t = now();
    const flash = f.sounder && t % 1 < 0.09 ? 1 : 0;
    lens.emissiveIntensity = flash * 9;
    if (light.current) light.current.intensity = flash * 4;
  });
  return (
    <group position={p}>
      <Cyl m={m.fireRed} rt={0.05} rb={0.055} h={0.06} p={[0.03, 0, 0]} r={[0, 0, Math.PI / 2]} seg={36} />
      <mesh position={[0.07, 0, 0]} rotation={[0, 0, -Math.PI / 2]} material={lens}>
        <cylinderGeometry args={[0.03, 0.036, 0.03, 28]} />
      </mesh>
      <pointLight ref={light} position={[0.2, 0, 0]} intensity={0} distance={4} decay={2} color="#fff4e6" />
    </group>
  );
}

/** Manual call point, faces local +x. */
function CallPoint({ m, p }: { m: Mats; p: V3 }) {
  return (
    <group position={p}>
      <R m={m.fireRed} s={[0.045, 0.09, 0.09]} p={[0.0225, 0, 0]} radius={0.006} />
      <B m={m.ceramic} s={[0.003, 0.05, 0.05]} p={[0.046, 0, 0]} shadow={false} />
      <B m={m.charcoal} s={[0.002, 0.012, 0.03]} p={[0.048, -0.01, 0]} shadow={false} />
    </group>
  );
}

export function FireSystem({ m }: { m: Mats }) {
  const detector: V3 = [0, 2.55, -4.25];
  return (
    <group>
      <Detector m={m} p={detector} />
      <Smoke from={[-0.3, 1.12, -4.6]} to={detector} />
      <group rotation={[0, 0, 0]}>
        <Sounder m={m} p={[-1.95, 2.25, -3.6]} />
        <CallPoint m={m} p={[-1.95, 1.4, -1.35]} />
      </group>
      <Hit
        s={[0.3, 0.2, 0.3]}
        p={[detector[0], detector[1] - 0.05, detector[2]]}
        label="Smoke detector: run a test"
        onHit={() => {
          if (trigger("fire")) sound.play("alarm");
        }}
      />
      <Hit s={[0.2, 0.25, 0.25]} p={[-1.85, 2.25, -3.6]} label="Sounder: run a test" onHit={() => trigger("fire") && sound.play("alarm")} />
    </group>
  );
}

export function useFireSounds() {
  const prev = useRef(journey.p);
  useFrame(() => {
    const a = prev.current;
    const b = journey.p;
    prev.current = b;
    if (b <= a) return;
    const cross = (x: number) => a < x && b >= x;
    if (cross(0.646)) sound.play("alarm");
    if (cross(0.692)) sound.play("notify");
  });
}
