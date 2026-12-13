/**
 * Shared, non-React state. The render loop reads it every frame; the few DOM
 * pieces that need it subscribe through useSyncExternalStore.
 */

export const ex = {
  /** Smoothed scroll progress, written by the ScrollTrigger scrub. */
  p: 0,
  reduced: false,
  mobile: false,
  /** When the scene finished loading (performance clock, seconds); drives the opening reveal. */
  loadedAt: -1,
};

export const now = () => performance.now() / 1000;

/**
 * What the visitor has done by hand. One-shot demos store their start time;
 * toggles store their state. Everything resets when the chapter changes, so
 * scrolling always shows the scripted story.
 */
export const manual = {
  finger: -1e9,
  card: -1e9,
  zoom: false,
  night: false,
  smoke: false,
};

/** Drag-to-turn offset added to the product's scripted yaw; it eases back when released. */
export const drag = { yaw: 0, active: false };

const listeners = new Set<() => void>();
let version = 0;
export const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
export const getVersion = () => version;
export const emit = () => {
  version++;
  listeners.forEach((l) => l());
};

export function resetManual() {
  manual.finger = -1e9;
  manual.card = -1e9;
  manual.zoom = false;
  manual.night = false;
  manual.smoke = false;
  emit();
}

/** 0..1 progress of a one-shot demo of the given length, or -1 when none is running. */
export function oneShot(start: number, seconds: number) {
  const x = (now() - start) / seconds;
  return x >= 0 && x <= 1 ? x : -1;
}

/**
 * A value that follows its target with a critically damped ease. Used to
 * blend hand-triggered states (zoom, lights off) in and out without jumps.
 */
export class Follow {
  v: number;
  constructor(v = 0) {
    this.v = v;
  }
  step(target: number, dt: number, speed = 4) {
    this.v += (target - this.v) * (1 - Math.exp(-speed * Math.min(dt, 0.1)));
    return this.v;
  }
}

/** Run a hand-triggered demo or flip a toggle. */
export function trigger(id: string) {
  if (id === "finger") manual.finger = now();
  else if (id === "card") manual.card = now();
  else if (id === "zoom") manual.zoom = !manual.zoom;
  else if (id === "night") manual.night = !manual.night;
  else if (id === "smoke") manual.smoke = !manual.smoke;
  emit();
}

/** Is a toggle currently on (for button labels)? */
export const toggled = (id: string) => (id === "zoom" ? manual.zoom : id === "night" ? manual.night : id === "smoke" ? manual.smoke : false);
