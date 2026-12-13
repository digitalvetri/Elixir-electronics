import type { Metadata } from "next";
import { Section, SectionHeading } from "@/components/site/Section";
import { site } from "@/lib/site";
import { ContactForm } from "./ContactForm";

export const metadata: Metadata = {
  alternates: { canonical: "/contact/" },
  title: "Contact",
  description: `Call, WhatsApp or visit ${site.name} in Coimbatore for biometric attendance, access control and CCTV.`,
};

export default function ContactPage() {
  return (
    <Section className="pt-28 sm:pt-32">
      <SectionHeading as="h1" title="Tell us about your site" lead="A site visit in Coimbatore is free. Elsewhere in Tamil Nadu we start with a call and photos." />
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
    </Section>
  );
}
