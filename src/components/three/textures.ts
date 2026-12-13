import * as THREE from "three";

const cache = new Map<string, THREE.CanvasTexture>();

/**
 * Procedural surface textures drawn on a 2D canvas: speckled asphalt, pored
 * concrete, brushed metal. Keeps the site offline-capable while removing the
 * flat-colour look that reads as a cartoon.
 */
export function makeGrainTexture(opts: {
  key: string;
  base: string;
  speckle?: [string, string];
  density?: number;
  size?: number;
  repeat?: [number, number];
  streaks?: number;
}): THREE.CanvasTexture {
  const cached = cache.get(opts.key);
  if (cached) return cached;
  const size = opts.size ?? 512;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const g = c.getContext("2d")!;
  g.fillStyle = opts.base;
  g.fillRect(0, 0, size, size);
  const [dark, light] = opts.speckle ?? ["rgba(0,0,0,0.35)", "rgba(255,255,255,0.18)"];
  const n = Math.round((opts.density ?? 0.35) * size * size * 0.1);
  let seed = 1234;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < n; i++) {
    g.fillStyle = rnd() > 0.5 ? dark : light;
    const r = 0.5 + rnd() * 1.6;
    g.beginPath();
    g.arc(rnd() * size, rnd() * size, r, 0, Math.PI * 2);
    g.fill();
  }
  if (opts.streaks) {
    g.globalAlpha = 0.08;
    for (let i = 0; i < opts.streaks; i++) {
      g.strokeStyle = rnd() > 0.5 ? "#000" : "#fff";
      g.lineWidth = 0.5 + rnd() * 1.5;
      const y = rnd() * size;
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(size, y + (rnd() - 0.5) * 6);
      g.stroke();
    }
    g.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  const [rx, ry] = opts.repeat ?? [1, 1];
  tex.repeat.set(rx, ry);
  tex.anisotropy = 8;
  cache.set(opts.key, tex);
  return tex;
}

export const asphaltTexture = () =>
  makeGrainTexture({ key: "asphalt", base: "#2b2e33", speckle: ["rgba(0,0,0,0.45)", "rgba(255,255,255,0.14)"], density: 0.6, repeat: [18, 18] });
export const concreteTexture = () =>
  makeGrainTexture({ key: "concrete", base: "#c9ccd1", speckle: ["rgba(0,0,0,0.07)", "rgba(255,255,255,0.14)"], density: 0.16, repeat: [4, 2] });
export const pavingTexture = () =>
  makeGrainTexture({ key: "paving", base: "#9a9ea6", speckle: ["rgba(0,0,0,0.18)", "rgba(255,255,255,0.2)"], density: 0.4, repeat: [8, 6] });
export const brushedSteelTexture = () =>
  makeGrainTexture({ key: "steel", base: "#c4bdb8", speckle: ["rgba(0,0,0,0.05)", "rgba(255,255,255,0.08)"], density: 0.05, streaks: 400, repeat: [1, 1] });
