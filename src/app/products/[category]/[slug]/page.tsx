import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RevealText } from "@/components/motion/Reveal";
import { AddToEnquiry } from "@/components/site/enquiry";
import { Button, WhatsAppIcon } from "@/components/site/Buttons";
import { ProductCard } from "@/components/site/ProductCard";
import { Section } from "@/components/site/Section";
import { ProductMediaGallery } from "@/components/site/ProductMedia";
import {
  getCategory,
  getProduct,
  products,
  relatedProducts,
  solutions,
} from "@/data/catalog";
import { assetPath, getMedia, tidySpecs } from "@/data/media";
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
  const media = getMedia(p.slug);
  const officialSpecs = tidySpecs(media?.specs);
  const specRows =
    officialSpecs.length >= 4 ? officialSpecs : Object.entries(p.specs);
  const official = officialSpecs.length >= 4;
  const features = (media?.features ?? [])
    .filter((f) => f.length <= 140)
    .slice(0, 6);
  const wa = whatsappLink(
    `Hello ${site.name}, I would like a quote for the ${p.brand} ${p.name}.\nSite type: \nQuantity: \nLocation: `,
  );

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${p.brand} ${p.name}`,
    brand: { "@type": "Brand", name: p.brand },
    description: p.summary,
    category: c.name,
    ...(media?.image ? { image: assetPath(media.image) } : {}),
    offers: {
      "@type": "Offer",
      availability: "https://schema.org/InStock",
      priceCurrency: "INR",
      price: "0",
      description: "Price on request",
    },
  };

  return (
    <>
      <div className="container-x pt-24 sm:pt-28">
        <nav className="text-sm text-mist-2" aria-label="Breadcrumb">
          <Link href="/products" className="hover:text-white">
            Products
          </Link>
          <span className="mx-2">/</span>
          <Link href={`/products/${c.slug}`} className="hover:text-white">
            {c.name}
          </Link>
          <span className="mx-2">/</span>
          <span className="text-mist">{p.name}</span>
        </nav>
      </div>

      <section className="container-x mt-6 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ProductMediaGallery
            media={media}
            model={p.model}
            name={`${p.brand} ${p.name}`}
          />
        </div>
        <div className="lg:col-span-5">
          <p className="text-sm text-mist-2">{p.brand}</p>
          <RevealText as="h1" text={p.name} className="display mt-2 text-4xl font-semibold text-white sm:text-5xl" />
          {media?.officialName && media.substitute && (
            <p className="mt-3 inline-block rounded-full bg-beacon/15 px-2.5 py-1 text-sm text-beacon">
              Current model supplied: {media.officialName}
            </p>
          )}
          <p className="mt-5 text-lg leading-relaxed text-mist-2">{p.summary}</p>
          <ul className="mt-6 space-y-2.5">
            {p.highlights.map((h) => (
              <li key={h} className="flex gap-3 text-[15px]">
                <span
                  className="mt-2 inline-block size-1.5 shrink-0 rounded-full bg-beacon"
                  aria-hidden
                />
                {h}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href={wa} external arrow>
              <WhatsAppIcon /> Get a quote on WhatsApp
            </Button>
            <AddToEnquiry slug={p.slug} />
          </div>
          <p className="mt-4 text-sm text-mist-2">
            Price on request. Includes installation and software setup options.
          </p>

          <h2 className="mt-12 text-xl font-semibold">Specifications</h2>
          <table className="spec-table mt-4 w-full">
            <tbody>
              {specRows.map(([k, v]) => (
                <tr key={k}>
                  <th scope="row" className="w-2/5">
                    {k}
                  </th>
                  <td>{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {official && media?.sourcePage ? (
            <p className="mt-3 text-xs text-mist-2">
              Specification and photo from the manufacturer&apos;s{" "}
              <a
                href={media.sourcePage}
                className="underline hover:text-white"
                rel="noopener noreferrer"
                target="_blank"
              >
                product page
              </a>
              . We confirm the exact variant when quoting.
            </p>
          ) : (
            <p className="mt-3 text-xs text-mist-2">
              Indicative specification from public manufacturer material. We
              confirm the exact variant when quoting.
            </p>
          )}

          {features.length > 0 && (
            <>
              <h2 className="mt-10 text-xl font-semibold">
                Manufacturer highlights
              </h2>
              <ul className="mt-3 space-y-2 text-[15px]">
                {features.map((f) => (
                  <li key={f} className="flex gap-3">
                    <span
                      className="mt-2 inline-block size-1.5 shrink-0 rounded-full bg-ink-2"
                      aria-hidden
                    />
                    {f}
                  </li>
                ))}
              </ul>
            </>
          )}

          {fits.length > 0 && (
            <>
              <h2 className="mt-10 text-xl font-semibold">
                Usually installed in
              </h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {fits.map((s) => (
                  <li key={s.slug}>
                    <Link
                      href={`/solutions/${s.slug}`}
                      className="rounded-full border border-line bg-ink-2 px-3.5 py-1.5 text-sm hover:border-line-strong"
                    >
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
        <h2 className="text-2xl font-semibold tracking-tight">
          Often quoted together
        </h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((r) => (
            <li key={r.slug}>
              <ProductCard p={r} />
            </li>
          ))}
        </ul>
      </Section>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
}
