import Link from "next/link";
import { categories } from "@/data/catalog";
import { site } from "@/lib/site";
import { Logo } from "./Header";

export function Footer() {
  return (
    <footer className="dark-section mt-24 bg-navy text-white">
      <div className="container-x grid gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-4">
          <div className="flex items-center gap-2.5">
            <Logo className="size-8 [&>path:first-child]:fill-white" />
            <span className="display text-lg font-semibold">Elixir Electronics</span>
          </div>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/70">
            Authorised partner for ZKTeco and eSSL. We supply, install and maintain attendance, access control, entrance
            control and CCTV systems across Tamil Nadu, from Coimbatore, since {site.foundedYear}.
          </p>
          <address className="mt-6 text-sm not-italic leading-relaxed text-white/70">
            {site.address.line1}
            <br />
            {site.address.line2}
            <br />
            <a href={`tel:${site.phone.replace(/\s/g, "")}`} className="text-white hover:text-beacon">
              {site.phone}
            </a>
            <br />
            <a href={`mailto:${site.email}`} className="text-white hover:text-beacon">
              {site.email}
            </a>
          </address>
        </div>
        <div className="md:col-span-3">
          <h2 className="text-sm font-semibold">Products</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-white/70">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/products/${c.slug}`} className="hover:text-white">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="md:col-span-2">
          <h2 className="text-sm font-semibold">Company</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-white/70">
            <li>
              <Link href="/solutions" className="hover:text-white">
                Solutions
              </Link>
            </li>
            <li>
              <Link href="/services" className="hover:text-white">
                Installation and AMC
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-white">
                About
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-white">
                Contact
              </Link>
            </li>
            <li>
              <Link href="/quote" className="hover:text-white">
                Quote list
              </Link>
            </li>
          </ul>
        </div>
        <div className="md:col-span-3">
          <h2 className="text-sm font-semibold">We install in</h2>
          <ul className="mt-4 flex flex-wrap gap-2 text-sm text-white/70">
            {site.serviceAreas.map((a) => (
              <li key={a} className="rounded-full border border-white/15 px-3 py-1">
                {a}
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-white/70">{site.hours}</p>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-3 py-6 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {site.name}. ZKTeco and eSSL are trademarks of their respective owners.
          </p>
          <p>Specifications are indicative. Confirm the current model and features with our team before ordering.</p>
        </div>
      </div>
    </footer>
  );
}
