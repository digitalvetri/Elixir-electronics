import type { NextConfig } from "next";
import { fileURLToPath } from "node:url";

// This site lives inside a larger repository that has its own lockfile and
// middleware. Pin the Turbopack root so the build never looks upward.
const root = fileURLToPath(new URL(".", import.meta.url));

// STATIC_EXPORT=1 writes a plain HTML site to out/ for static hosts and
// preview links. The default build stays a normal Next.js server build.
const staticExport = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ["three"],
  turbopack: { root },
  ...(staticExport ? { output: "export" as const, trailingSlash: true } : {}),
};

export default nextConfig;
