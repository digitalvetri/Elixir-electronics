import * as THREE from "three";

export type ScreenState = "idle" | "scanning" | "granted";

/**
 * Draws a terminal UI onto a 2D canvas and returns it as a texture.
 * Runs only in the browser; callers memoise the result.
 */
export function makeTerminalScreen(state: ScreenState, w = 512, h = 704): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;

  // background
  const bg = g.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, "#0d2142");
  bg.addColorStop(1, "#071226");
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);

  // status bar
  g.fillStyle = "rgba(255,255,255,0.55)";
  g.font = "500 22px system-ui, sans-serif";
  g.textBaseline = "top";
  g.fillText("09:41", 28, 24);
  g.textAlign = "right";
  g.fillText("Main gate", w - 28, 24);
  g.textAlign = "left";

  // face frame
  const cx = w / 2;
  const cy = h * 0.42;
  const r = w * 0.27;
  const accent = state === "granted" ? "#2ee59d" : state === "scanning" ? "#7cc4ff" : "rgba(255,255,255,0.35)";
  g.strokeStyle = accent;
  g.lineWidth = 6;
  const L = 44;
  const corners: [number, number, number, number][] = [
    [cx - r, cy - r, 1, 1],
    [cx + r, cy - r, -1, 1],
    [cx - r, cy + r, 1, -1],
    [cx + r, cy + r, -1, -1],
  ];
  for (const [x, y, sx, sy] of corners) {
    g.beginPath();
    g.moveTo(x, y + sy * L);
    g.lineTo(x, y);
    g.lineTo(x + sx * L, y);
    g.stroke();
  }

  // face outline
  g.strokeStyle = state === "idle" ? "rgba(255,255,255,0.25)" : accent;
  g.lineWidth = 4;
  g.beginPath();
  g.ellipse(cx, cy - 10, r * 0.46, r * 0.6, 0, 0, Math.PI * 2);
  g.stroke();
  g.beginPath();
  g.moveTo(cx - r * 0.75, cy + r * 0.98);
  g.quadraticCurveTo(cx, cy + r * 0.45, cx + r * 0.75, cy + r * 0.98);
  g.stroke();

  if (state === "scanning") {
    // mesh dots
    g.fillStyle = "rgba(124,196,255,0.9)";
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      const rr = r * (0.3 + 0.28 * Math.sin(i * 1.7));
      g.beginPath();
      g.arc(cx + Math.cos(a) * rr * 0.9, cy - 10 + Math.sin(a) * rr * 1.2, 3, 0, Math.PI * 2);
      g.fill();
    }
  }

  if (state === "granted") {
    // tick badge
    g.fillStyle = "#2ee59d";
    g.beginPath();
    g.arc(cx + r * 0.78, cy + r * 0.82, 40, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "#071226";
    g.lineWidth = 9;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(cx + r * 0.78 - 16, cy + r * 0.82 + 2);
    g.lineTo(cx + r * 0.78 - 4, cy + r * 0.82 + 14);
    g.lineTo(cx + r * 0.78 + 18, cy + r * 0.82 - 12);
    g.stroke();
  }

  // caption
  g.textAlign = "center";
  g.fillStyle = "#ffffff";
  g.font = "600 40px system-ui, sans-serif";
  const title = state === "granted" ? "Verified" : state === "scanning" ? "Scanning" : "Look at the camera";
  g.fillText(title, cx, h * 0.76);
  g.fillStyle = "rgba(255,255,255,0.6)";
  g.font = "400 26px system-ui, sans-serif";
  const sub = state === "granted" ? "Priya R.  ·  In  09:41" : state === "scanning" ? "Hold still" : "Face, card or QR";
  g.fillText(sub, cx, h * 0.76 + 56);

  // bottom pill
  g.fillStyle = state === "granted" ? "rgba(46,229,157,0.18)" : "rgba(255,255,255,0.08)";
  roundRect(g, w * 0.2, h * 0.9, w * 0.6, 40, 20);
  g.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function makeDashboardScreen(w = 1024, h = 640): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  g.fillStyle = "#f3f5f8";
  g.fillRect(0, 0, w, h);
  // sidebar
  g.fillStyle = "#0b1b33";
  g.fillRect(0, 0, 180, h);
  g.fillStyle = "rgba(255,255,255,0.18)";
  for (let i = 0; i < 7; i++) {
    roundRect(g, 24, 70 + i * 54, 132, 22, 6);
    g.fill();
  }
  g.fillStyle = "#f5a623";
  roundRect(g, 24, 70, 132, 22, 6);
  g.fill();
  // title
  g.fillStyle = "#141a26";
  g.font = "600 30px system-ui, sans-serif";
  g.textBaseline = "top";
  g.fillText("Attendance today", 220, 36);
  g.fillStyle = "#6b7688";
  g.font = "400 20px system-ui, sans-serif";
  g.fillText("Unit 2, morning shift", 220, 78);
  // KPI tiles
  const kpis: [string, string][] = [
    ["1,284", "Present"],
    ["37", "Late"],
    ["12", "Absent"],
    ["96.3%", "On time"],
  ];
  kpis.forEach(([v, l], i) => {
    const x = 220 + i * 196;
    g.fillStyle = "#ffffff";
    roundRect(g, x, 130, 176, 96, 10);
    g.fill();
    g.fillStyle = i === 3 ? "#1e8e5a" : "#141a26";
    g.font = "600 36px system-ui, sans-serif";
    g.fillText(v, x + 18, 146);
    g.fillStyle = "#6b7688";
    g.font = "400 18px system-ui, sans-serif";
    g.fillText(l, x + 18, 192);
  });
  // chart
  g.fillStyle = "#ffffff";
  roundRect(g, 220, 254, 764, 340, 12);
  g.fill();
  const bars = [62, 74, 70, 88, 92, 85, 96, 90, 94, 97, 93, 95];
  bars.forEach((b, i) => {
    const x = 256 + i * 60;
    const hh = b * 2.6;
    g.fillStyle = i === bars.length - 1 ? "#f5a623" : "#0b1b33";
    roundRect(g, x, 560 - hh, 34, hh, 5);
    g.fill();
  });
  g.fillStyle = "#d9dee6";
  g.fillRect(256, 562, 700, 2);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}
