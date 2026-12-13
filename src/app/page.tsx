import Link from "next/link";
import { EnterPreview } from "@/components/exhibit/EnterPreview";
import { Film } from "@/components/film/Film";
import { ClosingCall } from "@/components/site/ClosingCall";
import { Reveal, RevealText } from "@/components/motion/Reveal";
import { Arrow, Button, PlusDot, WhatsAppIcon } from "@/components/site/Buttons";
import { DeviceGlyph } from "@/components/site/DeviceGlyph";
import { ProductPhoto } from "@/components/site/ProductPhoto";
import { Kicker, Section, SectionHeading } from "@/components/site/Section";
import { categories, getProduct, products, productsIn, solutions } from "@/data/catalog";
import { getMedia } from "@/data/media";
import { site, whatsappLink } from "@/lib/site";


export default function Home() {
  const featured = products.filter((p) => p.featured).slice(0, 4);
  return (
    <>
      <Film />

      {/* Who we are, and the way into the camera in 3D */}
      <section className="relative overflow-hidden">
        <div className="beam absolute inset-0 opacity-60" aria-hidden />
        <div className="blueprint absolute inset-0" aria-hidden />
        <div className="container-x relative grid items-center gap-12 py-20 sm:py-24 lg:grid-cols-12 lg:gap-10 lg:py-28">
          <div className="lg:col-span-5">
            <Reveal as="p" className="text-sm font-medium text-mist-2">
              Authorised ZKTeco and eSSL partner, Coimbatore, since {site.foundedYear}
            </Reveal>
            <RevealText as="h2" text="Security systems, supplied and installed by one team." className="display mt-5 text-[2.6rem] font-semibold leading-[1.02] text-white sm:text-[3.4rem] xl:text-[4rem]" delay={120} />
            <Reveal as="p" delay={380} className="mt-7 max-w-md text-base leading-relaxed text-mist-2 sm:text-lg">
              Cameras, biometric access, attendance terminals, fire detection and the monitoring that ties them together, for offices, factories, campuses and apartments across Tamil Nadu.
            </Reveal>
            <Reveal delay={520} className="mt-9 flex flex-wrap gap-3">
              <Button href="/experience" arrow>Turn it yourself in 3D</Button>
              <Button href={whatsappLink(`Hello ${site.name}, I would like to discuss a security system for my site.`)} variant="ghost" external>
                <WhatsAppIcon /> Talk to us on WhatsApp
              </Button>
            </Reveal>
          </div>
          <Reveal delay={260} className="lg:col-span-7">
            <EnterPreview />
          </Reveal>
        </div>
      </section>

      {/* What we install */}
      <Section id="ranges" className="border-t border-line">
        <SectionHeading title="What we install." lead="Every range is on our shelf in Coimbatore. Pick one to see the models and their specifications." />
        <ul className="tiles mt-12 grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((c) => (
            <li key={c.slug} className="bg-ink">
              <Link href={`/products/${c.slug}`} data-cursor="Explore" className="group flex h-full flex-col gap-3 p-6 transition-colors hover:bg-ink-2">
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
        <SectionHeading center title="Built for your kind of site." lead="Start from the place, not the product. Each site type has a usual set of devices, and we size it on a visit." />
        <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {solutions.map((s, i) => {
            const first = getProduct(s.recommended[0] ?? "");
            return (
              <Reveal as="li" key={s.slug} delay={(i % 3) * 90}>
                <Link href={`/solutions/${s.slug}`} data-cursor="Explore" className="card group relative flex h-72 flex-col overflow-hidden p-6">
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
          <SectionHeading title="The models we install most." lead="Every one is on our shelf in Coimbatore, ready to demo. Open a model for the manufacturer's photos and specification." />
          <Reveal delay={200}>
            <Button href="/products" variant="ghost" className="shrink-0">
              All 30 products
            </Button>
          </Reveal>
        </div>
        <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((p, i) => {
            const media = getMedia(p.slug);
            return (
              <Reveal as="li" key={p.slug} delay={i * 90}>
                <Link href={`/products/${p.category}/${p.slug}`} data-cursor="View" className="card group flex h-full flex-col overflow-hidden">
                  <div className="relative h-64 overflow-hidden rounded-t-lg">
                    {media ? (
                      <ProductPhoto media={media} alt={`${p.brand} ${p.name}`} className="absolute inset-0" sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" />
                    ) : (
                      <div className="absolute inset-0 grid place-items-center bg-ink-3 text-mist-2">
                        <DeviceGlyph model={p.model} className="size-24" />
                      </div>
                    )}
                    {p.highlights[1] && <span className="card-peek">{p.highlights[1]}</span>}
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <span className="text-xs text-mist-2">{p.brand}</span>
                    <h3 className="mt-1 text-lg font-semibold tracking-tight">{p.name}</h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-mist-2">{p.highlights[0]}</p>
                    <span className="card-cta mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-beacon">View and request a quote<Arrow className="size-3.5" /></span>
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
              <Kicker>Why buy from an installer</Kicker>
            </Reveal>
            <RevealText as="h2" text={"Supplied, installed,\nsupported. One team."} className="display h-chapter mt-4 font-semibold" delay={80} />
            <Reveal as="p" delay={240} className="mt-6 max-w-md text-mist-2 sm:text-lg">
              A fingerprint terminal is only as good as the wiring behind it, the software on the HR desk and the person who answers when it stops punching. We do all three, and have done since {site.foundedYear}.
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
        <SectionHeading title="From first call to first punch." lead="Most office installations are live within a week of the site visit." />
        <ol className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Site visit", "We walk the site with you, count doors, lanes and people, and check power and network points."],
            ["Proposal", "A clear bill of materials with models, quantities, installation and AMC, usually within two working days."],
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

      <ClosingCall />
    </>
  );
}
