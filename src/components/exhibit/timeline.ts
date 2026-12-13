/**
 * The camera's whole performance as a pure function of scroll progress t
 * (0..1), so scrolling back plays every frame in reverse.
 *
 *   0.00 reveal        lights come up, the camera dollies in
 *   0.08 orbit         one full turn while the view rises from below to above
 *   0.26 macro         push in on the lens through the smoked dome
 *   0.33 explode       parts separate in sequence and turn apart
 *   0.47 assemble      parts return in reverse order and seat
 *   0.57 zoom          the lens runs out to its long end and back
 *   0.72 night         the studio goes dark, the IR LEDs light one by one
 *   0.88 finale        a slow hero turn
 */

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const range = (x: number, a: number, b: number) => clamp((x - a) / (b - a));
/** Smootherstep between a and b. */
export const smooth = (x: number, a: number, b: number) => {
  const u = range(x, a, b);
  return u * u * u * (u * (u * 6 - 15) + 10);
};
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export interface Pose {
  /** Product turn about its vertical axis and tilt (rad). */
  yaw: number;
  pitch: number;
  /** Camera distance, elevation and azimuth around the target (units, rad). */
  dist: number;
  elev: number;
  az: number;
  /** Look-at target. */
  tx: number;
  ty: number;
  /** Frame offset: sx shifts the product sideways on wide screens, sy up on phones (fraction of the frame). */
  sx: number;
  sy: number;
}

type Key = [number, Partial<Pose>];
const TAU = Math.PI * 2;
const SIDE = TAU + Math.PI / 2; // lens pointing to screen right

const track: Key[] = [
  [0, { yaw: -1.25, dist: 7.2, elev: 0.02, sx: 0.06, sy: 0.06 }],
  [0.08, { yaw: -0.35, dist: 3.7, elev: 0.1, sx: 0, sy: 0.04 }],
  // orbit: from below (as seen from the floor) to above
  [0.14, { yaw: 1.2, dist: 3.4, elev: -0.38, ty: -0.12 }],
  [0.2, { yaw: 3.4, dist: 3.5, elev: 0.05, ty: 0 }],
  [0.26, { yaw: TAU - 0.4, dist: 3.6, elev: 0.5, ty: 0.05 }],
  // macro on the lens
  [0.3, { yaw: TAU - 0.04, dist: 1.55, elev: -0.32, ty: -0.33, tx: 0 }],
  [0.325, { yaw: TAU + 0.04, dist: 1.4, elev: -0.34, ty: -0.34 }],
  // pull back to hold the exploded view
  [0.37, { yaw: TAU - 0.7, dist: 6.6, elev: 0.14, ty: 0.16 }],
  [0.5, { yaw: TAU + 0.9, dist: 5.6, elev: 0.2, ty: 0.08 }],
  [0.56, { yaw: TAU + 1.25, dist: 4.4, elev: 0.3, ty: 0 }],
  // zoom: lens to screen right, field of view fanning out
  [0.6, { yaw: SIDE, dist: 5.6, elev: 0.55, tx: 1.15, ty: -0.2, sy: 0.1 }],
  [0.7, { yaw: SIDE, dist: 5.3, elev: 0.5 }],
  // night: low and in front, the IR beam coming at the viewer
  [0.75, { yaw: TAU + 0.55, dist: 4.6, elev: 0.0, tx: 0.35, ty: -0.25, sy: 0.06 }],
  [0.86, { yaw: TAU + 0.25, dist: 4.3, elev: -0.06 }],
  // finale
  [0.91, { yaw: TAU - 0.5, dist: 3.9, elev: 0.16, tx: 0, ty: 0, sx: 0.14, sy: 0.16 }],
  [1, { yaw: TAU + 0.35, dist: 4.1, elev: 0.12 }],
];

const DEFAULT: Pose = { yaw: 0, pitch: 0, dist: 4.8, elev: 0.1, az: 0, tx: 0, ty: 0, sx: 0, sy: 0.06 };
const FIELDS = Object.keys(DEFAULT) as (keyof Pose)[];

/** Every key filled with the values carried over from earlier keys. */
const keys: [number, Pose][] = (() => {
  let last = { ...DEFAULT };
  return track.map(([t, k]) => {
    last = { ...last, ...k };
    return [t, last];
  });
})();

export function poseAt(t: number, out: Pose): Pose {
  let k = 0;
  while (k < keys.length - 2 && t > keys[k + 1]![0]) k++;
  const [t0, a] = keys[k]!;
  const [t1, b] = keys[k + 1]!;
  const f = smooth(t, t0, t1);
  for (const n of FIELDS) out[n] = lerp(a[n], b[n], f);
  return out;
}

/**
 * Separation of part k (0 = first out) in the exploded view: parts leave in
 * order, hold, then return in reverse order.
 */
export function partOut(t: number, k: number) {
  const out = smooth(t, 0.335 + k * 0.014, 0.375 + k * 0.014);
  const back = smooth(t, 0.47 + (4 - k) * 0.012, 0.505 + (4 - k) * 0.012);
  return out * (1 - back);
}
