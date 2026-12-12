"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { clock, eventsUpTo, timeline, type LogEvent } from "../journey";
import type { Mats } from "../materials";
import { B, R, type V3 } from "../parts";
import { refs } from "../refs";
import { getVersion, journey, manual, manualCurves, manualEvents, now } from "../state";
import { TaskChair } from "../furniture";

/* ---------- shared canvas helpers ---------- */

function canvasTex(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.generateMipmaps = true;
  return { canvas, tex, ctx: canvas.getContext("2d")! };
}

const C = {
  bg: "#101112",
  panel: "#17181a",
  line: "#2c2c2e",
  text: "#e9e4da",
  dim: "#8e8a82",
  bronze: "#c09a63",
  ok: "#7fb07f",
  alert: "#e0614f",
};
const FONT = "system-ui, -apple-system, Segoe UI, sans-serif";

/* ---------- live device status, shared by the plan and the log ---------- */

function status() {
  const p = journey.p;
  const ptz = timeline.ptz(p);
  const acc = timeline.access(p);
  const fire = timeline.fire(p);
  const t = now();
  const mPtz = t - manual.ptz < 3.4;
  const mAcc = manualCurves.access(t - manual.access);
  const mFire = manualCurves.fire(t - manual.fire).alarm;
  const patrolling = (p > 0.27 && p < 0.39) || mPtz;
  return {
    ptz: patrolling ? (ptz.tracking ? "Tracking door" : "Patrolling") : "Preset 1",
    door: acc.unlocked || mAcc.unlocked ? "Unlocked" : "Locked",
    doorOk: acc.unlocked || mAcc.unlocked,
    fire: fire.alarm || mFire ? "Alarm" : fire.acknowledged && p < 0.75 ? "Cleared" : "Normal",
    fireAlarm: fire.alarm || mFire,
  };
}

/* ---------- site plan ---------- */

function drawPlan(ctx: CanvasRenderingContext2D, s: ReturnType<typeof status>) {
  const W = 1024;
  const H = 576;
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = C.text;
  ctx.font = `600 26px ${FONT}`;
  ctx.textAlign = "left";
  ctx.fillText("Site plan  Ground floor", 36, 52);
  ctx.fillStyle = C.dim;
  ctx.font = `500 18px ${FONT}`;
  ctx.fillText("6 devices online", 36, 82);
  // world x -7..7 -> 120..900, z -5..5 -> 120..520
  const X = (x: number) => 140 + ((x + 7) / 14) * 760;
  const Z = (z: number) => 120 + ((z + 5) / 10) * 420;
  ctx.strokeStyle = "#6b675f";
  ctx.lineWidth = 4;
  ctx.strokeRect(X(-7), Z(-5), X(7) - X(-7), Z(5) - Z(-5));
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#4a4741";
  const seg = (x1: number, z1: number, x2: number, z2: number) => {
    ctx.beginPath();
    ctx.moveTo(X(x1), Z(z1));
    ctx.lineTo(X(x2), Z(z2));
    ctx.stroke();
  };
  seg(2, -5, 2, 2.5);
  seg(2, 3.5, 2, 5);
  seg(2, 1.5, 7, 1.5);
  seg(-2, -5, -2, -1);
  seg(-7, -1, -2.1, -1);
  ctx.fillStyle = "#5d5a53";
  ctx.font = `500 16px ${FONT}`;
  ctx.fillText("Workspace", X(-6.6), Z(4.5));
  ctx.fillText("Meeting", X(-6.6), Z(-4.4));
  ctx.fillText("Pantry", X(-1.7), Z(-0.4));
  ctx.fillText("Security", X(2.4), Z(-4.4));
  ctx.fillText("Lobby", X(2.4), Z(4.5));
  const dev = (x: number, z: number, label: string, color: string, ring = false) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(X(x), Z(z), 9, 0, Math.PI * 2);
    ctx.fill();
    if (ring) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(X(x), Z(z), 18, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = C.text;
    ctx.font = `500 17px ${FONT}`;
    ctx.fillText(label, X(x) + 16, Z(z) - 12);
  };
  dev(-6.8, 0.9, `CAM-02  ${s.ptz}`, s.ptz === "Preset 1" ? C.dim : C.bronze, s.ptz !== "Preset 1");
  dev(2.4, 5.0, "CAM-01", C.dim);
  dev(1.6, -1.4, "CAM-03", C.dim);
  dev(2.05, 3.75, `Door 1  ${s.door}`, s.doorOk ? C.ok : C.dim, s.doorOk);
  dev(0, -4.25, `SD-03  ${s.fire}`, s.fireAlarm ? C.alert : s.fire === "Cleared" ? C.ok : C.dim, s.fireAlarm);
  dev(6.3, -4.5, "NVR", C.dim);
}

