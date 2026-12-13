import type { Metadata } from "next";
import { Button, WhatsAppIcon } from "@/components/site/Buttons";
import { Section, SectionHeading } from "@/components/site/Section";
import { site, whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: "/services/" },
  title: "Installation, integration and AMC",
  description: "Site survey, installation, payroll integration and annual maintenance for ZKTeco and eSSL systems across Tamil Nadu.",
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
        <SectionHeading as="h1" title="Installation, integration and maintenance" lead="A device in a box is not a security system. These are the parts of the job that make it work on day one and on day one thousand." />
        <ul className="mt-12 grid gap-x-10 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <li key={s.t} className="border-t-2 border-line-strong pt-5">
              <h2 className="text-xl font-semibold tracking-tight">{s.t}</h2>
              <p className="mt-3 leading-relaxed text-mist-2">{s.d}</p>
            </li>
          ))}
        </ul>
      </Section>
      <section className="container-x">
        <div className="rounded-xl bg-ink-2 p-8 text-white sm:p-12 lg:flex lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <h2 className="display text-3xl font-semibold sm:text-4xl">Already have devices that nobody maintains?</h2>
            <p className="mt-4 text-mist-2">We take over existing ZKTeco and eSSL installations, including ones we did not install. Send a photo of the device and we will tell you what we can do.</p>
          </div>
          <div className="mt-8 lg:mt-0 lg:shrink-0">
            <Button href={whatsappLink(`Hello ${site.name}, I have existing attendance or CCTV devices that need maintenance.`)} external>
              <WhatsAppIcon /> Ask about AMC
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
