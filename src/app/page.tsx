import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/app/contact/ContactForm";
import { Chapter } from "@/components/home/Chapter";
import { OrbCamera } from "@/components/home/OrbCamera";
import { Rooms } from "@/components/home/Rooms";
import { SiteTabs } from "@/components/home/SiteTabs";
import { TerminalSection } from "@/components/terminal/TerminalSection";
import { Button, WhatsAppIcon } from "@/components/site/Buttons";
import { categories, getCategory, getProduct, products, productsIn, solutions, type CategorySlug } from "@/data/catalog";
import { answers, faqs, homeMeta, terminalTable } from "@/data/home-answers";
import { quoteSteps } from "@/data/seo";
import { ogImages, site, whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: homeMeta.title },
  description: homeMeta.description,
  alternates: { canonical: "/" },
  openGraph: { title: homeMeta.title, description: homeMeta.description, url: "/", images: ogImages },
};

const count = (c: CategorySlug) => productsIn(c).length;

/** The ranges that get a chapter of their own. Every figure is from the catalogue. */
const chapters: {
  id: string;
  label: string;
  title: string;
  lead: string;
  points: string[];
  links: { href: string; text: string }[];
  image: string;
  size: [number, number];
  aura: "dawn" | "ember";
}[] = [
  {
    id: "face",
    label: "Face recognition",
    title: "Attendance that knows a face",
    lead: "Face recognition terminals check people in without a touch, at a desk, a door or a factory gate.",
    points: ["SpeedFace-V5L stores 10,000 faces and 10,000 fingerprints", "Anti-spoofing against photo, video and 3D mask attacks", `${count("face-recognition")} models, from desk units to weatherproof door stations`],
    links: [{ href: "/products/face-recognition", text: "See all face recognition terminals" }],
    image: "/stage/aiface-neptune.webp",
    size: [1250, 1250],
    aura: "dawn",
  },
  {
    id: "fingerprint",
    label: "Fingerprint attendance",
    title: "One touch, one punch",
    lead: "Fingerprint, palm and card terminals that record who came in and when, for a small shop or a factory gate.",
    points: ["iClock 990 holds 40,000 fingerprints and 800,000 records", "X990 identifies a finger in under half a second", `${count("fingerprint-attendance")} models to compare`],
    links: [{ href: "/products/fingerprint-attendance", text: "See all fingerprint terminals" }],
    image: "/stage/wl20.webp",
    size: [660, 900],
    aura: "dawn",
  },
  {
    id: "access",
    label: "Access control",
    title: "Every door decides who gets in",
    lead: "Controllers for one, two or four doors, with readers that take a card, a code, a fingerprint, a face or a QR code.",
    points: ["InBio 460 Pro Plus runs four doors and holds 100,000 users", "C3-200 Plus runs two doors on cards and dynamic QR codes", `${count("access-control")} controllers and ${count("readers")} readers, cards and tags`],
    links: [
      { href: "/products/access-control", text: "Access controllers" },
      { href: "/products/readers", text: "Readers and cards" },
    ],
    image: "/stage/inbio-260-pro-plus.webp",
    size: [900, 545],
    aura: "dawn",
  },
  {
    id: "speed-gates",
    label: "Flap and swing barriers",
    title: "Lobbies that keep moving",
    lead: "Flap and swing barriers open for the right person and stay shut for the next.",
    points: ["FBL500 opens in 0.8 seconds and passes 30 people a minute", "FB-E-1000 opens by itself if the power fails", `${count("speed-gates")} flap and swing barriers`],
    links: [{ href: "/products/speed-gates", text: "See all flap and swing barriers" }],
    image: "/stage/fb-ef-2213.webp",
    size: [900, 828],
    aura: "ember",
  },
  {
    id: "turnstiles",
    label: "Turnstiles",
    title: "One person, one turn",
    lead: "Tripod and full-height turnstiles for factory gates, campuses and perimeters.",
    points: ["TS1000 Plus passes 25 people a minute", "Its arm drops automatically when the power is off", `${count("turnstiles")} tripod and full-height models`],
    links: [{ href: "/products/turnstiles", text: "See all turnstiles" }],
    image: "/stage/et-1219.webp",
    size: [832, 900],
    aura: "ember",
  },
  {
    id: "parking",
    label: "Boom barriers and parking",
    title: "Gates that read the number plate",
    lead: "Boom barriers, bollards and number-plate cameras for apartments, factories and car parks.",
    points: ["BG300 boom barrier opens in 1.5 to 6 seconds", "LRM300 reads plates at 3 to 10 m, day and night", `${count("boom-barriers")} barriers, bollards, cameras and sensors`],
    links: [
      { href: "/products/boom-barriers", text: "Boom barriers and parking" },
      { href: "/products/gate-automation", text: "Gate and shutter motors" },
    ],
    image: "/stage/bg300.webp",
    size: [1024, 829],
    aura: "ember",
  },
  {
    id: "cctv",
    label: "CCTV cameras",
    title: "Cameras that see in the dark",
    lead: "IP and HD analog cameras for shop floors, corridors and perimeters.",
    points: ["4 MP dome with motorised zoom and 30 m infrared", "IP67 bullet camera with a 2.8 to 12 mm lens", `${count("video-surveillance")} cameras and video intercom products`],
    links: [{ href: "/products/video-surveillance", text: "See all CCTV cameras" }],
    image: "/stage/dl-854n28b-e3.webp",
    size: [500, 500],
    aura: "ember",
  },
  {
    id: "locks",
    label: "Smart and hotel locks",
    title: "Doors that open without a key",
    lead: "Smart locks for homes and offices, card locks for hotel rooms, and safes for what stays behind.",
    points: ["TL300Z opens by fingerprint, passcode, card or phone", "LH6000 hotel lock opens with 13.56 MHz Mifare cards", `${count("smart-locks")} smart locks, ${count("hotel-locks")} hotel locks and ${count("safes")} safes`],
    links: [
      { href: "/products/smart-locks", text: "Smart door locks" },
      { href: "/products/hotel-locks", text: "Hotel locks" },
    ],
    image: "/stage/hl700.webp",
    size: [672, 900],
    aura: "ember",
  },
];

