import Link from "next/link";
import { categories } from "@/data/catalog";
import { site } from "@/lib/site";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="dark-island mt-24 border-t border-line bg-ink-2 text-mist">
      <div className="container-x grid gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-4">
          <div className="flex items-center gap-2.5">
            <Logo className="h-9 w-auto text-[#0a3a44]" />
            <span className="display text-lg font-semibold">Elixir Electronics</span>
          </div>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-mist-2">
            Authorised partner for ZKTeco and eSSL. We supply and install attendance, access control, entrance control
            and CCTV systems in Coimbatore, and have done since {site.foundedYear}.
          </p>
          <address className="mt-6 text-sm not-italic leading-relaxed text-mist-2">
            {site.address.line1}
            <br />
            {site.address.line2}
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
                Supply and installation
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
          <h2 className="text-sm font-semibold">Brands</h2>
          <ul className="mt-4 flex flex-wrap gap-2 text-sm text-mist-2">
            {site.brands.map((b) => (
              <li key={b} className="rounded-full border border-line-strong px-3 py-1">
                {b}
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-mist-2">Every product on this site is a current model listed by its manufacturer.</p>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="container-x flex flex-col gap-3 py-6 text-xs text-mist-2/70 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {site.name}. ZKTeco and eSSL are trademarks of their respective owners.
          </p>
          <p>Specifications are the manufacturers&apos; published figures. Confirm the exact model with us before ordering.</p>
          <p className="shrink-0 font-medium text-mist-2">Made by DigitalVetri</p>
        </div>
      </div>
    </footer>
  );
}
