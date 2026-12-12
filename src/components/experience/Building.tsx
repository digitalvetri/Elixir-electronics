"use client";

import { useMemo } from "react";
import * as THREE from "three";
import type { Mats } from "./materials";
import { B, type V3 } from "./parts";

/*
 * The office shell, in metres. Floor top is y = 0; the office spans
 * x -7..7 and z -5..5. Exterior walls rise to 3.0 m and are cut flat with a
 * dark poche cap (the roof is removed, as in an architectural cutaway).
 * Ceilings at 2.7 m face downwards only, so they read from inside the rooms
 * and vanish once the camera is above them.
 */

export const H = 3.0; // exterior wall height
export const CEIL = 2.7; // ceiling height
const T = 0.2; // exterior wall thickness
const PT = 0.1; // partition thickness

/** A run of floor-to-ceiling glazing between two points on one axis. */
function Glazing({ m, axis, at, from, to, h = CEIL, bay = 1.25, frame = 0.05, depth = 0.09 }: { m: Mats; axis: "x" | "z"; at: number; from: number; to: number; h?: number; bay?: number; frame?: number; depth?: number }) {
  const len = to - from;
  const n = Math.max(1, Math.round(len / bay));
  const mid = (from + to) / 2;
  const put = (along: number, y: number): V3 => (axis === "x" ? [along, y, at] : [at, y, along]);
  const size = (along: number, y: number, d: number): V3 => (axis === "x" ? [along, y, d] : [d, y, along]);
  const items = [];
  for (let i = 0; i <= n; i++) {
    const a = from + (len * i) / n;
    items.push(<B key={`m${i}`} m={m.bronze} s={size(frame, h, depth)} p={put(a, h / 2)} />);
  }
  return (
    <group>
      {items}
      <B m={m.bronze} s={size(len, frame, depth)} p={put(mid, frame / 2)} />
      <B m={m.bronze} s={size(len, frame, depth)} p={put(mid, h - frame / 2)} />
      <B m={m.glass} s={size(len, h - frame * 2, 0.012)} p={put(mid, h / 2)} shadow={false} renderOrder={2} />
    </group>
  );
}

/** Plaster wall with a poche cap. */
function Wall({ m, s, p, cap = true }: { m: Mats; s: V3; p: V3; cap?: boolean }) {
  return (
    <group>
      <B m={m.plaster} s={s} p={p} />
      {cap && <B m={m.poche} s={[s[0] + 0.002, 0.012, s[2] + 0.002]} p={[p[0], p[1] + s[1] / 2 + 0.006, p[2]]} shadow={false} />}
    </group>
  );
}

/** Recessed downlights: emissive discs set into the ceiling. */
function Downlights({ points }: { points: [number, number][] }) {
  const geo = useMemo(() => new THREE.CircleGeometry(0.06, 24).rotateX(Math.PI / 2), []);
  const rim = useMemo(() => new THREE.RingGeometry(0.06, 0.075, 24).rotateX(Math.PI / 2), []);
  const lamp = useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color("#fff4e2").multiplyScalar(2.2), toneMapped: false }), []);
  const trim = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d9d3c7", roughness: 0.4, metalness: 0.6 }), []);
  return (
    <group>
      {points.map(([x, z], i) => (
        <group key={i} position={[x, CEIL - 0.002, z]}>
          <mesh geometry={geo} material={lamp} />
          <mesh geometry={rim} material={trim} />
        </group>
      ))}
    </group>
  );
}

