"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { timeline } from "../journey";
import type { Mats } from "../materials";
import { B, Cyl, R, type V3 } from "../parts";
import { markShadows } from "../refs";
import { journey, manual, manualCurves, now, trigger } from "../state";
import { sound } from "../sound";
import { Hit } from "./Hit";

/** Combined state of the scripted journey and any manual demo. */
function accessState() {
  const s = timeline.access(journey.p);
  const mc = manualCurves.access(now() - manual.access);
  if (mc.phase >= 0) return { phase: mc.phase, scan: mc.scan, open: Math.max(s.open, mc.open), unlocked: s.unlocked || mc.unlocked, manual: true };
  return { ...s, manual: false };
}

/* ---------- reader screen ---------- */

function drawReader(ctx: CanvasRenderingContext2D, phase: number, scan: number, who: string) {
  const W = 240;
  const H = 320;
  ctx.fillStyle = "#0d0e0f";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#8b8780";
  ctx.font = "500 15px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("09:41", W / 2, 34);
  ctx.font = "500 12px system-ui, sans-serif";
  ctx.fillText("Door 1  Workspace", W / 2, 54);
  const cx = W / 2;
  const cy = 160;
  if (phase === 0) {
    // fingerprint glyph: concentric arcs
    ctx.strokeStyle = "#c9b48f";
    ctx.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(cx, cy + 8, 12 + i * 9, Math.PI * 1.08, Math.PI * 1.92 + i * 0.02);
      ctx.stroke();
    }
    ctx.fillStyle = "#ece6da";
    ctx.font = "500 18px system-ui, sans-serif";
    ctx.fillText("Place finger", cx, 262);
  } else if (phase === 1) {
    ctx.strokeStyle = "#3a3936";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, cy, 46, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "#c9b48f";
    ctx.beginPath();
    ctx.arc(cx, cy, 46, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * scan);
    ctx.stroke();
    ctx.fillStyle = "#ece6da";
    ctx.font = "500 18px system-ui, sans-serif";
    ctx.fillText("Verifying", cx, 262);
  } else {
    ctx.fillStyle = "#4f7a52";
    ctx.beginPath();
    ctx.arc(cx, cy, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#f1efe8";
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx - 20, cy + 2);
    ctx.lineTo(cx - 5, cy + 17);
    ctx.lineTo(cx + 22, cy - 14);
    ctx.stroke();
    ctx.fillStyle = "#ece6da";
    ctx.font = "600 19px system-ui, sans-serif";
    ctx.fillText("Verified", cx, 252);
    ctx.fillStyle = "#a9a49a";
    ctx.font = "500 14px system-ui, sans-serif";
    ctx.fillText(who, cx, 276);
  }
}

/**
 * Fingerprint reader with a colour display, on the lobby face of the
 * workspace partition. Faces local +x.
 */
export function Reader({ m, p }: { m: Mats; p: V3 }) {
  const { canvas, tex, screen } = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 240;
    canvas.height = 320;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    const screen = new THREE.MeshBasicMaterial({ map: tex, toneMapped: true });
    return { canvas, tex, screen };
  }, []);
  const ring = useMemo(() => new THREE.MeshStandardMaterial({ color: "#1a1a1b", emissive: new THREE.Color("#e8dcc2"), emissiveIntensity: 0, roughness: 0.3 }), []);
  const key = useRef("");
  useEffect(() => () => tex.dispose(), [tex]);
  useFrame(() => {
    const a = accessState();
    const scanQ = Math.round(a.scan * 24);
    const k = `${a.phase}|${scanQ}|${a.manual}`;
    if (k !== key.current) {
      key.current = k;
      const ctx = canvas.getContext("2d");
      if (ctx) drawReader(ctx, a.phase, scanQ / 24, a.manual ? "Visitor pass" : "R. Priya");
      tex.needsUpdate = true;
    }
    // sensor ring: soft sweep while scanning, steady green-white when verified
    const t = now();
    if (a.phase === 1) {
      ring.emissive.set("#e8dcc2");
      ring.emissiveIntensity = 1.2 + Math.sin(t * 14) * 0.5;
    } else if (a.phase === 2 && a.unlocked) {
      ring.emissive.set("#8fc08f");
      ring.emissiveIntensity = 1.6;
    } else {
      ring.emissive.set("#e8dcc2");
      ring.emissiveIntensity = 0.25;
    }
  });
  return (
    <group position={p}>
      <R m={m.charcoal} s={[0.028, 0.19, 0.085]} p={[0.014, 0, 0]} radius={0.008} />
      <B m={m.screenOff} s={[0.002, 0.095, 0.072]} p={[0.0285, 0.035, 0]} shadow={false} />
      <mesh position={[0.0298, 0.035, 0]} rotation={[0, Math.PI / 2, 0]} material={screen}>
        <planeGeometry args={[0.066, 0.088]} />
      </mesh>
      {/* sensor window and its light ring */}
      <mesh position={[0.0285, -0.055, 0]} rotation={[0, 0, Math.PI / 2]} material={ring}>
        <cylinderGeometry args={[0.019, 0.019, 0.003, 32]} />
      </mesh>
      <mesh position={[0.0302, -0.055, 0]} rotation={[0, 0, Math.PI / 2]} material={m.screenOff}>
        <cylinderGeometry args={[0.015, 0.015, 0.002, 32]} />
      </mesh>
      <Hit
        s={[0.06, 0.22, 0.11]}
        p={[0.03, 0, 0]}
        label="Fingerprint reader: verify"
        onHit={() => {
          if (trigger("access")) {
            sound.play("verify");
            window.setTimeout(() => sound.play("unlock"), 820);
            window.setTimeout(() => sound.play("tap"), 5000);
          }
        }}
      />
    </group>
  );
}

