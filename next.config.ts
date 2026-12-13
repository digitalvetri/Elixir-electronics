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
// Where the site is served, for canonical links, the sitemap and structured data.
// Set NEXT_PUBLIC_SITE_URL to override; on Vercel the production domain is picked up by itself.
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ["three"],
  turbopack: { root },
  // Plain <img> tags need the base path too; expose it to the client bundle.
  env: { NEXT_PUBLIC_BASE_PATH: basePath ?? "", NEXT_PUBLIC_SITE_URL: siteUrl },
  images: { unoptimized: true },
  // Every canonical and sitemap URL ends in a slash, on the static export and on a server host alike.
  trailingSlash: true,
  ...(staticExport ? { output: "export" as const } : {}),
  ...(basePath ? { basePath } : {}),
};

export default nextConfig;
