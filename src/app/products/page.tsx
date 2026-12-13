import type { Metadata } from "next";
import Link from "next/link";
import { DeviceGlyph } from "@/components/site/DeviceGlyph";
import { ProductCard } from "@/components/site/ProductCard";
import { Section, SectionHeading } from "@/components/site/Section";
import { categories, productsIn } from "@/data/catalog";

export const metadata: Metadata = {
  alternates: { canonical: "/products/" },
  title: "Products",
  description: "ZKTeco and eSSL biometric attendance, access control, turnstiles, boom barriers, CCTV, smart locks, inspection systems and software, supplied and installed in Coimbatore.",
};

export default function ProductsPage() {
  return (
    <>
      <div className="container-x pt-28 sm:pt-32">
        <SectionHeading as="h1"
          title="Products"
          lead="The ZKTeco and eSSL ranges we stock and install. Specifications are indicative; we confirm the current model at quotation."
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
    </>
  );
}
