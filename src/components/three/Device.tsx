"use client";

import type { DeviceModel } from "@/data/catalog";
import { BoomBarrier } from "./devices/BoomBarrier";
import { BulletCamera, DomeCamera } from "./devices/Cameras";
import { Controller } from "./devices/Controller";
import { FaceTerminal } from "./devices/FaceTerminal";
import { FingerprintTerminal } from "./devices/FingerprintTerminal";
import { FlapBarrier } from "./devices/FlapBarrier";
import { MetalDetector, XrayScanner } from "./devices/Inspection";
import { SmartLock } from "./devices/SmartLock";
import { SoftwareScreen } from "./devices/SoftwareScreen";
import { TripodTurnstile } from "./devices/TripodTurnstile";

/**
 * Renders one device model, normalised so each sits on y=0 and fits roughly
 * inside a 2-unit box for the product viewer.
 */
export function Device({ model, animate = true }: { model: DeviceModel; animate?: boolean }) {
  switch (model) {
    case "face-terminal":
      return (
        <group position={[0, 1, 0]}>
          <FaceTerminal animate={animate} />
        </group>
      );
    case "fingerprint-terminal":
      return (
        <group position={[0, 0.6, 0]}>
          <FingerprintTerminal animate={animate} />
        </group>
      );
    case "controller":
      return (
        <group position={[0, 0.65, 0]}>
          <Controller animate={animate} />
        </group>
      );
    case "flap-barrier":
      return (
        <group position={[0, 0, 0]} scale={1.1}>
          <FlapBarrier animate={animate} />
        </group>
      );
    case "tripod-turnstile":
      return (
        <group position={[-0.2, 0, 0]} scale={1.2}>
          <TripodTurnstile animate={animate} />
        </group>
      );
    case "boom-barrier":
      return (
        <group position={[-1.3, 0, 0]} scale={1}>
          <BoomBarrier animate={animate} armLength={2.6} />
        </group>
      );
    case "dome-camera":
      return (
        <group position={[0, 0.2, 0]} scale={1.8}>
          <DomeCamera animate={animate} />
        </group>
      );
    case "bullet-camera":
      return (
        <group position={[0, 0.4, 0]} scale={1.6}>
          <BulletCamera />
        </group>
      );
    case "smart-lock":
      return (
        <group position={[-0.2, 0.9, 0]} scale={0.9}>
          <SmartLock animate={animate} />
        </group>
      );
    case "metal-detector":
      return (
        <group position={[0, 0, 0]} scale={0.85}>
          <MetalDetector animate={animate} />
        </group>
      );
    case "xray-scanner":
      return (
        <group position={[0, 0, 0]} scale={0.9}>
          <XrayScanner animate={animate} />
        </group>
      );
    case "software":
      return (
        <group position={[0, 0.1, 0]} scale={0.95}>
          <SoftwareScreen />
        </group>
      );
  }
}
