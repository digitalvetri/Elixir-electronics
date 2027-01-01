"use client";

import { useEffect, useRef } from "react";

/**
 * The hero subject: a small model of a protected site, drawn live on a canvas in
 * isometric view. It acts out the headline. Cameras in every corner sweep their
 * rooms, doors open for people who badge in, the boom barrier lifts for a car, and
 * a camera locks onto anything that moves in its room, the visitor's pointer included.
 *
 * Plan units run 0..100 on both axes; x goes down-right on screen, y down-left.
 */

type Rect = [number, number, number, number];
type Key = [t: number, x: number, y: number, h?: number];

const C30 = Math.cos(Math.PI / 6);
const S30 = 0.5;
const WALL = 9;
const FENCE = 2.4;
const LOOP = 18;
const BUILDING: Rect = [14, 12, 86, 62];
const SITE: Rect = [6, 6, 94, 94];

/** Wall runs, already split around the door openings: x0, y0, x1, y1, height. */
const WALLS: [number, number, number, number, number][] = [
  [14, 12, 86, 12, WALL],
  [14, 12, 14, 62, WALL],
  [86, 12, 86, 62, WALL],
  [14, 62, 25, 62, WALL],
  [33, 62, 86, 62, WALL],
  [14, 40, 21, 40, WALL],
  [28, 40, 68, 40, WALL],
  [75, 40, 86, 40, WALL],
  [44, 40, 44, 47, WALL],
  [44, 54, 44, 62, WALL],
  [60, 12, 60, 40, WALL],
  [6, 6, 94, 6, FENCE],
  [6, 6, 6, 94, FENCE],
  [94, 6, 94, 94, FENCE],
  [6, 94, 58, 94, FENCE],
  [72, 94, 94, 94, FENCE],
];

/** Doors: hinge, closed direction (radians), leaf length, swing (radians, signed). */
const DOORS = {
  main: { x: 25, y: 62, dir: 0, len: 8, swing: -1.35 },
  floor: { x: 21, y: 40, dir: 0, len: 7, swing: -1.35 },
  store: { x: 68, y: 40, dir: 0, len: 7, swing: -1.35 },
  office: { x: 44, y: 47, dir: Math.PI / 2, len: 7, swing: -1.35 },
} as const;
type DoorId = keyof typeof DOORS | "gate";

/** When each door is opened in the loop, in seconds. */
const EVENTS: [DoorId, number][] = [
  ["gate", 3.1],
  ["office", 4.3],
  ["main", 6.1],
  ["floor", 9.7],
  ["store", 9.9],
];

const CAMERAS: { x: number; y: number; base: number; sweep: number; fov: number; range: number; room: Rect | "yard"; phase: number }[] = [
  { x: 15.2, y: 13.2, base: Math.PI / 4, sweep: 0.5, fov: 0.62, range: 56, room: [14, 12, 60, 40], phase: 0 },
  { x: 84.8, y: 13.2, base: (3 * Math.PI) / 4, sweep: 0.48, fov: 0.66, range: 40, room: [60, 12, 86, 40], phase: 1.7 },
  { x: 84.8, y: 60.8, base: (-3 * Math.PI) / 4, sweep: 0.5, fov: 0.62, range: 50, room: [44, 40, 86, 62], phase: 3.1 },
  { x: 15.2, y: 41.2, base: Math.PI / 4, sweep: 0.5, fov: 0.7, range: 40, room: [14, 40, 44, 62], phase: 4.4 },
  { x: 7.2, y: 92.8, base: -0.32, sweep: 0.3, fov: 0.56, range: 84, room: "yard", phase: 2.2 },
  { x: 92.8, y: 63.4, base: 2.55, sweep: 0.36, fov: 0.6, range: 70, room: "yard", phase: 5.3 },
];

