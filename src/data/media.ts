import manifest from "./product-media.json";

/** Product photos and published specifications, keyed by product slug. */
export interface ProductMedia {
  image: string | null;
  image2?: string | null;
  width?: number;
  height?: number;
  specs?: Record<string, string>;
  features?: string[];
  description?: string;
}

const media = manifest as unknown as Record<string, ProductMedia>;

export function getMedia(slug: string): ProductMedia | undefined {
  const m = media[slug];
  return m && m.image ? m : undefined;
}

export { assetPath } from "@/lib/asset";

/** Keep only spec rows that are short enough to read in a table. */
export function tidySpecs(specs: Record<string, string> | undefined, max = 18): [string, string][] {
  if (!specs) return [];
  return Object.entries(specs)
    .map(([k, v]) => [k.trim(), v.replace(/;\s*/g, ", ").replace(/\s+/g, " ").trim()] as [string, string])
    .filter(([k, v]) => k && v && v.length <= 160)
    .slice(0, max);
}
