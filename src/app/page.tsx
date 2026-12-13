import type { Metadata } from "next";
import Link from "next/link";
import { CameraHero } from "@/components/hero/CameraHero";
import { TerminalSection } from "@/components/terminal/TerminalSection";
import { ClosingCall } from "@/components/site/ClosingCall";
import { Reveal, RevealText } from "@/components/motion/Reveal";
import { Button, PlusDot } from "@/components/site/Buttons";
import { DeviceGlyph } from "@/components/site/DeviceGlyph";
import { ProductPhoto } from "@/components/site/ProductPhoto";
import { Kicker, Section, SectionHeading } from "@/components/site/Section";
import { categories, getProduct, products, productsIn, solutions } from "@/data/catalog";
import { answers, faqs, homeMeta, terminalTable } from "@/data/home-answers";
import { getMedia } from "@/data/media";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: homeMeta.title },
  description: homeMeta.description,
  alternates: { canonical: "/" },
  openGraph: { title: homeMeta.title, description: homeMeta.description, url: "/" },
};

export default function Home() {
  const featured = products.filter((p) => p.featured).slice(0, 4);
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
  return (
    <>
      <CameraHero />

      {/* Who we are, next to the iClock 990 attendance terminal in 3D */}
      <TerminalSection />

      {/* What we install */}
      <Section id="ranges" className="border-t border-line">
        <SectionHeading title={answers.ranges.q} lead={answers.ranges.a} />
        <ul className="tiles mt-12 grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((c) => (
            <li key={c.slug} className="bg-ink">
              <Link href={`/products/${c.slug}`} className="group flex h-full flex-col gap-3 p-6 transition-colors hover:bg-ink-2">
                <span className="chip">
                  <DeviceGlyph model={c.model} className="size-7" />
                </span>
                <h3 className="text-lg font-semibold tracking-tight">{c.name}</h3>
                <p className="text-sm leading-relaxed text-mist-2">{c.description}</p>
                <span className="mt-auto pt-2 text-xs text-mist-2">{productsIn(c.slug).length} models</span>
              </Link>
            </li>
          ))}
          <li className="bg-ink">
            <Link href="/products" className="group flex h-full flex-col justify-end gap-2 p-6 transition-colors hover:bg-ink-2">
              <h3 className="text-lg font-semibold tracking-tight">All {products.length} products</h3>
              <p className="text-sm leading-relaxed text-mist-2">The full catalogue with photos, specifications and a quote list.</p>
            </Link>
          </li>
        </ul>
      </Section>

      <Section id="sites" className="wash border-t border-line">
        <SectionHeading center title={answers.sites.q} lead={answers.sites.a} />
        <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {solutions.map((s, i) => {
            const first = getProduct(s.recommended[0] ?? "");
            return (
              <Reveal as="li" key={s.slug} delay={(i % 3) * 90}>
                <Link href={`/solutions/${s.slug}`} className="card group relative flex h-72 flex-col overflow-hidden p-6">
                  <div className="absolute -bottom-6 -right-6 text-white/[0.06] transition-transform duration-700 ease-out group-hover:-translate-y-2 group-hover:scale-105" aria-hidden>
                    {first && <DeviceGlyph model={first.model} className="size-52" />}
                  </div>
                  <h3 className="display relative text-2xl font-semibold">{s.name}</h3>
                  <p className="relative mt-2 max-w-xs text-sm leading-relaxed text-mist-2">{s.headline}</p>
                  <ul className="relative mt-auto flex flex-wrap gap-1.5 text-xs text-mist-2">
                    {s.recommended.slice(0, 3).map((slug) => {
                      const p = getProduct(slug);
                      return p ? (
                        <li key={slug} className="rounded-full border border-line px-2.5 py-1">
                          {p.name}
                        </li>
                      ) : null;
                    })}
                  </ul>
                  <PlusDot className="absolute bottom-5 right-5" />
                </Link>
              </Reveal>
            );
          })}
        </ul>
      </Section>

      {/* Chapter 7: featured models */}
      <Section id="models" className="band border-t border-line">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading title={answers.models.q} lead={answers.models.a} />
          <Reveal delay={200}>
            <Button href="/products" variant="ghost" className="shrink-0">
              All {products.length} products
            </Button>
          </Reveal>
        </div>
        <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((p, i) => {
            const media = getMedia(p.slug);
            return (
              <Reveal as="li" key={p.slug} delay={i * 90}>
                <Link href={`/products/${p.category}/${p.slug}`} className="card group flex h-full flex-col overflow-hidden">
                  <div className="relative h-64 overflow-hidden rounded-t-lg">
                    {media ? (
                      <ProductPhoto media={media} alt={`${p.brand} ${p.name}`} className="absolute inset-0" sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" />
                    ) : (
                      <div className="absolute inset-0 grid place-items-center bg-ink-3 text-mist-2">
                        <DeviceGlyph model={p.model} className="size-24" />
                      </div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <span className="text-xs text-mist-2">{p.brand}</span>
                    <h3 className="mt-1 text-lg font-semibold tracking-tight">{p.name}</h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-mist-2">{p.highlights[0]}</p>
                    <span className="mt-4 text-sm font-medium text-beacon">View and request a quote</span>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </ul>
      </Section>

      {/* Why an installer */}
      <section className="dark-island relative overflow-hidden border-t border-line bg-ink-2">
        <div className="blueprint absolute inset-0" aria-hidden />
        <div className="container-x relative grid gap-12 py-24 lg:grid-cols-12 lg:py-32">
          <div className="lg:col-span-5">
            <Reveal>
              <Kicker>Supplied, installed, supported. One team.</Kicker>
            </Reveal>
            <RevealText as="h2" text={answers.installer.q} className="display h-chapter mt-4 font-semibold" delay={80} />
            <Reveal as="p" delay={240} className="mt-6 max-w-md text-mist-2 sm:text-lg">
              {answers.installer.a}
            </Reveal>
            <Reveal delay={320} className="mt-8">
              <Button href="/about" variant="ghost">
                About Elixir Electronics
              </Button>
            </Reveal>
          </div>
          <dl className="grid gap-8 self-center sm:grid-cols-3 lg:col-span-7 lg:grid-cols-1 lg:gap-7">
            {[
              ["Supply", "Genuine ZKTeco and eSSL stock with manufacturer warranty, and the accessories that datasheets forget: locks, power supplies, cabling."],
              ["Install", "Our own technicians survey the site, run the wiring, mount the devices and configure the software with your shifts and holidays."],
              ["Support", "Annual maintenance with on-site visits, remote software help and replacement units so attendance never stops."],
            ].map(([t, d], i) => (
              <Reveal key={t} delay={120 + i * 120} className="border-l-2 border-beacon pl-5">
                <dt className="text-xl font-semibold">{t}</dt>
                <dd className="mt-2 max-w-lg text-[15px] leading-relaxed text-mist-2">{d}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </section>

      {/* Process */}
      <Section className="wash border-t border-line">
        <SectionHeading title={answers.process.q} lead={answers.process.a} />
        <ol className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Site visit", "We walk the site with you, count doors, lanes and people, and check power and network points."],
            ["Proposal", "A clear bill of materials with models, quantities, installation and AMC."],
            ["Installation", "Devices mounted, wired and enrolled. Software configured with your shifts, grace periods and holidays."],
            ["Training and support", "Your HR and security staff trained on the software. Then we stay on call."],
          ].map(([t, d], i) => (
            <Reveal as="li" key={t} delay={i * 110} className="relative border-t border-line pt-6">
              <span className="absolute -top-px left-0 h-px w-12 bg-beacon" aria-hidden />
              <span className="display grad-text text-4xl font-semibold">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-4 text-lg font-semibold">{t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-mist-2">{d}</p>
            </Reveal>
          ))}
        </ol>
      </Section>

      {/* Attendance terminals side by side */}
      <Section id="compare" className="border-t border-line">
        <SectionHeading title={answers.terminals.q} lead={answers.terminals.a} />
        <Reveal className="mt-12 overflow-x-auto">
          <table className="compare-table w-full min-w-[640px] text-left text-sm">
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
                        {p.brand} {p.name}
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
        </Reveal>
        <p className="mt-4 text-sm text-mist-2">
          Capacities are the manufacturers&apos; published figures. See every terminal under{" "}
          <Link href="/products/time-attendance" className="font-medium text-beacon underline-offset-4 hover:underline">
            time and attendance
          </Link>
          , or the usual set for a{" "}
          <Link href="/solutions/factory" className="font-medium text-beacon underline-offset-4 hover:underline">
            factory
          </Link>{" "}
          and an{" "}
          <Link href="/solutions/office" className="font-medium text-beacon underline-offset-4 hover:underline">
            office
          </Link>
          .
        </p>
      </Section>

      {/* Questions buyers ask */}
      <Section id="faq" className="wash border-t border-line">
        <SectionHeading title="Questions buyers ask" />
        <dl className="mt-12 grid gap-x-12 gap-y-10 lg:grid-cols-2">
          {faqs.map((f, i) => (
            <Reveal key={f.q} delay={(i % 2) * 90} className="border-t border-line pt-6">
              <dt>
                <h3 className="text-lg font-semibold tracking-tight">{f.q}</h3>
              </dt>
              <dd className="mt-3 max-w-xl text-[15px] leading-relaxed text-mist-2">{f.a}</dd>
            </Reveal>
          ))}
        </dl>
        <p className="mt-10 text-sm text-mist-2">
          More on{" "}
          <Link href="/services" className="font-medium text-beacon underline-offset-4 hover:underline">
            installation and annual maintenance
          </Link>
          , the{" "}
          <Link href="/products/video-surveillance" className="font-medium text-beacon underline-offset-4 hover:underline">
            CCTV cameras
          </Link>{" "}
          we fit, and{" "}
          <Link href="/contact" className="font-medium text-beacon underline-offset-4 hover:underline">
            how to reach us
          </Link>
          .
        </p>
      </Section>

      <ClosingCall />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