/* ---------- event log ---------- */

function drawLog(ctx: CanvasRenderingContext2D, events: LogEvent[], time: string) {
  const W = 2048;
  const H = 576;
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = "left";
  ctx.fillStyle = C.text;
  ctx.font = `600 30px ${FONT}`;
  ctx.fillText("Events  All devices", 40, 56);
  ctx.textAlign = "right";
  ctx.fillStyle = C.dim;
  ctx.font = `500 26px ${FONT}`;
  ctx.fillText(time, W - 40, 56);
  ctx.textAlign = "left";
  const rows = events.slice(-7).reverse();
  rows.forEach((e, i) => {
    const y = 120 + i * 64;
    ctx.fillStyle = i === 0 ? C.panel : C.bg;
    ctx.fillRect(24, y - 40, W - 48, 58);
    const col = e.level === "alert" ? C.alert : e.level === "ok" ? C.ok : C.bronze;
    ctx.fillStyle = col;
    ctx.fillRect(24, y - 40, 6, 58);
    ctx.fillStyle = C.dim;
    ctx.font = `500 26px ${FONT}`;
    ctx.fillText(e.time, 56, y);
    ctx.fillStyle = C.text;
    ctx.font = `600 27px ${FONT}`;
    ctx.fillText(e.device, 240, y);
    ctx.fillStyle = i === 0 ? C.text : "#c5c0b6";
    ctx.font = `500 27px ${FONT}`;
    ctx.fillText(e.text, 720, y);
  });
  if (!rows.length) {
    ctx.fillStyle = C.dim;
    ctx.font = `500 26px ${FONT}`;
    ctx.fillText("No events yet", 56, 130);
  }
}

/* ---------- on-screen display for a feed ---------- */

