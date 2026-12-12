"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { beatAt, beatHolds, cameraAt, smoother } from "./journey";
import { journey, now } from "./state";

const INTRO = 3.2; // seconds

/**
 * Places the camera on the journey path for the current progress.
 *
 * - Framing: captions sit bottom-left (bottom on phones), so the picture's
 *   centre is shifted right (up on phones) with a view offset, keeping each
 *   subject clear of the text without changing the path itself.
 * - Opening: once the scene has loaded, the camera settles onto the first
 *   pose from slightly further out.
 * - Life: a very slow drift, and a small pointer parallax on fine pointers.
 */
export function CameraRig({ parallax }: { parallax: boolean }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const pose = useMemo(() => ({ pos: new THREE.Vector3(), target: new THREE.Vector3(), fov: 36 }), []);
  const look = useMemo(() => ({ x: 0, y: 0 }), []);
  const side = useMemo(() => new THREE.Vector3(), []);
  const back = useMemo(() => new THREE.Vector3(), []);
  const offsetKey = useRef("");

  useFrame((state, dt) => {
    const W = size.width;
    const H = Math.max(1, size.height);
    const p = journey.reduced ? beatHolds[beatAt(journey.p)]! : journey.p;
    cameraAt(p, W / H, pose);

    // opening move, only from the top of the journey
    if (!journey.reduced && journey.loadedAt > 0) {
      const t = smoother(Math.min(1, (now() - journey.loadedAt) / INTRO));
      const k = (1 - t) * (1 - Math.min(1, p / 0.04));
      if (k > 0) {
        back.subVectors(pose.pos, pose.target).normalize();
        pose.pos.addScaledVector(back, 7 * k).y += 1.6 * k;
      }
    } else if (!journey.reduced && journey.loadedAt < 0 && p < 0.04) {
      back.subVectors(pose.pos, pose.target).normalize();
      pose.pos.addScaledVector(back, 7).y += 1.6;
    }

    if (!journey.reduced) {
      const t = state.clock.elapsedTime;
      const d = pose.pos.distanceTo(pose.target);
      const a = Math.min(0.05, d * 0.004);
      pose.pos.x += Math.sin(t * 0.21) * a;
      pose.pos.y += Math.sin(t * 0.17 + 1.3) * a * 0.6;
    }
    if (parallax) {
      const k = 1 - Math.exp(-dt * 3);
      look.x += (state.pointer.x - look.x) * k;
      look.y += (state.pointer.y - look.y) * k;
      const d = pose.pos.distanceTo(pose.target);
      const amt = Math.min(0.12, d * 0.012);
      side.subVectors(pose.target, pose.pos).cross(camera.up).normalize();
      pose.pos.addScaledVector(side, look.x * amt).addScaledVector(camera.up, look.y * amt * 0.6);
    }
    camera.position.copy(pose.pos);
    camera.lookAt(pose.target);

    // keep subjects clear of the captions
    const dx = W >= 1024 ? Math.round(W * 0.08) : W >= 640 ? Math.round(W * 0.05) : 0;
    const dy = W < 640 ? Math.round(H * 0.1) : 0;
    const key = `${W}|${H}|${dx}|${dy}`;
    let dirty = Math.abs(camera.fov - pose.fov) > 1e-3;
    camera.fov = pose.fov;
    if (key !== offsetKey.current) {
      offsetKey.current = key;
      if (dx || dy) camera.setViewOffset(W, H, -dx, dy, W, H);
      else camera.clearViewOffset();
      dirty = true;
    }
    if (dirty) camera.updateProjectionMatrix();
  }, -1);
  return null;
}
