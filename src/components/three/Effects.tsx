"use client";

import { Bloom, EffectComposer, N8AO, SMAA, Vignette } from "@react-three/postprocessing";
import { useThree } from "@react-three/fiber";
import { useMemo } from "react";

/**
 * Post-processing stack: ambient occlusion grounds objects in their contact
 * shadows, a high-threshold bloom lets only real light sources (LEDs, screens,
 * beacons) glow, SMAA replaces MSAA and a light vignette draws the eye in.
 * Ambient occlusion is skipped on low-powered devices.
 */
export function Effects({ ao = true, bloom = 0.55, vignette = 0.3 }: { ao?: boolean; bloom?: number; vignette?: number }) {
  const gl = useThree((s) => s.gl);
  const lowPower = useMemo(() => {
    if (typeof navigator === "undefined") return false;
    const cores = navigator.hardwareConcurrency ?? 8;
    const mobile = /Android|iPhone|iPad|Mobi/i.test(navigator.userAgent);
    const ctx = gl.getContext();
    const dbg = ctx.getExtension("WEBGL_debug_renderer_info");
    const renderer = dbg ? String(ctx.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : "";
    return mobile || cores <= 4 || /SwiftShader|llvmpipe|Software/i.test(renderer);
  }, [gl]);
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      {ao && !lowPower ? (
        <N8AO aoRadius={0.6} intensity={2.2} distanceFalloff={0.8} quality="medium" halfRes />
      ) : (
        <></>
      )}
      <Bloom luminanceThreshold={1.2} luminanceSmoothing={0.2} intensity={bloom} mipmapBlur radius={0.6} />
      <SMAA />
      <Vignette eskil={false} offset={0.2} darkness={vignette} />
    </EffectComposer>
  );
}
