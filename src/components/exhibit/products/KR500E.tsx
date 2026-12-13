"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { coil, materials, rbox, rrect, slab, wordmark } from "../kit";
import { anchor, chapterT, crossed, isCurrent } from "../rig";
import { sound } from "../sound";
import { ex, manual, now, oneShot } from "../state";
import { explode, range, smooth } from "../timeline";

/**
 * eSSL KR500E, 116 × 75 × 17.3 mm (1.16 × 0.75 × 0.173 units): dimpled black
 * body, two recessed pads with light bars, a centre indicator and the eSSL
 * mark, laid out from the maker's photograph. Shown with an ISO-size
 * proximity card (85.6 × 54 mm) drawn see-through so its coil and chip show.
 */

const W = 0.75;
const H = 1.16;
const D = 0.173;
const FRONT = D / 2;
const RANGE = 1.0; // 10 cm
const CARD_FAR = 3.1;
const CARD_NEAR = 0.36;

export function KR500E({ index }: { index: number }) {
  const m = materials();
  const cover = useRef<THREE.Group>(null);
  const back = useRef<THREE.Group>(null);
  const card = useRef<THREE.Group>(null);
  const rings = useRef<THREE.Group>(null);
  const boundary = useRef<THREE.LineLoop>(null);
  const pulses = useRef<THREE.Group>(null);
  const dots = useRef<THREE.Group>(null);
  const prev = useRef(0);
  const lastManual = useRef(-1);

  const mats = useMemo(
    () => ({
      bar: new THREE.MeshStandardMaterial({ color: "#100808", emissive: new THREE.Color("#ff3b2f"), emissiveIntensity: 1.4 }),
      ring: new THREE.LineBasicMaterial({ color: "#8a6a48", transparent: true, opacity: 0 }),
      boundary: new THREE.LineDashedMaterial({ color: "#6e5136", dashSize: 0.06, gapSize: 0.04, transparent: true, opacity: 0 }),
      cardCoil: new THREE.MeshStandardMaterial({ color: "#b5714a", metalness: 1, roughness: 0.3, emissive: new THREE.Color("#ffb35c"), emissiveIntensity: 0 }),
      dot: new THREE.MeshBasicMaterial({ color: "#ffcf8a", transparent: true, opacity: 0, toneMapped: false }),
      pulse: new THREE.MeshBasicMaterial({ color: "#ffcf8a", transparent: true, opacity: 0, toneMapped: false }),
    }),
    [],
  );
  const green = useMemo(() => new THREE.Color("#33e07f"), []);
  const red = useMemo(() => new THREE.Color("#ff3b2f"), []);

  const ringGeo = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const s = new THREE.Shape();
    const w = 0.62;
    const h = 0.92;
    const r = 0.12;
    s.moveTo(-w / 2 + r, -h / 2);
    s.lineTo(w / 2 - r, -h / 2);
    s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
    s.lineTo(w / 2, h / 2 - r);
    s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
    s.lineTo(-w / 2 + r, h / 2);
    s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
    s.lineTo(-w / 2, -h / 2 + r);
    s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    s.getPoints(16).forEach((p) => pts.push(new THREE.Vector3(p.x, p.y, 0)));
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, []);

  const cableGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.42, -0.07),
      new THREE.Vector3(0, -0.5, -0.2),
      new THREE.Vector3(0.05, -0.85, -0.3),
      new THREE.Vector3(0.12, -1.25, -0.22),
    ]);
    return { curve, geo: new THREE.TubeGeometry(curve, 48, 0.022, 12, false) };
  }, []);

  const logo = useMemo(() => wordmark("essl-kr", "eSSL", "italic 700 120px Georgia, 'Times New Roman', serif", "#5b5e63", 512, 160), []);

  useFrame(() => {
    const t = chapterT(index);
    const current = isCurrent(index);
    const e = explode(t);
    if (cover.current) cover.current.position.z = e * 0.55;
    if (back.current) back.current.position.z = -e * 0.28;

    // card approach: scripted on scroll, or presented by the visitor
    const mm = current ? oneShot(manual.card, 2.8) : -1;
    let approach: number;
    let read: number;
    if (mm >= 0) {
      approach = smooth(mm, 0, 0.32) * (1 - smooth(mm, 0.8, 1));
      read = range(mm, 0.42, 0.44) * (1 - range(mm, 0.9, 0.95));
      if (lastManual.current < 0.42 && mm >= 0.42) sound.play("verify");
      lastManual.current = mm;
    } else {
      lastManual.current = -1;
      approach = smooth(t, 0.545, 0.63) * (1 - smooth(t, 0.8, 0.835));
      read = range(t, 0.69, 0.695) * (1 - range(t, 0.8, 0.81));
      if (current && crossed(prev.current, t, 0.69)) sound.play("verify");
    }
    const cardZ = THREE.MathUtils.lerp(CARD_FAR, CARD_NEAR, approach);
    const showCard = current && (approach > 0.001 || (t > 0.52 && t < 0.84));
    if (card.current) {
      card.current.visible = showCard;
      card.current.position.set(0.0, 0.12, cardZ);
    }
    const inField = cardZ < RANGE ? 1 : 0;
    const powered = inField * smooth(RANGE - cardZ, 0, 0.25);
    mats.cardCoil.emissiveIntensity = powered * 1.6;

    // the 125 kHz field and the 10 cm boundary
    const fieldOn = current ? smooth(t, 0.515, 0.55) * (1 - smooth(t, 0.83, 0.86)) : 0;
    const field = Math.max(fieldOn, mm >= 0 ? 1 : 0);
    mats.boundary.opacity = field * 0.8;
    if (boundary.current) boundary.current.visible = field > 0.01;
    if (rings.current) {
      rings.current.visible = field > 0.01;
      const clock = ex.reduced ? 0.5 : now() * 0.35;
      rings.current.children.forEach((r, k) => {
        const u = (clock + k / 3) % 1;
        r.position.z = FRONT + 0.05 + u * (RANGE - 0.05);
        const s = 1 + u * 0.18;
        r.scale.set(s, s, 1);
        ((r as THREE.Line).material as THREE.LineBasicMaterial).opacity = field * (1 - u) * 0.7;
      });
    }
    // the card answers: ID bits travel back to the reader
    if (dots.current) {
      const answering = powered * (1 - read * 0.6);
      dots.current.visible = answering > 0.01 && current;
      mats.dot.opacity = answering;
      dots.current.children.forEach((d, k) => {
        const u = ((ex.reduced ? 0.5 : now() * 1.6) + k / 5) % 1;
        d.position.set(0, 0.12, cardZ - u * (cardZ - FRONT));
      });
    }
    // after a read: green light, beep, and the Wiegand code leaving down the cable
    mats.bar.emissive.copy(red).lerp(green, read);
    mats.bar.emissiveIntensity = 1.2 + read * 1.4;
    const sending = current ? (mm >= 0 ? range(mm, 0.44, 0.75) : range(t, 0.7, 0.78)) : 0;
    if (pulses.current) {
      pulses.current.visible = sending > 0 && sending < 1;
      mats.pulse.opacity = sending > 0 && sending < 1 ? 1 : 0;
      pulses.current.children.forEach((p, k) => {
        const u = THREE.MathUtils.clamp(sending * 1.4 - k * 0.1, 0, 1);
        cableGeo.curve.getPointAt(u, p.position);
      });
    }
    prev.current = t;
  });

  return (
    <group>
      {/* front cover: dimpled shell, recessed pads, light bars, mark */}
      <group ref={cover}>
        <mesh geometry={rbox(W, H, 0.12, 0.05)} material={m.dimpled} position={[0, 0, FRONT - 0.06]} castShadow />
        {[0.24, -0.28].map((y, k) => (
          <group key={y} position={[0, y, FRONT + 0.0005]}>
            <mesh geometry={rrect(0.58, 0.46, 0.07)}>
              <meshPhysicalMaterial color="#0b0c0e" roughness={0.22} clearcoat={0.6} clearcoatRoughness={0.15} />
            </mesh>
            {[0, 1].map((j) => (
              <mesh key={j} geometry={rrect(j ? 0.22 : 0.3, 0.026, 0.013)} position={[0, (k ? 0.15 : -0.05) - j * 0.08, 0.002]} material={mats.bar} />
            ))}
          </group>
        ))}
        <mesh geometry={rrect(0.06, 0.022, 0.011)} position={[0, -0.01, FRONT + 0.002]} material={mats.bar} />
        <mesh position={[0, -0.41, FRONT + 0.003]}>
          <planeGeometry args={[0.3, 0.094]} />
          <meshStandardMaterial map={logo} transparent roughness={0.5} depthWrite={false} />
        </mesh>
        <object3D ref={anchor("kr-cover")} position={[-0.36, 0.45, FRONT]} />
        <object3D ref={anchor("kr-led")} position={[0.15, 0.19, FRONT]} />
      </group>

      {/* inside: board and antenna coil */}
      <mesh geometry={slab(0.62, 1.02, 0.016, 0.04)} material={m.pcb} position={[0, 0, -0.005]} />
      <mesh geometry={coil("kr-coil", 0.52, 0.42, 0.08, 6, 0.0, 0.007)} material={m.copper} position={[0, 0.24, 0.006]}>
        <object3D ref={anchor("kr-coil")} position={[0.26, 0.1, 0]} />
      </mesh>
      {[
        [-0.12, -0.25, 0.12, 0.08],
        [0.14, -0.22, 0.08, 0.08],
        [0.0, -0.4, 0.2, 0.06],
      ].map(([x, y, w, h], k) => (
        <mesh key={k} geometry={rbox(w!, h!, 0.03, 0.006)} material={m.satinBlack} position={[x!, y!, 0.016]} />
      ))}

      {/* back plate and cable */}
      <group ref={back}>
        <mesh geometry={rbox(W - 0.03, H - 0.03, 0.05, 0.02)} material={m.satinBlack} position={[0, 0, -FRONT + 0.025]} />
        <mesh geometry={cableGeo.geo} material={m.cable}>
          <object3D ref={anchor("kr-cable")} position={[0.05, -0.85, -0.3]} />
        </mesh>
        {["#b8352c", "#151515", "#2f8a4e", "#e8e6e0"].map((c, k) => (
          <mesh key={c} position={[0.12 + (k - 1.5) * 0.018, -1.27, -0.22]}>
            <cylinderGeometry args={[0.007, 0.007, 0.05, 8]} />
            <meshStandardMaterial color={c} roughness={0.5} />
          </mesh>
        ))}
        <group ref={pulses} visible={false}>
          {[0, 1, 2, 3].map((k) => (
            <mesh key={k} material={mats.pulse}>
              <sphereGeometry args={[0.03, 12, 12]} />
            </mesh>
          ))}
        </group>
      </group>

      {/* the 125 kHz field and its 10 cm reach (explanatory) */}
      <group ref={rings} visible={false}>
        {[0, 1, 2].map((k) => (
          <lineLoop key={k} geometry={ringGeo} position={[0, 0.12, FRONT]}>
            <lineBasicMaterial color="#8a6a48" transparent opacity={0} />
          </lineLoop>
        ))}
      </group>
      <lineLoop
        ref={(l) => {
          boundary.current = l;
          l?.computeLineDistances();
        }}
        geometry={ringGeo}
        material={mats.boundary}
        position={[0, 0.12, RANGE]}
        scale={[1.18, 1.18, 1]}
        visible={false}
      >
        <object3D ref={anchor("kr-range")} position={[0.37, 0.4, 0]} />
      </lineLoop>
      <group ref={dots} visible={false}>
        {[0, 1, 2, 3, 4].map((k) => (
          <mesh key={k} material={mats.dot}>
            <sphereGeometry args={[0.018, 10, 10]} />
          </mesh>
        ))}
      </group>

      {/* proximity card, see-through so its coil and chip show */}
      <group ref={card} visible={false}>
        <mesh geometry={slab(0.856, 0.54, 0.008, 0.032)} material={m.card} renderOrder={3} />
        <mesh geometry={coil("card-coil", 0.74, 0.44, 0.05, 5, 0, 0.004)} material={mats.cardCoil} />
        <mesh geometry={rbox(0.06, 0.05, 0.01, 0.004)} material={m.satinBlack} position={[0.26, -0.12, 0]}>
          <object3D ref={anchor("kr-chip")} />
        </mesh>
      </group>
    </group>
  );
}
