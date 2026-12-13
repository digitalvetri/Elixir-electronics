import type { Metadata } from "next";
import { Button } from "@/components/site/Buttons";
import { Section, SectionHeading } from "@/components/site/Section";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: "/about/" },
  title: "About",
  description: `${site.name} has supplied and installed security systems in Coimbatore since ${site.foundedYear}. Authorised partner for ZKTeco and eSSL.`,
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
    </>
  );
}