/**
 * Walnut door in the workspace partition, hinged at `hinge`, swinging into
 * the workspace (towards -x). A maglock on the secure side holds it.
 */
export function SecureDoor({ m, hinge }: { m: Mats; hinge: V3 }) {
  const leaf = useRef<THREE.Group>(null);
  const led = useMemo(() => new THREE.MeshBasicMaterial({ color: "#b8463c", toneMapped: false }), []);
  const last = useRef(-1);
  useFrame(() => {
    const a = accessState();
    if (leaf.current) leaf.current.rotation.y = -a.open * 1.35;
    if (Math.abs(a.open - last.current) > 1e-4) markShadows();
    last.current = a.open;
    led.color.set(a.unlocked ? "#5f9a5f" : "#b8463c").multiplyScalar(2);
  });
  const W = 0.9;
  const Hd = 2.2;
  return (
    <group position={hinge}>
      {/* frame: jambs and head, charcoal steel */}
      <B m={m.charcoal} s={[0.12, 2.25, 0.05]} p={[0, 1.125, -0.03]} />
      <B m={m.charcoal} s={[0.12, 2.25, 0.05]} p={[0, 1.125, W + 0.03]} />
      <B m={m.charcoal} s={[0.12, 0.05, W + 0.11]} p={[0, 2.225, W / 2]} />
      {/* the leaf */}
      <group ref={leaf}>
        <R m={m.walnut} s={[0.045, Hd, W - 0.01]} p={[-0.02, Hd / 2 + 0.004, W / 2]} radius={0.004} />
        {/* armature plate on top, secure side */}
        <B m={m.satin} s={[0.04, 0.025, 0.18]} p={[-0.06, Hd - 0.02, W - 0.14]} />
        {/* lever handles both faces */}
        {[1, -1].map((side) => (
          <group key={side} position={[-0.02 + side * 0.03, 1.02, W - 0.07]}>
            <Cyl m={m.satin} rt={0.026} h={0.012} p={[side * 0.004, 0, 0]} r={[0, 0, Math.PI / 2]} seg={20} />
            <B m={m.satin} s={[0.016, 0.016, 0.13]} p={[side * 0.03, 0, -0.06]} />
          </group>
        ))}
      </group>
      {/* maglock under the head on the workspace side, with its status light */}
      <R m={m.satin} s={[0.05, 0.045, 0.26]} p={[-0.085, 2.175, W - 0.15]} radius={0.004} />
      <mesh position={[-0.111, 2.175, W - 0.04]} material={led}>
        <sphereGeometry args={[0.004, 8, 8]} />
      </mesh>
      {/* request-to-exit button, workspace side */}
      <R m={m.ivory} s={[0.02, 0.086, 0.086]} p={[-0.06, 1.15, W + 0.3]} radius={0.005} />
      <Cyl m={m.satin} rt={0.022} h={0.01} p={[-0.073, 1.15, W + 0.3]} r={[0, 0, Math.PI / 2]} seg={20} />
    </group>
  );
}

/** Scroll-driven access sounds: beep at the scan, a clack when the lock releases. */
export function useAccessSounds() {
  const prev = useRef(journey.p);
  useFrame(() => {
    const a = prev.current;
    const b = journey.p;
    prev.current = b;
    if (b <= a) return;
    const cross = (x: number) => a < x && b >= x;
    if (cross(0.4955)) sound.play("verify");
    if (cross(0.5)) sound.play("unlock");
    if (cross(0.557)) sound.play("tap");
  });
}
