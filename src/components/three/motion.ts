import * as THREE from "three";

/**
 * Critically-damped-ish spring integrator for one value. Mechanical things
 * (barrier arms, flap wings, turnstile hubs) are driven by motors with
 * inertia, so they ease in, overshoot a touch and settle instead of
 * following a perfect smoothstep.
 */
export class Spring {
  x: number;
  v = 0;
  constructor(
    initial: number,
    public stiffness = 60,
    public damping = 10,
  ) {
    this.x = initial;
  }
  /** Advance toward `target` by `dt` seconds. Sub-steps keep it stable on slow frames. */
  step(target: number, dt: number) {
    const steps = Math.max(1, Math.ceil(dt / (1 / 120)));
    const h = Math.min(dt, 0.1) / steps;
    for (let i = 0; i < steps; i++) {
      const a = -this.stiffness * (this.x - target) - this.damping * this.v;
      this.v += a * h;
      this.x += this.v * h;
    }
    return this.x;
  }
  snap(value: number) {
    this.x = value;
    this.v = 0;
  }
}

/**
 * Motor profile: a motorised arm accelerates, runs at a steady speed and
 * decelerates (a trapezoidal velocity curve). Returns 0..1 progress for a
 * move that starts at `t0` and takes `duration` seconds; `ramp` is the
 * share of the move spent accelerating and decelerating.
 */
export function motorMove(t: number, t0: number, duration: number, ramp = 0.3): number {
  const u = THREE.MathUtils.clamp((t - t0) / duration, 0, 1);
  const r = THREE.MathUtils.clamp(ramp, 0.01, 0.5);
  // area under the velocity trapezoid normalised to 1
  const vmax = 1 / (1 - r);
  if (u < r) return 0.5 * vmax * (u * u) / r;
  if (u < 1 - r) return 0.5 * vmax * r + vmax * (u - r);
  const d = 1 - u;
  return 1 - 0.5 * vmax * (d * d) / r;
}

/** Kinematics helper: distance covered from rest under constant acceleration. */
export function accelDistance(a: number, t: number) {
  return 0.5 * a * t * t;
}
