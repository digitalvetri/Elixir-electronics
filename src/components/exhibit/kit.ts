"use client";

import * as THREE from "three";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * Geometry, procedural textures and materials shared by the product models.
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

/** Flat rounded rectangle (for pads, windows and labels), facing +z. */
export function rrect(w: number, h: number, r: number) {
  return cached(`rr|${w}|${h}|${r}`, () => {
    const s = new THREE.Shape();
    const x = -w / 2;
    const y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r);
    s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h);
    s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    const g = new THREE.ShapeGeometry(s, 12);
    // UVs 0..1 across the rectangle
    const uv = g.attributes.uv as THREE.BufferAttribute;
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) - x) / w, (pos.getY(i) - y) / h);
    return g;
  });
}

/** Thin slab with rounded corners in plan (cards, boards), centred, face towards +z. */
export function slab(w: number, h: number, d: number, r: number) {
  return cached(`sl|${w}|${h}|${d}|${r}`, () => {
    const s = new THREE.Shape();
    const x = -w / 2;
    const y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r);
    s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h);
    s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 10 });
    g.translate(0, 0, -d / 2);
    return g;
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

/** A wire wound round a rounded rectangle, a few turns deep: antenna coils. */
export function coil(key: string, w: number, h: number, r: number, turns: number, pitch: number, wire: number) {
  return cached(`co|${key}`, () => {
    const pts: THREE.Vector3[] = [];
    const per = 64;
    for (let k = 0; k <= turns * per; k++) {
      const u = (k / per) % 1;
      const z = (k / per) * pitch;
      const shrink = Math.floor(k / per) * wire * 2.2;
      pts.push(roundedRectPoint(w - shrink, h - shrink, r, u, z));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.TubeGeometry(curve, turns * per, wire, 6, false);
  });
}

function roundedRectPoint(w: number, h: number, r: number, u: number, z: number) {
  // walk the perimeter at constant speed
  const sx = w - 2 * r;
  const sy = h - 2 * r;
  const arc = (Math.PI / 2) * r;
  const L = 2 * sx + 2 * sy + 4 * arc;
  let d = u * L;
  const segs: [number, (s: number) => [number, number]][] = [
    [sx, (s) => [-sx / 2 + s, -h / 2]],
    [arc, (s) => corner(sx / 2, -sy / 2, -Math.PI / 2 + s / r)],
    [sy, (s) => [w / 2, -sy / 2 + s]],
    [arc, (s) => corner(sx / 2, sy / 2, s / r)],
    [sx, (s) => [sx / 2 - s, h / 2]],
    [arc, (s) => corner(-sx / 2, sy / 2, Math.PI / 2 + s / r)],
    [sy, (s) => [-w / 2, sy / 2 - s]],
    [arc, (s) => corner(-sx / 2, -sy / 2, Math.PI + s / r)],
  ];
  function corner(cx: number, cy: number, a: number): [number, number] {
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  }
  for (const [len, f] of segs) {
    if (d <= len) {
      const [x, y] = f(d);
      return new THREE.Vector3(x, y, z);
    }
    d -= len;
  }
  return new THREE.Vector3(-sx / 2, -h / 2, z);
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

/** Fine horizontal streaks: roughness for brushed stainless steel. */
export const brushedRough = () =>
  canvasTex(
    "brushed",
    512,
    512,
    (c) => {
      const r = rng(7);
      c.fillStyle = "rgb(96,96,96)";
      c.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 2600; i++) {
        const y = r() * 512;
        const v = 70 + r() * 60;
        c.strokeStyle = `rgba(${v},${v},${v},${0.25 + r() * 0.4})`;
        c.lineWidth = 0.5 + r() * 1.2;
        const x = r() * 512;
        c.beginPath();
        c.moveTo(x - 300, y);
        c.lineTo(x + 300, y);
        c.stroke();
      }
    },
    false,
  );

/** Height field of small dimples, converted to a normal map: the reader's textured face. */
export const dimpleNormal = () =>
  canvasTex(
    "dimple",
    256,
    256,
    (c) => {
      const n = 256;
      const h = new Float32Array(n * n);
      const step = 16;
      for (let y = 0; y < n; y++)
        for (let x = 0; x < n; x++) {
          const row = Math.floor(y / step);
          const ox = row % 2 ? step / 2 : 0;
          const dx = ((x + ox) % step) - step / 2;
          const dy = (y % step) - step / 2;
          const d = Math.sqrt(dx * dx + dy * dy) / (step * 0.42);
          h[y * n + x] = d < 1 ? -Math.cos((d * Math.PI) / 2) : 0;
        }
      const img = c.createImageData(n, n);
      for (let y = 0; y < n; y++)
        for (let x = 0; x < n; x++) {
          const l = h[y * n + ((x - 1 + n) % n)]!;
          const rr = h[y * n + ((x + 1) % n)]!;
          const u = h[((y - 1 + n) % n) * n + x]!;
          const d = h[((y + 1) % n) * n + x]!;
          const nx = (l - rr) * 1.6;
          const ny = (d - u) * 1.6;
          const len = Math.hypot(nx, ny, 1);
          const i = (y * n + x) * 4;
          img.data[i] = ((nx / len) * 0.5 + 0.5) * 255;
          img.data[i + 1] = ((ny / len) * 0.5 + 0.5) * 255;
          img.data[i + 2] = ((1 / len) * 0.5 + 0.5) * 255;
          img.data[i + 3] = 255;
        }
      c.putImageData(img, 0, 0);
    },
    false,
  );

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

/** A whorl of ridges: the fingertip's bump map and the captured image on screen. */
export function drawFingerprint(c: CanvasRenderingContext2D, cx: number, cy: number, s: number, ink: string, bg: string | null, seed = 11) {
  if (bg) {
    c.fillStyle = bg;
    c.fillRect(cx - s, cy - s * 1.3, s * 2, s * 2.6);
  }
  const r = rng(seed);
  c.save();
  c.beginPath();
  c.ellipse(cx, cy, s * 0.82, s * 1.08, 0, 0, Math.PI * 2);
  c.clip();
  c.strokeStyle = ink;
  c.lineCap = "round";
  for (let k = 1; k < 34; k++) {
    const rad = k * s * 0.034;
    c.lineWidth = s * 0.014;
    c.beginPath();
    const gap = r() * Math.PI * 2;
    const gapLen = k < 6 ? 0.9 : 0.12 + r() * 0.2;
    for (let a = gap + gapLen; a < gap + Math.PI * 2; a += 0.04) {
      const wob = 1 + Math.sin(a * 3 + k * 0.7) * 0.05;
      const x = cx + Math.cos(a) * rad * 1.0 * wob;
      const y = cy + Math.sin(a) * rad * 1.28 * wob - k * s * 0.004;
      if (a === gap + gapLen) c.moveTo(x, y);
      else c.lineTo(x, y);
    }
    c.stroke();
  }
  c.restore();
}

export const fingerBump = () =>
  canvasTex(
    "fingerbump",
    256,
    256,
    (c) => {
      c.fillStyle = "#808080";
      c.fillRect(0, 0, 256, 256);
      drawFingerprint(c, 128, 128, 120, "#3a3a3a", null);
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

/** Key cap legend. */
export const keyLegend = (label: string) =>
  canvasTex(`key|${label}`, 96, 64, (c) => {
    c.clearRect(0, 0, 96, 64);
    c.fillStyle = "#2b2c2f";
    c.font = `600 ${label.length > 1 ? 24 : 32}px Arial, Helvetica, sans-serif`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(label, 48, 34);
  });

/** Fine woven mesh as an alpha map: the smoke detector's insect screen. */
export const meshAlpha = () =>
  canvasTex(
    "mesh",
    256,
    256,
    (c) => {
      c.fillStyle = "#000";
      c.fillRect(0, 0, 256, 256);
      c.strokeStyle = "#fff";
      c.lineWidth = 1.4;
      for (let i = 0; i <= 256; i += 6) {
        c.beginPath();
        c.moveTo(i, 0);
        c.lineTo(i, 256);
        c.moveTo(0, i);
        c.lineTo(256, i);
        c.stroke();
      }
    },
    false,
  );

/* ---------- materials ---------- */

let mats: ReturnType<typeof makeMaterials> | null = null;
export const materials = () => (mats ??= makeMaterials());

function makeMaterials() {
  const brushed = brushedRough();
  brushed.wrapS = brushed.wrapT = THREE.RepeatWrapping;
  const plastic = plasticRough();
  plastic.wrapS = plastic.wrapT = THREE.RepeatWrapping;
  plastic.repeat.set(3, 3);
  const dimple = dimpleNormal();
  dimple.wrapS = dimple.wrapT = THREE.RepeatWrapping;
  dimple.repeat.set(2.6, 2.6);

  return {
    /** Powder-coated white aluminium (camera shroud). */
    whiteCoat: new THREE.MeshPhysicalMaterial({ color: "#f1efea", roughness: 0.42, roughnessMap: plastic, clearcoat: 0.25, clearcoatRoughness: 0.35 }),
    /** Satin white ABS (smoke detector). */
    whiteAbs: new THREE.MeshPhysicalMaterial({ color: "#efede8", roughness: 0.55, roughnessMap: plastic, sheen: 0.15, sheenRoughness: 0.8 }),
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
    /** Gloss black plastic (terminal fascia). */
    glossBlack: new THREE.MeshPhysicalMaterial({ color: "#0d0e10", roughness: 0.16, clearcoat: 0.8, clearcoatRoughness: 0.08 }),
    /** Satin black plastic. */
    satinBlack: new THREE.MeshStandardMaterial({ color: "#16171a", roughness: 0.48, roughnessMap: plastic }),
    /** Matte black (light-absorbing chambers, lens liners). */
    matteBlack: new THREE.MeshStandardMaterial({ color: "#09090a", roughness: 0.9 }),
    /** Dimpled black ABS (card reader body). */
    dimpled: new THREE.MeshStandardMaterial({ color: "#141517", roughness: 0.62, normalMap: dimple, normalScale: new THREE.Vector2(0.9, 0.9) }),
    /** Brushed stainless steel. */
    // No anisotropy: extruded parts have degenerate UVs on their sides, and the
    // derived tangents turn into NaN pixels that bloom spreads over the frame.
    steel: new THREE.MeshStandardMaterial({ color: "#c9ccd0", metalness: 1, roughness: 0.34, roughnessMap: brushed }),
    /** Polished chrome trim. */
    chrome: new THREE.MeshStandardMaterial({ color: "#d9dbde", metalness: 1, roughness: 0.12 }),
    /** Grey rubber key caps. */
    keyCap: new THREE.MeshStandardMaterial({ color: "#d4d5d7", roughness: 0.5 }),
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
    /** Clear optical glass (prism). */
    clearGlass: new THREE.MeshPhysicalMaterial({
      color: "#e8f1f2",
      roughness: 0.03,
      transmission: 0,
      transparent: true,
      opacity: 0.28,
      clearcoat: 1,
      envMapIntensity: 1.6,
      depthWrite: false,
    }),
    /** Printed circuit board. */
    pcb: new THREE.MeshStandardMaterial({ color: "#1d3328", roughness: 0.55, metalness: 0.05 }),
    /** Copper wire. */
    copper: new THREE.MeshStandardMaterial({ color: "#b5714a", metalness: 1, roughness: 0.3 }),
    /** Gold contacts. */
    gold: new THREE.MeshStandardMaterial({ color: "#caa25a", metalness: 1, roughness: 0.28 }),
    /** Cable sheath. */
    cable: new THREE.MeshStandardMaterial({ color: "#1b1c1e", roughness: 0.6 }),
    /** Skin, kept matte and warm. */
    skin: new THREE.MeshPhysicalMaterial({ color: "#c08d72", roughness: 0.55, sheen: 0.4, sheenColor: new THREE.Color("#e7b9a0"), bumpMap: fingerBump(), bumpScale: 1.2 }),
    /** Frosted PVC card, slightly see-through so the coil inside shows. */
    card: new THREE.MeshPhysicalMaterial({ color: "#f4f3ef", roughness: 0.35, transparent: true, opacity: 0.5, depthWrite: false, clearcoat: 0.4, side: THREE.DoubleSide }),
  };
}

export type Materials = ReturnType<typeof makeMaterials>;
