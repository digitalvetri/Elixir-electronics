import type { Metadata } from "next";
import { Section, SectionHeading } from "@/components/site/Section";
import { locationFaq, priceFaq, quoteSteps } from "@/data/seo";
import { Answer, breadcrumbSchema, FaqList, faqSchema, JsonLd, pageGraph } from "@/components/site/Faq";
import { site, ogImages } from "@/lib/site";
import { ContactForm } from "./ContactForm";

const title = `Contact ${site.name}, Coimbatore | Get a Quote`;
const description = `Message ${site.name} in Coimbatore on WhatsApp for biometric attendance, access control and CCTV. Tell us about your site and ask for a quote.`;
const faqs = [
  locationFaq,
  priceFaq,
  { q: "What should I include in my message?", a: "Tell us the type of site, where it is, and roughly how many people, doors, lanes or cameras it has. If you already know the models you want, add them to the quote list and send that." },
  { q: `Which brands does ${site.name} supply?`, a: `ZKTeco and eSSL. ${site.name} is an authorised partner for both in Coimbatore.` },
];

export const metadata: Metadata = {
  alternates: { canonical: "/contact/" },
  title: { absolute: title },
  description,
  openGraph: { title, description, url: "/contact/", images: ogImages },
};

export default function ContactPage() {
  return (
    <Section className="pt-28 sm:pt-32">
      <SectionHeading
        as="h1"
        title={`Contact ${site.name} in Coimbatore`}
        lead="Tell us about your site and what you need. The form puts your details into a WhatsApp message, ready to send."
      />
      <div className="mt-12 grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ContactForm />
        </div>
        <aside className="lg:col-span-5">
          <dl className="divide-y divide-line border-y border-line">
            <div className="py-4">
              <dt className="text-sm text-mist-2">Office</dt>
              <dd className="mt-1 font-semibold">
                {site.address.line1}
                <br />
                {site.address.line2}
              </dd>
            </div>
            <div className="py-4">
              <dt className="text-sm text-mist-2">Brands</dt>
              <dd className="mt-1 font-semibold">Authorised partner for ZKTeco and eSSL</dd>
            </div>
            <div className="py-4">
              <dt className="text-sm text-mist-2">In business since</dt>
              <dd className="mt-1 font-semibold">{site.foundedYear}</dd>
            </div>
          </dl>
        </aside>
      </div>
      <div className="mt-20 border-t border-line pt-14">
        <Answer
          q="How do I get a quote?"
          a={`To get a quote from ${site.name}, choose the products you need, or start from your type of site, and add them to the quote list. Send the list on WhatsApp with the site type and roughly how many people, doors, lanes or cameras it has. We quote for supply and installation together.`}
        />
        <ol className="mt-8 grid gap-6 sm:grid-cols-3">
          {quoteSteps.map(([t, d], i) => (
            <li key={t} className="border-t border-line pt-5">
              <span className="text-sm font-semibold text-beacon">Step {i + 1}</span>
              <h3 className="mt-2 text-lg font-semibold">{t}</h3>
              <p className="mt-2 text-[0.9375rem] leading-relaxed text-mist-2">{d}</p>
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