function drawOsd(ctx: CanvasRenderingContext2D, name: string, time: string, live: boolean) {
  ctx.clearRect(0, 0, 512, 288);
  ctx.font = `600 17px ${FONT}`;
  ctx.textAlign = "left";
  ctx.fillStyle = "rgba(10,10,10,0.45)";
  ctx.fillRect(12, 12, ctx.measureText(name).width + 20, 30);
  ctx.fillStyle = "#f1ede4";
  ctx.fillText(name, 22, 33);
  ctx.font = `500 16px ${FONT}`;
  ctx.fillStyle = "rgba(10,10,10,0.45)";
  ctx.fillRect(12, 246, 92, 28);
  ctx.fillStyle = "#f1ede4";
  ctx.fillText(time, 22, 266);
  if (live) {
    ctx.fillStyle = "#d9483b";
    ctx.beginPath();
    ctx.arc(470, 27, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f1ede4";
    ctx.textAlign = "right";
    ctx.fillText("REC", 458, 33);
  }
}

/* ---------- the room ---------- */

const FEEDS = [
  { id: "entrance", name: "CAM-01  Entrance" },
  { id: "ptz", name: "CAM-02  Workspace PTZ" },
  { id: "pantry", name: "CAM-03  Pantry" },
] as const;

/** A wall or desk display: bezel plus a picture. */
function Display({ m, p, w, h, mat, rot = 0, osd }: { m: Mats; p: V3; w: number; h: number; mat: THREE.Material; rot?: number; osd?: THREE.Material }) {
  return (
    <group position={p} rotation={[0, rot, 0]}>
      <R m={m.charcoal} s={[w + 0.012, h + 0.012, 0.04]} p={[0, 0, -0.02]} radius={0.004} />
      <mesh position={[0, 0, 0.001]} material={mat}>
        <planeGeometry args={[w, h]} />
      </mesh>
      {osd && (
        <mesh position={[0, 0, 0.002]} material={osd}>
          <planeGeometry args={[w, h]} />
        </mesh>
      )}
    </group>
  );
}

export function MonitoringRoom({ m, mobile }: { m: Mats; mobile: boolean }) {
  const { gl, scene } = useThree();
  const screens = useRef<THREE.Group>(null);

  // render targets for the camera feeds
  const targets = useMemo(
    () =>
      FEEDS.map(() => {
        const rt = new THREE.WebGLRenderTarget(mobile ? 320 : 448, mobile ? 180 : 252, { samples: 0 });
        rt.texture.colorSpace = THREE.SRGBColorSpace;
        return rt;
      }),
    [mobile],
  );
  const feedMats = useMemo(() => targets.map((rt) => new THREE.MeshBasicMaterial({ map: rt.texture, color: new THREE.Color(0.92, 0.92, 0.9) })), [targets]);
  const osds = useMemo(() => FEEDS.map(() => canvasTex(512, 288)), []);
  const osdMats = useMemo(() => osds.map((o) => new THREE.MeshBasicMaterial({ map: o.tex, transparent: true, depthWrite: false })), [osds]);
  const plan = useMemo(() => canvasTex(1024, 576), []);
  const log = useMemo(() => canvasTex(2048, 576), []);
  const planMat = useMemo(() => new THREE.MeshBasicMaterial({ map: plan.tex }), [plan]);
  // the log spans two panels: each shows half of the canvas
  const logMats = useMemo(
    () =>
      [0, 0.5].map((off) => {
        const t = log.tex.clone();
        t.repeat.set(0.5, 1);
        t.offset.set(off, 0);
        t.needsUpdate = true;
        return new THREE.MeshBasicMaterial({ map: t });
      }),
    [log],
  );
  const leds = useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color("#9fd39a").multiplyScalar(1.6), toneMapped: false }), []);
  const ledsAmber = useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color("#e2b26a").multiplyScalar(1.6), toneMapped: false }), []);

  useEffect(
    () => () => {
      targets.forEach((t) => t.dispose());
      [...osds, plan, log].forEach((c) => c.tex.dispose());
      logMats.forEach((l) => l.map?.dispose());
    },
    [targets, osds, plan, log, logMats],
  );

  const frame = useRef(0);
  const planKey = useRef("");
  const logKey = useRef("");
  const osdKey = useRef("");

  useFrame(() => {
    const p = journey.p;
    frame.current++;
    // which feeds need fresh pictures: often near the security room, rarely elsewhere
    const near = p > 0.69 && p < 0.94;
    const every = near ? (mobile ? 2 : 1) : 40;
    if (frame.current % every === 0 && screens.current) {
      const i = Math.floor(frame.current / every) % FEEDS.length;
      const cam = refs.feeds.get(FEEDS[i]!.id);
      const rt = targets[i];
      if (cam && rt) {
        cam.updateMatrixWorld();
        screens.current.visible = false;
        const prev = gl.getRenderTarget();
        gl.setRenderTarget(rt);
        gl.render(scene, cam);
        gl.setRenderTarget(prev);
        screens.current.visible = true;
      }
    }
    // canvases: redraw only when what they show has changed
    const s = status();
    const pk = JSON.stringify(s);
    if (pk !== planKey.current) {
      planKey.current = pk;
      drawPlan(plan.ctx, s);
      plan.tex.needsUpdate = true;
    }
    const events = eventsUpTo(p, manualEvents());
    const time = clock(p * 900);
    const lk = `${events.length}|${getVersion()}|${time}`;
    if (lk !== logKey.current) {
      logKey.current = lk;
      drawLog(log.ctx, events, time);
      logMats.forEach((l) => l.map && (l.map.needsUpdate = true));
    }
    if (time !== osdKey.current) {
      osdKey.current = time;
      FEEDS.forEach((f, i) => {
        drawOsd(osds[i]!.ctx, f.name, time, true);
        osds[i]!.tex.needsUpdate = true;
      });
    }
    // rack lights flicker with traffic
    const t = now();
    leds.color.setRGB(0.62, 0.83, 0.6).multiplyScalar(1.2 + (Math.sin(t * 23) > 0.2 ? 0.8 : 0));
  });

  // video wall: 3 x 2 panels on the back wall
  const PW = 0.82;
  const PH = 0.46;
  const gap = 0.012;
  const zW = -4.955;
  const col = (i: number) => 4.5 + (i - 1) * (PW + gap);
  const rowTop = 1.95;
  const rowBot = rowTop - PH - gap;

  return (
    <group>
      <group ref={screens}>
        {FEEDS.map((f, i) => (
          <Display key={f.id} m={m} p={[col(i), rowTop, zW]} w={PW} h={PH} mat={feedMats[i]!} osd={osdMats[i]} />
        ))}
        <Display m={m} p={[col(0), rowBot, zW]} w={PW} h={PH} mat={planMat} />
        <Display m={m} p={[col(1), rowBot, zW]} w={PW} h={PH} mat={logMats[0]!} />
        <Display m={m} p={[col(2), rowBot, zW]} w={PW} h={PH} mat={logMats[1]!} />
        {/* operator desk monitors */}
        <group position={[4.5, 0.75, -3.25]}>
          <B m={m.charcoal} s={[0.22, 0.012, 0.16]} p={[-0.36, 0.006, 0]} />
          <B m={m.satin} s={[0.035, 0.3, 0.02]} p={[-0.36, 0.16, -0.03]} />
          <Display m={m} p={[-0.36, 0.38, 0.01]} w={0.6} h={0.338} mat={planMat} rot={0.12} />
          <B m={m.charcoal} s={[0.22, 0.012, 0.16]} p={[0.36, 0.006, 0]} />
          <B m={m.satin} s={[0.035, 0.3, 0.02]} p={[0.36, 0.16, -0.03]} />
          <Display m={m} p={[0.36, 0.38, 0.01]} w={0.6} h={0.338} mat={feedMats[1]!} rot={-0.12} osd={osdMats[1]} />
        </group>
      </group>
      {/* wall bracket strip behind the video wall */}
      <B m={m.charcoalMatte} s={[2.6, 1.0, 0.02]} p={[4.5, (rowTop + rowBot) / 2, -4.99]} />
      {/* operator desk */}
      <R m={m.walnut} s={[2.0, 0.03, 0.8]} p={[4.5, 0.735, -3.1]} radius={0.008} />
      <B m={m.charcoal} s={[0.05, 0.72, 0.7]} p={[3.56, 0.36, -3.1]} />
      <B m={m.charcoal} s={[0.05, 0.72, 0.7]} p={[5.44, 0.36, -3.1]} />
      <B m={m.charcoal} s={[1.85, 0.3, 0.02]} p={[4.5, 0.5, -3.45]} />
      <B m={m.charcoal} s={[0.44, 0.015, 0.14]} p={[4.5, 0.758, -2.88]} />
      <B m={m.charcoal} s={[0.32, 0.02, 0.18]} p={[4.95, 0.76, -2.9]} />
      <TaskChair m={m} p={[4.45, 0, -2.25]} rot={Math.PI + 0.15} />
      {/* equipment rack with NVR and switch */}
      <group position={[6.3, 0, -4.5]}>
        <R m={m.charcoal} s={[0.6, 2.0, 0.9]} p={[0, 1.0, 0]} radius={0.01} />
        {[1.55, 1.42, 1.2, 0.98].map((y, i) => (
          <group key={y}>
            <B m={m.charcoalMatte} s={[0.48, i === 2 ? 0.17 : 0.085, 0.01]} p={[0, y, 0.455]} />
            {Array.from({ length: i === 2 ? 4 : 10 }, (_, k) => (
              <mesh key={k} position={[-0.2 + k * 0.03, y + 0.02, 0.462]} material={k % 3 === 2 ? ledsAmber : leds}>
                <boxGeometry args={[0.006, 0.006, 0.004]} />
              </mesh>
            ))}
          </group>
        ))}
        <B m={m.glass} s={[0.52, 1.9, 0.006]} p={[0, 1.0, 0.466]} shadow={false} renderOrder={2} />
      </group>
    </group>
  );
}
