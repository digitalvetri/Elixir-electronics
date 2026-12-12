"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { timeline } from "../journey";
import type { Mats } from "../materials";
import { B, Cyl, R, type V3 } from "../parts";
import { markShadows, refs } from "../refs";
import { journey, manual, manualCurves, now, trigger } from "../state";
import { sound } from "../sound";
import { Hit } from "./Hit";

/** A small camera for a CCTV feed, looking along local +x. */
function FeedCam({ id, fov = 62 }: { id: string; fov?: number }) {
  const cam = useMemo(() => {
    const c = new THREE.PerspectiveCamera(fov, 16 / 9, 0.05, 40);
    c.rotation.set(0, -Math.PI / 2, 0);
    return c;
  }, [fov]);
  useEffect(() => {
    refs.feeds.set(id, cam);
    return () => {
      refs.feeds.delete(id);
    };
  }, [id, cam]);
  return <primitive object={cam} position={[0.05, 0, 0]} />;
}

/** Lens with a coated front element and an IR ring. */
function Lens({ m, r = 0.022, len = 0.03 }: { m: Mats; r?: number; len?: number }) {
  return (
    <group rotation={[0, 0, -Math.PI / 2]}>
      <Cyl m={m.charcoal} rt={r} h={len} p={[0, len / 2, 0]} seg={20} />
      <Cyl m={m.screenOff} rt={r * 0.72} h={0.002} p={[0, len + 0.001, 0]} seg={20} shadow={false} />
    </group>
  );
}

/**
 * Wall-mounted PTZ dome on the workspace pier. Pan turns the whole lower
 * body; tilt turns the camera module inside the smoked dome.
 */
export function Ptz({ m, p }: { m: Mats; p: V3 }) {
  const pan = useRef<THREE.Group>(null);
  const tilt = useRef<THREE.Group>(null);
  const last = useRef(0);
  useFrame(() => {
    const t = timeline.ptz(journey.p);
    const extra = manualCurves.ptz(now() - manual.ptz);
    const a = t.pan + extra;
    if (pan.current) pan.current.rotation.y = -a;
    if (tilt.current) tilt.current.rotation.z = -t.tilt;
    if (Math.abs(a - last.current) > 1e-4) markShadows();
    last.current = a;
  });
  return (
    <group position={p}>
      {/* wall plate and gooseneck arm, from the wall face (local x = 0) */}
      <R m={m.ivory} s={[0.02, 0.2, 0.14]} p={[0.01, 0.0, 0]} radius={0.006} />
      <R m={m.ivory} s={[0.2, 0.06, 0.07]} p={[0.11, 0.02, 0]} radius={0.02} />
      <R m={m.ivory} s={[0.08, 0.1, 0.08]} p={[0.25, -0.01, 0]} radius={0.03} />
      <group position={[0.25, -0.07, 0]}>
        {/* fixed top housing */}
        <Cyl m={m.ivory} rt={0.1} rb={0.11} h={0.06} p={[0, -0.03, 0]} seg={40} />
        <group ref={pan}>
          {/* rotating skirt with a seam so the turn is visible */}
          <Cyl m={m.ivory} rt={0.11} rb={0.105} h={0.05} p={[0, -0.085, 0]} seg={40} />
          <B m={m.charcoal} s={[0.02, 0.03, 0.004]} p={[0.1, -0.085, 0.03]} shadow={false} />
          <mesh position={[0, -0.11, 0]} material={m.dome}>
            <sphereGeometry args={[0.095, 40, 20, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
          </mesh>
          <group ref={tilt} position={[0, -0.14, 0]}>
            <R m={m.charcoal} s={[0.07, 0.06, 0.07]} p={[0, 0, 0]} radius={0.02} />
            <group position={[0.035, 0, 0]}>
              <Lens m={m} />
            </group>
            <group position={[0.07, 0, 0]}>
              <FeedCam id="ptz" fov={58} />
            </group>
          </group>
        </group>
      </group>
      <Hit
        s={[0.5, 0.45, 0.4]}
        p={[0.25, -0.1, 0]}
        label="PTZ camera: run a patrol"
        onHit={() => {
          if (trigger("ptz")) sound.play("servo");
        }}
      />
    </group>
  );
}

/** Fixed bullet camera on the sign pier, covering the entrance. */
export function Bullet({ m, p, yaw, pitch }: { m: Mats; p: V3; yaw: number; pitch: number }) {
  return (
    <group position={p}>
      <R m={m.ivory} s={[0.12, 0.12, 0.02]} p={[0, 0, 0.01]} radius={0.006} />
      <R m={m.ivory} s={[0.04, 0.04, 0.12]} p={[0, 0, 0.07]} radius={0.012} />
      <group position={[0, 0, 0.14]} rotation={[0, yaw, pitch]}>
        <R m={m.ivory} s={[0.22, 0.075, 0.075]} p={[0.06, 0, 0]} radius={0.03} />
        <R m={m.ivory} s={[0.26, 0.008, 0.095]} p={[0.07, 0.045, 0]} radius={0.003} />
        <group position={[0.17, 0, 0]}>
          <Lens m={m} r={0.026} len={0.005} />
        </group>
        <group position={[0.18, 0, 0]}>
          <FeedCam id="entrance" fov={70} />
        </group>
      </group>
    </group>
  );
}

/** Compact ceiling mini dome; its feed looks down and along local +x. */
export function MiniDome({ m, p, yaw, pitch, id }: { m: Mats; p: V3; yaw: number; pitch: number; id: string }) {
  return (
    <group position={p}>
      <Cyl m={m.ivory} rt={0.055} rb={0.06} h={0.03} p={[0, -0.015, 0]} seg={32} />
      <mesh position={[0, -0.03, 0]} material={m.dome}>
        <sphereGeometry args={[0.045, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
      </mesh>
      <group position={[0, -0.05, 0]} rotation={[0, yaw, -pitch]}>
        <FeedCam id={id} fov={78} />
      </group>
    </group>
  );
}

/** Keep the PTZ servo sound in step with the scripted patrol. */
export function usePtzSounds() {
  const prev = useRef(journey.p);
  useFrame(() => {
    const a = prev.current;
    const b = journey.p;
    prev.current = b;
    if (b <= a) return;
    for (const x of [0.275, 0.316, 0.355]) if (a < x && b >= x) sound.play("servo");
  });
}
