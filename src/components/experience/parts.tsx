"use client";

import type { ThreeElements } from "@react-three/fiber";
import type * as THREE from "three";
import { boxGeo, rboxGeo } from "./materials";

export type V3 = [number, number, number];

type MeshProps = Omit<ThreeElements["mesh"], "position" | "rotation"> & {
  p?: V3;
  r?: V3;
  m: THREE.Material;
  shadow?: boolean;
};

/** A box with metric UVs. `s` is its size, `p` its centre. */
export function B({ s, p, r, m, shadow = true, ...rest }: MeshProps & { s: V3 }) {
  return <mesh geometry={boxGeo(s[0], s[1], s[2])} material={m} position={p} rotation={r} castShadow={shadow} receiveShadow {...rest} />;
}

/** A box with softened edges. */
export function R({ s, p, r, m, radius = 0.015, shadow = true, ...rest }: MeshProps & { s: V3; radius?: number }) {
  return <mesh geometry={rboxGeo(s[0], s[1], s[2], radius)} material={m} position={p} rotation={r} castShadow={shadow} receiveShadow {...rest} />;
}

/** A vertical cylinder standing on its base point. */
export function Cyl({ rt, rb = rt, h, p, m, seg = 24, shadow = true, r }: { rt: number; rb?: number; h: number; p: V3; m: THREE.Material; seg?: number; shadow?: boolean; r?: V3 }) {
  return (
    <mesh position={p} rotation={r} material={m} castShadow={shadow} receiveShadow>
      <cylinderGeometry args={[rt, rb, h, seg]} />
    </mesh>
  );
}
