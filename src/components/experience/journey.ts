import * as THREE from "three";

/**
 * The scroll journey. Everything the scene shows is a pure function of one
 * progress value p in [0, 1], so any scroll position looks identical whether
 * it is reached scrolling down or back up.
 */

export interface Beat {
  id: string;
  /** Progress where the beat's caption takes over. */
  at: number;
  kicker: string;
  title: string;
  line: string;
}

export const beats: Beat[] = [
  { id: "approach", at: 0, kicker: "Elixir Electronics, Coimbatore", title: "One connected security system.", line: "Cameras, access control, fire detection and monitoring, supplied and installed by one team." },
  { id: "office", at: 0.13, kicker: "The site", title: "A working office, every device in its place.", line: "Lobby, open workspace, meeting room, pantry and a security room, all on one network." },
  { id: "cctv", at: 0.25, kicker: "Surveillance", title: "The camera follows what matters.", line: "A pan-tilt dome on the workspace wall patrols, then holds on the secure door." },
  { id: "access", at: 0.415, kicker: "Access control", title: "A fingerprint, and the door opens.", line: "The reader verifies in under a second, releases the magnetic lock and logs who went through." },
  { id: "fire", at: 0.575, kicker: "Fire detection", title: "Smoke is caught before it spreads.", line: "The pantry detector raises a pre-alarm, the sounder pulses, and the operator acknowledges it." },
  { id: "monitor", at: 0.725, kicker: "Monitoring", title: "Every event lands on one screen.", line: "Live video, door activity and fire zones on the security room video wall." },
  { id: "ecosystem", at: 0.87, kicker: "The whole system", title: "Connected, end to end.", line: "Each device wired back to the monitoring station. We design it, install it and look after it." },
];

export function beatAt(p: number) {
  let i = 0;
  for (let k = 0; k < beats.length; k++) if (p >= beats[k]!.at - 1e-4) i = k;
  return i;
}

/* ---------- easing helpers ---------- */

export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
/** 0 before a, 1 after b, linear between. */
export const range = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
export const smooth = (x: number) => x * x * (3 - 2 * x);
export const smoother = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/* ---------- camera path ---------- */

interface Key {
  p: number;
  pos: [number, number, number];
  target: [number, number, number];
  fov: number;
}

// Office: x -7..7, z -5..5, floor at y 0, walls 3 m. Entrance on the front (+z) at x 4.
const keys: Key[] = [
  { p: 0.0, pos: [4.0, 1.6, 19.0], target: [4.0, 1.45, 5.0], fov: 36 },
  { p: 0.1, pos: [4.0, 1.65, 10.2], target: [3.6, 1.35, 4.0], fov: 38 },
  { p: 0.2, pos: [15.2, 13.4, 15.6], target: [0.0, 0.3, 0.0], fov: 30 },
  { p: 0.255, pos: [14.4, 12.6, 15.0], target: [-0.2, 0.3, 0.2], fov: 30 },
  { p: 0.315, pos: [-5.35, 2.05, 2.0], target: [-6.72, 2.3, 0.9], fov: 34 },
  { p: 0.385, pos: [-5.5, 2.0, 2.2], target: [-6.7, 2.28, 0.95], fov: 34 },
  { p: 0.425, pos: [1.4, 4.4, 4.2], target: [2.1, 1.3, 3.5], fov: 36 },
  { p: 0.465, pos: [3.0, 1.45, 4.4], target: [2.05, 1.28, 3.72], fov: 36 },
  { p: 0.495, pos: [2.85, 1.4, 4.25], target: [2.05, 1.27, 3.72], fov: 36 },
  { p: 0.545, pos: [4.3, 1.65, 4.75], target: [1.7, 1.15, 3.0], fov: 40 },
  { p: 0.585, pos: [1.6, 5.0, 0.8], target: [0.0, 1.7, -3.6], fov: 40 },
  { p: 0.625, pos: [0.85, 1.65, -1.45], target: [-0.5, 1.75, -4.4], fov: 42 },
  { p: 0.695, pos: [0.65, 1.68, -1.75], target: [-0.6, 1.8, -4.45], fov: 42 },
  { p: 0.735, pos: [2.4, 4.6, -0.9], target: [4.5, 1.5, -4.3], fov: 40 },
  { p: 0.785, pos: [5.3, 1.75, -1.0], target: [4.5, 1.5, -4.7], fov: 40 },
  { p: 0.855, pos: [5.25, 1.85, -0.95], target: [4.5, 1.6, -4.8], fov: 40 },
  { p: 0.95, pos: [17.0, 17.5, 17.5], target: [0.0, 0.2, 0.0], fov: 30 },
  { p: 1.0, pos: [17.6, 18.2, 18.2], target: [0.0, 0.2, 0.0], fov: 30 },
];

const posCurve = new THREE.CatmullRomCurve3(keys.map((k) => new THREE.Vector3(...k.pos)), false, "centripetal");
const tgtCurve = new THREE.CatmullRomCurve3(keys.map((k) => new THREE.Vector3(...k.target)), false, "centripetal");
const last = keys.length - 1;

/**
 * Camera pose for progress p. Within each segment the move eases in and out,
 * so the camera settles at every key, like a dolly between marks, and the
 * curve keeps the path itself free of corners.
 */
