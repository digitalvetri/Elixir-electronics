"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { drag, ex, now } from "./state";
import { poseAt, smooth, type Pose } from "./timeline";

/** What the camera asks of the studio each frame: how far to dim the lights. */
export const fx = { dim: 0 };

/** True once, as scroll moves forward past a threshold (sounds play only going forward). */
export const crossed = (prev: number, cur: number, th: number) => prev < th && cur >= th;

/** The opening reveal: 0 while the studio lights come up, 1 when done. */
export function revealAmount() {
  if (ex.loadedAt < 0) return 0;
  if (ex.reduced) return 1;
  return smooth(now() - ex.loadedAt, 0.2, 3.0);
}

/** The turntable: turns and tilts the product with the scripted pose and takes the visitor's drag. */
export function Turntable({ children }: { children: ReactNode }) {
  const outer = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Group>(null);
  const pose = useMemo<Pose>(() => ({ yaw: 0, pitch: 0, dist: 0, elev: 0, az: 0, tx: 0, ty: 0, sx: 0, sy: 0 }), []);
  useFrame(() => {
    const o = outer.current;
    const g = inner.current;
    if (!o || !g) return;
    poseAt(ex.p, pose);
    const r = revealAmount();
    o.position.set(0, -(1 - r) * 0.25, 0);
    o.rotation.x = pose.pitch;
    g.rotation.y = pose.yaw + drag.yaw - (1 - r) * 0.9;
  });
  return (
    <group ref={outer}>
      <group ref={inner}>{children}</group>
    </group>
  );
}

/** Distance-faded material for the field-of-view fan and the infrared beam. */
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