/** People and the car: where they are at each moment of the loop. */
const WALKER_A: Key[] = [[1, 60, 91], [3.6, 31, 78], [6, 29, 64.6], [7, 29, 64.6], [8.2, 29, 52], [9.6, 24.5, 43.2], [10.6, 24.5, 43.2], [11.6, 24.5, 34], [14, 40, 25], [LOOP, 40, 25]];
const WALKER_B: Key[] = [[0, 37, 56], [3, 37, 56], [4.2, 41.6, 50.5], [5.2, 41.6, 50.5], [6.2, 50, 50.5], [8.5, 66, 47], [9.8, 71.5, 42.6], [10.8, 71.5, 42.6], [11.8, 71.5, 34], [13.5, 76, 22], [LOOP, 76, 22]];
const WALKER_C: Key[] = [[0, 34, 20], [4.5, 52, 20], [7.5, 52, 32], [12, 34, 32], [15, 34, 20], [LOOP, 34, 20]];
const CAR: Key[] = [[0.4, 65, 112, -Math.PI / 2], [3, 65, 99.5, -Math.PI / 2], [4.3, 65, 99.5, -Math.PI / 2], [6.2, 65, 82, -Math.PI / 2], [7, 69, 78.6, -0.5], [8.2, 83, 78.5, 0], [LOOP, 83, 78.5, 0]];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (v: number) => {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
};
const inRect = (x: number, y: number, r: Rect) => x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3];

function at(keys: Key[], t: number) {
  let a = keys[0];
  let b = keys[keys.length - 1];
  for (let i = 0; i < keys.length - 1; i++) {
    const k = keys[i];
    const n = keys[i + 1];
    if (k && n && t >= k[0] && t <= n[0]) {
      a = k;
      b = n;
      break;
    }
  }
  if (!a || !b) return { x: 0, y: 0, h: 0, moving: false };
  if (t <= a[0]) return { x: a[1], y: a[2], h: a[3] ?? 0, moving: false };
  const span = b[0] - a[0];
  const f = span > 0 ? ease((t - a[0]) / span) : 1;
  return { x: a[1] + (b[1] - a[1]) * f, y: a[2] + (b[2] - a[2]) * f, h: (a[3] ?? 0) + ((b[3] ?? 0) - (a[3] ?? 0)) * f, moving: a[1] !== b[1] || a[2] !== b[2] };
}

/** How far a door is open, 0..1, from the events that opened it. */
function openness(id: DoorId, t: number) {
  let o = 0;
  for (const [d, te] of EVENTS) if (d === id) o = Math.max(o, ease((t - te - 0.15) / 0.55) * (1 - ease((t - te - 2.1) / 0.8)));
  return o;
}

const PALETTE = {
  dark: {
    plate: "rgba(8, 30, 38, 0.86)",
    plateEdge: "rgba(120, 225, 240, 0.6)",
    slab: "rgba(61, 210, 232, 0.2)",
    shadow: "rgba(0, 0, 0, 0.55)",
    grid: "rgba(150, 230, 243, 0.075)",
    inside: "rgba(61, 210, 232, 0.07)",
    mark: "rgba(150, 230, 243, 0.3)",
    face: "rgba(120, 222, 238, 0.13)",
    top: "rgba(220, 249, 253, 0.95)",
    edge: "rgba(150, 230, 243, 0.4)",
    fence: "rgba(150, 230, 243, 0.55)",
    cone: "61, 210, 232",
    text: "rgba(190, 235, 243, 0.5)",
    actor: "#ffffff",
    halo: "rgba(61, 210, 232, 0.55)",
    car: "#dff7fa",
    carTop: "#ffffff",
    ok: "#5fe0a0",
    lock: "#ffffff",
  },
  light: {
    plate: "rgba(255, 255, 255, 0.94)",
    plateEdge: "rgba(14, 91, 107, 0.55)",
    slab: "rgba(14, 91, 107, 0.2)",
    shadow: "rgba(6, 42, 51, 0.28)",
    grid: "rgba(14, 91, 107, 0.075)",
    inside: "rgba(22, 165, 189, 0.09)",
    mark: "rgba(14, 91, 107, 0.3)",
    face: "rgba(14, 91, 107, 0.11)",
    top: "rgba(6, 42, 51, 0.92)",
    edge: "rgba(14, 91, 107, 0.35)",
    fence: "rgba(14, 91, 107, 0.5)",
    cone: "22, 165, 189",
    text: "rgba(6, 42, 51, 0.46)",
    actor: "#062a33",
    halo: "rgba(22, 165, 189, 0.5)",
    car: "#0e5b6b",
    carTop: "#1b7f93",
    ok: "#1f9d63",
    lock: "#062a33",
  },
};

