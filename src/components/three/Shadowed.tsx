"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import * as THREE from "three";

/**
 * Switches on shadow casting and receiving for every mesh underneath, so
 * device components stay declarative. Emissive indicator meshes are left
 * alone because tiny LEDs casting shadows only add noise.
 */
export function Shadowed({ children, receive = true, ...props }: { children: ReactNode; receive?: boolean } & React.ComponentProps<"group">) {
  const ref = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    ref.current?.traverse((o) => {
      if (!(o as THREE.Mesh).isMesh) return;
      const m = o as THREE.Mesh;
      const mat = m.material as THREE.MeshStandardMaterial;
      const emissive = mat && "emissive" in mat && mat.emissiveIntensity > 0.8 && mat.emissive.getHex() !== 0;
      m.castShadow = !emissive && m.userData.noShadow !== true;
      m.receiveShadow = receive;
    });
  });
  return (
    <group ref={ref} {...props}>
      {children}
    </group>
  );
}
