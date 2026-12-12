import Link from "next/link";
import { Button, WhatsAppIcon } from "@/components/site/Buttons";
import { DeviceGlyph } from "@/components/site/DeviceGlyph";
import { Section, SectionHeading } from "@/components/site/Section";
import { SecureBuilding } from "@/components/site/SecureBuilding";
import { LazyHeroScene, LazyProductViewer } from "@/components/three/lazy";
import { categories, products, productsIn, solutions } from "@/data/catalog";
import { getMedia } from "@/data/media";
import { ProductPhoto } from "@/components/site/ProductPhoto";
import { site, whatsappLink } from "@/lib/site";

export default function Home() {
  const featured = products.filter((p) => p.featured).slice(0, 4);
  return (
    <>
      {/* Hero */}
      <section className="dark-section relative overflow-hidden bg-navy text-white">
        <div className="blueprint absolute inset-0 opacity-60" aria-hidden />
        <div
          className="absolute inset-0 bg-[radial-gradient(70%_60%_at_70%_40%,rgba(46,229,157,0.10),transparent_65%)]"
          aria-hidden
        />
        <div className="container-x relative grid min-h-[100svh] items-center gap-10 pb-16 pt-28 lg:grid-cols-12 lg:pb-20">
          <div className="lg:col-span-6">
            <p className="text-sm text-white/65">
              Authorised ZKTeco and eSSL partner, Coimbatore, since{" "}
              {site.foundedYear}
            </p>
            <h1 className="display mt-5 text-[44px] font-semibold leading-[0.95] sm:text-6xl lg:text-7xl">
              The door opens
              <br />
              for the right person.
            </h1>
            <p className="mt-6 max-w-lg text-base leading-relaxed text-white/75 sm:text-lg">
              Biometric attendance, access control, turnstiles, boom barriers
              and CCTV, supplied and installed by one team and run from one
              software. For factories, offices, campuses and apartments across
              Tamil Nadu.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Button
                href={whatsappLink(
                  `Hello ${site.name}, I would like to discuss a security system for my site.`,
                )}
                external
              >
                <WhatsAppIcon /> Talk to us on WhatsApp
              </Button>
              <Button href="/products" variant="ghostDark">
                Browse the catalogue
              </Button>
            </div>
            <dl className="mt-14 grid max-w-md grid-cols-3 gap-6 border-t border-white/12 pt-6 text-sm">
              <div>
                <dt className="text-white/55">Sites installed</dt>
                <dd className="mt-1 font-semibold">1,200 and counting</dd>
              </div>
              <div>
                <dt className="text-white/55">Response</dt>
                <dd className="mt-1 font-semibold">Same-day in Coimbatore</dd>
              </div>
              <div>
                <dt className="text-white/55">Support</dt>
                <dd className="mt-1 font-semibold">AMC with on-site visits</dd>
              </div>
            </dl>
          </div>
          <div className="relative h-[52vw] min-h-[340px] lg:col-span-6 lg:h-[640px]">
            <LazyHeroScene />
          </div>
        </div>
      </section>

      {/* Scroll tour */}
      <SecureBuilding />

      {/* Categories */}
      <Section>
        <SectionHeading
          title="Everything between the gate and the server room"
          lead="Two manufacturers, one catalogue. Pick by what you need to secure and we will match the model, or ask us and we will come and look."
        />
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => {
            const n = productsIn(c.slug).length;
            return (
              <li key={c.slug}>
                <Link
                  href={`/products/${c.slug}`}
                  className="group flex h-full flex-col rounded-lg border border-line bg-white p-6 transition-colors hover:border-navy"
                >
                  <div className="flex items-start justify-between">
                    <span className="text-navy">
                      <DeviceGlyph model={c.model} className="size-12" />
                    </span>
                    <span className="text-sm text-steel">
                      {n} {n === 1 ? "product" : "products"}
                    </span>
                  </div>
                  <h3 className="mt-6 text-xl font-semibold tracking-tight">
                    {c.name}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-steel">
                    {c.description}
                  </p>
                  <span className="mt-5 text-sm font-medium text-navy group-hover:underline">
                    See{" "}
                    {c.short === c.short.toUpperCase()
                      ? c.short
                      : c.short.toLowerCase()}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </Section>

      {/* Featured */}
      <Section className="bg-white">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            title="The models we install most"
            lead="Drag to turn them. Every one is on our shelf in Coimbatore, ready to demo."
          />
          <Button href="/products" variant="ghost" className="shrink-0">
            All products
          </Button>
        </div>
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((p) => (
            <li
              key={p.slug}
              className="flex flex-col rounded-lg border border-line bg-paper"
            >
              <div className="relative h-64 overflow-hidden rounded-t-lg border-b border-line">
                {getMedia(p.slug) ? (
                  <ProductPhoto
                    media={getMedia(p.slug)!}
                    alt={`${p.brand} ${p.name}`}
                    className="absolute inset-0"
                    sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                  />
                ) : (
                  <LazyProductViewer
                    model={p.model}
                    className="absolute inset-0"
                  />
                )}
              </div>
              <div className="flex flex-1 flex-col p-5">
                <span className="text-xs text-steel">{p.brand}</span>
                <h3 className="mt-1 text-lg font-semibold tracking-tight">
                  {p.name}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-steel">
                  {p.highlights[0]}
                </p>
                <Link
                  href={`/products/${p.category}/${p.slug}`}
                  className="mt-4 text-sm font-medium text-navy hover:underline"
                >
                  View and request a quote
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      {/* Solutions */}
      <Section>
        <SectionHeading
          title="Start from the place, not the product"
          lead="Tell us what kind of site you run and we will show the set of devices that usually goes in."
        />
        <ul className="mt-12 divide-y divide-line border-y border-line">
          {solutions.map((s) => (
            <li key={s.slug}>
              <Link
                href={`/solutions/${s.slug}`}
                className="group grid gap-2 py-6 sm:grid-cols-12 sm:items-baseline sm:gap-6"
              >
                <h3 className="text-xl font-semibold tracking-tight sm:col-span-4">
                  {s.name}
                </h3>
                <p className="text-steel sm:col-span-6">{s.headline}</p>
                <span className="text-sm font-medium text-navy group-hover:underline sm:col-span-2 sm:text-right">
                  What goes in
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      {/* Why Elixir */}
      <Section className="dark-section bg-navy text-white">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="display text-3xl font-semibold sm:text-4xl lg:text-[44px]">
              Why buy from an installer, not a marketplace
            </h2>
            <p className="mt-5 text-white/75">
              A fingerprint terminal is only as good as the wiring behind it,
              the software on the HR desk and the person who answers when it
              stops punching. We do all three, and we have done so since{" "}
              {site.foundedYear}.
            </p>
            <div className="mt-8">
              <Button href="/about" variant="ghostDark">
                About Elixir Electronics
              </Button>
            </div>
          </div>
          <dl className="grid gap-8 sm:grid-cols-3 lg:col-span-7 lg:grid-cols-1 lg:gap-6">
            {[
              [
                "Supply",
                "Genuine ZKTeco and eSSL stock, with manufacturer warranty, and the accessories that datasheets forget: locks, power supplies, cabling.",
              ],
              [
                "Install",
                "Our own technicians survey the site, run the wiring, mount the devices and configure the software with your shifts and holidays.",
              ],
              [
                "Support",
                "Annual maintenance with on-site visits, remote software help and replacement units so attendance never stops.",
              ],
            ].map(([t, d]) => (
              <div key={t} className="border-l-2 border-beacon pl-5">
                <dt className="text-lg font-semibold">{t}</dt>
                <dd className="mt-2 text-sm leading-relaxed text-white/75">
                  {d}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </Section>

      {/* Process */}
      <Section>
        <SectionHeading
          title="From first call to first punch"
          lead="Most office installations are live within a week of the site visit."
        />
        <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {[
            [
              "Site visit",
              "We walk the site with you, count doors, lanes and people, and check power and network points.",
            ],
            [
              "Proposal",
              "A clear bill of materials with models, quantities, installation and AMC, usually within two working days.",
            ],
            [
              "Installation",
              "Devices mounted, wired and enrolled. Software configured with your shifts, grace periods and holidays.",
            ],
            [
              "Training and support",
              "Your HR and security staff trained on the software. Then we stay on call.",
            ],
          ].map(([t, d], i) => (
            <li key={t} className="relative border-t-2 border-navy pt-5">
              <span className="text-sm text-steel">Step {i + 1}</span>
              <h3 className="mt-1 text-lg font-semibold">{t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-steel">{d}</p>
            </li>
          ))}
        </ol>
      </Section>

      {/* CTA */}
      <section className="container-x">
        <div className="rounded-xl border border-line bg-white p-8 sm:p-12 lg:flex lg:items-center lg:justify-between lg:gap-12">
          <div className="max-w-xl">
            <h2 className="display text-3xl font-semibold sm:text-4xl">
              Tell us about your site. We will tell you what it needs.
            </h2>
            <p className="mt-4 text-steel">
              Send a message with the type of site and roughly how many people
              or doors. You will hear back the same working day.
            </p>
          </div>
          <div className="mt-8 flex flex-wrap gap-3 lg:mt-0 lg:shrink-0">
            <Button
              href={whatsappLink(
                `Hello ${site.name}, I would like a site visit. My site is a: `,
              )}
              external
            >
              <WhatsAppIcon /> Message on WhatsApp
            </Button>
            <Button href="/contact" variant="ghost">
              Other ways to reach us
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
