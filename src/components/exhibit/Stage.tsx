"use client";

import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Bloom, EffectComposer, N8AO, SMAA, ToneMapping } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { chapters } from "./data";
import { calloutDom } from "./dom";
import { DomeCamera } from "./products/DomeCamera";
import { KR500E } from "./products/KR500E";
import { SmokeDetector } from "./products/SmokeDetector";
import { X990 } from "./products/X990";
import { Turntable, anchors, fx, labelText, revealAmount } from "./rig";
import { drag, ex, now, trigger } from "./state";
import { N, local, poseAt, range, smooth, type Pose } from "./timeline";

const FLOOR = -1.45;
const DEFAULT_DEMO = ["zoom", "finger", "card", "smoke"];
const backdrops = chapters.map((c) => new THREE.Color(c.backdrop));

/** Backdrop colour at progress p, cross-fading at each hand-over. */
function backdropAt(p: number, out: THREE.Color) {
  const x = p * N;
  const j = Math.round(x);
  const u = x - j;
  if (j >= 1 && j <= N - 1 && Math.abs(u) < 0.07) return out.copy(backdrops[j - 1]!).lerp(backdrops[j]!, smooth(u, -0.07, 0.07));
  return out.copy(backdrops[local(p).i]!);
}

/** Seamless studio cove: floor curving up into the back wall. */
function Cove() {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d9d6d0", roughness: 0.96, metalness: 0 }), []);
  const geo = useMemo(() => {
    const prof: [number, number][] = [];
    prof.push([14, FLOOR], [4, FLOOR], [-2, FLOOR]);
    const R = 5;
    for (let k = 1; k <= 16; k++) {
      const a = (k / 16) * (Math.PI / 2);
      prof.push([-2 - Math.sin(a) * R, FLOOR + (1 - Math.cos(a)) * R]);
    }
    prof.push([-7, 20]);
    const pos: number[] = [];
    const idx: number[] = [];
    prof.forEach(([z, y]) => pos.push(-40, y, z, 40, y, z));
    for (let i = 0; i < prof.length - 1; i++) {
      const a = i * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, []);
  const col = useMemo(() => new THREE.Color(), []);
  const dark = useMemo(() => new THREE.Color("#0c0c0d"), []);
  const scene = useThree((s) => s.scene);
  useFrame(() => {
    backdropAt(ex.p, col);
    col.lerp(dark, fx.dim * 0.85);
    mat.color.copy(col);
    if (scene.background instanceof THREE.Color) scene.background.copy(col);
    if (scene.fog) scene.fog.color.copy(col);
  });
  return <mesh geometry={geo} material={mat} />;
}

/** Studio light: a static softbox environment, plus a key light that dims for the night demo. */
function Lighting() {
  const key = useRef<THREE.DirectionalLight>(null);
  const scene = useThree((s) => s.scene);
  useFrame(() => {
    // read what the products asked for last frame, then clear for this one
    const dim = fx.dim;
    fx.dim = 0;
    const r = 0.25 + 0.75 * revealAmount();
    const k = (1 - dim * 0.9) * r;
    if (key.current) key.current.intensity = 1.7 * k;
    scene.environmentIntensity = (1 - dim * 0.82) * r;
  }, -1);
  return (
    <>
      <directionalLight ref={key} position={[3.5, 5, 4]} intensity={1.7} color="#fff4e6" />
      <directionalLight position={[-4, 2, -3]} intensity={0.5} color="#e9eef5" />
      <Environment resolution={256} frames={1}>
        <color attach="background" args={["#6e6a64"]} />
        <Lightformer form="rect" intensity={3.2} color="#fff7ec" position={[0, 6, 1.5]} rotation-x={Math.PI / 2} scale={[7, 4, 1]} />
        <Lightformer form="rect" intensity={2.2} color="#ffffff" position={[-6, 1.5, 1]} rotation-y={Math.PI / 2} scale={[3, 7, 1]} />
        <Lightformer form="rect" intensity={1.3} color="#f3e2c9" position={[6, 1, -1]} rotation-y={-Math.PI / 2} scale={[2, 7, 1]} />
        <Lightformer form="rect" intensity={0.9} color="#ffffff" position={[0, 1.5, -7]} scale={[12, 3, 1]} />
        <Lightformer form="ring" intensity={1.6} color="#ffffff" position={[2.5, 3, 6]} scale={2.2} target={[0, 0, 0]} />
      </Environment>
    </>
  );
}

/** Camera follows the scripted pose; frame offsets keep the product clear of the text. */
function CameraRig({ parallax }: { parallax: boolean }) {
  const pose = useMemo<Pose>(() => ({ yaw: 0, pitch: 0, dist: 0, elev: 0, az: 0, tx: 0, ty: 0, sx: 0, sy: 0 }), []);
  const pointer = useRef({ x: 0, y: 0, sx: 0, sy: 0 });
  const size = useThree((s) => s.size);
  useEffect(() => {
    if (!parallax) return;
    const move = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [parallax]);
  useFrame(({ camera }, dt) => {
    const cam = camera as THREE.PerspectiveCamera;
    const { i, t } = local(ex.p);
    poseAt(i, t, pose);
    if (i === 0) pose.dist += (1 - revealAmount()) * 2.4;
    const pt = pointer.current;
    const k = 1 - Math.exp(-dt * 2.2);
    pt.sx += (pt.x - pt.sx) * k;
    pt.sy += (pt.y - pt.sy) * k;
    const az = pose.az + (parallax ? pt.sx * 0.035 : 0);
    const el = pose.elev + (parallax ? -pt.sy * 0.025 : 0);
    cam.position.set(pose.tx + Math.sin(az) * Math.cos(el) * pose.dist, pose.ty + Math.sin(el) * pose.dist, Math.cos(az) * Math.cos(el) * pose.dist);
    cam.lookAt(pose.tx, pose.ty, 0);

    const w = size.width;
    const h = size.height;
    const aspect = w / h;
    // keep the horizontal view of a 1.25:1 frame on tall screens
    const base = 30;
    let fov = base;
    if (aspect < 1.25) {
      const hf = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(base / 2)) * 1.25);
      fov = Math.min(60, THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(hf / 2) / aspect)));
    }
    const wide = aspect >= 1;
    cam.fov = fov;
    cam.setViewOffset(w, h, wide && w >= 900 ? -pose.sx * w : 0, wide ? 0 : pose.sy * h, w, h);
    cam.updateProjectionMatrix();

    // a released drag eases the product back to its scripted angle
    if (!drag.active) drag.yaw *= Math.exp(-dt * 2.2);
  });
  return null;
}

