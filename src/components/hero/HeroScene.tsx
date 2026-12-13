"use client";

import { Environment, Lightformer, RoundedBox } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { hs } from "./state";

const TEAL = "#2ba3b5";
const DEEP = "#0e5b6b";

/** Materials for a white outdoor housing with dark optics. */
function useMats() {
  return useMemo(
    () => ({
      shell: new THREE.MeshPhysicalMaterial({ color: "#f1f4f4", roughness: 0.34, metalness: 0, clearcoat: 0.7, clearcoatRoughness: 0.22 }),
      shellShade: new THREE.MeshPhysicalMaterial({ color: "#e2e8e9", roughness: 0.42, clearcoat: 0.4, side: THREE.DoubleSide }),
      metal: new THREE.MeshStandardMaterial({ color: "#c9d1d3", roughness: 0.32, metalness: 0.85 }),
      plastic: new THREE.MeshStandardMaterial({ color: "#1d2629", roughness: 0.55, metalness: 0.1 }),
      faceGlass: new THREE.MeshPhysicalMaterial({ color: "#0a1418", roughness: 0.08, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.03 }),
      lensGlass: new THREE.MeshPhysicalMaterial({
        color: "#123f48",
        roughness: 0.04,
        metalness: 0.3,
        clearcoat: 1,
        clearcoatRoughness: 0.02,
        iridescence: 0.6,
        iridescenceIOR: 1.6,
        emissive: new THREE.Color(DEEP),
        emissiveIntensity: 0.25,
      }),
      ir: new THREE.MeshStandardMaterial({ color: "#2c3436", roughness: 0.25, metalness: 0.3 }),
      glow: new THREE.MeshBasicMaterial({ color: TEAL, toneMapped: false }),
    }),
    [],
  );
}

