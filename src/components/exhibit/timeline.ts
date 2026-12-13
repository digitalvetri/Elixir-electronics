import { chapters } from "./data";

/**
 * The whole exhibition is a pure function of scroll progress p (0..1): the
 * same p always gives the same frame, so scrolling back replays everything in
 * reverse. Each product owns an equal slice of p; inside it, local time t
 * (0..1) runs reveal, form, anatomy, two working-principle beats and the summary.
 */

export const N = chapters.length;

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const range = (x: number, a: number, b: number) => clamp((x - a) / (b - a));
/** Smootherstep: zero velocity at both ends, so holds feel deliberate. */
export const smooth = (x: number, a: number, b: number) => {
  const t = range(x, a, b);
  return t * t * t * (t * (t * 6 - 15) + 10);
};
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function local(p: number) {
  const x = clamp(p) * N;
  const i = Math.min(N - 1, Math.floor(x));
  return { i, t: x - i };
}
export const toP = (i: number, t: number) => (i + t) / N;

/** Where the beat rail jumps to: the first held pose of each chapter. */
export const railT = 0.1;

/* ---------- product and camera poses ---------- */

export interface Pose {
  /** Product turn about its vertical axis and tilt towards the camera (rad). */
  yaw: number;
  pitch: number;
  /** Camera distance, elevation and azimuth around the target (units, rad). */
  dist: number;
  elev: number;
  az: number;
  /** Look-at target in product space. */
  tx: number;
  ty: number;
  /** Frame offset: sx shifts the product sideways on wide screens, sy up on phones (fraction of the frame). */
  sx: number;
  sy: number;
}

type Key = [number, Partial<Pose>];

/** Shared pose for the hand-over between products, so the camera never jumps. */
const TRANSIT: Partial<Pose> = { dist: 4.8, elev: 0.1, az: 0, tx: 0, ty: 0, sx: 0, sy: 0.08, pitch: 0 };
const TAU = Math.PI * 2;

const tracks: Record<string, Key[]> = {
  dome: [
    [0, { ...TRANSIT, yaw: -0.9 }],
    [0.075, { yaw: -0.4, dist: 3.5, elev: 0.16, sx: 0.12, sy: 0.14 }],
    [0.19, { yaw: 2.7, dist: 3.25, elev: -0.3, ty: -0.1 }],
    [0.3, { yaw: TAU - 0.45, dist: 3.6, elev: 0.18, ty: 0 }],
    [0.345, { yaw: TAU - 0.7, dist: 5.7, elev: 0.08, ty: 0.12, sx: 0.08 }],
    [0.47, { yaw: TAU - 0.55, dist: 5.5, elev: 0.1 }],
    [0.54, { yaw: TAU + Math.PI / 2, dist: 5.4, elev: 0.55, tx: 1.1, ty: -0.2, sx: 0.04, sy: 0.12 }],
    [0.655, { yaw: TAU + Math.PI / 2, dist: 5.2, elev: 0.5 }],
    [0.7, { yaw: TAU + Math.PI / 2, dist: 5.6, elev: 0.36, tx: 1.3 }],
    [0.83, { yaw: TAU + Math.PI / 2 - 0.1, dist: 5.4, elev: 0.32 }],
    [0.875, { yaw: TAU - 0.45, dist: 3.7, elev: 0.16, tx: 0, ty: 0, sx: -0.2, sy: 0.27 }],
    [0.95, { yaw: TAU - 0.2, dist: 3.8, elev: 0.14 }],
    [1, { ...TRANSIT, yaw: TAU + 0.5 }],
  ],
  x990: [
    [0, { ...TRANSIT, yaw: -0.8 }],
    [0.075, { yaw: -0.38, dist: 5.4, elev: 0.1, sx: 0.12, sy: 0.14 }],
    [0.19, { yaw: 2.75, dist: 5.1, elev: 0.04 }],
    [0.3, { yaw: TAU - 0.35, dist: 5.4, elev: 0.12 }],
    [0.35, { yaw: TAU, dist: 5.6, elev: 0.06, sx: 0.08 }],
    [0.47, { yaw: TAU - 0.05, dist: 5.5 }],
    [0.535, { yaw: TAU + 0.62, dist: 4.4, elev: 0.12, tx: 0.85, ty: 0.42, sx: 0.1, sy: 0.16 }],
    [0.655, { yaw: TAU + 0.58, dist: 4.3, elev: 0.1 }],
    [0.71, { yaw: TAU - 0.12, dist: 4.9, elev: 0.06, tx: 0.1, ty: 0.05, sx: 0.13 }],
    [0.83, { yaw: TAU - 0.18, dist: 4.8 }],
    [0.875, { yaw: TAU - 0.42, dist: 5.8, elev: 0.1, tx: 0, ty: 0, sx: -0.2, sy: 0.27 }],
    [0.95, { yaw: TAU - 0.3, dist: 5.9 }],
    [1, { ...TRANSIT, yaw: TAU + 0.5 }],
  ],
  kr500e: [
    [0, { ...TRANSIT, yaw: -0.8 }],
    [0.075, { yaw: -0.4, dist: 3.7, elev: 0.1, sx: 0.12, sy: 0.14 }],
    [0.19, { yaw: 2.6, dist: 3.5, elev: 0.06 }],
    [0.3, { yaw: TAU - 0.4, dist: 3.8, elev: 0.12 }],
    [0.35, { yaw: TAU - 0.85, dist: 4.4, elev: 0.14, sx: 0.08 }],
    [0.47, { yaw: TAU - 0.8, dist: 4.3 }],
    [0.535, { yaw: TAU + 1.05, dist: 5.6, elev: 0.32, tx: 1.2, ty: -0.05, sx: 0.06, sy: 0.12 }],
    [0.655, { yaw: TAU + 1.0, dist: 5.4, elev: 0.3 }],
    [0.71, { yaw: TAU + 0.95, dist: 4.6, elev: 0.22, tx: 0.7 }],
    [0.83, { yaw: TAU + 0.9, dist: 4.5 }],
    [0.875, { yaw: TAU - 0.4, dist: 4.0, elev: 0.1, tx: 0, ty: 0, sx: -0.2, sy: 0.27 }],
    [0.95, { yaw: TAU - 0.25, dist: 4.1 }],
    [1, { ...TRANSIT, yaw: TAU + 0.5 }],
  ],
  smoke: [
    [0, { ...TRANSIT, yaw: -0.6, pitch: 0.55 }],
    [0.075, { yaw: -0.3, pitch: 0.55, dist: 3.5, elev: 0.14, sx: 0.12, sy: 0.14 }],
    [0.19, { yaw: 2.2, pitch: 0.2, dist: 3.4, elev: 0.3 }],
    [0.3, { yaw: TAU - 0.3, pitch: 0.4, dist: 3.6, elev: 0.18 }],
    [0.35, { yaw: TAU - 0.4, pitch: 0.2, dist: 4.6, elev: 0.3, ty: 0.3, sx: 0.08 }],
    [0.47, { yaw: TAU - 0.35, pitch: 0.2, dist: 4.4, elev: 0.32 }],
    [0.535, { yaw: TAU, pitch: 0, dist: 3.3, elev: 1.12, ty: 0.05, sx: 0.1, sy: 0.12 }],
    [0.83, { yaw: TAU + 0.12, pitch: 0, dist: 3.2, elev: 1.1 }],
    [0.875, { yaw: TAU - 0.3, pitch: 0.5, dist: 3.7, elev: 0.14, ty: 0, sx: -0.2, sy: 0.27 }],
    [0.95, { yaw: TAU - 0.15, pitch: 0.5, dist: 3.8 }],
    [1, { ...TRANSIT, yaw: TAU + 0.5, pitch: 0.55 }],
  ],
};

