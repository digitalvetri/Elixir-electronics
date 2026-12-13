import type { Metadata } from "next";
import Link from "next/link";
import { DeviceGlyph } from "@/components/site/DeviceGlyph";
import { ProductCard } from "@/components/site/ProductCard";
import { Section, SectionHeading } from "@/components/site/Section";
import { categories, products, productsIn } from "@/data/catalog";
import { installFaq, priceFaq } from "@/data/seo";
import { breadcrumbSchema, FaqList, faqSchema, JsonLd, pageGraph } from "@/components/site/Faq";
import { site, ogImages } from "@/lib/site";

const title = `ZKTeco & eSSL Products in Coimbatore | ${site.name}`;
const description = "ZKTeco and eSSL attendance terminals, access control, turnstiles, boom barriers, CCTV, smart locks and software, supplied and installed in Coimbatore.";
const lead = `${site.name} supplies ${products.length} ZKTeco and eSSL products in Coimbatore across seven ranges: time and attendance, access control, entrance control, video surveillance, smart locks, security inspection and software. Every one is a current model listed by its manufacturer, with the official photos and specifications on its page.`;
const faqs = [
  { q: `Which brands does ${site.name} sell?`, a: `ZKTeco and eSSL. ${site.name} is an authorised partner for both in Coimbatore, and every product on this site comes from one of the two.` },
  { q: "Are these the current models?", a: "Yes. Every product on this site is a current model listed on zkteco.in or esslsecurity.com, and its specifications come from the manufacturer's product page." },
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
  return (
    <>
      <div className="container-x pt-28 sm:pt-32">
        <SectionHeading as="h1"
          title="ZKTeco and eSSL security products in Coimbatore"
          lead={lead}
        />
        <nav className="mt-8 flex flex-wrap gap-2" aria-label="Categories">
          {categories.map((c) => (
            <a key={c.slug} href={`#${c.slug}`} className="rounded-full border border-line bg-ink-2 px-3.5 py-1.5 text-sm hover:border-line-strong">
              {c.name}
            </a>
          ))}
        </nav>
      </div>
      {categories.map((c) => (
        <Section key={c.slug} id={c.slug} className="!py-14">
          <div className="flex items-end justify-between gap-6 border-b border-line pb-5">
            <div className="flex items-center gap-4">
              <span className="text-mist">
                <DeviceGlyph model={c.model} className="size-10" />
              </span>
              <div>
                <h2 className="text-2xl font-semibold tracking-tight">{c.name}</h2>
                <p className="mt-1 text-sm text-mist-2">{c.description}</p>
              </div>
            </div>
            <Link href={`/products/${c.slug}`} className="hidden shrink-0 text-sm font-medium text-mist hover:text-beacon sm:block">
              Category page
            </Link>
          </div>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {productsIn(c.slug).map((p) => (
              <li key={p.slug}>
                <ProductCard p={p} />
              </li>
            ))}
          </ul>
        </Section>
      ))}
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
