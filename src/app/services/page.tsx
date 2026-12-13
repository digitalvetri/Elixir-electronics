import type { Metadata } from "next";
import Link from "next/link";
import { Button, WhatsAppIcon } from "@/components/site/Buttons";
import { Section, SectionHeading } from "@/components/site/Section";
import { categories, productsIn } from "@/data/catalog";
import { installFaq, locationFaq, priceFaq, quoteSteps } from "@/data/seo";
import { Answer, breadcrumbSchema, FaqList, faqSchema, JsonLd, pageGraph } from "@/components/site/Faq";
import { site, whatsappLink, ogImages } from "@/lib/site";

const title = `Security System Installation Coimbatore | ${site.name}`;
const description = "Supply and installation of ZKTeco and eSSL attendance, access control, turnstile, boom barrier, CCTV and smart lock systems in Coimbatore.";
const lead = `${site.name} supplies and installs ZKTeco and eSSL security systems in Coimbatore, and has done so since ${site.foundedYear}. One team handles both, across seven ranges: time and attendance, access control, entrance control, video surveillance, smart locks, security inspection and the software that runs them.`;

/** What gets installed in each range, described from the products themselves. */
const installs: Record<string, string> = {
  "time-attendance": "Face, fingerprint and palm terminals at the points where staff punch in, connected over the network to the attendance software.",
  "access-control": "Door controllers and door terminals wired to readers, electric locks, door sensors and exit buttons.",
  "entrance-control": "Flap barriers and tripod turnstiles for people, and boom barriers with licence plate cameras for vehicles.",
  "video-surveillance": "IP dome cameras indoors and bullet cameras outdoors.",
  "smart-locks": "Fingerprint, card and smartphone locks for house, office and hotel room doors.",
  "security-inspection": "Walk-through and hand-held metal detectors, and an X-ray baggage scanner.",
  software: "eTimeTrackLite for eSSL terminals, and ZKBio Time Cloud and ZKBio CVSecurity for ZKTeco devices.",
};

const faqs = [
  installFaq,
  { q: `Which brands does ${site.name} install?`, a: `ZKTeco and eSSL. ${site.name} is an authorised partner for both in Coimbatore, and every product on this site is a current model from one of the two.` },
  priceFaq,
  locationFaq,
];

export const metadata: Metadata = {
  alternates: { canonical: "/services/" },
  title: { absolute: title },
  description,
  openGraph: { title, description, url: "/services/", images: ogImages },
};

export default function ServicesPage() {
  return (
    <>
      <Section className="pt-28 sm:pt-32">
        <SectionHeading as="h1" title="Security system supply and installation in Coimbatore" lead={lead} />
        <h2 className="mt-16 text-2xl font-semibold tracking-tight sm:text-3xl">What do we supply and install?</h2>
        <ul className="mt-8 grid gap-x-10 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <li key={c.slug} className="border-t-2 border-line-strong pt-5">
              <h3 className="text-xl font-semibold tracking-tight">
                <Link href={`/products/${c.slug}`} className="underline-offset-4 hover:underline">
                  {c.name}
                </Link>
              </h3>
              <p className="mt-3 leading-relaxed text-mist-2">{installs[c.slug]}</p>
              <p className="mt-3 text-sm text-mist-2">
                {productsIn(c.slug).length} {productsIn(c.slug).length === 1 ? "model" : "models"}
              </p>
            </li>
          ))}
        </ul>
      </Section>
      <Section className="wash border-t border-line">
        <Answer
          q="How do you get a quote?"
          a={`To get a quote from ${site.name}, choose the products you need, or start from your type of site, and add them to the quote list. Send the list on WhatsApp with the site type and roughly how many people, doors, lanes or cameras it has. We quote for supply and installation together.`}
        />
        <ol className="mt-10 grid gap-8 sm:grid-cols-3">
          {quoteSteps.map(([t, d], i) => (
            <li key={t} className="border-t border-line pt-5">
              <span className="text-sm font-semibold text-beacon">Step {i + 1}</span>
              <h3 className="mt-2 text-lg font-semibold">{t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-mist-2">{d}</p>
            </li>
          ))}
        </ol>
        <div className="mt-10 flex flex-wrap gap-3">
          <Button href={whatsappLink(`Hello ${site.name}, I would like a quote for supply and installation.`)} external>
            <WhatsAppIcon /> Ask for a quote
          </Button>
          <Button href="/solutions" variant="ghost">
            Start from your site type
          </Button>
        </div>
      </Section>
      <Section>
        <FaqList faqs={faqs} title="Questions about supply and installation" />
      </Section>
      <JsonLd
        data={pageGraph("WebPage", "/services/", title, description, [
          breadcrumbSchema([["Services", "/services/"]]),
          {
            "@type": "Service",
            name: "Security system supply and installation",
            serviceType: categories.map((c) => c.name),
            provider: { "@id": `${site.url}/#business` },
            areaServed: { "@type": "City", name: "Coimbatore" },
          },
          faqSchema(faqs),
        ])}
      />
    </>
  );
}
