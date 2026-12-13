import * as THREE from "three";

/** Canvas textures for the iClock 990: its screen, key legends and the eSSL mark. Browser only. */

const cache = new Map<string, THREE.CanvasTexture>();

function canvasTexture(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const hit = cache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  cache.set(key, t);
  return t;
}

const SANS = '"Plus Jakarta Sans Variable", system-ui, sans-serif';

/** Legend on a silver keypad key: the digit, and the letters beside it. */
export function keyLegend(main: string, sub = "", color = "#1d2124") {
  return canvasTexture(`key-${main}-${sub}`, 192, 84, (g) => {
    g.fillStyle = color;
    g.textBaseline = "middle";
    if (sub) {
      g.font = `700 50px ${SANS}`;
      g.textAlign = "right";
      g.fillText(main, 92, 44);
      g.font = `700 22px ${SANS}`;
      g.textAlign = "left";
      g.fillText(sub, 98, 48);
    } else {
      g.font = `700 ${main.length > 2 ? 34 : 48}px ${SANS}`;
      g.textAlign = "center";
      g.fillText(main, 96, 44);
    }
  });
}

/** Bell symbol for the bottom-right key. */
export function bellLegend() {
  return canvasTexture("key-bell", 192, 84, (g) => {
    g.strokeStyle = "#1d2124";
    g.lineWidth = 6;
    g.lineJoin = "round";
    g.beginPath();
    g.moveTo(74, 60);
    g.quadraticCurveTo(80, 52, 80, 38);
    g.quadraticCurveTo(80, 18, 96, 18);
    g.quadraticCurveTo(112, 18, 112, 38);
    g.quadraticCurveTo(112, 52, 118, 60);
    g.closePath();
    g.stroke();
    g.beginPath();
    g.arc(96, 66, 6, 0, Math.PI);
    g.stroke();
  });
}

export function fKeyLegend(label: string) {
  return canvasTexture(`fkey-${label}`, 128, 64, (g) => {
    g.fillStyle = "#e9eef0";
    g.font = `700 34px ${SANS}`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(label, 64, 34);
  });
}

