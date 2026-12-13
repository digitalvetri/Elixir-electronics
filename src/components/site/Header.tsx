"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type FocusEvent } from "react";
import { categories, productsIn, solutions } from "@/data/catalog";
import { useEnquiry } from "./enquiry";
import { WhatsAppIcon } from "./Buttons";
import { ThemeToggle } from "./ThemeToggle";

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
  const moveBar = useCallback((target: HTMLElement | null, instant = false) => {
    const nav = navRef.current;
    const b = bar.current;
    if (!nav || !b) return;
    const link = target?.querySelector<HTMLElement>("[data-navlink]") ?? target;
    if (!link) {
      gsap.to(b, { opacity: 0, duration: 0.35, ease: "power2.out" });
      return;
    }
    const n = nav.getBoundingClientRect();
    const r = link.getBoundingClientRect();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    gsap.to(b, { x: r.left - n.left, scaleX: r.width / 100, opacity: 1, duration: instant || reduced ? 0 : 0.55, ease: "expo.out", overwrite: true });
  }, []);
  const restBar = useCallback(() => {
    const current = navRef.current?.querySelector<HTMLElement>("[aria-current='page']") ?? null;
    moveBar(current);
  }, [moveBar]);
  useEffect(() => {
    // after a route change, rest under the page's own link without sliding there
    const current = navRef.current?.querySelector<HTMLElement>("[aria-current='page']") ?? null;
    moveBar(current, true);
  }, [path, moveBar]);

  const leave = (e: FocusEvent<HTMLElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setMenu(null);
  };
  const scrolled = useSyncExternalStore(subscribeScroll, () => window.scrollY > 8, () => false);
  const { items, ready, whatsappUrl } = useEnquiry();
  const count = ready ? items.length : 0;

  const shell = open || menu ? "bg-ink border-b border-line" : scrolled || path === "/" || path.startsWith("/experience") ? "glass border-b border-line" : "bg-transparent border-b border-transparent";

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${shell}`}>
      <div className="container-x grid h-[60px] grid-cols-[1fr_auto_1fr] items-center text-mist">
        <Link href="/" className="flex items-center gap-2.5 justify-self-start" aria-label="Elixir Electronics home">
          <Logo className="size-6" />
          <span className="whitespace-nowrap text-[15px] font-semibold tracking-[-0.01em] text-white">Elixir Electronics</span>
        </Link>

        <nav
          ref={navRef}
          className="relative hidden h-full items-center gap-8 md:flex"
          aria-label="Primary"
          onKeyDown={(e) => e.key === "Escape" && setMenu(null)}
          onMouseLeave={restBar}
          onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && restBar()}
        >
          <span ref={bar} className="nav-bar pointer-events-none absolute bottom-[15px] left-0 h-px w-[100px] origin-left bg-current text-white opacity-0" aria-hidden />
          {nav.map((n) => {
            const active = path === n.href || path.startsWith(n.href + "/");
            const link = (
              <Link
                href={n.href}
                data-navlink
                aria-current={active ? "page" : undefined}
                aria-expanded={n.menu ? menu === n.menu : undefined}
                onMouseEnter={(e) => moveBar(e.currentTarget)}
                onFocus={(e) => moveBar(e.currentTarget)}
                className={`nav-link inline-flex h-full items-center gap-1 text-[14px] font-medium tracking-[-0.005em] ${active || menu === n.menu ? "text-white" : "text-mist-2 hover:text-white"}`}
              >
                <span className="roll">
                  <span>{n.label}</span>
                  <span aria-hidden>{n.label}</span>
                </span>
                {n.menu && <Chevron open={menu === n.menu} />}
              </Link>
            );
            if (!n.menu) return <div key={n.href}>{link}</div>;
            const m = n.menu;
            return (
              <div key={n.href} className="flex h-full items-center" onMouseEnter={() => setMenu(m)} onMouseLeave={() => setMenu(null)} onFocus={() => setMenu(m)} onBlur={leave}>
                {link}
                {menu === m && (
                  <div className="menu-panel fixed inset-x-0 top-[60px] border-b border-line bg-ink shadow-[0_24px_48px_-24px_rgb(0_0_0/0.35)]">
                    <div className="container-x py-8">{m === "products" ? <ProductsMenu /> : <SolutionsMenu />}</div>
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="flex items-center gap-1 justify-self-end">
          <ThemeToggle />
          <Link
            href="/quote"
            className="hidden h-9 items-center gap-2 rounded-full px-3 text-[14px] font-medium text-mist-2 transition-colors hover:text-white md:inline-flex"
          >
            <QuoteIcon />
            Quote list
            {count > 0 && (
              <span className="inline-flex min-w-[18px] items-center justify-center rounded-full bg-beacon px-1.5 text-[11px] font-semibold leading-[18px] text-onbeacon">
                {count}
              </span>
            )}
          </Link>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-magnetic
            className="btn btn-solid relative hidden h-9 items-center gap-2 overflow-hidden rounded-full bg-white px-4 text-[14px] font-medium text-ink hover:bg-mist md:inline-flex"
          >
            <WhatsAppIcon className="size-4" />
            Get a quote
          </a>
          <button
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-full md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((o) => !o)}
          >
            <span className="relative block h-3 w-[18px]">
              <span className={`absolute left-0 top-0 h-px w-full bg-current transition-transform duration-300 ${open ? "translate-y-[5.5px] rotate-45" : ""}`} />
              <span className={`absolute left-0 top-[11px] h-px w-full bg-current transition-transform duration-300 ${open ? "-translate-y-[5.5px] -rotate-45" : ""}`} />
            </span>
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" className="fixed inset-x-0 bottom-0 top-[60px] flex flex-col bg-ink px-5 pb-8 pt-4 md:hidden" aria-label="Mobile">
          <ul className="flex flex-col overflow-y-auto">
            {nav.map((n) => {
              const active = path === n.href || path.startsWith(n.href + "/");
              const m = n.menu;
              return (
                <li key={n.href} className="border-b border-line">
                  <div className="flex items-center justify-between">
                    <Link href={n.href} className={`display block py-4 text-[32px] ${active ? "text-white" : "text-mist"}`}>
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
                          <Link href={x.href} className="block py-1.5 text-[16px] text-mist-2">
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
              <Link href="/quote" className="flex items-center justify-between py-4 text-[17px] font-medium">
                Quote list
                <span className="text-mist-2">{count}</span>
              </Link>
            </li>
          </ul>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-auto inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white text-[15px] font-medium text-ink"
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
              <Link href={`/products/${c.slug}`} className="text-[15px] font-semibold text-white hover:underline">
                {c.name}
              </Link>
              <ul className="mt-2.5 space-y-1.5">
                {list.slice(0, 5).map((p) => (
                  <li key={p.slug}>
                    <Link href={`/products/${c.slug}/${p.slug}`} className="menu-link text-[13.5px] text-mist-2 hover:text-white">
                      {p.name}
                    </Link>
                  </li>
                ))}
                {list.length > 5 && (
                  <li>
                    <Link href={`/products/${c.slug}`} className="text-[13.5px] font-medium text-beacon hover:underline">
                      All {list.length}
                    </Link>
                  </li>
                )}
              </ul>
            </div>
          );
        })}
      </div>
      <Link href="/products" className="mt-8 inline-block text-[14px] font-medium text-white hover:underline">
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
        <Link key={s.slug} href={`/solutions/${s.slug}`} className="menu-item group block">
          <span className="text-[15px] font-semibold text-white group-hover:underline">{s.name}</span>
          <span className="mt-1 block text-[13.5px] leading-snug text-mist-2">{s.headline}</span>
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
    <svg viewBox="0 0 16 16" className="ic-quote size-4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M5.5 2.5h5M4 4h8a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z" />
      <path d="M5.5 7.5h5" pathLength={1} />
      <path d="M5.5 10.5h3" pathLength={1} />
    </svg>
  );
}

export function Logo({ className = "size-8" }: { className?: string }) {
  // Shield with an open lock: the "E" is implied by the three bars.
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden fill="none">
      <path d="M16 2 4 6.5v9C4 23.5 9.5 28.6 16 30c6.5-1.4 12-6.5 12-14.5v-9L16 2Z" style={{ fill: "var(--color-mist)" }} />
      <path d="M10 11h12M10 16h9M10 21h12" stroke="#f5a623" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}