export function SiteScene() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const root = document.documentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let W = 0;
    let H = 0;
    let s = 1;
    let ox = 0;
    let oy = 0;
    let pal = root.dataset.theme === "light" ? PALETTE.light : PALETTE.dark;
    let frame = 0;
    let visible = true;
    let started: number | null = null;
    const angles = CAMERAS.map((c) => c.base);
    const trails: number[][] = CAMERAS.map(() => []);
    const locked = CAMERAS.map(() => 0);
    const pointer = { x: 0, y: 0, at: -1e9 };
    let last = performance.now() / 1000;

    const size = () => {
      const r = cv.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(1, Math.round(r.width * dpr));
      H = Math.max(1, Math.round(r.height * dpr));
      cv.width = W;
      cv.height = H;
      s = W / 186;
      ox = W / 2;
      oy = H * 0.5 - 50 * s;
    };
    const px = (x: number, y: number, z = 0): [number, number] => [ox + (x - y) * C30 * s, oy + (x + y) * S30 * s - z * s];
    /** Draw in plan coordinates, on the floor or on a plane lifted by z. */
    const onFloor = (z = 0) => ctx.setTransform(C30 * s, S30 * s, -C30 * s, S30 * s, ox, oy - z * s);
    const flat = () => ctx.setTransform(1, 0, 0, 1, 0, 0);
    const quad = (pts: [number, number][]) => {
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.closePath();
    };
    const room = (r: Rect | "yard") => {
      ctx.beginPath();
      if (r === "yard") {
        ctx.rect(SITE[0], SITE[1], SITE[2] - SITE[0], SITE[3] - SITE[1]);
        ctx.rect(BUILDING[0], BUILDING[1], BUILDING[2] - BUILDING[0], BUILDING[3] - BUILDING[1]);
        ctx.clip("evenodd");
      } else {
        ctx.rect(r[0], r[1], r[2] - r[0], r[3] - r[1]);
        ctx.clip();
      }
    };
    const inRoom = (x: number, y: number, r: Rect | "yard") => (r === "yard" ? inRect(x, y, SITE) && !inRect(x, y, BUILDING) : inRect(x, y, r));

    const draw = () => {
      const now = performance.now() / 1000;
      const dt = Math.min(0.05, now - last);
      last = now;
      flat();
      ctx.clearRect(0, 0, W, H);
      // Wait for the opening to clear before the model builds itself.
      if (started === null) {
        if (root.classList.contains("intro-on") && !root.classList.contains("intro-exit")) return;
        started = now;
      }
      const t = reduced ? 100 : now - started;
      const clock = reduced ? 7.6 : Math.max(0, t - 1.9) % LOOP;
      const fade = reduced ? 1 : ease(clock / 0.8) * (1 - ease((clock - LOOP + 0.9) / 0.8));
      const line = (w: number) => (w * Math.max(1, W / 640)) / s;

      // ---- the plate the model stands on
      const plateIn = ease(t / 0.7);
      ctx.globalAlpha = plateIn;
      const lift = (1 - plateIn) * 6;
      const [a, b, c, d] = [px(2, 2, -lift), px(98, 2, -lift), px(98, 98, -lift), px(2, 98, -lift)];
      ctx.save();
      ctx.shadowColor = pal.shadow;
      ctx.shadowBlur = 38 * s * 0.3;
      ctx.shadowOffsetY = 9 * s * 0.4;
      quad([a, b, c, d]);
      ctx.fillStyle = pal.plate;
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = pal.slab;
      quad([d, c, px(98, 98, -lift - 2.6), px(2, 98, -lift - 2.6)]);
      ctx.fill();
      quad([b, c, px(98, 98, -lift - 2.6), px(98, 2, -lift - 2.6)]);
      ctx.fill();
      quad([a, b, c, d]);
      ctx.lineWidth = Math.max(1, W / 640);
      ctx.strokeStyle = pal.plateEdge;
      ctx.stroke();

      // ---- floor markings
      onFloor(-lift);
      ctx.save();
      ctx.beginPath();
      ctx.rect(2, 2, 96, 96);
      ctx.clip();
      ctx.lineWidth = line(1);
      ctx.strokeStyle = pal.grid;
      ctx.beginPath();
      for (let g = 10; g < 98; g += 8) {
        ctx.moveTo(g, 2);
        ctx.lineTo(g, 98);
        ctx.moveTo(2, g);
        ctx.lineTo(98, g);
      }
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = pal.inside;
      ctx.fillRect(BUILDING[0], BUILDING[1], BUILDING[2] - BUILDING[0], BUILDING[3] - BUILDING[1]);
      ctx.strokeStyle = pal.mark;
      ctx.lineWidth = line(1.1);
      ctx.beginPath();
      for (const y of [68, 75, 82, 89]) {
        ctx.moveTo(76, y);
        ctx.lineTo(91, y);
      }
      ctx.moveTo(91, 68);
      ctx.lineTo(91, 89);
      ctx.stroke();
      ctx.setLineDash([2.4, 2.4]);
      ctx.beginPath();
      ctx.moveTo(65, 93);
      ctx.lineTo(65, 84);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = pal.text;
      ctx.font = `500 3.2px "Sora Variable", Sora, system-ui, sans-serif`;
      ctx.textBaseline = "top";
      for (const [label, x, y] of [["Shop floor", 18, 15], ["Store", 64, 15], ["Lobby", 18, 55], ["Office", 48, 55], ["Parking", 76, 63.6], ["Gate", 50, 89]] as const) ctx.fillText(label, x, y);

      // ---- cameras: what each one covers, and where it is looking now
      const movers: { x: number; y: number; alpha: number; car?: number }[] = [];
      const wa = at(WALKER_A, clock);
      const wb = at(WALKER_B, clock);
      const wc = at(WALKER_C, clock);
      const car = at(CAR, clock);
      const people = ease((t - 1.7) / 0.6);
      movers.push({ x: wa.x, y: wa.y, alpha: fade * ease((clock - 1) / 0.6) * people });
      movers.push({ x: wb.x, y: wb.y, alpha: fade * people });
      movers.push({ x: wc.x, y: wc.y, alpha: people });
      movers.push({ x: car.x, y: car.y, alpha: fade * ease((clock - 0.4) / 0.6) * people, car: car.h });
      const hunted = !reduced && now - pointer.at < 2.4 && inRect(pointer.x, pointer.y, SITE);
      const targets = hunted ? [{ x: pointer.x, y: pointer.y, alpha: 1 }, ...movers] : movers;

      CAMERAS.forEach((cam, i) => {
        const on = ease((t - 1.25 - i * 0.16) / 0.6);
        if (on <= 0) return;
        let aim: { x: number; y: number } | null = null;
        let best = Infinity;
        for (const m of targets) {
          if (m.alpha < 0.6 || !inRoom(m.x, m.y, cam.room)) continue;
          const dist = Math.hypot(m.x - cam.x, m.y - cam.y);
          const off = Math.abs(Math.atan2(Math.sin(Math.atan2(m.y - cam.y, m.x - cam.x) - cam.base), Math.cos(Math.atan2(m.y - cam.y, m.x - cam.x) - cam.base)));
          if (dist > cam.range || off > 0.95) continue;
          const rank = m === targets[0] && hunted ? -1 : dist;
          if (rank < best) {
            best = rank;
            aim = m;
          }
        }
        const sweep = cam.base + Math.sin(now * 0.55 + cam.phase) * cam.sweep;
        const want = aim ? Math.atan2(aim.y - cam.y, aim.x - cam.x) : sweep;
        const cur = angles[i] ?? cam.base;
        const next = reduced ? cam.base : cur + Math.atan2(Math.sin(want - cur), Math.cos(want - cur)) * (1 - Math.exp(-dt * (aim ? 9 : 4)));
        angles[i] = next;
        locked[i] = (locked[i] ?? 0) + ((aim ? 1 : 0) - (locked[i] ?? 0)) * (1 - Math.exp(-dt * 8));
        const lock = locked[i] ?? 0;
        const trail = trails[i] ?? [];
        trail.push(next);
        if (trail.length > 16) trail.shift();

        ctx.save();
        room(cam.room);
        // The whole arc this camera can reach: the room is covered
        ctx.beginPath();
        ctx.moveTo(cam.x, cam.y);
        ctx.arc(cam.x, cam.y, cam.range * on, cam.base - cam.sweep - cam.fov / 2, cam.base + cam.sweep + cam.fov / 2);
        ctx.closePath();
        ctx.fillStyle = `rgba(${pal.cone}, ${0.075 * on})`;
        ctx.fill();
        // Where it has just looked, fading, then where it looks now
        const cone = (angle: number, alpha: number) => {
          const g = ctx.createRadialGradient(cam.x, cam.y, 0, cam.x, cam.y, cam.range * on);
          g.addColorStop(0, `rgba(${pal.cone}, ${alpha})`);
          g.addColorStop(1, `rgba(${pal.cone}, 0)`);
          ctx.beginPath();
          ctx.moveTo(cam.x, cam.y);
          ctx.arc(cam.x, cam.y, cam.range * on, angle - cam.fov / 2, angle + cam.fov / 2);
          ctx.closePath();
          ctx.fillStyle = g;
          ctx.fill();
        };
        trail.forEach((ang, k) => k % 3 === 0 && cone(ang, 0.05 * (k / trail.length) * on));
        cone(next, (0.42 + 0.3 * lock) * on);
        ctx.restore();

        if (aim && lock > 0.05) {
          // Line of sight and a bracket around what it has found
          ctx.strokeStyle = pal.lock;
          ctx.globalAlpha = plateIn * lock * 0.55;
          ctx.lineWidth = line(1);
          ctx.setLineDash([1.4, 1.6]);
          ctx.beginPath();
          ctx.moveTo(cam.x, cam.y);
          ctx.lineTo(aim.x, aim.y);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.globalAlpha = plateIn * lock;
          ctx.lineWidth = line(1.5);
          const q = 3.4 + (1 - lock) * 3;
          ctx.beginPath();
          for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) {
            ctx.moveTo(aim.x + sx * q, aim.y + sy * (q - 1.8));
            ctx.lineTo(aim.x + sx * q, aim.y + sy * q);
            ctx.lineTo(aim.x + sx * (q - 1.8), aim.y + sy * q);
          }
          ctx.stroke();
          ctx.globalAlpha = plateIn;
        }
      });

      // ---- doors, and the reader ring when someone badges in
      ctx.lineCap = "round";
      for (const [id, door] of Object.entries(DOORS) as [keyof typeof DOORS, (typeof DOORS)[keyof typeof DOORS]][]) {
        const o = openness(id, clock);
        const ang = door.dir + door.swing * o;
        ctx.strokeStyle = pal.mark;
        ctx.lineWidth = line(1);
        ctx.beginPath();
        ctx.arc(door.x, door.y, door.len, Math.min(door.dir, door.dir + door.swing), Math.max(door.dir, door.dir + door.swing));
        ctx.stroke();
        ctx.strokeStyle = pal.top;
        ctx.lineWidth = line(2);
        ctx.beginPath();
        ctx.moveTo(door.x, door.y);
        ctx.lineTo(door.x + Math.cos(ang) * door.len, door.y + Math.sin(ang) * door.len);
        ctx.stroke();
      }
      for (const [id, te] of EVENTS) {
        const k = (clock - te) / 1.1;
        if (k <= 0 || k >= 1) continue;
        const spot = id === "gate" ? { x: 65, y: 96 } : { x: DOORS[id].x + Math.cos(DOORS[id].dir) * DOORS[id].len * 0.5, y: DOORS[id].y + Math.sin(DOORS[id].dir) * DOORS[id].len * 0.5 };
        ctx.strokeStyle = pal.ok;
        ctx.lineWidth = line(1.6);
        ctx.globalAlpha = plateIn * (1 - k) * fade;
        ctx.beginPath();
        ctx.arc(spot.x, spot.y, 1.5 + k * 7, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = plateIn;
      }

      // ---- cars, on the floor with a roof a little above it
      const drawCar = (x: number, y: number, h: number, alpha: number) => {
        if (alpha <= 0.01) return;
        ctx.globalAlpha = plateIn * alpha;
        for (const [z, inset, fill] of [[0.5, 0, pal.car], [2.6, 0.9, pal.carTop]] as const) {
          onFloor(z - lift);
          ctx.translate(x, y);
          ctx.rotate(h);
          ctx.beginPath();
          ctx.roundRect(-4.6 + inset * 1.6, -2.5 + inset * 0.5, 9.2 - inset * 3.2, 5 - inset, 1.3);
          ctx.fillStyle = fill;
          ctx.fill();
        }
        onFloor(-lift);
        ctx.globalAlpha = plateIn;
      };
      drawCar(83, 71.5, 0, people * 0.9);
      drawCar(car.x, car.y, car.h, movers[3]?.alpha ?? 0);

      // ---- walls and people, far to near
      flat();
      const items: { depth: number; paint: () => void }[] = [];
      WALLS.forEach(([x0, y0, x1, y1, h]) => {
        const depth = Math.max(x0 + y0, x1 + y1);
        const rise = ease((t - 0.3 - (depth / 200) * 0.8) / 0.75) * h;
        if (rise <= 0) return;
        const low = h < WALL;
        items.push({
          depth: depth - 0.5,
          paint: () => {
            const p = [px(x0, y0, -lift), px(x1, y1, -lift), px(x1, y1, rise - lift), px(x0, y0, rise - lift)] as [[number, number], [number, number], [number, number], [number, number]];
            quad(p);
            ctx.fillStyle = pal.face;
            ctx.fill();
            ctx.lineWidth = Math.max(1, W / 640) * (low ? 1 : 1.6);
            ctx.strokeStyle = pal.edge;
            ctx.beginPath();
            ctx.moveTo(p[0][0], p[0][1]);
            ctx.lineTo(p[3][0], p[3][1]);
            ctx.moveTo(p[1][0], p[1][1]);
            ctx.lineTo(p[2][0], p[2][1]);
            ctx.stroke();
            ctx.strokeStyle = low ? pal.fence : pal.top;
            ctx.beginPath();
            ctx.moveTo(p[3][0], p[3][1]);
            ctx.lineTo(p[2][0], p[2][1]);
            ctx.stroke();
          },
        });
      });
      movers.slice(0, 3).forEach((m) => {
        if (m.alpha <= 0.01) return;
        items.push({
          depth: m.x + m.y,
          paint: () => {
            const [fx, fy] = px(m.x, m.y, -lift);
            const [hx, hy] = px(m.x, m.y, 4.4 - lift);
            ctx.globalAlpha = plateIn * m.alpha;
            ctx.fillStyle = pal.halo;
            ctx.beginPath();
            ctx.ellipse(fx, fy, 2.6 * s, 1.5 * s, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = pal.actor;
            ctx.lineWidth = 1.5 * s;
            ctx.beginPath();
            ctx.moveTo(fx, fy - 0.4 * s);
            ctx.lineTo(hx, hy + 1.9 * s);
            ctx.stroke();
            ctx.fillStyle = pal.actor;
            ctx.beginPath();
            ctx.arc(hx, hy, 1.15 * s, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = plateIn;
          },
        });
      });
      // The boom barrier lifts for the car
      const gate = openness("gate", clock);
      items.push({
        depth: 58 + 94 + 0.2,
        paint: () => {
          const rise = ease((t - 1.1) / 0.6);
          if (rise <= 0) return;
          const th = gate * 1.38;
          const [bx, by] = px(58, 94, -lift);
          const [tx, ty] = px(58, 94, 4.2 * rise - lift);
          const [ex, ey] = px(58 + Math.cos(th) * 14 * rise, 94, 3.4 * rise + Math.sin(th) * 14 * rise - lift);
          const [mx, my] = px(58, 94, 3.4 * rise - lift);
          ctx.strokeStyle = pal.top;
          ctx.lineWidth = 2 * s * 0.55;
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.lineTo(tx, ty);
          ctx.stroke();
          ctx.lineWidth = 1.3 * s * 0.55;
          ctx.beginPath();
          ctx.moveTo(mx, my);
          ctx.lineTo(ex, ey);
          ctx.stroke();
          ctx.strokeStyle = `rgba(${pal.cone}, 1)`;
          ctx.setLineDash([2.2 * s, 2.2 * s]);
          ctx.beginPath();
          ctx.moveTo(mx, my);
          ctx.lineTo(ex, ey);
          ctx.stroke();
          ctx.setLineDash([]);
        },
      });
      items.sort((m, n) => m.depth - n.depth).forEach((it) => it.paint());

      // ---- camera bodies on the wall tops, each with a small light
      CAMERAS.forEach((cam, i) => {
        const on = ease((t - 1.25 - i * 0.16) / 0.5);
        if (on <= 0) return;
        const z = (cam.room === "yard" && cam.x < 50 ? FENCE + 3 : WALL) - lift;
        const [cx, cy] = px(cam.x, cam.y, z);
        const ang = angles[i] ?? cam.base;
        const [dx, dy] = px(cam.x + Math.cos(ang) * 3.4, cam.y + Math.sin(ang) * 3.4, z);
        if (cam.room === "yard" && cam.x < 50) {
          const [gx, gy] = px(cam.x, cam.y, -lift);
          ctx.strokeStyle = pal.edge;
          ctx.lineWidth = Math.max(1, W / 640);
          ctx.beginPath();
          ctx.moveTo(gx, gy);
          ctx.lineTo(cx, cy);
          ctx.stroke();
        }
        ctx.globalAlpha = plateIn * on;
        ctx.strokeStyle = pal.top;
        ctx.lineWidth = 1.7 * s;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(dx, dy);
        ctx.stroke();
        ctx.fillStyle = `rgba(${pal.cone}, 1)`;
        ctx.beginPath();
        ctx.arc(cx, cy, (1.1 + 0.5 * (locked[i] ?? 0)) * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = plateIn;
      });

      // ---- a tick rises over a door that has just let someone in
      for (const [id, te] of EVENTS) {
        const k = (clock - te - 0.2) / 1.5;
        if (k <= 0 || k >= 1) continue;
        const spot = id === "gate" ? { x: 65, y: 94 } : { x: DOORS[id].x + Math.cos(DOORS[id].dir) * DOORS[id].len * 0.5, y: DOORS[id].y + Math.sin(DOORS[id].dir) * DOORS[id].len * 0.5 };
        const [tx, ty] = px(spot.x, spot.y, WALL + 4 + k * 5 - lift);
        const r = 2.3 * s;
        ctx.globalAlpha = plateIn * fade * ease(k / 0.2) * (1 - ease((k - 0.6) / 0.4));
        ctx.fillStyle = pal.ok;
        ctx.beginPath();
        ctx.arc(tx, ty, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 0.62 * s;
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(tx - r * 0.45, ty + r * 0.02);
        ctx.lineTo(tx - r * 0.1, ty + r * 0.38);
        ctx.lineTo(tx + r * 0.5, ty - r * 0.34);
        ctx.stroke();
        ctx.globalAlpha = plateIn;
      }
      ctx.globalAlpha = 1;
    };

    const loop = () => {
      frame = visible ? requestAnimationFrame(loop) : 0;
      draw();
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = cv.getBoundingClientRect();
      if (!r.width) return;
      const u = ((e.clientX - r.left) / r.width) * W - ox;
      const v = ((e.clientY - r.top) / r.height) * H - oy;
      const p = u / (C30 * s);
      const q = v / (S30 * s);
      pointer.x = (p + q) / 2;
      pointer.y = (q - p) / 2;
      pointer.at = performance.now() / 1000;
    };

    size();
    const ro = new ResizeObserver(() => {
      size();
      if (reduced) draw();
    });
    ro.observe(cv);
    const mo = new MutationObserver(() => {
      pal = root.dataset.theme === "light" ? PALETTE.light : PALETTE.dark;
      if (reduced || (started === null && !frame)) draw();
    });
    mo.observe(root, { attributes: true, attributeFilter: ["data-theme", "class"] });
    const io = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true;
      if (visible && !frame && !reduced) loop();
    });
    io.observe(cv);
    if (reduced) draw();
    else loop();
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      mo.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", move);
    };
  }, []);

  return <canvas ref={ref} className="site-scene" />;
}
