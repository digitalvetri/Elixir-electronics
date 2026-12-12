import Link from "next/link";
import { ChapterNav } from "@/components/motion/ChapterNav";
import { Reveal, RevealText } from "@/components/motion/Reveal";
import { Button, PlusDot, WhatsAppIcon } from "@/components/site/Buttons";
import { DeviceGlyph } from "@/components/site/DeviceGlyph";
import { FeatureChapter } from "@/components/site/FeatureChapter";
import { ProductPhoto } from "@/components/site/ProductPhoto";
import { Kicker, Section, SectionHeading } from "@/components/site/Section";
import { ProductStage } from "@/components/site/ProductStage";
import { Statement } from "@/components/site/Statement";
import { ScrollScene } from "@/components/motion/ScrollScene";
import { getProduct, products, solutions } from "@/data/catalog";
import { getMedia } from "@/data/media";
import { site, whatsappLink } from "@/lib/site";

const chapterLinks = [
  { id: "attendance", label: "Attendance" },
  { id: "access", label: "Access" },
  { id: "entrances", label: "Entrances" },
  { id: "cameras", label: "Cameras" },
  { id: "sites", label: "Your site" },
  { id: "models", label: "Models" },
];

export default function Home() {
  const featured = products.filter((p) => p.featured).slice(0, 4);
  return (
    <>
      {/* Hero */}
      <ScrollScene as="section" mode="exit" className="relative min-h-[100svh] overflow-hidden">
        <div className="beam absolute inset-0 opacity-70" aria-hidden />
        <div className="hero-stage relative mt-16 h-[40svh] lg:absolute lg:inset-y-0 lg:left-[56%] lg:right-0 lg:mt-0 lg:h-auto">
          <div className="hero-rise absolute inset-0">
            <ProductStage slug="zkteco-speedface-v5l" alt="ZKTeco SpeedFace V5L face terminal" size={0.66} turn={false} priority />
          </div>
        </div>
        <div className="hero-copy container-x relative flex flex-col pb-24 pt-2 lg:min-h-[100svh] lg:justify-center lg:pb-32 lg:pt-32">
          <Reveal as="p" className="text-sm font-medium text-mist-2">
            Authorised ZKTeco and eSSL partner, Coimbatore, since {site.foundedYear}
          </Reveal>
          <RevealText as="h1" text={"The door opens\nfor the right person."} className="display h-hero mt-5 max-w-5xl font-semibold text-white" delay={120} />
          <Reveal as="p" delay={420} className="mt-7 max-w-lg text-base leading-relaxed text-mist-2 sm:text-lg">
            Biometric attendance, access control, turnstiles, boom barriers and CCTV. Supplied and installed by one team, run from one software, for factories, offices, campuses and apartments across Tamil Nadu.
          </Reveal>
          <Reveal delay={560} className="mt-9 flex flex-wrap gap-3">
            <Button href={whatsappLink(`Hello ${site.name}, I would like to discuss a security system for my site.`)} external>
              <WhatsAppIcon /> Talk to us on WhatsApp
            </Button>
            <Button href="/products" variant="ghost">
              Browse the catalogue
            </Button>
          </Reveal>
        </div>
        <div className="pointer-events-none absolute bottom-7 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-[11px] font-medium tracking-wide text-mist-2" aria-hidden>
          Scroll
          <span className="block h-10 w-px bg-white/40">
            <span className="cue block h-full w-px bg-beacon" />
          </span>
        </div>
      </ScrollScene>

      <ChapterNav chapters={chapterLinks} />

      <Statement
        kicker={`Elixir Electronics, Coimbatore, since ${site.foundedYear}`}
        text="We supply, install and look after every door, gate, terminal and camera on your site. One team, one software, one number to call."
      />

      {/* One device family per chapter */}
      <FeatureChapter
        id="attendance"
        number={1}
        kicker="Time and attendance"
        title={"Recognised before\nthey reach the door."}
        lead="A face terminal at the entrance records who came in and when, and pushes it straight into payroll. No cards to lose, no punching for a friend."
        second="Face, fingerprint, card or PIN on the same terminal, so a floor with dusty hands and an office with visitors run on one system. Records stay on the device when the network drops and sync when it returns."
        stats={[
          { value: 0.5, decimals: 1, prefix: "≤ ", suffix: " s", label: "to recognise a face" },
          { value: 10000, label: "faces on one terminal" },
          { value: 200000, label: "records held on the device" },
        ]}
        slug="zkteco-speedface-v5l"
        name="SpeedFace V5L"
      />
      <FeatureChapter
        id="access"
        number={2}
        kicker="Access control"
        title={"Each door knows\nwho may open it."}
        lead="Controllers in the rack decide who opens which door and when. The reader on the wall only asks the question. Lose a card and it is dead in a minute, from your desk."
        second="Time zones, anti-passback, interlocks and fire release are rules in the software, not wiring jobs. One controller runs four doors; the software runs the building."
        stats={[
          { value: 4, label: "doors per controller" },
          { value: 100000, label: "users on one controller" },
          { value: 500000, label: "events kept offline" },
        ]}
        slug="zkteco-inbio-460-pro"
        name="InBio 460 Pro"
        flip
      />
      <FeatureChapter
        id="entrances"
        number={3}
        kicker="Entrance control"
        title={"Nothing gets\npast the gate."}
        lead="Flap barriers in the lobby open for a recognised face and close behind it. At the car park, a number-plate camera lifts the boom for residents and staff and logs everyone else."
        second="Stainless steel cabinets, brushless motors rated for millions of cycles, and an emergency mode that drops every lane open when the fire alarm sounds."
        stats={[
          { value: 0.8, decimals: 1, suffix: " s", label: "flap opening time" },
          { value: 30, label: "people a minute, per lane" },
          { value: 6, suffix: " m", label: "boom length at the car park" },
        ]}
        slug="zkteco-fbl5000"
        name="FBL5000 flap barrier"
      />
      <FeatureChapter
        id="cameras"
        number={4}
        kicker="Video surveillance"
        title={"Every corner,\nrecorded."}
        lead="IP domes indoors, bullets on the perimeter, all on one recorder you can open from a phone. Footage that is actually there when something happens."
        second="Starlight sensors keep colour late into the evening, infrared takes over after that, and motorised zoom means the installer frames the shot from the ladder, not the ceiling."
        stats={[
          { value: 4, suffix: " MP", label: "resolution per camera" },
          { value: 30, suffix: " m", label: "night vision range" },
          { value: 3, suffix: "×", label: "motorised optical zoom" },
        ]}
        slug="zkteco-dome-4mp"
        name="4 MP IP dome camera"
        flip
      />

      {/* Chapter 6: solutions by site */}
      <Section id="sites" className="border-t border-line">
        <SectionHeading center title="Built for your kind of site." lead="Start from the place, not the product. Each site type has a usual set of devices, and we size it on a visit." />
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
      <Section id="models" className="border-t border-line">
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
      <section className="border-t border-line bg-ink-2">
        <div className="container-x grid gap-12 py-24 lg:grid-cols-12 lg:py-32">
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
      <Section className="border-t border-line">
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
              <span className="display text-4xl font-semibold text-white/30">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-4 text-lg font-semibold">{t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-mist-2">{d}</p>
            </Reveal>
          ))}
        </ol>
      </Section>

      {/* Closing call */}
      <section className="relative overflow-hidden border-t border-line">
        <div className="beam absolute inset-0 opacity-70" aria-hidden />
        <div className="container-x relative py-28 text-center lg:py-40">
          <RevealText as="h2" text={"Tell us about your site.\nWe will tell you what it needs."} className="display h-chapter mx-auto max-w-4xl font-semibold text-balance" />
          <Reveal as="p" delay={240} className="mx-auto mt-6 max-w-xl text-mist-2 sm:text-lg">
            Send a message with the type of site and roughly how many people or doors. You will hear back the same working day.
          </Reveal>
          <Reveal delay={360} className="mt-10 flex flex-wrap justify-center gap-3">
            <Button href={whatsappLink(`Hello ${site.name}, I would like a site visit. My site is a: `)} external>
              <WhatsAppIcon /> Message on WhatsApp
            </Button>
            <Button href="/contact" variant="ghost">
              Other ways to reach us
            </Button>
          </Reveal>
        </div>
      </section>
    </>
  );
}
