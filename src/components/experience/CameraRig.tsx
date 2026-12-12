"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";
import { beatAt, beatHolds, cameraAt } from "./journey";
import { journey } from "./state";

/**
 * Places the camera on the journey path for the current progress. A small
 * pointer parallax (fine pointers only) makes the space feel inhabited
 * without moving the shot.
 */
export function CameraRig({ parallax }: { parallax: boolean }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const pose = useMemo(() => ({ pos: new THREE.Vector3(), target: new THREE.Vector3(), fov: 36 }), []);
  const look = useMemo(() => ({ x: 0, y: 0 }), []);
  const side = useMemo(() => new THREE.Vector3(), []);
  useFrame((state, dt) => {
    const p = journey.reduced ? beatHolds[beatAt(journey.p)]! : journey.p;
    cameraAt(p, size.width / Math.max(1, size.height), pose);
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
    if (Math.abs(camera.fov - pose.fov) > 1e-3) {
      camera.fov = pose.fov;
      camera.updateProjectionMatrix();
    }
  }, -1);
  return null;
}
