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
import { site, whatsappLink } from "@/lib/site";

type Props = { params: Promise<{ category: string }> };

export function generateStaticParams() {
  return categories.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = getCategory((await params).category);
  if (!c) return {};
  return { title: c.name, description: c.description, alternates: { canonical: `/products/${c.slug}/` } };
}

export default async function CategoryPage({ params }: Props) {
  const { category } = await params;
  const c = getCategory(category);
  if (!c) notFound();
  const list = productsIn(c.slug as CategorySlug);
  const brands = Array.from(new Set(list.map((p) => p.brand)));

  const lead = list.find((p) => hasStage(p.slug));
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
            <RevealText as="h1" text={c.name} className="display h-chapter mt-4 font-semibold text-white" />
            <p className="mt-5 max-w-lg text-mist-2 sm:text-lg">{c.description}</p>
            <p className="mt-4 text-sm text-mist-2">
              {list.length} {list.length === 1 ? "model" : "models"} from {brands.join(" and ")}
            </p>
            <div className="mt-8">
              <Button href={whatsappLink(`Hello ${site.name}, I need help choosing a ${c.name.toLowerCase()} system for my site.`)} external>
                <WhatsAppIcon /> Ask which model fits
              </Button>
            </div>
          </div>
          <ScrollScene className="relative h-[60vw] min-h-[300px] overflow-hidden rounded-2xl border border-line bg-ink-2 lg:col-span-6 lg:h-[520px]">
            {lead ? (
              <ProductStage slug={lead.slug} alt={`${lead.brand} ${lead.name}`} turn={false} priority />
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
    </>
  );
}
