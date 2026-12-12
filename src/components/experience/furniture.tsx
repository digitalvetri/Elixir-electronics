"use client";

import type { Mats } from "./materials";
import { B, Cyl, R, type V3 } from "./parts";

/* Furniture at real sizes: desk tops at 0.73 m, seats at 0.46 m, counters at 0.9 m. */

export function TaskChair({ m, p, rot = 0 }: { m: Mats; p: V3; rot?: number }) {
  return (
    <group position={p} rotation={[0, rot, 0]}>
      {Array.from({ length: 5 }, (_, i) => (
        <group key={i} rotation={[0, (i / 5) * Math.PI * 2, 0]}>
          <B m={m.charcoal} s={[0.03, 0.025, 0.3]} p={[0, 0.06, 0.15]} />
          <Cyl m={m.charcoal} rt={0.025} h={0.045} p={[0, 0.025, 0.3]} seg={10} r={[Math.PI / 2, 0, Math.PI / 2]} />
        </group>
      ))}
      <Cyl m={m.satin} rt={0.022} h={0.34} p={[0, 0.24, 0]} seg={14} />
      <R m={m.fabric} s={[0.5, 0.075, 0.47]} p={[0, 0.46, 0]} radius={0.03} />
      <B m={m.charcoal} s={[0.04, 0.32, 0.03]} p={[0, 0.6, -0.24]} />
      <R m={m.fabric} s={[0.46, 0.5, 0.06]} p={[0, 0.9, -0.27]} r={[-0.1, 0, 0]} radius={0.03} />
    </group>
  );
}

function Monitor({ m, p, rot = 0, screen }: { m: Mats; p: V3; rot?: number; screen?: React.ReactNode }) {
  return (
    <group position={p} rotation={[0, rot, 0]}>
      <B m={m.charcoal} s={[0.2, 0.012, 0.16]} p={[0, 0.006, 0]} />
      <B m={m.satin} s={[0.035, 0.3, 0.02]} p={[0, 0.16, -0.02]} />
      <R m={m.charcoal} s={[0.62, 0.37, 0.03]} p={[0, 0.36, 0]} radius={0.006} />
      {screen ?? <B m={m.screenOff} s={[0.6, 0.34, 0.002]} p={[0, 0.365, 0.016]} shadow={false} />}
    </group>
  );
}

function Desk({ m, p, rot = 0, monitor = true }: { m: Mats; p: V3; rot?: number; monitor?: boolean }) {
  return (
    <group position={p} rotation={[0, rot, 0]}>
      <R m={m.walnut} s={[1.4, 0.025, 0.7]} p={[0, 0.7275, 0]} radius={0.006} />
      {[-0.64, 0.64].map((x) => (
        <group key={x}>
          <B m={m.charcoal} s={[0.04, 0.7, 0.04]} p={[x, 0.36, -0.28]} />
          <B m={m.charcoal} s={[0.04, 0.7, 0.04]} p={[x, 0.36, 0.28]} />
          <B m={m.charcoal} s={[0.04, 0.04, 0.6]} p={[x, 0.69, 0]} />
        </group>
      ))}
      {monitor && <Monitor m={m} p={[0, 0.74, -0.2]} />}
      <B m={m.charcoal} s={[0.44, 0.015, 0.14]} p={[0, 0.748, 0.12]} />
      <B m={m.charcoal} s={[0.06, 0.012, 0.1]} p={[0.32, 0.746, 0.12]} />
    </group>
  );
}

/** Four desks back to back with a fabric divider. */
export function DeskCluster({ m, p }: { m: Mats; p: V3 }) {
  return (
    <group position={p}>
      <Desk m={m} p={[-0.7, 0, -0.35]} rot={Math.PI} />
      <Desk m={m} p={[0.7, 0, -0.35]} rot={Math.PI} />
      <Desk m={m} p={[-0.7, 0, 0.35]} />
      <Desk m={m} p={[0.7, 0, 0.35]} />
      <R m={m.fabric} s={[2.8, 0.38, 0.03]} p={[0, 0.93, 0]} radius={0.012} />
      <TaskChair m={m} p={[-0.7, 0, -1.0]} rot={0.15} />
      <TaskChair m={m} p={[0.7, 0, -1.05]} rot={-0.1} />
      <TaskChair m={m} p={[-0.65, 0, 1.0]} rot={Math.PI - 0.12} />
      <TaskChair m={m} p={[0.72, 0, 1.08]} rot={Math.PI + 0.2} />
    </group>
  );
}

export function MeetingRoom({ m }: { m: Mats }) {
  const chairs: [number, number, number][] = [
    [-5.3, -2.15, Math.PI], [-4.5, -2.15, Math.PI], [-3.7, -2.15, Math.PI],
    [-5.3, -3.85, 0], [-4.5, -3.85, 0], [-3.7, -3.85, 0],
  ];
  return (
    <group>
      <R m={m.walnut} s={[2.6, 0.04, 1.1]} p={[-4.5, 0.73, -3]} radius={0.015} />
      <B m={m.charcoal} s={[0.08, 0.7, 0.6]} p={[-5.4, 0.355, -3]} />
      <B m={m.charcoal} s={[0.08, 0.7, 0.6]} p={[-3.6, 0.355, -3]} />
      {chairs.map(([x, z, r], i) => (
        <TaskChair key={i} m={m} p={[x, 0, z]} rot={r} />
      ))}
      {/* wall display on the partition */}
      <R m={m.charcoal} s={[0.04, 0.78, 1.36]} p={[-2.08, 1.45, -3]} radius={0.006} />
      <B m={m.screenOff} s={[0.002, 0.74, 1.32]} p={[-2.101, 1.45, -3]} shadow={false} />
      <B m={m.rug} s={[3.4, 0.01, 2.4]} p={[-4.5, 0.005, -3]} shadow={false} />
    </group>
  );
}

