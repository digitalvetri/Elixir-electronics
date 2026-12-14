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
import { getMedia, tidySpecs } from "@/data/media";
import { productAnswers, productFaqs, productMeta } from "@/data/seo";
import { Answer, breadcrumbSchema, FaqList, faqSchema, JsonLd } from "@/components/site/Faq";
import { site, whatsappLink, ogImages } from "@/lib/site";

type Props = { params: Promise<{ category: string; slug: string }> };

export function generateStaticParams() {
  return products.map((p) => ({ category: p.category, slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProduct((await params).slug);
  if (!p) return {};
  const meta = productMeta(p);
  const path = `/products/${p.category}/${p.slug}/`;
  return {
    title: { absolute: meta.title },
    description: meta.description,
    alternates: { canonical: path },
    openGraph: { title: meta.title, description: meta.description, url: path, images: ogImages },
  };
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

  const fullName = `${p.brand} ${p.name}`;
  const path = `/products/${p.category}/${p.slug}/`;
  const answer = productAnswers[p.slug];
  const faqs = productFaqs(p);
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        "@id": `${site.url}${path}#product`,
        name: fullName,
        brand: { "@type": "Brand", name: p.brand },
        description: answer ?? p.summary,
        category: c.name,
        url: `${site.url}${path}`,
        ...(media?.image ? { image: `${site.url}${media.image}` } : {}),
        additionalProperty: specRows.slice(0, 12).map(([name, value]) => ({ "@type": "PropertyValue", name, value })),
      },
      breadcrumbSchema([
        ["Products", "/products/"],
        [c.name, `/products/${c.slug}/`],
        [fullName, path],
      ]),
      faqSchema(faqs),
    ],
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
          <p className="text-sm text-mist-2">{c.name}</p>
          <RevealText as="h1" text={fullName} className="display mt-2 text-4xl font-semibold text-white sm:text-5xl" />
          {media?.officialName && media.substitute && (
            <p className="mt-3 inline-block rounded-full bg-beacon/15 px-2.5 py-1 text-sm text-beacon">
              Current model supplied: {media.officialName}
            </p>
          )}
          <p className="mt-5 text-lg leading-relaxed text-mist-2">{p.summary}</p>
          <ul className="mt-6 space-y-2.5">
            {p.highlights.map((h) => (
              <li key={h} className="flex gap-3 text-[0.9375rem]">
                <span
                  className="mt-2 inline-block size-1.5 shrink-0 rounded-full bg-beacon"
                  aria-hidden
                />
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
          <p className="mt-4 text-sm text-mist-2">
            Price on request, for supply and installation.
          </p>

          <h2 className="mt-12 text-xl font-semibold">What are the specifications of the {p.name}?</h2>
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
              . Ask us to confirm the exact variant when you request a quote.
            </p>
          ) : (
            <p className="mt-3 text-xs text-mist-2">
              Specification from public manufacturer material. Ask us to confirm the exact variant when you request a quote.
            </p>
          )}

          {features.length > 0 && (
            <>
              <h2 className="mt-10 text-xl font-semibold">
                Manufacturer highlights
              </h2>
              <ul className="mt-3 space-y-2 text-[0.9375rem]">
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
              <h2 className="mt-10 text-xl font-semibold">Where is the {p.name} usually installed?</h2>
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

      {answer && (
        <Section className="!pb-0">
          <Answer q={`What is the ${fullName}?`} a={answer} />
          <p className="mt-4 text-sm text-mist-2">
            See all{" "}
            <Link href={`/products/${c.slug}`} className="font-medium text-beacon underline-offset-4 hover:underline">
              {c.name.toLowerCase()}
            </Link>{" "}
            models, or read what we{" "}
            <Link href="/services" className="font-medium text-beacon underline-offset-4 hover:underline">
              supply and install
            </Link>
            .
          </p>
        </Section>
      )}

      <Section className="!pb-0">
        <FaqList faqs={faqs} title={`Questions about the ${p.name}`} />
      </Section>

      <Section>
        <h2 className="text-2xl font-semibold tracking-tight">What is often quoted with the {p.name}?</h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((r) => (
            <li key={r.slug}>
              <ProductCard p={r} />
            </li>
          ))}
        </ul>
      </Section>
      <JsonLd data={jsonLd} />
    </>
  );
}
