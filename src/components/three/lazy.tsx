"use client";

import dynamic from "next/dynamic";

/** Client-only entry points so three.js never lands in the server bundle or the first paint. */
export const LazyHeroScene = dynamic(() => import("./HeroScene").then((m) => m.HeroScene), { ssr: false });
export const LazyProductViewer = dynamic(() => import("./ProductViewer").then((m) => m.ProductViewer), { ssr: false });
export const LazyBuildingScene = dynamic(() => import("./BuildingScene").then((m) => m.BuildingScene), { ssr: false });
