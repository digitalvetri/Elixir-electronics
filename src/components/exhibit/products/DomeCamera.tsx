"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { lathe, materials, rbox, wordmark } from "../kit";
import { anchor, beamMaterial, chapterT, crossed, fx, isCurrent, labelText } from "../rig";
import { sound } from "../sound";
import { Follow, ex, manual } from "../state";
import { explode, smooth } from "../timeline";

/**
 * ZKTeco DL-854N28B-E3, Ø102 × 93.3 mm, modelled ceiling-side up as in the
 * maker's photograph: white shroud, smoked dome, and inside a lens ball with a
 * motorised lens and four IR LEDs. 1 unit = 100 mm.
 */

const TILT = 0.6; // lens points forward and down
const LENS_FRONT = new THREE.Vector3(0, -0.12 - 0.29 * Math.sin(TILT), 0.29 * Math.cos(TILT));
const FAN_R = 3.1;
const SEG = 40;
const deg = (d: number) => (d * Math.PI) / 180;

export function DomeCamera({ index }: { index: number }) {
  const m = materials();
  const base = useRef<THREE.Group>(null);
  const shroud = useRef<THREE.Group>(null);
  const bubble = useRef<THREE.Mesh>(null);
  const board = useRef<THREE.Group>(null);
  const zoomEl = useRef<THREE.Group>(null);
  const fan = useRef<THREE.Mesh>(null);
  const fanEdges = useRef<THREE.LineSegments>(null);
  const fovAnchor = useRef<THREE.Object3D>(null);
  const beam = useRef<THREE.Mesh>(null);
  const prev = useRef(0);
  const zoom = useMemo(() => new Follow(0), []);
  const night = useMemo(() => new Follow(0), []);

  const geo = useMemo(() => {
    // shroud profile, bottom lip to top shoulder (normals face outwards)
    const shroudG = lathe("dome-shroud", [
      [0.452, 0.02],
      [0.47, 0.022],
      [0.492, 0.034],
      [0.506, 0.065],
      [0.512, 0.12],
      [0.511, 0.34],
      [0.5, 0.39],
      [0.478, 0.428],
      [0.45, 0.448],
      [0.42, 0.455],
    ]);
    const trimG = lathe("dome-trim", [
      [0.43, -0.012],
      [0.448, -0.004],
      [0.452, 0.02],
    ]);
    const baseG = lathe("dome-base", [
      [0.0, 0.468],
      [0.4, 0.468],
      [0.418, 0.46],
      [0.423, 0.445],
    ]).clone();
    // lathe from axis outwards faces down; flip so the top reads as a lid
    baseG.scale(1, 1, 1);
    const bubbleG = new THREE.SphereGeometry(0.44, 96, 48, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
    const logoG = new THREE.CylinderGeometry(0.5135, 0.5135, 0.075, 48, 1, true, -0.38, 0.76);
    // explanatory field-of-view fan: a flat sector whose vertices follow the zoom
    const fanG = new THREE.BufferGeometry();
    fanG.setAttribute("position", new THREE.BufferAttribute(new Float32Array((SEG + 2) * 3), 3));
    const idx: number[] = [];
    for (let i = 0; i < SEG; i++) idx.push(0, i + 1, i + 2);
    fanG.setIndex(idx);
    const edgeG = new THREE.BufferGeometry();
    edgeG.setAttribute("position", new THREE.BufferAttribute(new Float32Array(4 * 3), 3));
    const beamG = new THREE.ConeGeometry(1.25, 3.2, 48, 1, true);
    beamG.translate(0, -1.6, 0);
    beamG.rotateX(-Math.PI / 2); // apex at the lens, opening along +z
    return { shroudG, trimG, baseG, bubbleG, logoG, fanG, edgeG, beamG };
  }, []);

  const fanMat = useMemo(() => {
    const mat = beamMaterial("#9b7448", 0.55);
    mat.uniforms.uLen!.value = FAN_R;
    return mat;
  }, []);
  const edgeMat = useMemo(() => new THREE.LineBasicMaterial({ color: "#7d5d3b", transparent: true, opacity: 0 }), []);
  const beamMat = useMemo(() => {
    const mat = beamMaterial("#f3d9c4", 0.22);
    mat.uniforms.uLen!.value = 3.2;
    return mat;
  }, []);
  const irMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2a0c0a", roughness: 0.15, emissive: new THREE.Color("#ff3a22"), emissiveIntensity: 0 }), []);
  const logo = useMemo(() => wordmark("zkteco", "ZKTeco", "italic 700 84px Arial, Helvetica, sans-serif", "#202326", 512, 128), []);

  useFrame((_, dt) => {
    const t = chapterT(index);
    const current = isCurrent(index);
    const e = explode(t);
    if (base.current) base.current.position.y = e * 0.5;
    if (shroud.current) shroud.current.position.y = e * 0.27;
    if (bubble.current) bubble.current.position.y = -0.02 - e * 0.42;
    if (board.current) board.current.position.z = -0.02 - e * 0.5;

    // zoom: scripted on scroll, or held by the visitor's toggle
    const zs = smooth(t, 0.575, 0.615) * (1 - smooth(t, 0.64, 0.665));
    const z = zoom.step(current && manual.zoom ? 1 : zs, dt, ex.reduced ? 30 : 3);
    if (zoomEl.current) zoomEl.current.position.z = z * 0.04;
    const fovDeg = THREE.MathUtils.lerp(93.5, 29.8, z);
    const fanOn = current ? smooth(t, 0.515, 0.55) * (1 - smooth(t, 0.655, 0.672)) : 0;
    const half = deg(fovDeg) / 2;
    if (fan.current && fanEdges.current) {
      fan.current.visible = fanEdges.current.visible = fanOn > 0.001;
      fanMat.uniforms.uAlpha!.value = fanOn;
      edgeMat.opacity = fanOn * 0.75;
      const pa = (fan.current.geometry.attributes.position as THREE.BufferAttribute).array as Float32Array;
      pa[0] = pa[1] = pa[2] = 0;
      for (let i = 0; i <= SEG; i++) {
        const a = -half + (2 * half * i) / SEG;
        pa[(i + 1) * 3] = Math.sin(a) * FAN_R;
        pa[(i + 1) * 3 + 1] = 0;
        pa[(i + 1) * 3 + 2] = Math.cos(a) * FAN_R;
      }
      fan.current.geometry.attributes.position!.needsUpdate = true;
      fan.current.geometry.computeBoundingSphere();
      const ea = (fanEdges.current.geometry.attributes.position as THREE.BufferAttribute).array as Float32Array;
      ea.set([0, 0, 0, Math.sin(-half) * FAN_R, 0, Math.cos(-half) * FAN_R, 0, 0, 0, Math.sin(half) * FAN_R, 0, Math.cos(half) * FAN_R]);
      fanEdges.current.geometry.attributes.position!.needsUpdate = true;
      fovAnchor.current?.position.set(Math.sin(-half) * FAN_R * 0.82, 0, Math.cos(-half) * FAN_R * 0.82);
    }
    const label = z > 0.5 ? "Zoomed in: 29.8°" : "Wide: 93.5°";
    if (labelText.get("dome-fov") !== label) labelText.set("dome-fov", label);

    // night: the studio dims and the four IR LEDs light the scene
    const ns = smooth(t, 0.69, 0.73) * (1 - smooth(t, 0.83, 0.86));
    const n = night.step(current && manual.night ? 1 : ns, dt, ex.reduced ? 30 : 2.5);
    irMat.emissiveIntensity = n * 2.4;
    if (beam.current) {
      beam.current.visible = n > 0.01;
      beamMat.uniforms.uAlpha!.value = n;
    }
    if (current) fx.dim = Math.max(fx.dim, n * 0.82);

    if (current && sound.enabled) {
      if (crossed(prev.current, t, 0.58) || crossed(prev.current, t, 0.645)) sound.play("servo");
      if (crossed(prev.current, t, 0.7)) sound.play("tap");
    }
    prev.current = t;
  });

  // the cable leaves the base and bends away behind the camera, as it would run along a ceiling
  const cableG = useMemo(
    () =>
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.16, 0.44, -0.1),
          new THREE.Vector3(0.16, 0.53, -0.12),
          new THREE.Vector3(0.16, 0.57, -0.3),
          new THREE.Vector3(0.16, 0.58, -1.4),
        ]),
        40,
        0.028,
        12,
      ),
    [],
  );
  return (
    <group>
      {/* mounting base (the ceiling side) */}
      <group ref={base}>
        <mesh geometry={geo.baseG} material={m.whiteCoat} castShadow />
        <mesh position={[0, 0.468, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.4, 64]} />
          <primitive object={m.whiteCoat} attach="material" />
        </mesh>
        {[0, 1, 2].map((k) => (
          <mesh key={k} position={[Math.sin((k * Math.PI * 2) / 3) * 0.3, 0.469, Math.cos((k * Math.PI * 2) / 3) * 0.3]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.022, 24]} />
            <primitive object={m.matteBlack} attach="material" />
          </mesh>
        ))}
        {/* PoE cable leaving through the base */}
        <mesh geometry={cableG} material={m.cable} />
      </group>

      {/* shroud with printed logo and black trim */}
      <group ref={shroud}>
        <mesh geometry={geo.shroudG} material={m.whiteCoat} castShadow ref={anchor("dome-shroud-a")} />
        <mesh geometry={geo.trimG} material={m.satinBlack} />
        <mesh geometry={geo.logoG} position={[0, 0.3, 0]}>
          <meshStandardMaterial map={logo} transparent roughness={0.4} depthWrite={false} />
        </mesh>
        <object3D ref={anchor("dome-shroud")} position={[-0.42, 0.25, 0.3]} />
      </group>

      {/* lens ball: motorised lens, IR LEDs, image sensor board */}
      <group position={[0, -0.12, 0]} rotation={[TILT, 0, 0]}>
        <mesh material={m.satinBlack}>
          <sphereGeometry args={[0.245, 64, 32]} />
        </mesh>
        <mesh material={m.matteBlack} position={[0, 0, 0.215]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.2, 0.2, 0.03, 64]} />
        </mesh>
        <mesh material={m.satinBlack} position={[0, 0, 0.24]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.1, 0.11, 0.08, 48]} />
        </mesh>
        <group ref={zoomEl}>
          <mesh material={m.chrome} position={[0, 0, 0.278]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.083, 0.006, 12, 64]} />
          </mesh>
          <mesh material={m.lensGlass} position={[0, 0, 0.215]}>
            <sphereGeometry args={[0.11, 48, 24, 0, Math.PI * 2, 0, 0.72]} />
          </mesh>
          <object3D ref={anchor("dome-lens")} position={[0.02, 0.0, 0.29]} />
        </group>
        {[45, 135, 225, 315].map((a, k) => (
          <mesh key={a} material={irMat} position={[Math.cos(deg(a)) * 0.158, Math.sin(deg(a)) * 0.158, 0.232]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.026, 0.026, 0.02, 24]} />
            {k === 0 && <object3D ref={anchor("dome-ir")} />}
          </mesh>
        ))}
        <group ref={board}>
          <mesh geometry={rbox(0.26, 0.26, 0.02, 0.012)} material={m.pcb} />
          <mesh position={[0, 0, 0.014]} geometry={rbox(0.1, 0.085, 0.012, 0.004)} material={m.gold} />
          <mesh position={[0, 0, 0.021]}>
            <planeGeometry args={[0.07, 0.056]} />
            <meshPhysicalMaterial color="#1b1f2b" roughness={0.08} metalness={0.3} iridescence={0.6} />
          </mesh>
          <object3D ref={anchor("dome-sensor")} position={[0.05, 0, 0.02]} />
        </group>
        {/* explanatory overlays: field of view and infrared reach */}
        <mesh ref={beam} geometry={geo.beamG} material={beamMat} position={[0, 0, 0.29]} visible={false} renderOrder={2}>
          <object3D ref={anchor("dome-range")} position={[0.2, 0.9, 2.6]} />
        </mesh>
      </group>
      <group position={[LENS_FRONT.x, LENS_FRONT.y, LENS_FRONT.z]}>
        <mesh ref={fan} geometry={geo.fanG} material={fanMat} visible={false} renderOrder={2} />
        <lineSegments ref={fanEdges} geometry={geo.edgeG} material={edgeMat} visible={false} />
        <object3D ref={fovAnchor}>
          <object3D ref={anchor("dome-fov")} />
        </object3D>
      </group>

      {/* smoked polycarbonate dome, drawn last so the lens shows through */}
      <mesh ref={bubble} geometry={geo.bubbleG} material={m.smoked} position={[0, -0.02, 0]} renderOrder={3}>
        <object3D ref={anchor("dome-bubble")} position={[-0.3, -0.26, 0.2]} />
      </mesh>
    </group>
  );
}
