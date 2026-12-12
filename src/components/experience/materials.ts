"use client";

import { useTexture } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { assetPath } from "@/data/media";

/* ---------- geometry with UVs in metres ---------- */

const boxes = new Map<string, THREE.BoxGeometry>();

/**
 * Box whose UVs are measured in metres on every face, so a texture keeps its
 * real-world scale whatever the size of the object it is on.
 */
export function boxGeo(w: number, h: number, d: number) {
  const key = `${w.toFixed(4)}|${h.toFixed(4)}|${d.toFixed(4)}`;
  let g = boxes.get(key);
  if (g) return g;
  g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv as THREE.BufferAttribute;
  const dims: [number, number][] = [
    [d, h],
    [d, h],
    [w, d],
    [w, d],
    [w, h],
    [w, h],
  ];
  for (let f = 0; f < 6; f++) {
    for (let v = 0; v < 4; v++) {
      const i = f * 4 + v;
      uv.setXY(i, uv.getX(i) * dims[f]![0], uv.getY(i) * dims[f]![1]);
    }
  }
  boxes.set(key, g);
  return g;
}

const rounded = new Map<string, THREE.BufferGeometry>();

/** Box with rounded edges and metric UVs (an extruded rounded rectangle). */
export function rboxGeo(w: number, h: number, d: number, r = 0.02) {
  const key = `${w.toFixed(4)}|${h.toFixed(4)}|${d.toFixed(4)}|${r.toFixed(4)}`;
  const g = rounded.get(key);
  if (g) return g;
  const e = 1e-5;
  const rr = Math.min(r, w / 2 - e, h / 2 - e, d / 2 - e);
  const shape = new THREE.Shape();
  const W = w - rr * 2;
  const H = h - rr * 2;
  shape.absarc(e, e, e, -Math.PI / 2, -Math.PI, true);
  shape.absarc(e, H, e, Math.PI, Math.PI / 2, true);
  shape.absarc(W, H, e, Math.PI / 2, 0, true);
  shape.absarc(W, e, e, 0, -Math.PI / 2, true);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: d - rr * 2,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: rr - e,
    bevelThickness: rr,
    curveSegments: 3,
  });
  geo.center();
  const smoothGeo = toCreasedNormals(geo, 0.5);
  geo.dispose();
  rounded.set(key, smoothGeo);
  return smoothGeo;
}

/* ---------- materials ---------- */

const sets = ["stone", "walnut", "plaster", "paving", "fabric", "boucle", "rug", "brushed"] as const;
type SetName = (typeof sets)[number];

const urls = Object.fromEntries(
  sets.flatMap((s) => [
    [`${s}_albedo`, assetPath(`/experience/tex/${s}_albedo.webp`)],
    [`${s}_rough`, assetPath(`/experience/tex/${s}_rough.webp`)],
    [`${s}_normal`, assetPath(`/experience/tex/${s}_normal.webp`)],
  ]),
) as Record<string, string>;

/** Size of one texture tile in metres. */
const tile: Record<SetName, number> = { stone: 2.4, walnut: 1, plaster: 2, paving: 1.2, fabric: 0.1, boucle: 0.18, rug: 0.5, brushed: 0.4 };

export type Mats = ReturnType<typeof buildMaterials>;

function buildMaterials(tex: Record<string, THREE.Texture>, aniso: number) {
  const prep = (name: SetName, metres = tile[name]) => {
    const get = (k: string, color: boolean) => {
      const t = tex[`${name}_${k}`]!.clone();
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(1 / metres, 1 / metres);
      t.anisotropy = aniso;
      t.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      t.needsUpdate = true;
      return t;
    };
    return { map: get("albedo", true), roughnessMap: get("rough", false), normalMap: get("normal", false) };
  };
  const std = (p: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(p);

  return {
    floor: std({ ...prep("stone"), roughness: 1, normalScale: new THREE.Vector2(0.6, 0.6), envMapIntensity: 0.55 }),
    paving: std({ ...prep("paving"), roughness: 1, normalScale: new THREE.Vector2(0.8, 0.8), envMapIntensity: 0.4 }),
    plaster: std({ ...prep("plaster"), roughness: 1, normalScale: new THREE.Vector2(0.3, 0.3), envMapIntensity: 0.5 }),
    walnut: std({ ...prep("walnut"), roughness: 1, normalScale: new THREE.Vector2(0.35, 0.35), envMapIntensity: 0.7 }),
    stoneTop: std({ ...prep("stone", 1.2), color: new THREE.Color("#f1ede6"), roughness: 0.75, normalScale: new THREE.Vector2(0.3, 0.3), envMapIntensity: 0.8 }),
    fabric: std({ ...prep("fabric"), roughness: 1, normalScale: new THREE.Vector2(0.5, 0.5), envMapIntensity: 0.3 }),
    boucle: std({ ...prep("boucle"), roughness: 1, normalScale: new THREE.Vector2(0.9, 0.9), envMapIntensity: 0.3 }),
    rug: std({ ...prep("rug"), roughness: 1, normalScale: new THREE.Vector2(0.8, 0.8), envMapIntensity: 0.2 }),
    bronze: std({ color: "#8a6a48", metalness: 1, roughness: 1, roughnessMap: prep("brushed").roughnessMap, envMapIntensity: 1.0 }),
    steel: std({ color: "#2c2c2e", metalness: 0.35, roughness: 0.55, envMapIntensity: 0.6 }),
    satin: std({ color: "#b9b6b0", metalness: 1, roughness: 1, roughnessMap: prep("brushed").roughnessMap, envMapIntensity: 0.9 }),
    ivory: std({ color: "#ebe5d8", roughness: 0.48, envMapIntensity: 0.7 }),
    charcoal: std({ color: "#232427", roughness: 0.5, envMapIntensity: 0.6 }),
    charcoalMatte: std({ color: "#2a2a2c", roughness: 0.82, envMapIntensity: 0.4 }),
    poche: std({ color: "#33312e", roughness: 0.92, envMapIntensity: 0.2 }),
    screenOff: std({ color: "#0b0c0e", roughness: 0.18, metalness: 0.1, envMapIntensity: 1.1 }),
    ceramic: std({ color: "#f2eee6", roughness: 0.3, envMapIntensity: 0.8 }),
    fireRed: std({ color: "#8f2f2a", roughness: 0.5, envMapIntensity: 0.5 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: "#e4ebe8",
      roughness: 0.04,
      metalness: 0,
      transparent: true,
      opacity: 0.1,
      envMapIntensity: 1.6,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
    dome: new THREE.MeshPhysicalMaterial({
      color: "#26282b",
      roughness: 0.06,
      metalness: 0,
      transparent: true,
      opacity: 0.5,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.3,
      depthWrite: false,
    }),
  };
}

export function useMaterials(aniso = 8) {
  const tex = useTexture(urls) as unknown as Record<string, THREE.Texture>;
  return useMemo(() => buildMaterials(tex, aniso), [tex, aniso]);
}
