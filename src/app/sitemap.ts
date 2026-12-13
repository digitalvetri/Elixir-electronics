import type { MetadataRoute } from "next";

import { categories, products, solutions } from "@/data/catalog";
import { site } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const base = site.url;
  return [
    { url: `${base}/`, lastModified: now, priority: 1 },
    ...["/experience", "/products", "/solutions", "/services", "/about", "/contact"].map((p) => ({ url: `${base}${p}/`, lastModified: now, priority: 0.8 })),
    ...categories.map((c) => ({ url: `${base}/products/${c.slug}/`, lastModified: now, priority: 0.7 })),
    ...products.map((p) => ({ url: `${base}/products/${p.category}/${p.slug}/`, lastModified: now, priority: 0.6 })),
    ...solutions.map((s) => ({ url: `${base}/solutions/${s.slug}/`, lastModified: now, priority: 0.7 })),
  ];
}
