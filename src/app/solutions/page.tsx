import type { Metadata } from "next";
import Link from "next/link";
import { Section, SectionHeading } from "@/components/site/Section";
import { getProduct, solutions } from "@/data/catalog";

export const metadata: Metadata = {
  alternates: { canonical: "/solutions/" },
  title: "Solutions by site",
  description: "Attendance, access and CCTV packages for factories, offices, colleges, apartments, shops and hospitals in Coimbatore and Tamil Nadu.",
};

export default function SolutionsPage() {
  return (
    <Section className="pt-28 sm:pt-32">
      <SectionHeading as="h1" title="Solutions by site" lead="Each page lists the devices that usually go in, what they solve, and how an installation runs. Use it as a starting point for the conversation." />
      <ul className="mt-12 grid gap-5 md:grid-cols-2">
        {solutions.map((s) => (
          <li key={s.slug}>
            <Link href={`/solutions/${s.slug}`} className="group flex h-full flex-col rounded-lg border border-line bg-ink-2 p-6 transition-colors hover:border-line-strong">
              <h2 className="text-2xl font-semibold tracking-tight">{s.name}</h2>
              <p className="mt-2 text-mist-2">{s.headline}</p>
              <ul className="mt-5 flex flex-wrap gap-2 text-sm">
                {s.recommended.slice(0, 4).map((slug) => {
                  const p = getProduct(slug);
                  return p ? (
                    <li key={slug} className="rounded-full bg-white/5 px-3 py-1">
                      {p.name}
                    </li>
                  ) : null;
                })}
              </ul>
              <span className="mt-6 text-sm font-medium text-mist group-hover:text-beacon">What goes in and why</span>
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}