export function Building({ m }: { m: Mats }) {
  const ceiling = useMemo(() => new THREE.PlaneGeometry(14, 10).rotateX(Math.PI / 2), []);
  return (
    <group>
      {/* ground, plinth and floor slab */}
      <B m={m.paving} s={[90, 0.02, 70]} p={[0, -0.16, 4]} shadow={false} />
      <B m={m.poche} s={[14.6, 0.145, 10.6]} p={[0, -0.0775, 0]} />
      <B m={m.floor} s={[14.4, 0.02, 10.4]} p={[0, -0.009, 0]} shadow={false} />
      {/* entrance step */}
      <B m={m.stoneTop} s={[2.6, 0.075, 0.9]} p={[4, -0.1125, 5.65]} />

      {/* ceiling (one-sided, faces down) */}
      <mesh geometry={ceiling} material={m.plaster} position={[0, CEIL, 0]} />
      <Downlights
        points={[
          [-5.4, 1.4], [-3.2, 1.4], [-1, 1.4], [-5.4, 3.6], [-3.2, 3.6], [-1, 3.6],
          [-5.6, -3], [-3.4, -3], [-1, -2.4], [1, -2.4],
          [3.4, 3.2], [5.6, 3.2], [3.4, -2], [5.6, -2], [4.5, 0.4],
        ]}
      />

      {/* back wall z = -5 */}
      <Wall m={m} s={[14 + T * 2, H, T]} p={[0, H / 2, -5 - T / 2]} />

      {/* left wall x = -7, two tall windows */}
      <Wall m={m} s={[T, H, 0.9]} p={[-7 - T / 2, H / 2, -4.55]} />
      <Wall m={m} s={[T, H, 4.8]} p={[-7 - T / 2, H / 2, 0.1]} />
      <Wall m={m} s={[T, H, 0.7 + T]} p={[-7 - T / 2, H / 2, 4.65 + T / 2]} />
      <Wall m={m} s={[T, H - CEIL, 1.8]} p={[-7 - T / 2, (H + CEIL) / 2, -3.2]} />
      <Wall m={m} s={[T, H - CEIL, 1.8]} p={[-7 - T / 2, (H + CEIL) / 2, 3.4]} />
      <Glazing m={m} axis="z" at={-7 - T / 2} from={-4.1} to={-2.3} bay={0.9} />
      <Glazing m={m} axis="z" at={-7 - T / 2} from={2.5} to={4.3} bay={0.9} />

      {/* front wall z = +5: glass, the sign pier, the entrance, glass */}
      <Glazing m={m} axis="x" at={5 + T / 2} from={-7} to={1.6} bay={1.45} />
      <Wall m={m} s={[1.4, H, T + 0.04]} p={[2.3, H / 2, 5 + T / 2]} />
      <Glazing m={m} axis="x" at={5 + T / 2} from={5} to={7} bay={1} />
      <Entrance m={m} />
      {/* fascia over the glass */}
      <B m={m.charcoalMatte} s={[8.6, H - CEIL, T]} p={[-2.7, (H + CEIL) / 2, 5 + T / 2]} />
      <B m={m.charcoalMatte} s={[4, H - CEIL, T]} p={[5, (H + CEIL) / 2, 5 + T / 2]} />
      <B m={m.poche} s={[14 + T * 2, 0.012, T + 0.04]} p={[0, H + 0.006, 5 + T / 2]} shadow={false} />

      {/* right wall x = +7: glass */}
      <Glazing m={m} axis="z" at={7 + T / 2} from={-5} to={5} bay={1.25} />
      <B m={m.charcoalMatte} s={[T, H - CEIL, 10 + T * 2]} p={[7 + T / 2, (H + CEIL) / 2, 0]} />
      <B m={m.poche} s={[T + 0.002, 0.012, 10 + T * 2]} p={[7 + T / 2, H + 0.006, 0]} shadow={false} />
      {/* corner columns */}
      <B m={m.charcoalMatte} s={[T, H, T]} p={[7 + T / 2, H / 2, 5 + T / 2]} />
      <B m={m.charcoalMatte} s={[T, H, T]} p={[-7 - T / 2, H / 2, 5 + T / 2]} />

      {/* ---- interior partitions (to the ceiling) ---- */}
      {/* lobby | workspace, x = 2 */}
      <Wall m={m} s={[PT, CEIL, 1.5]} p={[2, CEIL / 2, 4.25]} cap={false} />
      <B m={m.walnut} s={[PT + 0.02, 0.1, 1.5]} p={[2, 0.05, 4.25]} />
      <Wall m={m} s={[PT, CEIL - 2.25, 1.0]} p={[2, (CEIL + 2.25) / 2, 3.0]} cap={false} />
      <Glazing m={m} axis="z" at={2} from={1.5} to={2.5} bay={1} depth={0.06} />
      <Glazing m={m} axis="z" at={2} from={-5} to={1.5} bay={1.3} depth={0.06} />
      {/* security room door opening is framed by the glazing; door leaf below */}
      {/* lobby | security room, z = 1.5 */}
      <Wall m={m} s={[5, CEIL, PT]} p={[4.5, CEIL / 2, 1.5]} cap={false} />
      {/* meeting room | pantry, x = -2 */}
      <Wall m={m} s={[PT, CEIL, 4]} p={[-2, CEIL / 2, -3]} cap={false} />
      {/* meeting room front, z = -1, with an opening */}
      <Glazing m={m} axis="x" at={-1} from={-7} to={-3.1} bay={1.3} depth={0.06} />
      <B m={m.bronze} s={[0.05, CEIL, 0.06]} p={[-2.08, CEIL / 2, -1]} />
      <B m={m.bronze} s={[1.0, 0.05, 0.06]} p={[-2.6, CEIL - 0.45, -1]} />
      <B m={m.glass} s={[1.0, 0.4, 0.012]} p={[-2.6, CEIL - 0.22, -1]} shadow={false} renderOrder={2} />
    </group>
  );
}

/** The street entrance: a bronze-framed glass door with sidelights and a transom. */
function Entrance({ m }: { m: Mats }) {
  const z = 5 + T / 2;
  return (
    <group>
      <Glazing m={m} axis="x" at={z} from={3} to={3.5} bay={1} />
      <Glazing m={m} axis="x" at={z} from={4.6} to={5} bay={1} />
      <Glazing m={m} axis="x" at={z} from={3.5} to={4.6} bay={2} h={CEIL} />
      {/* door leaf frame and pull */}
      <B m={m.bronze} s={[1.1, 0.12, 0.1]} p={[4.05, 2.3, z]} />
      <B m={m.bronze} s={[0.04, 1.2, 0.04]} p={[4.45, 1.05, z + 0.08]} />
      <B m={m.bronze} s={[0.04, 0.04, 0.08]} p={[4.45, 1.55, z + 0.04]} />
      <B m={m.bronze} s={[0.04, 0.04, 0.08]} p={[4.45, 0.55, z + 0.04]} />
      {/* doormat */}
      <B m={m.rug} s={[1.4, 0.012, 0.9]} p={[4.05, 0.006, 4.4]} shadow={false} />
    </group>
  );
}
