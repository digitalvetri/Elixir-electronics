import type { Metadata } from "next";
import { Button } from "@/components/site/Buttons";
import { Section, SectionHeading } from "@/components/site/Section";
import { areasFaq } from "@/data/seo";
import { Answer, breadcrumbSchema, FaqList, faqSchema, JsonLd, pageGraph } from "@/components/site/Faq";
import { site } from "@/lib/site";

const title = `About ${site.name} | Security Systems, Coimbatore`;
const description = `${site.name} has supplied and installed security systems in Coimbatore since ${site.foundedYear}. Authorised partner for ZKTeco and eSSL.`;
const who = `${site.name} is a security systems supplier and installer based in Coimbatore, Tamil Nadu. Founded in ${site.foundedYear}, it is an authorised partner for ZKTeco and eSSL and supplies, installs and maintains biometric attendance, access control, turnstiles, boom barriers, CCTV, smart locks and inspection systems across Tamil Nadu.`;
const faqs = [
  { q: `When was ${site.name} founded?`, a: `${site.name} was founded in ${site.foundedYear} and has supplied and installed security systems in Coimbatore since then.` },
  { q: `Which brands does ${site.name} work with?`, a: `ZKTeco and eSSL. ${site.name} is an authorised partner for both, and every product on this site is a current model from one of the two.` },
  { q: `What does ${site.name} install?`, a: "Biometric attendance terminals, access control, flap barriers, turnstiles and boom barriers, CCTV cameras, smart locks, metal detectors and X-ray scanners, and the attendance and access software that runs them." },
  areasFaq,
];

export const metadata: Metadata = {
  alternates: { canonical: "/about/" },
  title: { absolute: title },
  description,
  openGraph: { title, description, url: "/about/" },
};

export default function AboutPage() {
  return (
    <>
      <Section className="pt-28 sm:pt-32">
        <SectionHeading as="h1"
          title={`Security systems in Coimbatore since ${site.foundedYear}`}
          lead="Elixir Electronics started as a CCTV installer for factories around Avarampalayam. Twenty years on, we supply and install the full ZKTeco and eSSL ranges for sites across Tamil Nadu, and still answer the phone ourselves."
        />
        <div className="mt-14 grid gap-12 lg:grid-cols-12">
          <div className="space-y-5 leading-relaxed text-mist lg:col-span-7">
            <p>
              Most of our customers are factory owners, facility managers, college administrators and apartment associations.
              They do not want to become experts in biometric devices. They want attendance that matches the salary sheet,
              doors that stay shut to the wrong people and cameras that actually recorded when something happened.
            </p>
            <p>
              So we sell complete, working systems: the device, the lock, the wiring, the software and the training. We stock
              ZKTeco and eSSL because between them they cover every entrance a site has, from the boom barrier to the server
              rack, and because both have service networks in India that stand behind the warranty.
            </p>
            <p>
              We are a small team and intend to stay one. The technician who installs your system is the one who comes back
              for the annual service.
            </p>
          </div>
          <dl className="grid gap-6 self-start sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
            <div className="rounded-lg border border-line bg-ink-2 p-5">
              <dt className="text-sm text-mist-2">Based in</dt>
              <dd className="mt-1 font-semibold">
                {site.address.line1}, {site.address.line2}
              </dd>
            </div>
            <div className="rounded-lg border border-line bg-ink-2 p-5">
              <dt className="text-sm text-mist-2">Brands</dt>
              <dd className="mt-1 font-semibold">Authorised partner for ZKTeco and eSSL</dd>
            </div>
            <div className="rounded-lg border border-line bg-ink-2 p-5">
              <dt className="text-sm text-mist-2">We install in</dt>
              <dd className="mt-1 font-semibold">{site.serviceAreas.join(", ")}</dd>
            </div>
            <div className="rounded-lg border border-line bg-ink-2 p-5">
              <dt className="text-sm text-mist-2">Hours</dt>
              <dd className="mt-1 font-semibold">{site.hours}</dd>
            </div>
          </dl>
        </div>
        <div className="mt-12">
          <Button href="/contact" variant="navy">
            Visit or call us
          </Button>
        </div>
      </Section>
      <Section className="wash border-t border-line">
        <Answer q={`Who is ${site.name}?`} a={who} />
      </Section>
      <Section className="border-t border-line">
        <FaqList faqs={faqs} title={`Questions about ${site.name}`} />
      </Section>
      <JsonLd data={pageGraph("AboutPage", "/about/", title, description, [breadcrumbSchema([["About", "/about/"]]), faqSchema(faqs)])} />
    </>
  );
}