/** Positions the DOM labels and their leader lines over the 3D anchors. */
function CalloutDriver() {
  const v = useMemo(() => new THREE.Vector3(), []);
  const size = useThree((s) => s.size);
  useFrame(({ camera }) => {
    const { i, t } = local(ex.p);
    const ch = chapters[i]!;
    const narrow = size.width < 640;
    calloutDom.forEach((el, id) => {
      const c = ch.callouts.find((x) => x.id === id);
      const o = anchors.get(id);
      let op = c && o ? range(t, c.from, c.from + 0.015) * (1 - range(t, c.to - 0.012, c.to)) : 0;
      if (op > 0 && o) {
        let p: THREE.Object3D | null = o;
        while (p) {
          if (!p.visible) {
            op = 0;
            break;
          }
          p = p.parent;
        }
      }
      if (op <= 0.001 || !o || !c) {
        if (el.root.style.opacity !== "0") {
          el.root.style.opacity = "0";
          el.root.style.visibility = "hidden";
        }
        return;
      }
      v.setFromMatrixPosition(o.matrixWorld).project(camera);
      const x = (v.x * 0.5 + 0.5) * size.width;
      const y = (-v.y * 0.5 + 0.5) * size.height;
      const reach = narrow ? 26 : 46;
      const rise = narrow ? 18 : 30;
      // flip a label to the other side of its anchor rather than let it leave the frame
      const room = reach + (narrow ? 16 : 24) + el.label.offsetWidth + 12;
      let dir = c.side === "r" ? 1 : -1;
      if (dir > 0 && x + room > size.width) dir = -1;
      else if (dir < 0 && x - room < 0) dir = 1;
      const ex2 = x + dir * reach;
      const ey = y - rise;
      const end = ex2 + dir * (narrow ? 10 : 18);
      el.path.setAttribute("d", `M${x.toFixed(1)} ${y.toFixed(1)} L${ex2.toFixed(1)} ${ey.toFixed(1)} L${end.toFixed(1)} ${ey.toFixed(1)}`);
      el.dot.setAttribute("cx", x.toFixed(1));
      el.dot.setAttribute("cy", y.toFixed(1));
      el.label.style.transform = `translate3d(${(end + dir * 6).toFixed(1)}px, ${ey.toFixed(1)}px, 0) translate(${dir > 0 ? "0" : "-100%"}, -50%)`;
      const text = labelText.get(id) ?? c.text;
      if (el.label.textContent !== text) el.label.textContent = text;
      el.root.style.opacity = op.toFixed(3);
      el.root.style.visibility = "visible";
    });
  });
  return null;
}

