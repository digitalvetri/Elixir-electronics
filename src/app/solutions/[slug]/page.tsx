import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RevealText } from "@/components/motion/Reveal";
import { Button, WhatsAppIcon } from "@/components/site/Buttons";
import { ProductCard } from "@/components/site/ProductCard";
import { Section } from "@/components/site/Section";
import { getProduct, getSolution, solutions } from "@/data/catalog";
import { areasFaq, solutionSeo } from "@/data/seo";
import { Answer, breadcrumbSchema, FaqList, faqSchema, JsonLd, pageGraph } from "@/components/site/Faq";
import { site, whatsappLink } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return solutions.map((s) => ({ slug: s.slug }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = getSolution((await params).slug);
  if (!s) return {};
  const seo = solutionSeo[s.slug];
  const path = `/solutions/${s.slug}/`;
  if (!seo) return { title: s.name, description: s.description, alternates: { canonical: path } };
  return {
    title: { absolute: seo.title },
    description: seo.description,
    alternates: { canonical: path },
    openGraph: { title: seo.title, description: seo.description, url: path },
  };
}

export default async function SolutionPage({ params }: Props) {
  const s = getSolution((await params).slug);
  if (!s) notFound();
  const items = s.recommended.map(getProduct).filter((p): p is NonNullable<typeof p> => Boolean(p));
  const seo = solutionSeo[s.slug];
  const path = `/solutions/${s.slug}/`;
  const faqs = seo ? [...seo.faqs, areasFaq] : [areasFaq];
  const jsonLd = pageGraph("WebPage", path, seo?.title ?? s.name, seo?.description ?? s.description, [
    breadcrumbSchema([
      ["Solutions", "/solutions/"],
      [s.name, path],
    ]),
    {
      "@type": "ItemList",
      name: `Usual devices for ${s.name.toLowerCase()}`,
      itemListElement: items.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: `${p.brand} ${p.name}`, url: `${site.url}/products/${p.category}/${p.slug}/` })),
    },
    faqSchema(faqs),
  ]);
  return (
    <>
      <section className="container-x pt-28 sm:pt-32">
        <nav className="text-sm text-mist-2" aria-label="Breadcrumb">
          <Link href="/solutions" className="hover:text-white">
            Solutions
          </Link>
          <span className="mx-2">/</span>
          <span className="text-mist">{s.name}</span>
        </nav>
        <div className="mt-4 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h1 className="display">
              <span className="block text-sm font-medium leading-normal tracking-normal text-mist-2">{seo?.h1 ?? s.name}</span>{" "}
              <RevealText as="span" text={s.headline} className="h-chapter mt-3 block font-semibold text-white" />
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-mist-2">{s.description}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button href={whatsappLink(`Hello ${site.name}, I run a ${s.name.toLowerCase()} site and would like a site visit.`)} external>
                <WhatsAppIcon /> Book a site visit
              </Button>
              <Button href="/quote" variant="ghost">
                Build a quote list
              </Button>
            </div>
          </div>
          <div className="lg:col-span-5">
            <h2 className="text-sm font-semibold text-mist-2">What does this usually solve?</h2>
            <ul className="mt-3 divide-y divide-line border-y border-line">
              {s.problems.map((p) => (
                <li key={p} className="flex items-center gap-3 py-3">
                  <span className="inline-block size-1.5 rounded-full bg-beacon" aria-hidden />
                  {p}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      {seo && (
        <Section className="!pb-0">
          <Answer q={seo.q} a={seo.a} />
        </Section>
      )}
      <Section>
        <h2 className="text-2xl font-semibold tracking-tight">Which products go into the usual set?</h2>
        <p className="mt-2 text-mist-2">Quantities depend on doors, lanes and headcount. We size it during the site visit.</p>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p) => (
            <li key={p.slug}>
              <ProductCard p={p} />
            </li>
          ))}
        </ul>
      </Section>
      <Section className="wash border-t border-line">
        <FaqList faqs={faqs} title={`Questions about ${s.name.toLowerCase()}`}>
          <p className="mt-10 text-sm text-mist-2">
            See the other{" "}
            <Link href="/solutions" className="font-medium text-beacon underline-offset-4 hover:underline">
              solutions by site type
            </Link>
            , how an{" "}
            <Link href="/services" className="font-medium text-beacon underline-offset-4 hover:underline">
              installation
            </Link>{" "}
            runs, or{" "}
            <Link href="/contact" className="font-medium text-beacon underline-offset-4 hover:underline">
              book a site visit
            </Link>
            .
          </p>
        </FaqList>
      </Section>
      <JsonLd data={jsonLd} />
    </>
  );
}
