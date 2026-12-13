"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { lathe, materials, meshAlpha, rbox } from "../kit";
import { anchor, beamMaterial, chapterT, crossed, fx, isCurrent } from "../rig";
import { sound } from "../sound";
import { Follow, ex, manual, now } from "../state";
import { range, smooth } from "../timeline";

/**
 * An unbranded photoelectric smoke detector, drawn to explain the principle:
 * a light-tight optical chamber with an IR LED and a light sensor set at an
 * angle, so only light scattered by smoke reaches the sensor. Illustrative
 * proportions, about 100 mm across; not a specific product.
 */

const PARTICLES = 140;
const LED_A = (210 * Math.PI) / 180;
const PD_A = (330 * Math.PI) / 180;
const RIM = 0.24;
const CH_Y = 0.03;

export function SmokeDetector({ index }: { index: number }) {
  const m = materials();
  const cover = useRef<THREE.Group>(null);
  const lid = useRef<THREE.Mesh>(null);
  const beam = useRef<THREE.Mesh>(null);
  const scatter = useRef<THREE.LineSegments>(null);
  const smokeMesh = useRef<THREE.InstancedMesh>(null);
  const prev = useRef(0);
  const density = useMemo(() => new Follow(0), []);
  const alarmOn = useRef(false);

  const geo = useMemo(() => {
    const base = lathe("sd-base", [
      [0.0, -0.27],
      [0.47, -0.27],
      [0.5, -0.255],
      [0.5, -0.215],
      [0.485, -0.2],
    ]);
    const body = lathe("sd-body", [
      [0.485, -0.2],
      [0.49, -0.12],
      [0.47, -0.06],
      [0.36, -0.05],
    ]);
    const cap = lathe("sd-cap", [
      [0.47, 0.13],
      [0.465, 0.16],
      [0.43, 0.2],
      [0.33, 0.235],
      [0.0, 0.25],
    ]);
    // reversed so the top faces up
    cap.scale(1, 1, 1);
    const ring = lathe("sd-ring", [
      [0.47, -0.06],
      [0.475, -0.045],
      [0.47, -0.035],
    ]);
    const beamG = new THREE.CylinderGeometry(0.018, 0.04, RIM * 2, 16, 1, true);
    beamG.rotateZ(Math.PI / 2);
    beamG.translate(RIM, 0, 0);
    const meshG = new THREE.CylinderGeometry(0.31, 0.31, 0.15, 64, 1, true);
    return { base, body, cap, ring, beamG, meshG };
  }, []);

  const mats = useMemo(() => {
    const alpha = meshAlpha();
    alpha.wrapS = alpha.wrapT = THREE.RepeatWrapping;
    alpha.repeat.set(14, 2);
    const beamMat = beamMaterial("#ffd8b0", 0.9);
    beamMat.uniforms.uLen!.value = RIM * 2.2;
    return {
      mesh: new THREE.MeshStandardMaterial({ color: "#8d8f93", metalness: 0.6, roughness: 0.4, alphaMap: alpha, transparent: true, side: THREE.DoubleSide, depthWrite: false }),
      led: new THREE.MeshStandardMaterial({ color: "#2a120c", emissive: new THREE.Color("#ffb070"), emissiveIntensity: 0 }),
      pd: new THREE.MeshPhysicalMaterial({ color: "#1c2333", roughness: 0.1, clearcoat: 1, emissive: new THREE.Color("#ffcf8a"), emissiveIntensity: 0 }),
      indicator: new THREE.MeshStandardMaterial({ color: "#2a0a08", emissive: new THREE.Color("#ff3322"), emissiveIntensity: 0 }),
      scatter: new THREE.LineBasicMaterial({ color: "#ffd9a6", transparent: true, opacity: 0 }),
      smoke: new THREE.MeshStandardMaterial({ color: "#c9c4bc", roughness: 1, transparent: true, opacity: 0.75, depthWrite: false }),
      beam: beamMat,
    };
  }, []);

  // each particle drifts in through the side, then swirls in the chamber
  const seeds = useMemo(() => {
    const out: { a: number; y: number; sp: number; ph: number; th: number }[] = [];
    let s = 9;
    const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < PARTICLES; i++) out.push({ a: r() * Math.PI * 2, y: CH_Y - 0.06 + r() * 0.12, sp: 0.4 + r() * 0.6, ph: r(), th: r() });
    return out;
  }, []);
  const scatterGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(8 * 6), 3));
    return g;
  }, []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const pdPos = useMemo(() => new THREE.Vector3(Math.cos(PD_A) * RIM, CH_Y, Math.sin(PD_A) * RIM), []);

  useFrame((_, dt) => {
    const t = chapterT(index);
    const current = isCurrent(index);
    const open = smooth(t, 0.305, 0.37) * (1 - smooth(t, 0.84, 0.88));
    // for the top-down principle shots the cover and lid move up and out of the way
    const away = smooth(t, 0.47, 0.53) * (1 - smooth(t, 0.82, 0.86));
    if (cover.current) {
      cover.current.position.set(0, open * 0.62 + away * 1.6, -away * 2.2);
      cover.current.visible = away < 0.92;
    }
    if (lid.current) {
      lid.current.position.set(0, CH_Y + 0.09 + open * 0.38 + away * 1.2, -away * 1.9);
      lid.current.visible = away < 0.92;
    }

    const principle = current ? smooth(t, 0.5, 0.53) * (1 - smooth(t, 0.84, 0.87)) : 0;
    mats.led.emissiveIntensity = principle * 2.5;
    mats.beam.uniforms.uAlpha!.value = principle;
    if (beam.current) beam.current.visible = principle > 0.01;

    const ds = smooth(t, 0.69, 0.75) * (1 - smooth(t, 0.83, 0.86));
    const d = density.step(current && manual.smoke ? 1 : ds, dt, ex.reduced ? 30 : 1.4);
    const signal = d * principle + (manual.smoke && current ? d : 0) * (1 - principle);
    if (current) fx.signal = signal;
    const alarm = signal > 0.55;
    if (current && alarm && !alarmOn.current) sound.play("alarm");
    alarmOn.current = current && alarm;
    if (current) fx.alarm = alarm ? 1 : 0;
    mats.indicator.emissiveIntensity = alarm ? (Math.sin(now() * 9) > 0 ? 3 : 0.2) : 0;
    mats.pd.emissiveIntensity = signal * 1.4;

    // smoke particles
    const sm = smokeMesh.current;
    if (sm) {
      sm.visible = d > 0.01 && current;
      const clock = ex.reduced ? 2 : now();
      let n = 0;
      seeds.forEach((p) => {
        if (p.th > d) return;
        const u = (clock * 0.08 * p.sp + p.ph) % 1;
        const rad = THREE.MathUtils.lerp(0.62, 0.05 + p.ph * 0.18, smooth(u, 0, 0.5));
        const a = p.a + u * 2.2;
        dummy.position.set(Math.cos(a) * rad, p.y + Math.sin(u * 9 + p.ph * 6) * 0.015, Math.sin(a) * rad);
        const fade = range(u, 0, 0.12) * (1 - range(u, 0.85, 1));
        dummy.scale.setScalar(0.4 + fade * 0.8);
        dummy.updateMatrix();
        sm.setMatrixAt(n++, dummy.matrix);
      });
      sm.count = n;
      sm.instanceMatrix.needsUpdate = true;
    }

    // light scattered from particles in the beam towards the sensor
    if (scatter.current) {
      scatter.current.visible = signal > 0.02 && principle > 0.01;
      mats.scatter.opacity = Math.min(1, signal * 1.4);
      const arr = (scatter.current.geometry.attributes.position as THREE.BufferAttribute).array as Float32Array;
      const clock = ex.reduced ? 1 : now();
      for (let k = 0; k < 8; k++) {
        // points along the beam near the middle of the chamber, each sending light to the sensor
        const u = 0.3 + ((k * 0.05 + clock * 0.04) % 0.4);
        const f = 1 - 2 * u;
        arr.set([Math.cos(LED_A) * RIM * f, CH_Y + Math.sin(k * 2.1 + clock) * 0.01, Math.sin(LED_A) * RIM * f, pdPos.x, pdPos.y, pdPos.z], k * 6);
      }
      scatter.current.geometry.attributes.position!.needsUpdate = true;
    }
    if (current && crossed(prev.current, t, 0.505) && sound.enabled) sound.play("tap");
    prev.current = t;
  });

  const vanes = useMemo(() => Array.from({ length: 18 }, (_, k) => (k / 18) * Math.PI * 2), []);

  return (
    <group>
      <mesh geometry={geo.base} material={m.whiteAbs} castShadow>
        <object3D ref={anchor("sm-base")} position={[-0.5, -0.24, 0.1]} />
      </mesh>
      <mesh geometry={geo.body} material={m.whiteAbs} />
      <mesh position={[0, -0.05, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.whiteAbs}>
        <ringGeometry args={[0.32, 0.37, 64]} />
      </mesh>

      {/* optical chamber: black base, labyrinth vanes, insect mesh, LED and light sensor */}
      <mesh position={[0, CH_Y - 0.075, 0]} material={m.matteBlack}>
        <cylinderGeometry args={[0.32, 0.33, 0.02, 64]} />
      </mesh>
      {vanes.map((a) => (
        <mesh
          key={a}
          geometry={rbox(0.11, 0.15, 0.014, 0.004)}
          material={m.matteBlack}
          position={[Math.cos(a) * 0.27, CH_Y, Math.sin(a) * 0.27]}
          rotation={[0, -a + 0.9, 0]}
        />
      ))}
      <mesh geometry={geo.meshG} material={mats.mesh} position={[0, CH_Y, 0]} renderOrder={2}>
        <object3D ref={anchor("sm-chamber")} position={[0.3, 0.02, 0.06]} />
      </mesh>
      <group position={[Math.cos(LED_A) * RIM, CH_Y, Math.sin(LED_A) * RIM]} rotation={[0, -LED_A + Math.PI, 0]}>
        <mesh geometry={rbox(0.08, 0.07, 0.07, 0.01)} material={m.satinBlack} />
        <mesh position={[0.045, 0, 0]} material={mats.led}>
          <sphereGeometry args={[0.02, 16, 16]} />
        </mesh>
        <object3D ref={anchor("sm-led")} />
      </group>
      <group position={[pdPos.x, pdPos.y, pdPos.z]} rotation={[0, -PD_A + Math.PI, 0]}>
        <mesh geometry={rbox(0.08, 0.07, 0.07, 0.01)} material={m.satinBlack} />
        <mesh position={[0.045, 0, 0]} material={mats.pd}>
          <boxGeometry args={[0.012, 0.035, 0.035]} />
        </mesh>
        <object3D ref={anchor("sm-pd")} />
      </group>
      {/* beam from the LED across the chamber into the black vanes */}
      <mesh ref={beam} geometry={geo.beamG} material={mats.beam} position={[Math.cos(LED_A) * RIM, CH_Y, Math.sin(LED_A) * RIM]} rotation={[0, -LED_A + Math.PI, 0]} visible={false} renderOrder={2} />
      <lineSegments ref={scatter} geometry={scatterGeo} material={mats.scatter} visible={false} />
      <instancedMesh ref={smokeMesh} args={[undefined, undefined, PARTICLES]} material={mats.smoke} visible={false} renderOrder={4}>
        <sphereGeometry args={[0.014, 8, 8]} />
      </instancedMesh>
      {/* chamber lid */}
      <mesh ref={lid} position={[0, CH_Y + 0.09, 0]} material={m.matteBlack}>
        <cylinderGeometry args={[0.33, 0.33, 0.02, 64]} />
      </mesh>

      {/* cover: smoke slots all round and a top cap with the indicator */}
      <group ref={cover}>
        <mesh geometry={geo.ring} material={m.whiteAbs} />
        {Array.from({ length: 30 }, (_, k) => {
          const a = (k / 30) * Math.PI * 2;
          return <mesh key={k} geometry={rbox(0.045, 0.19, 0.04, 0.01)} material={m.whiteAbs} position={[Math.cos(a) * 0.455, 0.04, Math.sin(a) * 0.455]} rotation={[0, -a, 0]} />;
        })}
        <mesh geometry={geo.cap} material={m.whiteAbs} castShadow />
        <mesh position={[0.3, 0.226, 0.1]} material={mats.indicator}>
          <sphereGeometry args={[0.02, 16, 16]} />
        </mesh>
        <object3D ref={anchor("sm-cover")} position={[-0.46, 0.1, 0.12]} />
      </group>
    </group>
  );
}
