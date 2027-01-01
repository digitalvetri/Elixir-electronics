/**
 * A small index of every product (slug, name, range) for the parts of the site
 * that run in the browser: the menu, the quote list and the WhatsApp message.
 * Generated from the catalogue; regenerate it whenever products change.
 */
import index from "./catalog.index.json";
import type { CategorySlug } from "./ranges";

export type IndexEntry = { slug: string; name: string; category: CategorySlug };

const entries = (index as [string, string, string][]).map(([slug, name, category]) => ({ slug, name, category: category as CategorySlug }));
const bySlug = new Map(entries.map((e) => [e.slug, e]));

export const productIndex: IndexEntry[] = entries;
export const findProduct = (slug: string) => bySlug.get(slug);
export const countIn = (category: CategorySlug) => entries.filter((e) => e.category === category).length;
