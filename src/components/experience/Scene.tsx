"use client";

import { Environment } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Bloom, EffectComposer, N8AO, SMAA, ToneMapping } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { assetPath } from "@/data/media";
import { CameraRig } from "./CameraRig";
import { Office } from "./Office";
import { cameraAt } from "./journey";
import { markShadows, refs } from "./refs";
import { journey } from "./state";

const IVORY = "#e6e1d7";

/** Shadows are re-rendered only on frames where something that casts one moved. */
function ShadowGate() {
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    gl.shadowMap.autoUpdate = false;
    refs.shadowsDirty = true;
  }, [gl]);
  useFrame(() => {
    if (refs.shadowsDirty) {
      gl.shadowMap.needsUpdate = true;
      refs.shadowsDirty = false;
    }
  }, -2);
  return null;
}

/**
 * Late-morning sun. Its shadow camera follows the shot: tight around close-ups
 * for crisp, fine shadows, wide for the overview.
 */
function Sun({ mobile }: { mobile: boolean }) {
  const size = mobile ? 1024 : 2048;
  const light = useRef<THREE.DirectionalLight>(null);
  const dir = useMemo(() => new THREE.Vector3(10, 15, 8).normalize(), []);
  const pose = useMemo(() => ({ pos: new THREE.Vector3(), target: new THREE.Vector3(), fov: 36 }), []);
  const focus = useMemo(() => new THREE.Vector3(), []);
  const origin = useMemo(() => new THREE.Vector3(), []);
  const want = useMemo(() => new THREE.Vector3(), []);
  const lastHalf = useRef(0);
  useFrame(() => {
    const l = light.current;
    if (!l) return;
    cameraAt(journey.p, 1.6, pose);
    const d = pose.pos.distanceTo(pose.target);
    const half = THREE.MathUtils.clamp(d * 0.75, 2.5, 12);
    // overview shots frame the whole office; close-ups centre on what is looked at
    focus.copy(pose.target).lerp(origin, THREE.MathUtils.smoothstep(half, 6, 11));
    const snap = half / (size / 2);
    focus.x = Math.round(focus.x / snap) * snap;
    focus.z = Math.round(focus.z / snap) * snap;
    want.copy(focus).addScaledVector(dir, 28);
    if (!l.position.equals(want) || Math.abs(half - lastHalf.current) > 1e-3) {
      l.position.copy(want);
      l.target.position.copy(focus);
      l.target.updateMatrixWorld();
      const c = l.shadow.camera;
      c.left = -half;
      c.right = half;
      c.top = half;
      c.bottom = -half;
      c.updateProjectionMatrix();
      lastHalf.current = half;
      markShadows();
    }
  }, -3);
  return (
    <directionalLight
      ref={light}
      position={[10, 15, 8]}
      intensity={2.2}
      color="#fff0dc"
      castShadow
      shadow-mapSize={[size, size]}
      shadow-bias={-0.0002}
      shadow-normalBias={0.015}
      shadow-camera-near={2}
      shadow-camera-far={60}
    />
  );
}

export default function Scene({ active, mobile, parallax }: { active: boolean; mobile: boolean; parallax: boolean }) {
  return (
    <Canvas
      flat
      shadows="soft"
      frameloop={active ? "always" : "never"}
      dpr={mobile ? [1, 1.5] : [1, 1.75]}
      gl={{ antialias: false, stencil: false, powerPreference: "high-performance" }}
      camera={{ fov: 36, near: 0.05, far: 140, position: [4, 1.6, 19] }}
      style={{ position: "absolute", inset: 0 }}
      aria-hidden
    >
      <color attach="background" args={[IVORY]} />
      <fog attach="fog" args={[IVORY, 34, 95]} />
      <ShadowGate />
      <CameraRig parallax={parallax} />
      <Sun mobile={mobile} />
      <hemisphereLight args={["#f3efe6", "#bdb3a2", 0.25]} />
      <Suspense fallback={null}>
        <Environment files={assetPath("/experience/env/apartment.exr")} environmentIntensity={0.85} />
        <Office mobile={mobile} />
      </Suspense>
      <EffectComposer multisampling={0} enableNormalPass={false}>
        {mobile ? <></> : <N8AO halfRes aoRadius={0.55} intensity={1.8} distanceFalloff={0.6} quality="medium" color={new THREE.Color("#1a1714")} />}
        <Bloom mipmapBlur luminanceThreshold={1.05} luminanceSmoothing={0.2} intensity={0.35} />
        <ToneMapping mode={ToneMappingMode.NEUTRAL} />
        <SMAA />
      </EffectComposer>
    </Canvas>
  );
}
