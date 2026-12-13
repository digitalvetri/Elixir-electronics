import type { Metadata } from "next";
import { Button, WhatsAppIcon } from "@/components/site/Buttons";
import { Section, SectionHeading } from "@/components/site/Section";
import { areasFaq, installSteps } from "@/data/seo";
import { Answer, breadcrumbSchema, FaqList, faqSchema, JsonLd, pageGraph } from "@/components/site/Faq";
import { site, whatsappLink } from "@/lib/site";

const title = `CCTV & Biometric Installation, AMC | ${site.name}`;
const description = "Site survey, installation, software setup and annual maintenance for ZKTeco and eSSL security systems in Coimbatore and across Tamil Nadu.";
const lead = `${site.name} surveys, installs, integrates and maintains ZKTeco and eSSL security systems in Coimbatore and across Tamil Nadu. One team handles the site survey, wiring, software setup, staff training and annual maintenance, so the devices, locks and software work together from the first day.`;
const takeover = "Yes. We take over existing ZKTeco and eSSL installations, including ones we did not install. Send a photo of the device on WhatsApp, with the model name if you can read it, and we will tell you what we can do: repair, software setup or an annual maintenance contract.";
const faqs = [
  { q: "Do you maintain systems installed by someone else?", a: "Yes. We take over existing ZKTeco and eSSL installations, including ones we did not install. Send a photo of the device and we will tell you what we can do." },
  { q: "What does annual maintenance cover?", a: "Annual maintenance covers scheduled visits, priority call-outs and firmware updates for the devices and software we look after." },
  { q: "Do you train our staff?", a: "Yes. We train your HR and security staff on enrolment, reports and what to do when a device goes offline." },
  areasFaq,
];

export const metadata: Metadata = {
  alternates: { canonical: "/services/" },
  title: { absolute: title },
  description,
  openGraph: { title, description, url: "/services/" },
};

const services = [
  {
    t: "Site survey and design",
    d: "We count doors, lanes, cameras and people, check power and network, and propose a bill of materials you can read without a glossary.",
  },
  {
    t: "Installation and wiring",
    d: "Our technicians mount devices, run concealed cabling, fit electromagnetic locks and exit buttons, and label every point for the next person.",
  },
  {
    t: "Software and payroll setup",
    d: "eTimeTrackLite or ZKBio configured with your shifts, grace periods, holidays and leave rules. Export to Excel, Tally or your HRMS.",
  },
  {
    t: "Integration",
    d: "Face terminals on turnstiles, number-plate cameras on boom barriers, fire-alarm release on all lanes, visitor QR codes on lobby gates.",
  },
  {
    t: "Annual maintenance",
    d: "Scheduled visits, priority call-outs, firmware updates and standby units so attendance keeps running while a device is repaired.",
  },
  {
    t: "Training",
    d: "Half a day with your HR and security staff on enrolment, reports and what to do when a device goes offline.",
  },
];

export default function ServicesPage() {
  return (
    <>
      <Section className="pt-28 sm:pt-32">
        <SectionHeading as="h1" title="Security system installation and maintenance in Coimbatore" lead={lead} />
        <h2 className="mt-16 text-2xl font-semibold tracking-tight sm:text-3xl">What does an installation include?</h2>
        <ul className="mt-8 grid gap-x-10 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <li key={s.t} className="border-t-2 border-line-strong pt-5">
              <h3 className="text-xl font-semibold tracking-tight">{s.t}</h3>
              <p className="mt-3 leading-relaxed text-mist-2">{s.d}</p>
            </li>
          ))}
        </ul>
      </Section>
      <Section className="wash border-t border-line">
        <Answer
          q="How does an installation run?"
          a="An installation runs in four steps: a site visit to count doors, lanes and people; a proposal listing models, quantities and installation; mounting, wiring and enrolling the devices, with the software set to your shifts and holidays; then training for your HR and security staff, with support afterwards."
        />
        <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {installSteps.map(([t, d], i) => (
            <li key={t} className="border-t border-line pt-5">
              <span className="text-sm font-semibold text-beacon">Step {i + 1}</span>
              <h3 className="mt-2 text-lg font-semibold">{t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-mist-2">{d}</p>
            </li>
          ))}
        </ol>
      </Section>
      <section className="container-x pt-20">
        <div className="rounded-xl bg-ink-2 p-8 text-white sm:p-12 lg:flex lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <h2 className="display text-3xl font-semibold sm:text-4xl">Already have devices that nobody maintains?</h2>
            <p className="mt-4 text-mist-2">{takeover}</p>
          </div>
          <div className="mt-8 lg:mt-0 lg:shrink-0">
            <Button href={whatsappLink(`Hello ${site.name}, I have existing attendance or CCTV devices that need maintenance.`)} external>
              <WhatsAppIcon /> Ask about AMC
            </Button>
          </div>
        </div>
      </section>
      <Section>
        <FaqList faqs={faqs} title="Questions about installation and maintenance" />
      </Section>
      <JsonLd
        data={pageGraph("WebPage", "/services/", title, description, [
          breadcrumbSchema([["Services", "/services/"]]),
          {
            "@type": "Service",
            name: "Security system installation and maintenance",
            serviceType: services.map((s) => s.t),
            provider: { "@id": `${site.url}/#business` },
            areaServed: site.serviceAreas.map((a) => ({ "@type": "City", name: a })),
          },
          faqSchema(faqs),
        ])}
      />
    </>
  );
}
