import type { NextConfig } from "next";
import { fileURLToPath } from "node:url";

// This site lives inside a larger repository that has its own lockfile and
// middleware. Pin the Turbopack root so the build never looks upward.
const root = fileURLToPath(new URL(".", import.meta.url));

// STATIC_EXPORT=1 writes a plain HTML site to out/ for static hosts and
// preview links. The default build stays a normal Next.js server build.
const staticExport = process.env.STATIC_EXPORT === "1";
// NEXT_BASE_PATH serves the site under a sub-path, e.g. /Elixir-electronics
// on GitHub Pages. Leave it unset for a domain of its own.
const basePath = process.env.NEXT_BASE_PATH || undefined;

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ["three"],
  turbopack: { root },
  // Plain <img> tags need the base path too; expose it to the client bundle.
  env: { NEXT_PUBLIC_BASE_PATH: basePath ?? "" },
  images: { unoptimized: true },
  ...(staticExport ? { output: "export" as const, trailingSlash: true } : {}),
  ...(basePath ? { basePath } : {}),
};

export default nextConfig;
