import type { NextConfig } from "next";
import { fileURLToPath } from "node:url";

// This site lives inside a larger repository that has its own lockfile and
// middleware. Pin the Turbopack root so the build never looks upward.
const root = fileURLToPath(new URL(".", import.meta.url));

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ["three"],
  turbopack: { root },
};

export default nextConfig;
