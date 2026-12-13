import type { Metadata } from "next";
import { Section, SectionHeading } from "@/components/site/Section";
import { areasFaq, priceFaq } from "@/data/seo";
import { Answer, breadcrumbSchema, FaqList, faqSchema, JsonLd, pageGraph } from "@/components/site/Faq";
import { site } from "@/lib/site";
import { ContactForm } from "./ContactForm";

const title = `Contact ${site.name}, Coimbatore | Get a Quote`;
const description = `Call, WhatsApp or visit ${site.name} in Coimbatore for biometric attendance, access control and CCTV. Tell us about your site and get a quote.`;
const steps = [
  "Tell us the type of site and roughly how many people, doors, lanes or cameras it has. Use the form, WhatsApp or a call.",
  "We visit the site, or start with a call and photos if you are outside Coimbatore.",
  "We send a proposal listing the models, quantities and installation.",
];
const faqs = [
  { q: `Where is ${site.name}?`, a: `Our office is at ${site.address.line1}, ${site.address.line2}, ${site.address.region}.` },
  { q: "When are you open?", a: `We are open ${site.hours}.` },
  priceFaq,
  areasFaq,
];

export const metadata: Metadata = {
  alternates: { canonical: "/contact/" },
  title: { absolute: title },
  description,
  openGraph: { title, description, url: "/contact/" },
};

export default function ContactPage() {
  return (
    <Section className="pt-28 sm:pt-32">
      <SectionHeading as="h1" title={`Contact ${site.name} in Coimbatore`} lead="A site visit in Coimbatore is free. Elsewhere in Tamil Nadu we start with a call and photos." />
      <div className="mt-12 grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ContactForm />
        </div>
        <aside className="lg:col-span-5">
          <dl className="divide-y divide-line border-y border-line">
            <div className="py-4">
              <dt className="text-sm text-mist-2">Phone and WhatsApp</dt>
              <dd className="mt-1 font-semibold">
                <a href={`tel:${site.phone.replace(/\s/g, "")}`} className="hover:text-white">
                  {site.phone}
                </a>
              </dd>
            </div>
            <div className="py-4">
              <dt className="text-sm text-mist-2">Email</dt>
              <dd className="mt-1 font-semibold">
                <a href={`mailto:${site.email}`} className="hover:text-white">
                  {site.email}
                </a>
              </dd>
            </div>
            <div className="py-4">
              <dt className="text-sm text-mist-2">Office and demo room</dt>
              <dd className="mt-1 font-semibold">
                {site.address.line1}
                <br />
                {site.address.line2}
              </dd>
            </div>
            <div className="py-4">
              <dt className="text-sm text-mist-2">Hours</dt>
              <dd className="mt-1 font-semibold">{site.hours}</dd>
            </div>
          </dl>
          <p className="mt-6 text-sm leading-relaxed text-mist-2">
            Bring your current attendance register or payroll format when you visit. Seeing how you pay people is the fastest
            way for us to configure the software right.
          </p>
        </aside>
      </div>
      <div className="mt-20 border-t border-line pt-14">
        <Answer
          q="How do I get a quote?"
          a={`To get a quote from ${site.name}, tell us the type of site and roughly how many people, doors, lanes or cameras it has. We visit the site in Coimbatore, or start with a call and photos elsewhere in Tamil Nadu, and then send a proposal listing the models, quantities and installation.`}
        />
        <ol className="mt-8 grid gap-6 sm:grid-cols-3">
          {steps.map((d, i) => (
            <li key={d} className="border-t border-line pt-5">
              <span className="text-sm font-semibold text-beacon">Step {i + 1}</span>
              <p className="mt-2 text-[15px] leading-relaxed text-mist-2">{d}</p>
            </li>
          ))}
        </ol>
      </div>
      <div className="mt-20 border-t border-line pt-14">
        <FaqList faqs={faqs} title={`Questions about reaching ${site.name}`} />
      </div>
      <JsonLd data={pageGraph("ContactPage", "/contact/", title, description, [breadcrumbSchema([["Contact", "/contact/"]]), faqSchema(faqs)])} />
    </Section>
  );
}