/** Products on their turntables; a click (not a drag) runs the product's main demo. */
function Products() {
  const click = (i: number) => (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 6 || local(ex.p).i !== i) return;
    e.stopPropagation();
    trigger(DEFAULT_DEMO[i]!);
  };
  const over = () => (document.body.style.cursor = "pointer");
  const out = () => (document.body.style.cursor = "");
  const list = [DomeCamera, X990, KR500E, SmokeDetector];
  return (
    <>
      {list.map((P, i) => (
        <group key={i} onClick={click(i)} onPointerOver={over} onPointerOut={out}>
          <Turntable index={i}>
            <P index={i} />
          </Turntable>
        </group>
      ))}
    </>
  );
}

function FloorShadow({ mobile }: { mobile: boolean }) {
  return <ContactShadows position={[0, FLOOR + 0.005, 0]} scale={14} far={2.4} blur={2.8} opacity={0.42} resolution={mobile ? 256 : 512} color="#2a2117" frames={Infinity} />;
}

export default function Stage({ active, mobile, parallax }: { active: boolean; mobile: boolean; parallax: boolean }) {
  useEffect(() => {
    ex.loadedAt = now();
  }, []);
  return (
    <Canvas
      flat
      frameloop={active ? "always" : "never"}
      dpr={mobile ? [1, 1.5] : [1, 2]}
      gl={{ antialias: false, stencil: false, powerPreference: "high-performance" }}
      camera={{ fov: 30, near: 0.05, far: 80, position: [0, 0.5, 6] }}
      style={{ position: "absolute", inset: 0 }}
    >
      <color attach="background" args={["#d9d6d0"]} />
      <fog attach="fog" args={["#d9d6d0", 12, 30]} />
      <Lighting />
      <CameraRig parallax={parallax} />
      <Cove />
      <FloorShadow mobile={mobile} />
      <Products />
      <CalloutDriver />
      <EffectComposer multisampling={0} enableNormalPass={false}>
        {mobile ? <></> : <N8AO halfRes aoRadius={0.35} intensity={1.6} distanceFalloff={0.4} quality="medium" color={new THREE.Color("#141210")} />}
        <Bloom mipmapBlur luminanceThreshold={1.1} luminanceSmoothing={0.15} intensity={0.22} />
        <ToneMapping mode={ToneMappingMode.NEUTRAL} />
        <SMAA />
      </EffectComposer>
    </Canvas>
  );
}
