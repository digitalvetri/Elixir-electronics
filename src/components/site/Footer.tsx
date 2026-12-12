import Link from "next/link";
import { categories } from "@/data/catalog";
import { site } from "@/lib/site";
import { Logo } from "./Header";

export function Footer() {
  return (
    <footer className="dark-island mt-24 border-t border-line bg-ink-2 text-mist">
      <div className="container-x grid gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-4">
          <div className="flex items-center gap-2.5">
            <Logo className="size-8" />
            <span className="display text-lg font-semibold">Elixir Electronics</span>
          </div>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-mist-2">
            Authorised partner for ZKTeco and eSSL. We supply, install and maintain attendance, access control, entrance
            control and CCTV systems across Tamil Nadu, from Coimbatore, since {site.foundedYear}.
          </p>
          <address className="mt-6 text-sm not-italic leading-relaxed text-mist-2">
            {site.address.line1}
            <br />
            {site.address.line2}
            <br />
            <a href={`tel:${site.phone.replace(/\s/g, "")}`} className="text-white hover:text-white">
              {site.phone}
            </a>
            <br />
            <a href={`mailto:${site.email}`} className="text-white hover:text-white">
              {site.email}
            </a>
          </address>
        </div>
        <div className="md:col-span-3">
          <h2 className="text-sm font-semibold">Products</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-mist-2">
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
          <ul className="mt-4 space-y-2.5 text-sm text-mist-2">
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
          <ul className="mt-4 flex flex-wrap gap-2 text-sm text-mist-2">
            {site.serviceAreas.map((a) => (
              <li key={a} className="rounded-full border border-line-strong px-3 py-1">
                {a}
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-mist-2">{site.hours}</p>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="container-x flex flex-col gap-3 py-6 text-xs text-mist-2/70 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {site.name}. ZKTeco and eSSL are trademarks of their respective owners.
          </p>
          <p>Specifications are indicative. Confirm the current model and features with our team before ordering.</p>
        </div>
      </div>
    </footer>
  );
}
