"use client";

import { Logo } from "./Logo";
import Link from "next/link";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type FocusEvent } from "react";
import { categories, productsIn, solutions } from "@/data/catalog";
import { useEnquiry } from "./enquiry";
import { WhatsAppIcon } from "./Buttons";

type Menu = "products" | "solutions";
const nav: { href: string; label: string; menu?: Menu }[] = [
  { href: "/products", label: "Products", menu: "products" },
  { href: "/solutions", label: "Solutions", menu: "solutions" },
  { href: "/services", label: "Services" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState<Menu | null>(null);
  const [expanded, setExpanded] = useState<Menu | null>(null);
  // Close the menus whenever the route changes (state adjusted during render, not in an effect).
  const [seenPath, setSeenPath] = useState(path);
  if (seenPath !== path) {
    setSeenPath(path);
    setOpen(false);
    setMenu(null);
  }
  // one underline for the whole nav: it slides to whichever link the pointer or focus is on
  const navRef = useRef<HTMLElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const moveBar = useCallback((link: HTMLElement | null, instant = false) => {
    const nav = navRef.current;
    const b = bar.current;
    if (!nav || !b) return;
    if (!link) {
      gsap.to(b, { opacity: 0, duration: 0.3, ease: "power2.out", overwrite: true });
      return;
    }
    const n = nav.getBoundingClientRect();
    const r = link.getBoundingClientRect();
    const still = instant || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    gsap.to(b, { x: r.left - n.left, scaleX: r.width / 100, opacity: 1, duration: still ? 0 : 0.5, ease: "power3.out", overwrite: true });
  }, []);
  const restBar = useCallback(
    (instant = false) => moveBar(navRef.current?.querySelector<HTMLElement>("[aria-current='page']") ?? null, instant),
    [moveBar],
  );
  useEffect(() => restBar(true), [path, restBar]);

  const leave = (e: FocusEvent<HTMLElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setMenu(null);
  };
  const scrolled = useSyncExternalStore(subscribeScroll, () => window.scrollY > 8, () => false);
  const { items, ready, whatsappUrl } = useEnquiry();
  const count = ready ? items.length : 0;

  const shell = open || menu ? "bg-ink border-b border-line" : scrolled || path === "/" || path.startsWith("/experience") ? "glass border-b border-line" : "bg-transparent border-b border-transparent";

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${shell}`}>
      <div className="container-x grid h-[3.75rem] grid-cols-[1fr_auto_1fr] items-center text-mist">
        <Link href="/" className="flex items-center gap-2.5 justify-self-start" aria-label="Elixir Electronics home">
          <Logo className="h-8 w-auto text-[#0a3a44]" />
          <span className="whitespace-nowrap text-[0.9375rem] font-semibold tracking-[-0.01em] text-white">Elixir Electronics</span>
        </Link>

        <nav
          ref={navRef}
          className="relative hidden h-full items-center gap-8 lg:flex"
          aria-label="Primary"
          onKeyDown={(e) => e.key === "Escape" && setMenu(null)}
          onMouseLeave={() => restBar()}
          onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && restBar()}
        >
          <span ref={bar} className="pointer-events-none absolute bottom-[0.9375rem] left-0 h-px w-[6.25rem] origin-left bg-[#2ba3b5] opacity-0" aria-hidden />
          {nav.map((n) => {
            const active = path === n.href || path.startsWith(n.href + "/");
            const link = (
              <Link
                href={n.href}
                aria-current={active ? "page" : undefined}
                aria-expanded={n.menu ? menu === n.menu : undefined}
                onMouseEnter={(e) => moveBar(e.currentTarget)}
                onFocus={(e) => moveBar(e.currentTarget)}
                className={`inline-flex h-full items-center gap-1 text-[0.875rem] font-medium tracking-[-0.005em] transition-colors duration-200 ${active || menu === n.menu ? "text-white" : "text-mist-2 hover:text-white"}`}
              >
                {n.label}
                {n.menu && <Chevron open={menu === n.menu} />}
              </Link>
            );
            if (!n.menu) return <div key={n.href}>{link}</div>;
            const m = n.menu;
            return (
              <div key={n.href} className="flex h-full items-center" onMouseEnter={() => setMenu(m)} onMouseLeave={() => setMenu(null)} onFocus={() => setMenu(m)} onBlur={leave}>
                {link}
                {menu === m && (
                  <div className="fixed inset-x-0 top-[3.75rem] border-b border-line bg-ink shadow-[0_24px_48px_-24px_rgb(0_0_0/0.35)]">
                    <div className="container-x py-8">{m === "products" ? <ProductsMenu /> : <SolutionsMenu />}</div>
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="flex items-center gap-1 justify-self-end">
          <Link
            href="/quote"
            className="hidden h-9 items-center gap-2 rounded-full px-3 text-[0.875rem] font-medium text-mist-2 transition-colors hover:text-white lg:inline-flex"
          >
            <QuoteIcon />
            Quote list
            {count > 0 && (
              <span className="inline-flex min-w-[1.125rem] items-center justify-center rounded-full bg-beacon px-1.5 text-[0.6875rem] font-semibold leading-[1.125rem] text-onbeacon">
                {count}
              </span>
            )}
          </Link>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden h-9 items-center gap-2 rounded-full bg-beacon px-4 text-[0.875rem] font-medium text-onbeacon transition-colors hover:bg-beacon-deep lg:inline-flex"
          >
            <WhatsAppIcon className="size-4" />
            Get a quote
          </a>
          <button
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-full lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((o) => !o)}
          >
            <span className="relative block h-3 w-[1.125rem]">
              <span className={`absolute left-0 top-0 h-px w-full bg-current transition-transform duration-300 ${open ? "translate-y-[0.34375rem] rotate-45" : ""}`} />
              <span className={`absolute left-0 top-[0.6875rem] h-px w-full bg-current transition-transform duration-300 ${open ? "-translate-y-[0.34375rem] -rotate-45" : ""}`} />
            </span>
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" className="fixed inset-x-0 bottom-0 top-[3.75rem] flex flex-col bg-ink px-5 pb-8 pt-4 lg:hidden" aria-label="Mobile">
          <ul className="flex flex-col overflow-y-auto">
            {nav.map((n) => {
              const active = path === n.href || path.startsWith(n.href + "/");
              const m = n.menu;
              return (
                <li key={n.href} className="border-b border-line">
                  <div className="flex items-center justify-between">
                    <Link href={n.href} className={`display block py-4 text-[2rem] ${active ? "text-white" : "text-mist"}`}>
                      {n.label}
                    </Link>
                    {m && (
                      <button
                        type="button"
                        className="inline-flex size-11 items-center justify-center rounded-full text-mist"
                        aria-expanded={expanded === m}
                        aria-label={`${expanded === m ? "Hide" : "Show"} ${n.label.toLowerCase()}`}
                        onClick={() => setExpanded((x) => (x === m ? null : m))}
                      >
                        <Chevron open={expanded === m} />
                      </button>
                    )}
                  </div>
                  {m && expanded === m && (
                    <ul className="grid gap-1 pb-4">
                      {(m === "products" ? categories.map((c) => ({ href: `/products/${c.slug}`, label: c.name })) : solutions.map((x) => ({ href: `/solutions/${x.slug}`, label: x.name }))).map((x) => (
                        <li key={x.href}>
                          <Link href={x.href} className="block py-1.5 text-[1rem] text-mist-2">
                            {x.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
            <li>
              <Link href="/quote" className="flex items-center justify-between py-4 text-[1.0625rem] font-medium">
                Quote list
                <span className="text-mist-2">{count}</span>
              </Link>
            </li>
          </ul>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-auto inline-flex h-12 items-center justify-center gap-2 rounded-full bg-beacon text-[0.9375rem] font-medium text-onbeacon"
          >
            <WhatsAppIcon className="size-4" />
            Get a quote on WhatsApp
          </a>
        </nav>
      )}
    </header>
  );
}

/** Every range with the models in it. */
function ProductsMenu() {
  return (
    <div>
      <div className="grid grid-cols-2 gap-x-8 gap-y-7 lg:grid-cols-4">
        {categories.map((c) => {
          const list = productsIn(c.slug);
          return (
            <div key={c.slug}>
              <Link href={`/products/${c.slug}`} className="text-[0.9375rem] font-semibold text-white hover:underline">
                {c.name}
              </Link>
              <ul className="mt-2.5 space-y-1.5">
                {list.slice(0, 5).map((p) => (
                  <li key={p.slug}>
                    <Link href={`/products/${c.slug}/${p.slug}`} className="text-[0.84375rem] text-mist-2 transition-colors hover:text-white">
                      {p.name}
                    </Link>
                  </li>
                ))}
                {list.length > 5 && (
                  <li>
                    <Link href={`/products/${c.slug}`} className="text-[0.84375rem] font-medium text-beacon hover:underline">
                      All {list.length}
                    </Link>
                  </li>
                )}
              </ul>
            </div>
          );
        })}
      </div>
      <Link href="/products" className="mt-8 inline-block text-[0.875rem] font-medium text-white hover:underline">
        See all products
      </Link>
    </div>
  );
}

/** Every site type, with the problem it solves. */
function SolutionsMenu() {
  return (
    <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
      {solutions.map((s) => (
        <Link key={s.slug} href={`/solutions/${s.slug}`} className="group block">
          <span className="text-[0.9375rem] font-semibold text-white group-hover:underline">{s.name}</span>
          <span className="mt-1 block text-[0.84375rem] leading-snug text-mist-2">{s.headline}</span>
        </Link>
      ))}
    </div>
  );
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 12 12" className={`size-3 transition-transform duration-200 ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m3 4.5 3 3 3-3" />
    </svg>
  );
}

function subscribeScroll(cb: () => void) {
  window.addEventListener("scroll", cb, { passive: true });
  return () => window.removeEventListener("scroll", cb);
}

function QuoteIcon() {
  return (
    <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M5.5 2.5h5M4 4h8a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z" />
      <path d="M5.5 7.5h5M5.5 10.5h3" />
    </svg>
  );
}
