"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { useEnquiry } from "./enquiry";
import { WhatsAppIcon } from "./Buttons";

const nav = [
  { href: "/products", label: "Products" },
  { href: "/solutions", label: "Solutions" },
  { href: "/services", label: "Services" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  // Close the mobile menu whenever the route changes (state adjusted during render, not in an effect).
  const [seenPath, setSeenPath] = useState(path);
  if (seenPath !== path) {
    setSeenPath(path);
    setOpen(false);
  }
  const scrolled = useSyncExternalStore(subscribeScroll, () => window.scrollY > 24, () => false);
  const { items, ready, whatsappUrl } = useEnquiry();


  const shell = scrolled || open ? "glass border-b border-line" : "bg-transparent border-b border-transparent";

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${shell}`}>
      <div className="container-x flex h-16 items-center justify-between gap-6 text-mist">
        <Link href="/" className="flex items-center gap-2.5" aria-label="Elixir Electronics home">
          <Logo className="size-7" />
          <span className="display text-[17px] font-semibold tracking-tight">Elixir Electronics</span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary">
          {nav.map((n) => {
            const active = path === n.href || path.startsWith(n.href + "/");
            return (
              <Link
                key={n.href}
                href={n.href}
                className={`relative text-sm transition-colors ${active ? "text-white" : "text-mist-2 hover:text-white"}`}
              >
                {n.label}
                {active && <span className="absolute -bottom-2 left-0 h-0.5 w-full rounded-full bg-beacon" aria-hidden />}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/quote"
            className="relative hidden h-10 items-center gap-2 rounded-full border border-line-strong px-3.5 text-sm font-medium transition-colors hover:border-white sm:inline-flex"
          >
            Quote list
            <span
              className={`inline-flex min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold ${
                ready && items.length ? "bg-beacon text-ink" : "bg-white/12 text-mist-2"
              }`}
            >
              {ready ? items.length : 0}
            </span>
          </Link>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center gap-2 rounded-full bg-beacon px-4 text-sm font-semibold text-ink transition-colors hover:bg-beacon-deep"
          >
            <WhatsAppIcon />
            <span className="hidden sm:inline">WhatsApp us</span>
          </a>
          <button
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-full md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((o) => !o)}
          >
            <span className="relative block h-3.5 w-5">
              <span className={`absolute left-0 top-0 h-0.5 w-5 bg-current transition-transform ${open ? "translate-y-1.5 rotate-45" : ""}`} />
              <span className={`absolute left-0 top-1.5 h-0.5 w-5 bg-current transition-opacity ${open ? "opacity-0" : ""}`} />
              <span className={`absolute left-0 top-3 h-0.5 w-5 bg-current transition-transform ${open ? "-translate-y-1.5 -rotate-45" : ""}`} />
            </span>
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-nav" className="container-x border-t border-line pb-6 pt-3 md:hidden" aria-label="Mobile">
          <ul className="flex flex-col">
            {nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="block border-b border-line py-3.5 text-base font-medium">
                  {n.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/quote" className="block py-3.5 text-base font-medium">
                Quote list ({ready ? items.length : 0})
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}

function subscribeScroll(cb: () => void) {
  window.addEventListener("scroll", cb, { passive: true });
  return () => window.removeEventListener("scroll", cb);
}

export function Logo({ className = "size-8" }: { className?: string }) {
  // Shield with an open lock: the "E" is implied by the three bars.
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden fill="none">
      <path d="M16 2 4 6.5v9C4 23.5 9.5 28.6 16 30c6.5-1.4 12-6.5 12-14.5v-9L16 2Z" fill="#eef1f5" />
      <path d="M10 11h12M10 16h9M10 21h12" stroke="#f5a623" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}