const DEFAULT: Pose = { yaw: 0, pitch: 0, dist: 4.8, elev: 0.1, az: 0, tx: 0, ty: 0, sx: 0, sy: 0.08 };
const FIELDS = Object.keys(DEFAULT) as (keyof Pose)[];

/** Fill every key with the values carried over from earlier keys. */
const resolved: Record<string, [number, Pose][]> = Object.fromEntries(
  Object.entries(tracks).map(([id, keys]) => {
    let last = { ...DEFAULT };
    return [
      id,
      keys.map(([t, k]) => {
        last = { ...last, ...k };
        return [t, last] as [number, Pose];
      }),
    ];
  }),
);

export function poseAt(chapter: number, t: number, out: Pose): Pose {
  const keys = resolved[chapters[chapter]!.id]!;
  let k = 0;
  while (k < keys.length - 2 && t > keys[k + 1]![0]) k++;
  const [t0, a] = keys[k]!;
  const [t1, b] = keys[k + 1]!;
  const f = smooth(t, t0, t1);
  for (const n of FIELDS) out[n] = lerp(a[n], b[n], f);
  return out;
}

/* ---------- hand-over between products ---------- */

export const SLIDE = 3.4;
/**
 * Sideways position of chapter c's product at global progress p. Products
 * pass through like a turntable carousel: the outgoing one leaves left while
 * the next arrives from the right.
 */
export function slideX(c: number, p: number) {
  const t = p * N - c;
  const enter = c === 0 ? 1 : smooth(t, -0.04, 0.1);
  const exit = c === N - 1 ? 0 : smooth(t, 0.9, 1.04);
  return SLIDE * (1 - enter) - SLIDE * exit;
}
/** Is chapter c's product on stage at p? */
export const onStage = (c: number, p: number) => {
  const t = p * N - c;
  return t > -0.05 && t < 1.05;
};

/** Exploded-view amount within a chapter. */
export const explode = (t: number) => smooth(t, 0.305, 0.37) * (1 - smooth(t, 0.45, 0.505));

/** Opacity of caption k (0..4) at local time t. */
export function captionOpacity(k: number, t: number, first: boolean) {
  const B = [0, 0.18, 0.3, 0.5, 0.67, 0.84];
  const a = B[k]!;
  const b = B[k + 1]!;
  const fin = first && k === 0 ? 1 : range(t, a + 0.008, a + 0.03);
  const fout = 1 - range(t, b - 0.022, b - 0.002);
  return Math.min(fin, fout);
}
