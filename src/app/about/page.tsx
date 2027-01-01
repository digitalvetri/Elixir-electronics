import type { Metadata } from "next";
import { Button } from "@/components/site/Buttons";
import { Section, SectionHeading } from "@/components/site/Section";
import { categories, products } from "@/data/catalog";
import { installFaq, locationFaq } from "@/data/seo";
import { breadcrumbSchema, FaqList, faqSchema, JsonLd, pageGraph } from "@/components/site/Faq";
import { site, ogImages } from "@/lib/site";

const title = `About ${site.name} | Security Systems, Coimbatore`;
const description = `${site.name} has supplied and installed security systems in Coimbatore since ${site.foundedYear}: attendance, access control, CCTV, barriers and locks.`;
const who = `${site.name} is a security systems supplier and installer in Coimbatore, Tamil Nadu. In business since ${site.foundedYear}, it supplies and installs biometric attendance, access control, turnstiles, boom barriers, CCTV, smart locks and inspection systems as one team.`;
const faqs = [
  { q: `Since when has ${site.name} been in business?`, a: `${site.name} has supplied and installed security systems in Coimbatore since ${site.foundedYear}.` },
  { q: `What does ${site.name} supply?`, a: `${products.length} security products in ${categories.length} ranges: attendance terminals, access control, turnstiles and barriers, CCTV cameras, smart and hotel locks, metal detectors, X-ray scanners and software.` },
  installFaq,
  locationFaq,
];

export const metadata: Metadata = {
  alternates: { canonical: "/about/" },
  title: { absolute: title },
  description,
  openGraph: { title, description, url: "/about/", images: ogImages },
};

export default function AboutPage() {
  return (
    <>
      <Section className="pt-28 sm:pt-32">
        <SectionHeading as="h1" title={`Security systems in Coimbatore since ${site.foundedYear}`} lead={who} />
        <dl className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg border border-line bg-ink-2 p-5">
            <dt className="text-sm text-mist-2">Based in</dt>
            <dd className="mt-1 font-semibold">
              {site.address.line1}, {site.address.line2}
            </dd>
          </div>
          <div className="rounded-lg border border-line bg-ink-2 p-5">
            <dt className="text-sm text-mist-2">In business since</dt>
            <dd className="mt-1 font-semibold">{site.foundedYear}</dd>
          </div>
          <div className="rounded-lg border border-line bg-ink-2 p-5">
            <dt className="text-sm text-mist-2">What we do</dt>
            <dd className="mt-1 font-semibold">Supply and installation, by one team</dd>
          </div>
          <div className="rounded-lg border border-line bg-ink-2 p-5">
            <dt className="text-sm text-mist-2">On this site</dt>
            <dd className="mt-1 font-semibold">
              {products.length} current models in {categories.length} ranges
            </dd>
          </div>
        </dl>
        <div className="mt-12 flex flex-wrap gap-3">
          <Button href="/products" variant="navy">
            See the products
          </Button>
          <Button href="/contact" variant="ghost">
            Contact us
          </Button>
        </div>
      </Section>
      <Section className="border-t border-line">
        <FaqList faqs={faqs} title={`Questions about ${site.name}`} />
      </Section>
      <JsonLd data={pageGraph("AboutPage", "/about/", title, description, [breadcrumbSchema([["About", "/about/"]]), faqSchema(faqs)])} />
    </>
  );
}
