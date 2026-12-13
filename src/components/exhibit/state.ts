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

/** Lens zoom held by the visitor (click the camera); cleared once scroll moves on a stretch. */
export const manual = { zoom: false, at: 0 };

/** Pointer resting on the camera: `on` is the raw state, `v` its eased value (0..1), read by the lens and the camera rig. */
export const hover = { on: false, v: 0 };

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
  if (!manual.zoom) return;
  manual.zoom = false;
  emit();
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

/** Click on the camera: run the lens to its long end, or back. */
export function toggleZoom() {
  manual.zoom = !manual.zoom;
  manual.at = ex.p;
  emit();
}
