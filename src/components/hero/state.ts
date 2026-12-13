/**
 * State shared between the hero's DOM loop (CameraHero) and its WebGL scene.
 * The DOM loop runs the timeline and writes here; the scene only reads, so the
 * intro still plays if WebGL is unavailable.
 */
export const hs = {
  /** Seconds since the intro started. */
  t: 0,
  /** 0..1: camera has slid in from the right. */
  enter: 0,
  /** Lens barrel travel, 0..1. */
  lens: 0,
  /** Focus ring turn, radians. */
  ring: 0,
  /** Scan beam strength, 0..1. */
  scan: 0,
  /** Where the camera aims: the focus brackets' centre, in section-relative 0..1. */
  aimX: 0.32,
  aimY: 0.42,
  /** How far the hero has scrolled out of view, 0..1. */
  scroll: 0,
  /** Section size in CSS px, so the scene can map aim points to the canvas. */
  w: 1,
  h: 1,
  reduced: false,
};
