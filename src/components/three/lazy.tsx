"use client";

import dynamic from "next/dynamic";

/** Client-only entry points so three.js never lands in the server bundle or the first paint. */
export const LazyProductViewer = dynamic(() => import("./ProductViewer").then((m) => m.ProductViewer), { ssr: false });
