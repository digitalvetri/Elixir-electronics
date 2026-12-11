import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToEnquiry } from "@/components/site/enquiry";
import { Button, WhatsAppIcon } from "@/components/site/Buttons";
import { ProductCard } from "@/components/site/ProductCard";
import { Section } from "@/components/site/Section";
import { LazyProductViewer } from "@/components/three/lazy";
import { getCategory, getProduct, products, relatedProducts, solutions } from "@/data/catalog";
import { site, whatsappLink } from "@/lib/site";

type Props = { params: Promise<{ category: string; slug: string }> };

export function generateStaticParams() {
  return products.map((p) => ({ category: p.category, slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProduct((await params).slug);
  if (!p) return {};
  return { title: `${p.brand} ${p.name}`, description: p.summary };
}

export default async function ProductPage({ params }: Props) {
  const { slug, category } = await params;
  const p = getProduct(slug);
  if (!p || p.category !== category) notFound();
  const c = getCategory(p.category)!;
  const related = relatedProducts(p);
  const fits = solutions.filter((s) => p.useCases.includes(s.slug));
  const wa = whatsappLink(`Hello ${site.name}, I would like a quote for the ${p.brand} ${p.name}.\nSite type: \nQuantity: \nLocation: `);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${p.brand} ${p.name}`,
    brand: { "@type": "Brand", name: p.brand },
    description: p.summary,
    category: c.name,
    offers: { "@type": "Offer", availability: "https://schema.org/InStock", priceCurrency: "INR", price: "0", description: "Price on request" },
  };

  return (
    <>
      <div className="container-x pt-24 sm:pt-28">
        <nav className="text-sm text-steel" aria-label="Breadcrumb">
          <Link href="/products" className="hover:text-navy">
            Products
          </Link>
          <span className="mx-2">/</span>
          <Link href={`/products/${c.slug}`} className="hover:text-navy">
            {c.name}
          </Link>
          <span className="mx-2">/</span>
          <span className="text-graphite">{p.name}</span>
        </nav>
      </div>

      <section className="container-x mt-6 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="relative h-[70vw] min-h-[320px] overflow-hidden rounded-xl border border-line bg-white lg:sticky lg:top-24 lg:h-[560px]">
            <LazyProductViewer model={p.model} className="absolute inset-0" />
            <p className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-paper/90 px-3 py-1 text-xs text-steel">
              Drag to rotate. Illustrative model, not to scale.
            </p>
          </div>
        </div>
        <div className="lg:col-span-5">
          <p className="text-sm text-steel">{p.brand}</p>
          <h1 className="display mt-2 text-4xl font-semibold sm:text-5xl">{p.name}</h1>
          <p className="mt-5 text-lg leading-relaxed text-steel">{p.summary}</p>
          <ul className="mt-6 space-y-2.5">
            {p.highlights.map((h) => (
              <li key={h} className="flex gap-3 text-[15px]">
                <span className="mt-2 inline-block size-1.5 shrink-0 rounded-full bg-beacon" aria-hidden />
                {h}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href={wa} external>
              <WhatsAppIcon /> Get a quote on WhatsApp
            </Button>
            <AddToEnquiry slug={p.slug} />
          </div>
          <p className="mt-4 text-sm text-steel">Price on request. Includes installation and software setup options.</p>

          <h2 className="mt-12 text-xl font-semibold">Specifications</h2>
          <table className="spec-table mt-4 w-full">
            <tbody>
              {Object.entries(p.specs).map(([k, v]) => (
                <tr key={k}>
                  <th scope="row" className="w-2/5">
                    {k}
                  </th>
                  <td>{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-xs text-steel">Indicative specification from public manufacturer material. We confirm the exact variant when quoting.</p>

          {fits.length > 0 && (
            <>
              <h2 className="mt-10 text-xl font-semibold">Usually installed in</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {fits.map((s) => (
                  <li key={s.slug}>
                    <Link href={`/solutions/${s.slug}`} className="rounded-full border border-line bg-white px-3.5 py-1.5 text-sm hover:border-navy">
                      {s.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </section>

      <Section>
        <h2 className="text-2xl font-semibold tracking-tight">Often quoted together</h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((r) => (
            <li key={r.slug}>
              <ProductCard p={r} />
            </li>
          ))}
        </ul>
      </Section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
