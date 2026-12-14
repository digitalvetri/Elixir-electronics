import type { ReactNode } from "react";
import { Reveal } from "@/components/motion/Reveal";
import type { Faq } from "@/data/seo";
import { site } from "@/lib/site";

/** Structured data for a page. Keep it in step with what the page shows. */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}

export function faqSchema(faqs: Faq[]) {
  return {
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

/** Breadcrumb trail: [label, path] pairs after the home page, paths ending in a slash. */
export function breadcrumbSchema(trail: [string, string][]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [["Home", "/"] as [string, string], ...trail].map(([name, path], i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item: `${site.url}${path}`,
    })),
  };
}

/** A page-level graph that points back at the business and the site. */
export function pageGraph(type: string, path: string, name: string, description: string, extra: Record<string, unknown>[] = []) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": type,
        "@id": `${site.url}${path}#webpage`,
        url: `${site.url}${path}`,
        name,
        description,
        inLanguage: "en-IN",
        isPartOf: { "@id": `${site.url}/#website` },
        about: { "@id": `${site.url}/#business` },
      },
      ...extra,
    ],
  };
}

/** Questions and answers, all visible, in two columns. */
export function FaqList({ faqs, title = "Questions buyers ask", children }: { faqs: Faq[]; title?: string; children?: ReactNode }) {
  return (
    <div>
      <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h2>
      <dl className="mt-8 grid gap-x-12 gap-y-8 lg:grid-cols-2">
        {faqs.map((f, i) => (
          <Reveal key={f.q} delay={(i % 2) * 90} className="border-t border-line pt-5">
            <dt>
              <h3 className="text-lg font-semibold tracking-tight">{f.q}</h3>
            </dt>
            <dd className="mt-2.5 max-w-xl text-[0.9375rem] leading-relaxed text-mist-2">{f.a}</dd>
          </Reveal>
        ))}
      </dl>
      {children}
    </div>
  );
}

/** A question as a heading with its stand-alone answer directly below. */
export function Answer({ q, a, className = "" }: { q: string; a: string; className?: string }) {
  return (
    <div className={className}>
      <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">{q}</h2>
      <p className="mt-4 max-w-3xl text-base leading-relaxed text-mist-2 sm:text-lg">{a}</p>
    </div>
  );
}