/** Soft teal beam out of the lens. Normal blending, so it reads on a light page. */
function ScanBeam() {
  const beam = useRef<THREE.Mesh>(null);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms: { uTime: { value: 0 }, uI: { value: 0 }, uColor: { value: new THREE.Color(TEAL) } },
        vertexShader: /* glsl */ `
          varying vec2 vUv; varying vec3 vN; varying vec3 vV;
          void main() {
            vUv = uv;
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vV = -mv.xyz; vN = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: /* glsl */ `
          uniform float uTime; uniform float uI; uniform vec3 uColor;
          varying vec2 vUv; varying vec3 vN; varying vec3 vV;
          void main() {
            float along = smoothstep(0.0, 0.9, vUv.y) * smoothstep(1.0, 0.94, vUv.y);
            float edge = pow(abs(dot(normalize(vN), normalize(vV))), 1.6);
            float lines = 0.86 + 0.14 * sin(vUv.y * 48.0 - uTime * 6.0);
            gl_FragColor = vec4(uColor, along * edge * lines * uI * 0.32);
          }`,
      }),
    [],
  );
  const geo = useMemo(() => {
    const L = 9;
    const g = new THREE.ConeGeometry(2.4, L, 48, 1, true);
    g.translate(0, -L / 2, 0);
    g.rotateX(-Math.PI / 2);
    return g;
  }, []);
  useFrame((s) => {
    const sm = beam.current?.material as THREE.ShaderMaterial | undefined;
    if (!sm) return;
    const u = sm.uniforms as { uTime: { value: number }; uI: { value: number } };
    u.uTime.value = s.clock.elapsedTime;
    u.uI.value = hs.scan;
  });
  return <mesh ref={beam} geometry={geo} material={mat} position-z={0.2} renderOrder={2} />;
}

/** Wall-mounted outdoor bullet camera. Lens points along +Z of the head. */
function BulletCamera() {
  const m = useMats();
  const root = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const barrel = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  const led = useRef<THREE.MeshBasicMaterial>(null);
  const { camera, size } = useThree();
  const tmp = useMemo(
    () => ({ ndc: new THREE.Vector3(), dir: new THREE.Vector3(), aim: new THREE.Vector3(), q: new THREE.Quaternion(), q0: new THREE.Quaternion(), pos: new THREE.Vector3() }),
    [],
  );

  useFrame((s, dt) => {
    const r = root.current;
    const h = head.current;
    if (!r || !h) return;
    const cam = camera as THREE.PerspectiveCamera;
    // Visible size of the z=0 plane, so the camera sits right on desktop and top-centre on phones
    const vh = 2 * cam.position.z * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const vw = vh * (size.width / size.height);
    const portrait = size.width < size.height;
    const restX = portrait ? vw * 0.12 : vw * 0.24;
    const restY = portrait ? vh * 0.27 : vh * 0.05;
    const scale = portrait ? Math.min(0.8, vw / 4.4) : Math.min(1.15, vw / 6.2);
    const e = hs.enter;
    r.scale.setScalar(scale);
    r.position.x = THREE.MathUtils.lerp(restX + vw * 0.75, restX, e);
    r.position.y = restY + hs.scroll * vh * 0.35 + (hs.reduced ? 0 : Math.sin(s.clock.elapsedTime * 1.3) * 0.02 * e);

    // Aim: ray from the viewer through the focus brackets, met on a plane in front of the camera
    tmp.ndc.set(hs.aimX * 2 - 1, -(hs.aimY * 2 - 1), 0.5).unproject(cam);
    tmp.dir.copy(tmp.ndc).sub(cam.position).normalize();
    const d = (1.8 - cam.position.z) / tmp.dir.z;
    tmp.aim.copy(cam.position).addScaledVector(tmp.dir, d);
    tmp.q0.copy(h.quaternion);
    h.lookAt(tmp.aim);
    tmp.q.copy(h.quaternion);
    h.quaternion.copy(tmp.q0).slerp(tmp.q, 1 - Math.exp(-dt * (hs.reduced ? 30 : 5)));

    if (barrel.current) barrel.current.position.z = 0.74 + hs.lens * 0.09;
    if (ring.current) ring.current.rotation.z = hs.ring;
    if (led.current) led.current.color.set(Math.sin(s.clock.elapsedTime * 4) > 0 ? TEAL : "#cfe8ec");
  });

  const ir = useMemo(() => Array.from({ length: 10 }, (_, i) => (i / 10) * Math.PI * 2), []);
  return (
    <group ref={root}>
      {/* Wall plate and arm, reaching off to the right edge */}
      <group position={[1.55, 0.05, -0.55]}>
        <RoundedBox args={[0.12, 0.9, 0.7]} radius={0.04} material={m.shell} />
        {[-0.3, 0.3].flatMap((y) => [-0.24, 0.24].map((z) => <mesh key={`${y}${z}`} position={[-0.065, y, z]} rotation-z={Math.PI / 2} material={m.metal}>
          <cylinderGeometry args={[0.03, 0.03, 0.02, 12]} />
        </mesh>))}
      </group>
      <mesh position={[0.85, -0.22, -0.32]} rotation={[0.35, 0, Math.PI / 2 - 0.32]} material={m.shell}>
        <cylinderGeometry args={[0.08, 0.1, 1.45, 24]} />
      </mesh>
      <mesh position={[0.12, -0.45, -0.08]} material={m.shell}>
        <sphereGeometry args={[0.12, 24, 24]} />
      </mesh>
      <mesh position={[0.12, -0.28, -0.08]} material={m.shell}>
        <cylinderGeometry args={[0.07, 0.09, 0.3, 20]} />
      </mesh>

      {/* Pan/tilt head */}
      <group ref={head} position={[0.12, -0.08, -0.08]}>
        <group position={[0, 0.34, -0.1]}>
          {/* Housing */}
          <mesh rotation-x={Math.PI / 2} material={m.shell}>
            <cylinderGeometry args={[0.36, 0.38, 1.5, 48]} />
          </mesh>
          <mesh position-z={-0.78} rotation-x={Math.PI / 2} material={m.shellShade}>
            <cylinderGeometry args={[0.34, 0.37, 0.08, 48]} />
          </mesh>
          {/* Sunshield over the top */}
          <mesh position={[0, 0.05, 0.12]} rotation-x={Math.PI / 2} material={m.shellShade}>
            <cylinderGeometry args={[0.43, 0.43, 1.72, 48, 1, true, -Math.PI * 0.46, Math.PI * 0.92]} />
          </mesh>
          {/* Teal status strip and blinking LED */}
          <mesh position={[-0.366, 0.02, 0.2]} material={m.glow}>
            <boxGeometry args={[0.012, 0.03, 0.7]} />
          </mesh>
          <mesh position={[-0.25, 0.27, 0.7]}>
            <sphereGeometry args={[0.022, 12, 12]} />
            <meshBasicMaterial ref={led} color={TEAL} toneMapped={false} />
          </mesh>
          {/* Front: bezel, glass, IR ring */}
          <mesh position-z={0.75} material={m.plastic}>
            <torusGeometry args={[0.345, 0.04, 16, 48]} />
          </mesh>
          <mesh position-z={0.745} material={m.faceGlass}>
            <circleGeometry args={[0.34, 48]} />
          </mesh>
          {ir.map((a) => (
            <mesh key={a} position={[Math.cos(a) * 0.25, Math.sin(a) * 0.25, 0.75]} rotation-x={Math.PI / 2} material={m.ir}>
              <cylinderGeometry args={[0.022, 0.022, 0.015, 12]} />
            </mesh>
          ))}
          {/* Lens barrel moves when it focuses */}
          <group ref={barrel} position-z={0.74}>
            <mesh rotation-x={Math.PI / 2} position-z={-0.02} material={m.plastic}>
              <cylinderGeometry args={[0.13, 0.14, 0.1, 32]} />
            </mesh>
            <mesh ref={ring} position-z={0.03} material={m.glow}>
              <torusGeometry args={[0.12, 0.007, 8, 48]} />
            </mesh>
            <mesh rotation-x={Math.PI / 2} position-z={0.0} material={m.lensGlass}>
              <sphereGeometry args={[0.11, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.42]} />
            </mesh>
            <ScanBeam />
          </group>
        </group>
      </group>
    </group>
  );
}

export default function HeroScene({ active }: { active: boolean }) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, 2]}
      gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
      camera={{ fov: 30, near: 0.1, far: 50, position: [0, 0, 7] }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.NeutralToneMapping;
        gl.setClearColor(0x000000, 0);
      }}
      style={{ position: "absolute", inset: 0 }}
    >
      <hemisphereLight args={["#ffffff", "#cfe8ec", 1.1]} />
      <directionalLight position={[-4, -2, 5]} intensity={0.6} />
      <directionalLight position={[3, 5, 6]} intensity={1.6} />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3} color="#ffffff" position={[0, 6, 2]} rotation-x={Math.PI / 2} scale={[10, 4, 1]} />
        <Lightformer form="rect" intensity={2} color="#eaf6f8" position={[-6, 1, 2]} rotation-y={Math.PI / 2} scale={[8, 4, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#9ed8e0" position={[6, 0, -2]} rotation-y={-Math.PI / 2} scale={[6, 3, 1]} />
        <Lightformer form="ring" intensity={1.5} color="#ffffff" position={[2, 2, 7]} scale={2} />
      </Environment>
      <BulletCamera />
    </Canvas>
  );
}