/** Pantry run along the back wall, with the soffit the smoke detector is fixed to. */
export function Pantry({ m }: { m: Mats }) {
  return (
    <group>
      {/* base units */}
      <B m={m.walnut} s={[3.8, 0.8, 0.58]} p={[0, 0.4 + 0.05, -4.69]} />
      <B m={m.poche} s={[3.8, 0.1, 0.52]} p={[0, 0.05, -4.72]} />
      {[-1.43, -0.48, 0.48, 1.43].map((x) => (
        <B key={x} m={m.charcoal} s={[0.012, 0.76, 0.005]} p={[x, 0.47, -4.398]} shadow={false} />
      ))}
      <R m={m.stoneTop} s={[3.84, 0.03, 0.64]} p={[0, 0.885, -4.68]} radius={0.005} />
      {/* splashback and soffit */}
      <B m={m.stoneTop} s={[3.84, 1.65, 0.02]} p={[0, 0.9 + 0.825, -4.99]} />
      <B m={m.plaster} s={[4, CEIL_SOFFIT_H, 1.0]} p={[0, 2.55 + CEIL_SOFFIT_H / 2, -4.5]} />
      {/* sink and tap */}
      <B m={m.satin} s={[0.5, 0.004, 0.36]} p={[0.9, 0.902, -4.66]} shadow={false} />
      <Cyl m={m.satin} rt={0.014} h={0.3} p={[0.9, 1.05, -4.9]} seg={12} />
      <B m={m.satin} s={[0.022, 0.022, 0.18]} p={[0.9, 1.19, -4.82]} />
      {/* toaster: the smoke source */}
      <group position={[-0.3, 0.9, -4.6]}>
        <R m={m.satin} s={[0.3, 0.19, 0.17]} p={[0, 0.095, 0]} radius={0.03} />
        <B m={m.charcoal} s={[0.2, 0.004, 0.025]} p={[0, 0.191, -0.03]} shadow={false} />
        <B m={m.charcoal} s={[0.2, 0.004, 0.025]} p={[0, 0.191, 0.03]} shadow={false} />
        <B m={m.charcoal} s={[0.02, 0.03, 0.03]} p={[0.16, 0.12, 0]} />
      </group>
      {/* kettle */}
      <Cyl m={m.ivory} rt={0.065} rb={0.08} h={0.22} p={[0.3, 1.01, -4.7]} seg={24} />
      {/* café table */}
      <Cyl m={m.stoneTop} rt={0.38} h={0.03} p={[0.1, 0.735, -2.4]} seg={40} />
      <Cyl m={m.charcoal} rt={0.03} h={0.72} p={[0.1, 0.36, -2.4]} seg={12} />
      <Cyl m={m.charcoal} rt={0.24} h={0.015} p={[0.1, 0.008, -2.4]} seg={32} />
    </group>
  );
}
const CEIL_SOFFIT_H = 0.15;

export function Lobby({ m }: { m: Mats }) {
  return (
    <group>
      {/* reception counter: stone top, walnut slats */}
      <group position={[5.6, 0, 2.35]}>
        <B m={m.poche} s={[2.0, 1.02, 0.66]} p={[0, 0.51, 0]} />
        {Array.from({ length: 34 }, (_, i) => (
          <B key={i} m={m.walnut} s={[0.04, 1.0, 0.03]} p={[-0.99 + 0.0045 + i * 0.06, 0.52, 0.345]} />
        ))}
        <R m={m.stoneTop} s={[2.06, 0.04, 0.74]} p={[0, 1.06, 0]} radius={0.006} />
        <Monitor m={m} p={[0.4, 0.75, -0.1]} rot={Math.PI} />
        <TaskChair m={m} p={[0.3, 0, -0.75]} rot={Math.PI} />
      </group>
      {/* sofa */}
      <group position={[6.45, 0, 4.0]} rotation={[0, -Math.PI / 2, 0]}>
        <R m={m.boucle} s={[1.9, 0.22, 0.86]} p={[0, 0.2, 0]} radius={0.06} />
        <R m={m.boucle} s={[1.9, 0.42, 0.2]} p={[0, 0.5, -0.33]} radius={0.08} />
        <R m={m.boucle} s={[0.2, 0.32, 0.86]} p={[-0.85, 0.42, 0]} radius={0.08} />
        <R m={m.boucle} s={[0.2, 0.32, 0.86]} p={[0.85, 0.42, 0]} radius={0.08} />
        <R m={m.boucle} s={[0.75, 0.12, 0.62]} p={[-0.37, 0.37, 0.08]} radius={0.05} />
        <R m={m.boucle} s={[0.75, 0.12, 0.62]} p={[0.37, 0.37, 0.08]} radius={0.05} />
        <B m={m.charcoal} s={[1.7, 0.08, 0.7]} p={[0, 0.04, 0]} />
      </group>
      {/* coffee table and rug */}
      <Cyl m={m.walnut} rt={0.42} h={0.04} p={[5.35, 0.38, 4.0]} seg={48} />
      <Cyl m={m.walnut} rt={0.3} h={0.36} p={[5.35, 0.18, 4.0]} seg={48} />
      <B m={m.rug} s={[2.2, 0.012, 1.9]} p={[5.75, 0.006, 4.0]} shadow={false} />
    </group>
  );
}
