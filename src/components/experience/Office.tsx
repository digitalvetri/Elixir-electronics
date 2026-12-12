"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { Building } from "./Building";
import { Ptz, Bullet, MiniDome, usePtzSounds } from "./devices/Cameras";
import { Reader, SecureDoor, useAccessSounds } from "./devices/Access";
import { FireSystem, useFireSounds } from "./devices/Fire";
import { MonitoringRoom } from "./devices/Monitoring";
import { DeskCluster, Lobby, MeetingRoom, Pantry } from "./furniture";
import { useMaterials } from "./materials";
import { Network } from "./Network";
import { StaticMerge } from "./StaticMerge";
import { Labels } from "./Labels";
import { journey, now } from "./state";

/** Bronze lettering on the sign pier, drawn once into a texture. */
function Sign() {
  const mat = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 160;
    const g = c.getContext("2d")!;
    g.fillStyle = "#ffffff";
    g.font = "600 92px system-ui, -apple-system, Segoe UI, sans-serif";
    g.textBaseline = "middle";
    g.textAlign = "center";
    g.fillText("Elixir Electronics", 512, 84);
    const alpha = new THREE.CanvasTexture(c);
    return new THREE.MeshStandardMaterial({ color: "#a57d4f", metalness: 0.9, roughness: 0.38, alphaMap: alpha, transparent: true, alphaTest: 0.4, envMapIntensity: 1.2 });
  }, []);
  return (
    <group position={[2.3, 1.95, 5.225]}>
      <mesh material={mat} position={[0, 0, 0.012]} castShadow>
        <planeGeometry args={[1.2, 0.1875]} />
      </mesh>
    </group>
  );
}

export function Office({ mobile }: { mobile: boolean }) {
  const m = useMaterials(mobile ? 4 : 8);
  usePtzSounds();
  useAccessSounds();
  useFireSounds();
  // start the opening camera move once everything is on screen
  // (?still keeps the first frame, used to render the poster)
  useEffect(() => {
    if (!window.location.search.includes("still")) journey.loadedAt = now();
  }, []);
  return (
    <group>
      <StaticMerge>
        <Building m={m} />
        <DeskCluster m={m} p={[-4.3, 0, 2.95]} />
        <DeskCluster m={m} p={[-0.9, 0, 2.95]} />
        <MeetingRoom m={m} />
        <Pantry m={m} />
        <Lobby m={m} />
      </StaticMerge>
      <Sign />
      <Ptz m={m} p={[-7.0, 2.5, 0.9]} />
      <Bullet m={m} p={[2.88, 2.62, 5.22]} yaw={-1.05} pitch={-0.42} />
      <MiniDome m={m} p={[1.6, 2.7, -1.4]} yaw={2.03} pitch={0.42} id="pantry" />
      <Reader m={m} p={[2.05, 1.3, 3.75]} />
      <SecureDoor m={m} hinge={[2, 0, 2.55]} />
      <FireSystem m={m} />
      <MonitoringRoom m={m} mobile={mobile} />
      <Network />
      <Labels />
    </group>
  );
}
