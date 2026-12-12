"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { timeline } from "./journey";
import { journey, now } from "./state";

/*
 * Cable routes from each device to the rack, drawn as thin bronze inlays on
 * the floor. They draw in during the final pull-back; small lights then run
 * along them toward the rack, so the system reads as one connected network.
 */

type P2 = [number, number];
const RACK: P2 = [6.3, -4.05];
const TRUNK_Z = -0.6;

const routes: P2[][] = [
  // CAM-02 PTZ on the west pier
  [[-6.9, 0.9], [-6.9, TRUNK_Z], [6.3, TRUNK_Z], RACK],
  // Door 1 reader and maglock
  [[2.15, 3.75], [2.15, TRUNK_Z]],
  // CAM-01 entrance
  [[2.6, 4.85], [2.6, TRUNK_Z]],
  // fire: detector and sounder
  [[0, -3.95], [0, TRUNK_Z]],
  [[-1.85, -3.6], [-1.85, TRUNK_Z]],
  // CAM-03 pantry dome
  [[1.6, -1.4], [1.6, TRUNK_Z]],
  // operator desk
  [[4.5, -2.75], [5.9, -2.75], [5.9, -3.95]],
];

const len = (a: P2, b: P2) => Math.hypot(b[0] - a[0], b[1] - a[1]);

export function Network() {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#9c7a52", metalness: 0.8, roughness: 0.35, emissive: new THREE.Color("#c09a63"), emissiveIntensity: 1.4 }), []);
  const pulseMat = useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color("#f3d9ac").multiplyScalar(3), toneMapped: false }), []);
  const segs = useMemo(() => {
    const out: { a: P2; b: P2; start: number; end: number; route: number }[] = [];
    routes.forEach((r, ri) => {
      const total = r.slice(1).reduce((s, pt, i) => s + len(r[i]!, pt), 0);
      let acc = 0;
      for (let i = 1; i < r.length; i++) {
        const l = len(r[i - 1]!, r[i]!);
        out.push({ a: r[i - 1]!, b: r[i]!, start: acc / total, end: (acc + l) / total, route: ri });
        acc += l;
      }
    });
    return out;
  }, []);
  const meshes = useRef<(THREE.Mesh | null)[]>([]);
  const pulses = useRef<(THREE.Mesh | null)[]>([]);
  const group = useRef<THREE.Group>(null);

  useFrame(() => {
    const k = timeline.network(journey.p);
    if (group.current) group.current.visible = k > 0.001;
    if (k <= 0.001) return;
    segs.forEach((s, i) => {
      const mesh = meshes.current[i];
      if (!mesh) return;
      // each route draws in with a slight stagger
      const rk = THREE.MathUtils.clamp(k * 1.25 - s.route * 0.035, 0, 1);
      const f = THREE.MathUtils.clamp((rk - s.start) / (s.end - s.start), 0, 1);
      mesh.visible = f > 0;
      const l = len(s.a, s.b) * f;
      const dx = Math.sign(s.b[0] - s.a[0]);
      const dz = Math.sign(s.b[1] - s.a[1]);
      mesh.scale.set(dx ? Math.max(l, 1e-4) : 0.07, 1, dz ? Math.max(l, 1e-4) : 0.07);
      mesh.position.set(s.a[0] + (dx * l) / 2, 0.009, s.a[1] + (dz * l) / 2);
    });
    // pulses run along each route once it is drawn
    const t = now();
    routes.forEach((r, ri) => {
      const pm = pulses.current[ri];
      if (!pm) return;
      pm.visible = k > 0.98;
      if (!pm.visible) return;
      const total = r.slice(1).reduce((s, pt, i) => s + len(r[i]!, pt), 0);
      let d = ((t * 1.6 + ri * 0.7) % total + total) % total;
      for (let i = 1; i < r.length; i++) {
        const l = len(r[i - 1]!, r[i]!);
        if (d <= l) {
          const u = d / l;
          pm.position.set(r[i - 1]![0] + (r[i]![0] - r[i - 1]![0]) * u, 0.05, r[i - 1]![1] + (r[i]![1] - r[i - 1]![1]) * u);
          break;
        }
        d -= l;
      }
    });
  });

  return (
    <group ref={group} visible={false}>
      {segs.map((s, i) => (
        <mesh key={i} ref={(el) => void (meshes.current[i] = el)} material={mat} receiveShadow>
          <boxGeometry args={[1, 0.016, 1]} />
        </mesh>
      ))}
      {routes.map((_, i) => (
        <mesh key={i} ref={(el) => void (pulses.current[i] = el)} material={pulseMat}>
          <sphereGeometry args={[0.07, 14, 10]} />
        </mesh>
      ))}
    </group>
  );
}
