"use client";

import * as THREE from "three";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * Geometry, procedural textures and materials for the camera model.
 * Units: 1 = 100 mm, so a 102 mm dome is 1.02 across. Everything is generated
 * here, so the exhibition downloads no model or texture files.
 */

/* ---------- geometry ---------- */

const geoCache = new Map<string, THREE.BufferGeometry>();
const cached = <T extends THREE.BufferGeometry>(key: string, make: () => T): T => {
  let g = geoCache.get(key) as T | undefined;
  if (!g) {
    g = make();
    geoCache.set(key, g);
  }
  return g;
};

/** Box with rounded edges and corners, centred on the origin. */
export function rbox(w: number, h: number, d: number, r = 0.05, seg = 4) {
  return cached(`rb|${w}|${h}|${d}|${r}|${seg}`, () => {
    const e = 1e-4;
    const rr = Math.max(e * 2, Math.min(r, w / 2 - e, h / 2 - e, d / 2 - e));
    const s = new THREE.Shape();
    const x = -w / 2 + rr;
    const y = -h / 2 + rr;
    const W = w - rr * 2;
    const H = h - rr * 2;
    s.moveTo(x, y - rr + rr);
    s.absarc(x + W, y, e, -Math.PI / 2, 0, false);
    s.absarc(x + W, y + H, e, 0, Math.PI / 2, false);
    s.absarc(x, y + H, e, Math.PI / 2, Math.PI, false);
    s.absarc(x, y, e, Math.PI, Math.PI * 1.5, false);
    const g = new THREE.ExtrudeGeometry(s, {
      depth: d - rr * 2,
      bevelEnabled: true,
      bevelSegments: seg,
      steps: 1,
      bevelSize: rr - e,
      bevelThickness: rr,
      curveSegments: seg * 2,
    });
    g.translate(0, 0, -(d - rr * 2) / 2);
    const out = toCreasedNormals(g, 0.6);
    g.dispose();
    return out;
  });
}

/** Surface of revolution from [radius, height] points. */
export function lathe(key: string, pts: [number, number][], seg = 96) {
  return cached(`la|${key}`, () => {
    const g = new THREE.LatheGeometry(
      pts.map(([r, y]) => new THREE.Vector2(r, y)),
      seg,
    );
    return g;
  });
}

/* ---------- procedural textures ---------- */

const texCache = new Map<string, THREE.Texture>();
function canvasTex(key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, color = true) {
  let t = texCache.get(key);
  if (t) return t;
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const c = cv.getContext("2d")!;
  draw(c);
  t = new THREE.CanvasTexture(cv);
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  texCache.set(key, t);
  return t;
}

/** Seeded random, so textures look the same on every visit. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Faint mottling for moulded plastic, so large surfaces are not perfectly uniform. */
export const plasticRough = () =>
  canvasTex(
    "plastic",
    256,
    256,
    (c) => {
      const r = rng(3);
      c.fillStyle = "rgb(128,128,128)";
      c.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 1800; i++) {
        const v = 110 + r() * 40;
        c.fillStyle = `rgba(${v},${v},${v},0.35)`;
        c.beginPath();
        c.arc(r() * 256, r() * 256, 1 + r() * 3, 0, Math.PI * 2);
        c.fill();
      }
    },
    false,
  );

/** Printed brand mark on a transparent background. */
export function wordmark(key: string, text: string, font: string, color: string, w = 512, h = 128, sub?: { text: string; font: string }) {
  return canvasTex(key, w, h, (c) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = color;
    c.font = font;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(text, w / 2, sub ? h * 0.4 : h / 2);
    if (sub) {
      c.font = sub.font;
      c.fillText(sub.text, w / 2, h * 0.82);
    }
  });
}

/* ---------- materials ---------- */

let mats: ReturnType<typeof makeMaterials> | null = null;
export const materials = () => (mats ??= makeMaterials());

function makeMaterials() {
  const plastic = plasticRough();
  plastic.wrapS = plastic.wrapT = THREE.RepeatWrapping;
  plastic.repeat.set(3, 3);

  return {
    /** Powder-coated white aluminium (camera shroud). */
    whiteCoat: new THREE.MeshPhysicalMaterial({ color: "#f1efea", roughness: 0.42, roughnessMap: plastic, clearcoat: 0.25, clearcoatRoughness: 0.35 }),
    /** Smoked polycarbonate dome. */
    smoked: new THREE.MeshPhysicalMaterial({
      color: "#2a2b2e",
      roughness: 0.04,
      metalness: 0,
      transparent: true,
      opacity: 0.58,
      clearcoat: 1,
      clearcoatRoughness: 0.03,
      envMapIntensity: 1.6,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    /** Satin black plastic. */
    satinBlack: new THREE.MeshStandardMaterial({ color: "#16171a", roughness: 0.48, roughnessMap: plastic }),
    /** Matte black (light-absorbing chambers, lens liners). */
    matteBlack: new THREE.MeshStandardMaterial({ color: "#09090a", roughness: 0.9 }),
    /** Polished chrome trim. */
    chrome: new THREE.MeshStandardMaterial({ color: "#d9dbde", metalness: 1, roughness: 0.12 }),
    /** Coated optical glass, with the faint violet-green sheen of lens coatings. */
    lensGlass: new THREE.MeshPhysicalMaterial({
      color: "#0c0f14",
      roughness: 0.02,
      metalness: 0.1,
      clearcoat: 1,
      iridescence: 0.9,
      iridescenceIOR: 1.35,
      iridescenceThicknessRange: [180, 420],
      envMapIntensity: 1.4,
    }),
    /** Printed circuit board. */
    pcb: new THREE.MeshStandardMaterial({ color: "#1d3328", roughness: 0.55, metalness: 0.05 }),
    /** Gold contacts. */
    gold: new THREE.MeshStandardMaterial({ color: "#caa25a", metalness: 1, roughness: 0.28 }),
  };
}

export type Materials = ReturnType<typeof makeMaterials>;
