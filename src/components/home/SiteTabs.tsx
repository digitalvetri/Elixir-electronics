"use client";

import Link from "next/link";
import { useState } from "react";

export type SiteTab = { slug: string; name: string; headline: string; description: string; items: { href: string; name: string; range: string }[] };

/** Pick a kind of site and see the set of devices that usually goes into it. */
export function SiteTabs({ tabs }: { tabs: SiteTab[] }) {
  const [active, setActive] = useState(tabs[0]?.slug ?? "");
  const tab = tabs.find((t) => t.slug === active) ?? tabs[0];
  if (!tab) return null;
  return (
    <div>
      <div className="who" role="tablist" aria-label="Type of site">
        {tabs.map((t) => (
          <button key={t.slug} type="button" role="tab" aria-selected={t.slug === tab.slug} onClick={() => setActive(t.slug)}>
            {t.name}
          </button>
        ))}
      </div>
      <div className="site-panel mt-8" role="tabpanel">
        <p className="headline">{tab.headline}.</p>
        <p className="mt-3 max-w-3xl text-mist-2">{tab.description}</p>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {tab.items.map((it) => (
            <li key={it.href}>
              <Link href={it.href} className="block h-full rounded-[0.25rem] border-l-2 border-beacon bg-ink-2 p-4 transition-colors hover:bg-ink-3">
                <span className="block font-medium">{it.name}</span>
                <span className="mt-2 block text-sm text-beacon">{it.range}</span>
              </Link>
            </li>
          ))}
        </ul>
        <Link href={`/solutions/${tab.slug}`} className="more mt-8 inline-block">
          More about {tab.name.toLowerCase()}
        </Link>
      </div>
    </div>
  );
}
