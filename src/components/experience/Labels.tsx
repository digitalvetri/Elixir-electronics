"use client";

import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { range, smooth, timeline } from "./journey";
import { journey, now } from "./state";
import type { V3 } from "./parts";

/*
 * Annotations that belong to particular shots: room names on the first
 * overview, and on the final pull-back a label and a pulse ring for each
 * device as the network draws in.
 */

const rooms: [string, V3][] = [
  ["Lobby", [4.6, 0.05, 3.9]],
  ["Open workspace", [-3.2, 0.05, 1.0]],
  ["Meeting room", [-4.5, 0.05, -3.0]],
  ["Pantry", [0.0, 0.05, -2.7]],
  ["Security room", [4.4, 0.05, -1.4]],
];

const devices: { label: string; at: V3; floor: [number, number] }[] = [
  { label: "PTZ camera", at: [-6.75, 2.35, 0.9], floor: [-6.6, 0.9] },
  { label: "Entrance camera", at: [3.3, 3.25, 5.4], floor: [2.6, 4.75] },
  { label: "Fingerprint reader", at: [2.3, 0.7, 3.4], floor: [2.3, 3.75] },
  { label: "Smoke detector", at: [0, 2.5, -4.25], floor: [0, -3.95] },
  { label: "Sounder", at: [-1.9, 2.25, -3.6], floor: [-1.7, -3.6] },
  { label: "Pantry camera", at: [1.6, 2.65, -1.4], floor: [1.6, -1.4] },
  { label: "Monitoring station", at: [4.5, 1.9, -4.9], floor: [4.5, -2.75] },
  { label: "Recorder", at: [6.3, 2.05, -4.5], floor: [6.3, -4.0] },
];

function Tag({ text, kind, refCb }: { text: string; kind: "room" | "device"; refCb: (el: HTMLDivElement | null) => void }) {
  return (
    <div ref={refCb} className={`scene-tag scene-tag--${kind}`} style={{ opacity: 0 }}>
      {kind === "device" && <span className="scene-tag__dot" aria-hidden />}
      {text}
    </div>
  );
}

export function Labels() {
  const roomEls = useRef<(HTMLDivElement | null)[]>([]);
  const devEls = useRef<(HTMLDivElement | null)[]>([]);
  const rings = useRef<(THREE.Mesh | null)[]>([]);
  const ringGeo = useMemo(() => new THREE.RingGeometry(0.16, 0.2, 48).rotateX(-Math.PI / 2), []);
  const ringMats = useMemo(
    () => devices.map(() => new THREE.MeshBasicMaterial({ color: new THREE.Color("#d6b07a").multiplyScalar(1.6), transparent: true, opacity: 0, depthWrite: false, toneMapped: false })),
    [],
  );
  const last = useRef({ r: -1, d: -1 });

  useFrame(() => {
    const p = journey.p;
    // room names: in with the overview, out as the camera heads inside
    const r = smooth(range(p, 0.175, 0.205)) * (1 - smooth(range(p, 0.262, 0.285)));
    if (Math.abs(r - last.current.r) > 0.002) {
      last.current.r = r;
      roomEls.current.forEach((el, i) => {
        if (!el) return;
        const o = smooth(Math.min(1, Math.max(0, r * 1.6 - i * 0.12)));
        el.style.opacity = String(o);
        el.style.transform = `translate3d(0, ${(1 - o) * 8}px, 0)`;
      });
    }
    // devices: follow the network drawing in
    const k = timeline.network(p);
    if (Math.abs(k - last.current.d) > 0.002) {
      last.current.d = k;
      devEls.current.forEach((el, i) => {
        if (!el) return;
        const o = smooth(Math.min(1, Math.max(0, k * 1.8 - i * 0.1)));
        el.style.opacity = String(o);
        el.style.transform = `translate3d(0, ${(1 - o) * 8}px, 0)`;
      });
    }
    const t = now();
    rings.current.forEach((m, i) => {
      if (!m) return;
      m.visible = k > 0.05;
      if (!m.visible) return;
      const cycle = ((t * 0.55 + i * 0.37) % 1 + 1) % 1;
      const s = 1 + cycle * 2.2;
      m.scale.set(s, 1, s);
      ringMats[i]!.opacity = (1 - cycle) * 0.7 * Math.min(1, k * 1.5);
    });
  });

  return (
    <group>
      {rooms.map(([name, at], i) => (
        <Html key={name} position={at} center zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
          <Tag text={name} kind="room" refCb={(el) => void (roomEls.current[i] = el)} />
        </Html>
      ))}
      {devices.map((d, i) => (
        <group key={d.label}>
          <Html position={d.at} center zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
            <Tag text={d.label} kind="device" refCb={(el) => void (devEls.current[i] = el)} />
          </Html>
          <mesh ref={(el) => void (rings.current[i] = el)} geometry={ringGeo} material={ringMats[i]} position={[d.floor[0], 0.03, d.floor[1]]} visible={false} />
        </group>
      ))}
    </group>
  );
}