export function cameraAt(p: number, aspect: number, out: { pos: THREE.Vector3; target: THREE.Vector3; fov: number }) {
  let i = 0;
  while (i < last - 1 && p > keys[i + 1]!.p) i++;
  const a = keys[i]!;
  const b = keys[i + 1]!;
  const t = smoother(range(p, a.p, b.p));
  const u = (i + t) / last;
  posCurve.getPoint(u, out.pos);
  tgtCurve.getPoint(u, out.target);
  out.fov = lerp(a.fov, b.fov, t);
  // Narrow screens: keep most of the landscape framing's width. Widen the
  // lens first (within reason), then step back a little along the view line.
  if (aspect < 1.25) {
    const deg = Math.PI / 180;
    const wantH = 2 * Math.atan(Math.tan((out.fov * deg) / 2) * 1.6) * 0.82;
    const v = Math.min(74 * deg, 2 * Math.atan(Math.tan(wantH / 2) / aspect));
    const haveH = 2 * Math.atan(Math.tan(v / 2) * aspect);
    out.fov = Math.max(out.fov, v / deg);
    // Stepping back is only safe outside or above the walls; indoors it
    // would put the camera behind a wall, so there the wider lens has to do.
    // Blended continuously so the camera never jumps as it rises over a wall.
    const open = Math.max(smooth(range(out.pos.y, 2.9, 3.8)), smooth(range(out.pos.z, 5.6, 7)));
    const k = 1 + (Math.min(1.3, Math.tan(wantH / 2) / Math.tan(haveH / 2)) - 1) * open;
    if (k > 1) out.pos.sub(out.target).multiplyScalar(k).add(out.target);
  }
  return out;
}

/** The resting pose of each beat, used instead of the flight under reduced motion. */
export const beatHolds = [0.1, 0.255, 0.37, 0.53, 0.665, 0.855, 1.0];

/* ---------- device timeline (all pure functions of p) ---------- */

export const timeline = {
  /** Camera pan in radians, relative to facing into the room; tilt in radians. */
  ptz(p: number) {
    const s = range(p, 0.27, 0.39);
    // patrol left, sweep right across the workspace, then settle on the secure door
    const pan = s < 0.32 ? lerp(0, -0.55, smooth(s / 0.32)) : s < 0.7 ? lerp(-0.55, 0.72, smooth((s - 0.32) / 0.38)) : lerp(0.72, 0.24, smooth((s - 0.7) / 0.3));
    const tilt = lerp(0.3, 0.15, smooth(s));
    return { pan, tilt, tracking: s > 0.85 };
  },
  /** Reader screen and door: 0 idle, 1 scanning, 2 verified. Door angle 0 to 1. */
  access(p: number) {
    const s = range(p, 0.465, 0.56);
    const phase = s < 0.12 ? 0 : s < 0.32 ? 1 : 2;
    const scan = range(s, 0.12, 0.32);
    const open = smooth(range(s, 0.4, 0.62)) * (1 - smooth(range(s, 0.8, 0.97)));
    const unlocked = s >= 0.36 && s < 0.97;
    return { phase, scan, open, unlocked };
  },
  /** Smoke amount, detector alarm, sounder on, acknowledged. */
  fire(p: number) {
    const s = range(p, 0.6, 0.715);
    const smokeIn = smooth(range(s, 0.0, 0.45));
    const smokeOut = smooth(range(s, 0.8, 1.0));
    return {
      smoke: smokeIn * (1 - smokeOut),
      alarm: s >= 0.4 && s < 0.8,
      sounder: s >= 0.48 && s < 0.8,
      acknowledged: s >= 0.8,
    };
  },
  /** Network paths drawing in, 0 to 1. */
  network(p: number) {
    return smooth(range(p, 0.86, 0.96));
  },
};

/* ---------- event log ---------- */

export type Source = "cctv" | "access" | "fire" | "system";
export interface LogEvent {
  at: number;
  time: string;
  source: Source;
  device: string;
  text: string;
  level: "info" | "ok" | "alert";
}

const clock = (sec: number) => {
  const base = 9 * 3600 + 41 * 60 + 6 + Math.round(sec);
  const h = Math.floor(base / 3600);
  const m = Math.floor((base % 3600) / 60);
  const s = base % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
};

/** Scripted events and the progress at which each happens. */
export const scripted: Omit<LogEvent, "time">[] = [
  { at: 0.06, source: "cctv", device: "CAM-01 Entrance", text: "Person approaching entrance", level: "info" },
  { at: 0.3, source: "cctv", device: "CAM-02 Workspace", text: "Patrol sweep started", level: "info" },
  { at: 0.37, source: "cctv", device: "CAM-02 Workspace", text: "Holding on secure door", level: "info" },
  { at: 0.4955, source: "access", device: "Door 1 Workspace", text: "Fingerprint verified, R. Priya", level: "ok" },
  { at: 0.5, source: "access", device: "Door 1 Workspace", text: "Lock released", level: "ok" },
  { at: 0.557, source: "access", device: "Door 1 Workspace", text: "Door closed and locked", level: "info" },
  { at: 0.646, source: "fire", device: "SD-03 Pantry", text: "Smoke pre-alarm, zone 3", level: "alert" },
  { at: 0.655, source: "fire", device: "SND-03 Pantry", text: "Sounder active", level: "alert" },
  { at: 0.692, source: "fire", device: "Zone 3 Pantry", text: "Acknowledged by operator, cleared", level: "ok" },
];

export function eventsUpTo(p: number, manual: LogEvent[]): LogEvent[] {
  const list: LogEvent[] = scripted.filter((e) => p >= e.at).map((e, i) => ({ ...e, time: clock(e.at * 900 + i) }));
  return [...list, ...manual].sort((a, b) => a.at - b.at);
}

export { clock };
