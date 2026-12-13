"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { drag, ex, now } from "./state";
import { N, clamp, local, onStage, poseAt, slideX, smooth, type Pose } from "./timeline";

/** 3D points the DOM labels hang from, registered by the product models. */
export const anchors = new Map<string, THREE.Object3D>();
export const anchor = (id: string) => (o: THREE.Object3D | null) => {
  if (o) anchors.set(id, o);
  else anchors.delete(id);
};

/** Label text a model changes while it runs (zoom angle, for instance). */
export const labelText = new Map<string, string>();

/** Effects the product on stage asks of the studio: dimmed lights, alarm. */
export const fx = { dim: 0, alarm: 0, signal: 0 };

/** Local time of chapter `index` at the current scroll position. */
export const chapterT = (index: number) => ex.p * N - index;
export const isCurrent = (index: number) => local(ex.p).i === index;

/** True once, as scroll moves forward past a threshold (sounds play only going forward). */
export const crossed = (prev: number, cur: number, th: number) => prev < th && cur >= th;

/** The opening reveal: 0 while the studio lights come up, 1 when done. */
export function revealAmount() {
  if (ex.loadedAt < 0) return 0;
  if (ex.reduced) return 1;
  return smooth(now() - ex.loadedAt, 0.2, 3.0);
}

/**
 * Places a product on the turntable: it slides in and out with its chapter,
 * turns and tilts with the scripted pose, and takes the visitor's drag.
 */
export function Turntable({ index, children }: { index: number; children: ReactNode }) {
  const outer = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Group>(null);
  const pose = useMemo<Pose>(() => ({ yaw: 0, pitch: 0, dist: 0, elev: 0, az: 0, tx: 0, ty: 0, sx: 0, sy: 0 }), []);
  useFrame(() => {
    const o = outer.current;
    const g = inner.current;
    if (!o || !g) return;
    const on = onStage(index, ex.p);
    o.visible = on;
    if (!on) return;
    poseAt(index, clamp(chapterT(index)), pose);
    let yaw = pose.yaw + (isCurrent(index) ? drag.yaw : 0);
    let y = 0;
    if (index === 0) {
      const r = revealAmount();
      yaw -= (1 - r) * 0.9;
      y = -(1 - r) * 0.25;
    }
    o.position.set(slideX(index, ex.p), y, 0);
    o.rotation.x = pose.pitch;
    g.rotation.y = yaw;
  });
  return (
    <group ref={outer}>
      <group ref={inner}>{children}</group>
    </group>
  );
}

/** Additive, distance-faded material for explanatory light fans and beams. */
export function beamMaterial(color: string, strength: number) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.NormalBlending,
    uniforms: { uColor: { value: new THREE.Color(color) }, uAlpha: { value: 0 }, uStrength: { value: strength }, uLen: { value: 1 } },
    vertexShader: /* glsl */ `
      varying vec3 vP;
      void main() { vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uAlpha; uniform float uStrength; uniform float uLen;
      varying vec3 vP;
      void main() {
        float d = clamp(length(vP) / uLen, 0.0, 1.0);
        float a = uAlpha * uStrength * (1.0 - d) * (1.0 - d * 0.4);
        gl_FragColor = vec4(uColor, a);
      }
    `,
  });
}
