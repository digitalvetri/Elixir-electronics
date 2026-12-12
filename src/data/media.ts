import manifest from "./product-media.json";

/** Official product media and specifications collected from the supplier sites. */
export interface ProductMedia {
  image: string | null;
  image2?: string | null;
  width?: number;
  height?: number;
  blur?: string;
  sourcePage?: string;
  sourceImage?: string;
  officialName?: string;
  substitute?: boolean;
  specs?: Record<string, string>;
  features?: string[];
  description?: string;
  datasheets?: string[];
  notes?: string;
}

const media = manifest as unknown as Record<string, ProductMedia>;

export function getMedia(slug: string): ProductMedia | undefined {
  const m = media[slug];
  return m && m.image ? m : undefined;
}

/** Prefix a public asset path with the deployment base path (GitHub Pages serves under a sub-folder). */
export function assetPath(path: string) {
  return `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
}

/** Keep only spec rows that are short enough to read in a table. */
export function tidySpecs(specs: Record<string, string> | undefined, max = 18): [string, string][] {
  if (!specs) return [];
  return Object.entries(specs)
    .map(([k, v]) => [k.trim(), v.replace(/;\s*/g, ", ").replace(/\s+/g, " ").trim()] as [string, string])
    .filter(([k, v]) => k && v && v.length <= 160)
    .slice(0, max);
}
