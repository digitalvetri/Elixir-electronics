import type * as THREE from "three";

/** Live scene objects shared between components (filled in on mount). */
export const refs = {
  /** Cameras whose pictures appear on the monitoring wall, by id. */
  feeds: new Map<string, THREE.PerspectiveCamera>(),
  /** Set when something that casts a shadow moved this frame. */
  shadowsDirty: true,
};

export const markShadows = () => {
  refs.shadowsDirty = true;
};