/** The four arrows printed round the navigation ring. */
export function navRingLegend() {
  return canvasTexture("nav-ring", 256, 256, (g) => {
    g.fillStyle = "#2a2f33";
    const tri = (a: number) => {
      g.save();
      g.translate(128, 128);
      g.rotate(a);
      g.beginPath();
      g.moveTo(0, -102);
      g.lineTo(-13, -82);
      g.lineTo(13, -82);
      g.closePath();
      g.fill();
      g.restore();
    };
    [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach(tri);
  });
}

export function okLegend() {
  return canvasTexture("ok", 128, 128, (g) => {
    g.strokeStyle = "#1d2124";
    g.lineWidth = 5;
    g.beginPath();
    g.arc(64, 64, 40, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = "#1d2124";
    g.font = `800 38px ${SANS}`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("OK", 64, 66);
  });
}

/** The eSSL mark and strap line as printed on the silver plate. */
export function esslMark() {
  return canvasTexture("essl", 512, 200, (g) => {
    g.fillStyle = "#15191c";
    g.font = `italic 800 118px ${SANS}`;
    g.textBaseline = "alphabetic";
    g.fillText("eSSL", 40, 112);
    g.font = `700 26px ${SANS}`;
    g.fillText("®", 330, 46);
    g.fillRect(40, 132, 330, 5);
    g.font = `600 34px ${SANS}`;
    g.fillText("Security at Fingertips", 40, 180);
  });
}

export type Punch = "idle" | "scanning" | "verified";

const pad = (n: number) => String(n).padStart(2, "0");
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}

/**
 * The 3.5" colour screen: a live clock with the shift and network status,
 * and, during the punch demo, a sample check-in being verified.
 */
export function createScreen() {
  const W = 640;
  const H = 480;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  const draw = (now: Date, punch: Punch, progress: number) => {
    const bg = g.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#0d3640");
    bg.addColorStop(1, "#06181d");
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);

    // status bar: shift, then network, USB and the time
    g.fillStyle = "rgba(255,255,255,0.07)";
    g.fillRect(0, 0, W, 54);
    roundRect(g, 16, 11, 112, 32, 16);
    g.fillStyle = "#f2b33d";
    g.fill();
    g.fillStyle = "#2a1c00";
    g.font = `800 19px ${SANS}`;
    g.textBaseline = "middle";
    g.fillText("SHIFT-A", 32, 28);
    g.fillStyle = "#cfe8ec";
    for (let i = 0; i < 4; i++) g.fillRect(W - 168 + i * 9, 38 - i * 6 - 6, 6, 6 + i * 6);
    g.font = `700 17px ${SANS}`;
    g.fillText("LAN", W - 126, 29);
    g.strokeStyle = "#cfe8ec";
    g.lineWidth = 3;
    roundRect(g, W - 76, 19, 26, 18, 3);
    g.stroke();
    g.fillRect(W - 50, 24, 6, 8);
    g.font = `700 17px ${SANS}`;
    g.fillText("USB", W - 76 + 30, 29);

    if (punch === "idle") {
      g.fillStyle = "#ffffff";
      g.textAlign = "center";
      g.font = `700 150px ${SANS}`;
      g.fillText(`${pad(now.getHours())}:${pad(now.getMinutes())}`, W / 2 - 34, 196);
      g.font = `700 54px ${SANS}`;
      g.fillStyle = "#9ed8e0";
      g.fillText(pad(now.getSeconds()), W / 2 + 222, 224);
      g.font = `600 30px ${SANS}`;
      g.fillStyle = "#cfe8ec";
      g.fillText(`${DAYS[now.getDay()]}, ${now.getDate()} ${MONTHS[now.getMonth()]} ${now.getFullYear()}`, W / 2, 300);
      roundRect(g, W / 2 - 150, 332, 300, 46, 23);
      g.fillStyle = "rgba(43,163,181,0.22)";
      g.fill();
      g.fillStyle = "#e6f6f8";
      g.font = `700 22px ${SANS}`;
      g.fillText("Place finger or show card", W / 2, 356);
      g.textAlign = "left";
    } else if (punch === "scanning") {
      g.textAlign = "center";
      g.strokeStyle = "rgba(255,255,255,0.12)";
      g.lineWidth = 14;
      g.beginPath();
      g.arc(W / 2, 210, 88, 0, Math.PI * 2);
      g.stroke();
      g.strokeStyle = "#3fe08a";
      g.lineCap = "round";
      g.beginPath();
      g.arc(W / 2, 210, 88, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress);
      g.stroke();
      g.lineCap = "butt";
      g.fillStyle = "#ffffff";
      g.font = `700 40px ${SANS}`;
      g.fillText(`${Math.round(progress * 100)}%`, W / 2, 212);
      g.font = `700 30px ${SANS}`;
      g.fillText("Verifying fingerprint…", W / 2, 352);
      g.textAlign = "left";
    } else {
      // verified check-in card
      roundRect(g, 36, 78, W - 72, 302, 22);
      g.fillStyle = "#f4fbf6";
      g.fill();
      g.fillStyle = "#1f9d55";
      g.beginPath();
      g.arc(110, 152, 40, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = "#ffffff";
      g.lineWidth = 9;
      g.lineCap = "round";
      g.lineJoin = "round";
      g.beginPath();
      g.moveTo(91, 153);
      g.lineTo(105, 167);
      g.lineTo(131, 139);
      g.stroke();
      g.lineCap = "butt";
      g.fillStyle = "#0b2528";
      g.font = `800 34px ${SANS}`;
      g.fillText("Check-In verified", 172, 140);
      g.fillStyle = "#3e5659";
      g.font = `600 24px ${SANS}`;
      g.fillText(`${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())} · Fingerprint`, 172, 176);
      g.fillStyle = "rgba(11,37,40,0.1)";
      g.fillRect(64, 214, W - 128, 2);
      g.fillStyle = "#3e5659";
      g.font = `600 22px ${SANS}`;
      g.fillText("ID", 64, 250);
      g.fillText("Name", 64, 312);
      g.fillStyle = "#0b2528";
      g.font = `800 34px ${SANS}`;
      g.fillText("TN-4082", 64, 282);
      g.fillText("Karthik R.", 64, 344);
      roundRect(g, W - 212, 262, 152, 44, 22);
      g.fillStyle = "#f2b33d";
      g.fill();
      g.fillStyle = "#2a1c00";
      g.font = `800 20px ${SANS}`;
      g.textAlign = "center";
      g.fillText("SHIFT-A", W - 136, 285);
      g.textAlign = "left";
    }

    // soft-key bar
    g.fillStyle = "rgba(0,0,0,0.35)";
    g.fillRect(0, H - 58, W, 58);
    g.font = `700 20px ${SANS}`;
    g.textAlign = "center";
    const keys = [
      ["M", "Menu"],
      ["▲▼", "Status"],
      ["OK", "Confirm"],
      ["ESC", "Back"],
    ];
    keys.forEach(([k, l], i) => {
      const x = (W / 4) * i + W / 8;
      g.fillStyle = "#9ed8e0";
      g.fillText(k!, x - 36, H - 28);
      g.fillStyle = "#e6f6f8";
      g.fillText(l!, x + 22, H - 28);
    });
    g.textAlign = "left";
    tex.needsUpdate = true;
  };

  return { tex, draw };
}
