import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RevealText } from "@/components/motion/Reveal";
import { Button, WhatsAppIcon } from "@/components/site/Buttons";
import { ProductCard } from "@/components/site/ProductCard";
import { Section } from "@/components/site/Section";
import { getProduct, getSolution, solutions } from "@/data/catalog";
import { site, whatsappLink } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return solutions.map((s) => ({ slug: s.slug }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = getSolution((await params).slug);
  if (!s) return {};
  return { title: s.name, description: s.description, alternates: { canonical: `/solutions/${s.slug}/` } };
}

export default async function SolutionPage({ params }: Props) {
  const s = getSolution((await params).slug);
  if (!s) notFound();
  const items = s.recommended.map(getProduct).filter((p): p is NonNullable<typeof p> => Boolean(p));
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
            <RevealText as="h1" text={s.headline} className="display h-chapter font-semibold text-white" />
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
            <h2 className="text-sm font-semibold text-mist-2">What this usually solves</h2>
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
      <Section>
        <h2 className="text-2xl font-semibold tracking-tight">The usual set</h2>
        <p className="mt-2 text-mist-2">Quantities depend on doors, lanes and headcount. We size it during the site visit.</p>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p) => (
            <li key={p.slug}>
              <ProductCard p={p} />
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