export default function Home() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${site.url}/#webpage`,
        url: `${site.url}/`,
        name: homeMeta.title,
        description: homeMeta.description,
        inLanguage: "en-IN",
        isPartOf: { "@id": `${site.url}/#website` },
        about: { "@id": `${site.url}/#business` },
      },
      {
        "@type": "FAQPage",
        "@id": `${site.url}/#faq`,
        mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
    ],
  };
  const tabs = solutions.map((s) => ({
    slug: s.slug,
    name: s.name,
    headline: s.headline,
    description: s.description,
    items: s.recommended
      .map((slug) => getProduct(slug))
      .filter((p): p is NonNullable<typeof p> => Boolean(p))
      .map((p) => ({ href: `/products/${p.category}/${p.slug}`, name: p.name, range: getCategory(p.category)?.short ?? "" })),
  }));

  return (
    <>
      <Chapter id="welcome" label="Welcome" first aura="ember" art={<OrbCamera />}>
        <h1 className="display h-hero font-semibold">Every corner, covered.</h1>
        <p className="lead">CCTV, biometric access and attendance systems, supplied and installed by one team in Coimbatore.</p>
        <div className="flex flex-wrap gap-3">
          <Button href={whatsappLink(`Hello ${site.name}, I would like a quote.`)} external>
            <WhatsAppIcon /> Get a quote
          </Button>
          <Button href="/products" variant="ghost">
            See all {products.length} products
          </Button>
        </div>
        <p className="text-sm text-mist-2">
          On the disc:{" "}
          <Link href="/products/video-surveillance/bl-52t28l" className="more">
            BL-52T28L bullet camera
          </Link>
          , 2 MP, 2.8 to 12 mm zoom, IP67. Move your pointer and it follows.
        </p>
      </Chapter>

      {chapters.map((c, i) => (
        <Chapter key={c.id} id={c.id} label={c.label} flip={i % 2 === 0} aura={c.aura} image={c.image} imageSize={c.size}>
          <h2 className="display h-sec">{c.title}</h2>
          <p className="lead">{c.lead}</p>
          <ul className="points">
            {c.points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-x-7 gap-y-2">
            {c.links.map((l) => (
              <Link key={l.href} href={l.href} className="more">
                {l.text}
              </Link>
            ))}
          </div>
        </Chapter>
      ))}

      {/* Every range */}
      <section id="ranges" data-dot="All ranges" className="chapter plain">
        <div className="container-x">
          <div className="grid items-end gap-6 lg:grid-cols-[7fr_5fr] lg:gap-16">
            <h2 className="display h-sec rv">{answers.ranges.q}</h2>
            <p className="lead rv">{answers.ranges.a}</p>
          </div>
          <ul className="mt-12 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c) => (
              <li key={c.slug} className="rv">
                <Link href={`/products/${c.slug}`} className="group flex items-baseline justify-between gap-4 border-b border-line py-4">
                  <span className="text-lg font-medium group-hover:text-beacon">{c.name}</span>
                  <span className="shrink-0 text-sm text-mist-2">{count(c.slug)} models</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-10">
            <Button href="/products" variant="ghost">
              Search all {products.length} products
            </Button>
          </div>
        </div>
      </section>

      {/* Pick a site, see its usual set */}
      <section id="sites" data-dot="Your kind of site" className="chapter plain">
        <div className="container-x">
          <div className="grid items-end gap-6 lg:grid-cols-[7fr_5fr] lg:gap-16">
            <h2 className="display h-sec rv">{answers.sites.q}</h2>
            <p className="lead rv">{answers.sites.a}</p>
          </div>
          <div className="mt-10">
            <SiteTabs tabs={tabs} />
          </div>
        </div>
      </section>

      {/* The iClock 990 attendance terminal in 3D */}
      <div id="terminal" data-dot="The terminal in 3D">
        <TerminalSection />
      </div>

      {/* Attendance terminals side by side */}
      <section id="compare" data-dot="Compare terminals" className="chapter plain">
        <div className="container-x">
          <div className="grid items-end gap-6 lg:grid-cols-[7fr_5fr] lg:gap-16">
            <h2 className="display h-sec rv">{answers.terminals.q}</h2>
            <p className="lead rv">{answers.terminals.a}</p>
          </div>
          <div className="rv mt-12 overflow-x-auto">
            <table className="compare-table w-full min-w-[40rem] text-left text-sm">
              <caption className="sr-only">Biometric attendance terminals compared by punch method, capacity and record storage</caption>
              <thead>
                <tr>
                  <th scope="col">Model</th>
                  <th scope="col">Punch method</th>
                  <th scope="col">Capacity</th>
                  <th scope="col">Attendance records</th>
                  <th scope="col">Best for</th>
                </tr>
              </thead>
              <tbody>
                {terminalTable.map((row) => {
                  const p = getProduct(row.slug);
                  return p ? (
                    <tr key={row.slug}>
                      <th scope="row">
                        <Link href={`/products/${p.category}/${p.slug}`} className="font-semibold underline-offset-4 hover:underline">
                          {p.name}
                        </Link>
                      </th>
                      <td>{row.punch}</td>
                      <td>{row.capacity}</td>
                      <td>{row.records}</td>
                      <td>{row.fit}</td>
                    </tr>
                  ) : null;
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-sm text-mist-2">
            Capacities are the manufacturers&apos; published figures. See every terminal under{" "}
            <Link href="/products/fingerprint-attendance" className="more">
              fingerprint attendance
            </Link>{" "}
            and{" "}
            <Link href="/products/face-recognition" className="more">
              face recognition
            </Link>
            .
          </p>
        </div>
      </section>

      {/* Three steps to a quote */}
      <section id="quote" data-dot="Getting a quote" className="chapter plain">
        <div className="container-x">
          <div className="grid items-end gap-6 lg:grid-cols-[7fr_5fr] lg:gap-16">
            <h2 className="display h-sec rv">{answers.process.q}</h2>
            <p className="lead rv">{answers.process.a}</p>
          </div>
          <Rooms steps={quoteSteps} />
          <p className="mt-8 max-w-3xl text-mist-2">
            <span className="font-medium text-mist">{answers.installer.q}</span> {answers.installer.a}
          </p>
        </div>
      </section>

      {/* Questions */}
      <section id="faq" data-dot="Questions" className="chapter plain">
        <div className="container-x grid gap-10 lg:grid-cols-[5fr_7fr] lg:gap-20">
          <div>
            <h2 className="display h-sec rv">Questions buyers ask first</h2>
            <p className="lead rv mt-6">
              {site.name} supplies and installs security systems in Coimbatore, and has done since {site.foundedYear}. More on{" "}
              <Link href="/services" className="more">
                supply and installation
              </Link>
              .
            </p>
          </div>
          <div className="faq">
            {faqs.map((f, i) => (
              <details key={f.q} open={i === 0} className="rv">
                <summary>
                  <h3>{f.q}</h3>
                  <i aria-hidden />
                </summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Contact, under a rising disc */}
      <section id="contact" data-dot="Contact" className="sunrise">
        <div className="container-x sunrise-in">
          <div>
            <h2 className="h-sec font-semibold">Tell us about your site</h2>
            <p className="mt-6 max-w-md text-lg leading-relaxed">
              The type of site and roughly how many people, doors or cameras is enough to begin. The form puts it into a WhatsApp message, ready to send.
            </p>
            <p className="mt-6 text-sm">
              {site.address.line1}, {site.address.line2}
            </p>
          </div>
          <ContactForm />
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
