import type { Metadata } from "next";
import Link from "next/link";
import { DeviceGlyph } from "@/components/site/DeviceGlyph";
import { ProductPhoto } from "@/components/site/ProductPhoto";
import { ProductSearch } from "@/components/site/ProductSearch";
import { Section, SectionHeading } from "@/components/site/Section";
import { categories, products, productsIn } from "@/data/catalog";
import { getMedia } from "@/data/media";
import { installFaq, priceFaq } from "@/data/seo";
import { breadcrumbSchema, FaqList, faqSchema, JsonLd, pageGraph } from "@/components/site/Faq";
import { ogImages, site } from "@/lib/site";

const title = `Security Products in Coimbatore | ${site.name}`;
const description = `${products.length} attendance terminals, access controllers, turnstiles, boom barriers, CCTV cameras, locks and detectors, supplied and installed in Coimbatore.`;
const lead = `${site.name} supplies and installs ${products.length} security products in Coimbatore across ${categories.length} ranges, from attendance terminals and access control to turnstiles, boom barriers, CCTV cameras, locks and inspection equipment. Every product has its own page with a photo and the published specifications.`;
const faqs = [
  { q: "How many products are in the catalogue?", a: `${products.length} products in ${categories.length} ranges. Each has its own page with a photo and the manufacturer's published specifications.` },
  { q: "How do I find a particular model?", a: "Type the model name in the search box at the top of this page, or open its range and pick it from the list." },
  priceFaq,
  installFaq,
];

export const metadata: Metadata = {
  alternates: { canonical: "/products/" },
  title: { absolute: title },
  description,
  openGraph: { title, description, url: "/products/", images: ogImages },
};

export default function ProductsPage() {
  const index = products.map((p) => {
    const c = categories.find((x) => x.slug === p.category);
    return { slug: p.slug, name: p.name, category: p.category, range: c?.short ?? "", words: `${c?.name ?? ""} ${c?.plural ?? ""}` };
  });
  return (
    <>
      <div className="container-x pt-28 sm:pt-32">
        <SectionHeading as="h1" title="Security products in Coimbatore" lead={lead} />
        <ProductSearch items={index} />
      </div>
      <Section className="!pt-14">
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Browse by range</h2>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => {
            const list = productsIn(c.slug);
            const lead = list.find((p) => getMedia(p.slug));
            const media = lead ? getMedia(lead.slug) : undefined;
            return (
              <li key={c.slug}>
                <Link href={`/products/${c.slug}`} className="card group flex h-full flex-col overflow-hidden">
                  {media ? (
                    <ProductPhoto media={media} alt="" className="h-48 rounded-t-lg" sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw" />
                  ) : (
                    <div className="flex h-48 items-center justify-center border-b border-line bg-ink-3 text-mist-2">
                      <DeviceGlyph model={c.model} className="size-16" />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="text-lg font-semibold tracking-tight">{c.name}</h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-mist-2">{c.description}</p>
                    <span className="mt-4 text-sm font-medium text-beacon">
                      {list.length} {list.length === 1 ? "model" : "models"}
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </Section>
      <Section className="wash border-t border-line">
        <FaqList faqs={faqs} title="Questions about our products" />
      </Section>
      <JsonLd
        data={pageGraph("CollectionPage", "/products/", title, description, [
          breadcrumbSchema([["Products", "/products/"]]),
          {
            "@type": "ItemList",
            itemListElement: categories.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, url: `${site.url}/products/${c.slug}/` })),
          },
          faqSchema(faqs),
        ])}
      />
    </>
  );
}
