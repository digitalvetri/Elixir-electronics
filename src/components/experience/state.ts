import { clock, type LogEvent, type Source } from "./journey";

/**
 * Shared, non-React state for the experience. The render loop reads it every
 * frame; the few DOM pieces that need it subscribe through useSyncExternalStore.
 */

/** Smoothed scroll progress, written by the ScrollTrigger scrub, read by the scene. */
export const journey = { p: 0, reduced: false, /** when the scene finished loading (performance clock, seconds) */ loadedAt: -1 };

/** Start times (seconds, performance clock) of device demos triggered by a click or tap. */
export const manual = { ptz: -1e9, access: -1e9, fire: -1e9 };
export const now = () => performance.now() / 1000;

const manualLog: LogEvent[] = [];
let version = 0;
const listeners = new Set<() => void>();
const emit = () => {
  version++;
  listeners.forEach((l) => l());
};
export const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
export const getVersion = () => version;
export const manualEvents = () => manualLog;

const log = (source: Source, device: string, text: string, level: LogEvent["level"], delay = 0) => {
  const at = journey.p + 0.0001 * (manualLog.length + 1);
  manualLog.push({ at, time: clock(journey.p * 900 + 30 + manualLog.length * 7 + delay), source, device, text, level });
  if (manualLog.length > 24) manualLog.shift();
  emit();
};

/** Durations of the manual demos, in seconds. */
export const MANUAL = { ptz: 3.4, access: 5.4, fire: 3.6 };

export function trigger(kind: keyof typeof manual) {
  const t = now();
  if (t - manual[kind] < MANUAL[kind]) return false; // already running
  manual[kind] = t;
  if (kind === "ptz") log("cctv", "CAM-02 Workspace", "Manual patrol by operator", "info");
  if (kind === "access") {
    log("access", "Door 1 Workspace", "Fingerprint verified, visitor pass", "ok");
    log("access", "Door 1 Workspace", "Lock released", "ok", 1);
  }
  if (kind === "fire") log("fire", "SD-03 Pantry", "Detector test, sounder checked", "alert");
  return true;
}

/* ---------- manual demo curves (seconds since trigger) ---------- */

export const manualCurves = {
  ptz(t: number) {
    if (t < 0 || t > MANUAL.ptz) return 0;
    return Math.sin((t / MANUAL.ptz) * Math.PI * 2) * 0.9 * Math.sin((t / MANUAL.ptz) * Math.PI);
  },
  access(t: number) {
    if (t < 0 || t > MANUAL.access) return { phase: -1, scan: 0, open: 0, unlocked: false };
    const phase = t < 0.7 ? 1 : 2;
    const scan = Math.min(1, t / 0.7);
    const ease = (x: number) => x * x * (3 - 2 * x);
    const open = ease(Math.min(1, Math.max(0, (t - 0.9) / 0.9))) * (1 - ease(Math.min(1, Math.max(0, (t - 3.9) / 1.2))));
    return { phase, scan, open, unlocked: t > 0.75 && t < 5.2 };
  },
  fire(t: number) {
    const on = t >= 0 && t <= MANUAL.fire;
    return { alarm: on, sounder: on && t > 0.3 };
  },
};
