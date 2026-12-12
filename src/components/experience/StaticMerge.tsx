"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * Bakes everything inside it into one mesh per material (and shadow and
 * render-order setting) once it has mounted. Walls and furniture never move,
 * so hundreds of small parts become a few dozen draw calls.
 */
export function StaticMerge({ children }: { children: ReactNode }) {
  const src = useRef<THREE.Group>(null);
  const out = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    const g = src.current;
    const target = out.current;
    if (!g || !target) return;
    g.updateWorldMatrix(true, true);
    const inv = g.matrixWorld.clone().invert();
    const rel = new THREE.Matrix4();
    const buckets = new Map<string, { mat: THREE.Material; cast: boolean; order: number; geos: THREE.BufferGeometry[] }>();
    g.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh || Array.isArray(mesh.material)) return;
      const mat = mesh.material as THREE.Material;
      const key = `${mat.uuid}|${mesh.castShadow}|${mesh.renderOrder}`;
      const base = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
      const geo = new THREE.BufferGeometry();
      for (const name of ["position", "normal", "uv"]) {
        const a = base.getAttribute(name);
        if (a) geo.setAttribute(name, a);
      }
      base.dispose();
      rel.multiplyMatrices(inv, mesh.matrixWorld);
      geo.applyMatrix4(rel);
      let b = buckets.get(key);
      if (!b) buckets.set(key, (b = { mat, cast: mesh.castShadow, order: mesh.renderOrder, geos: [] }));
      b.geos.push(geo);
    });
    const made: THREE.Mesh[] = [];
    buckets.forEach((b) => {
      const merged = mergeGeometries(b.geos, false);
      b.geos.forEach((x) => x.dispose());
      if (!merged) return;
      const mesh = new THREE.Mesh(merged, b.mat);
      mesh.castShadow = b.cast;
      mesh.receiveShadow = true;
      mesh.renderOrder = b.order;
      made.push(mesh);
      target.add(mesh);
    });
    g.visible = false;
    return () => {
      made.forEach((m) => {
        target.remove(m);
        m.geometry.dispose();
      });
      g.visible = true;
    };
  }, []);
  return (
    <>
      <group ref={src}>{children}</group>
      <group ref={out} />
    </>
  );
}
