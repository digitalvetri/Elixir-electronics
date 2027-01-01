import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RevealText } from "@/components/motion/Reveal";
import { Button, WhatsAppIcon } from "@/components/site/Buttons";
import { ProductCard } from "@/components/site/ProductCard";
import { Section } from "@/components/site/Section";
import { ScrollScene } from "@/components/motion/ScrollScene";
import { DeviceGlyph } from "@/components/site/DeviceGlyph";
import { hasStage, ProductStage } from "@/components/site/ProductStage";
import { categories, getCategory, productsIn, type CategorySlug } from "@/data/catalog";
import { categorySeo, categoryTable } from "@/data/seo";
import { Answer, breadcrumbSchema, FaqList, faqSchema, JsonLd, pageGraph } from "@/components/site/Faq";
import { site, whatsappLink, ogImages } from "@/lib/site";

type Props = { params: Promise<{ category: string }> };

export function generateStaticParams() {
  return categories.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = getCategory((await params).category);
  if (!c) return {};
  const seo = categorySeo(c.slug);
  const path = `/products/${c.slug}/`;
  return {
    title: { absolute: seo.title },
    description: seo.description,
    alternates: { canonical: path },
    openGraph: { title: seo.title, description: seo.description, url: path, images: ogImages },
  };
}

export default async function CategoryPage({ params }: Props) {
  const { category } = await params;
  const c = getCategory(category);
  if (!c) notFound();
  const list = productsIn(c.slug as CategorySlug);

  const lead = list.find((p) => hasStage(p.slug));
  const seo = categorySeo(c.slug as CategorySlug);
  const table = categoryTable(c.slug as CategorySlug);
  const path = `/products/${c.slug}/`;
  const jsonLd = pageGraph("CollectionPage", path, seo.title, seo.description, [
    breadcrumbSchema([
      ["Products", "/products/"],
      [c.name, path],
    ]),
    {
      "@type": "ItemList",
      itemListElement: list.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.name, url: `${site.url}/products/${p.category}/${p.slug}/` })),
    },
    faqSchema(seo.faqs),
  ]);
  return (
    <>
      <section className="relative overflow-hidden border-b border-line text-mist">
        <div className="beam absolute inset-0" aria-hidden />
        <div className="blueprint absolute inset-0" aria-hidden />
        <div className="container-x relative grid items-center gap-8 pb-12 pt-28 lg:grid-cols-12 lg:pb-16 lg:pt-32">
          <div className="lg:col-span-6">
            <nav className="text-sm text-mist-2" aria-label="Breadcrumb">
              <Link href="/products" className="hover:text-white">
                Products
              </Link>
              <span className="mx-2">/</span>
              <span className="text-white">{c.name}</span>
            </nav>
            <RevealText as="h1" text={seo.h1} className="display h-chapter mt-4 font-semibold text-white text-balance" />
            <p className="mt-5 max-w-lg text-mist-2 sm:text-lg">{c.description}</p>
            <p className="mt-4 text-sm text-mist-2">
              {list.length} {list.length === 1 ? "model" : "models"}
            </p>
            <div className="mt-8">
              <Button href={whatsappLink(`Hello ${site.name}, I need help choosing a ${c.name.toLowerCase()} system for my site.`)} external>
                <WhatsAppIcon /> Ask which model fits
              </Button>
            </div>
          </div>
          <ScrollScene className="relative h-[60vw] min-h-[18.75rem] overflow-hidden rounded-2xl border border-line bg-ink-2 lg:col-span-6 lg:h-[32.5rem]">
            {lead ? (
              <ProductStage slug={lead.slug} alt={lead.name} turn={false} priority />
            ) : (
              <div className="absolute inset-0 grid place-items-center text-white/15">
                <DeviceGlyph model={c.model} className="size-48" />
              </div>
            )}
          </ScrollScene>
        </div>
      </section>
      <Section className="!pt-14">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((p) => (
            <li key={p.slug}>
              <ProductCard p={p} />
            </li>
          ))}
        </ul>
      </Section>

      <Section className="wash border-t border-line">
        <Answer q={seo.q} a={seo.a} />
        {table.columns.length > 0 && (
        <div className="mt-10 overflow-x-auto">
          <table className="compare-table w-full min-w-[40rem] text-left text-sm">
            <caption className="sr-only">{c.name} models compared</caption>
            <thead>
              <tr>
                <th scope="col">Model</th>
                {table.columns.map((label) => (
                  <th key={label} scope="col">
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row) => (
                <tr key={row.product.slug}>
                  <th scope="row">
                    <Link href={`/products/${row.product.category}/${row.product.slug}`} className="font-semibold underline-offset-4 hover:underline">
                      {row.product.name}
                    </Link>
                  </th>
                  {row.cells.map((cell, i) => (
                    <td key={table.columns[i]}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        )}
        <p className="mt-4 text-sm text-mist-2">
          {table.rows.length < table.total ? `The table shows ${table.rows.length} of the ${table.total} models; every model is listed above. ` : ""}Figures are the manufacturers&apos; published specifications. A dash means the maker does not list that figure. See what we{" "}
          <Link href="/services" className="font-medium text-beacon underline-offset-4 hover:underline">
            supply and install
          </Link>{" "}
          or browse{" "}
          <Link href="/solutions" className="font-medium text-beacon underline-offset-4 hover:underline">
            solutions by site type
          </Link>
          .
        </p>
      </Section>

      <Section className="border-t border-line">
        <FaqList faqs={seo.faqs} title={`Questions about ${c.name.toLowerCase()}`} />
      </Section>
      <JsonLd data={jsonLd} />
    </>
  );
}
