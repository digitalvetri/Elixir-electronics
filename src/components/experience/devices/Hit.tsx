"use client";

import type { ThreeEvent } from "@react-three/fiber";
import type { V3 } from "../parts";

/** An invisible, slightly generous target that makes a device clickable. */
export function Hit({ s, p, onHit, label }: { s: V3; p: V3; onHit: () => void; label: string }) {
  const over = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    document.body.style.cursor = "pointer";
    document.body.dataset.device = label;
  };
  const out = () => {
    document.body.style.cursor = "";
    delete document.body.dataset.device;
  };
  return (
    <mesh
      position={p}
      onPointerOver={over}
      onPointerOut={out}
      onClick={(e) => {
        e.stopPropagation();
        onHit();
      }}
    >
      <boxGeometry args={s} />
      <meshBasicMaterial colorWrite={false} depthWrite={false} transparent opacity={0} />
    </mesh>
  );
}
