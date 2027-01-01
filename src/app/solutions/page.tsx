import type { Metadata } from "next";
import Link from "next/link";
import { Section, SectionHeading } from "@/components/site/Section";
import { getProduct, solutions } from "@/data/catalog";
import { locationFaq, priceFaq } from "@/data/seo";
import { breadcrumbSchema, FaqList, faqSchema, JsonLd, pageGraph } from "@/components/site/Faq";
import { site, ogImages } from "@/lib/site";

const title = `Security Solutions by Site Type | ${site.name}`;
const description = "Attendance, access control and CCTV sets for factories, offices, colleges, apartments, shops and hospitals in Coimbatore. See what usually goes in.";
const lead = `${site.name} plans security systems around six kinds of site in Coimbatore: factories and warehouses, offices and IT parks, colleges and schools, apartments and gated communities, shops and showrooms, and hospitals and clinics. Each page lists the devices that usually go in and the problems they solve.`;
const faqs = [
  { q: "What decides which devices a site needs?", a: "The number of doors, lanes, vehicles and people, and how people will identify themselves: face, fingerprint, palm or card. Each solution page starts from the usual set for that kind of site." },
  { q: "Are the devices on each page the only choice?", a: "No. Each page shows a usual set as a starting point. Every range has more models, and the quote follows the doors, lanes and headcount of your site." },
  priceFaq,
  locationFaq,
];

export const metadata: Metadata = {
  alternates: { canonical: "/solutions/" },
  title: { absolute: title },
  description,
  openGraph: { title, description, url: "/solutions/", images: ogImages },
};

export default function SolutionsPage() {
  return (
    <Section className="pt-28 sm:pt-32">
      <SectionHeading as="h1" title="Security solutions by site type in Coimbatore" lead={lead} />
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
      <div className="mt-20 border-t border-line pt-14">
        <FaqList faqs={faqs} title="Questions about our solutions" />
      </div>
      <JsonLd
        data={pageGraph("CollectionPage", "/solutions/", title, description, [
          breadcrumbSchema([["Solutions", "/solutions/"]]),
          {
            "@type": "ItemList",
            itemListElement: solutions.map((s, i) => ({ "@type": "ListItem", position: i + 1, name: s.name, url: `${site.url}/solutions/${s.slug}/` })),
          },
          faqSchema(faqs),
        ])}
      />
    </Section>
  );
}
