"use client";

import Link from "next/link";
import { useEnquiry } from "@/components/site/enquiry";
import { Button, WhatsAppIcon } from "@/components/site/Buttons";
import { DeviceGlyph } from "@/components/site/DeviceGlyph";
import { findProduct } from "@/data/product-index";
import { getCategory } from "@/data/ranges";

export function QuoteList() {
  const { items, remove, clear, whatsappUrl, ready } = useEnquiry();
  const list = items.map(findProduct).filter((p): p is NonNullable<typeof p> => Boolean(p));

  if (!ready) return <p className="text-mist-2">Loading your list.</p>;

  if (list.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-line bg-ink-2 p-10 text-center">
        <p className="text-lg font-semibold">Nothing shortlisted yet</p>
        <p className="mt-2 text-mist-2">Open any product and choose &ldquo;Add to quote list&rdquo;. It will appear here.</p>
        <div className="mt-6">
          <Button href="/products" variant="navy">
            Browse products
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <ul className="divide-y divide-line border-y border-line lg:col-span-8">
        {list.map((p) => (
          <li key={p.slug} className="flex items-center gap-4 py-4">
            <span className="text-mist">
              <DeviceGlyph model={getCategory(p.category)?.model ?? "controller"} className="size-10" />
            </span>
            <div className="flex-1">
              <Link href={`/products/${p.category}/${p.slug}`} className="font-semibold hover:text-beacon">
                {p.name}
              </Link>
              <p className="text-sm text-mist-2">{getCategory(p.category)?.name}</p>
            </div>
            <button type="button" onClick={() => remove(p.slug)} className="text-sm text-mist-2 underline-offset-4 hover:text-denied hover:text-beacon">
              Remove
            </button>
          </li>
        ))}
      </ul>
      <aside className="self-start rounded-lg border border-line bg-ink-2 p-6 lg:col-span-4">
        <p className="font-semibold">
          {list.length} {list.length === 1 ? "product" : "products"}
        </p>
        <p className="mt-2 text-sm text-mist-2">We will ask for site type, headcount and location in the chat, then send a quotation with installation.</p>
        <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-beacon px-5 text-sm font-medium text-onbeacon hover:bg-beacon-deep">
          <WhatsAppIcon /> Send list on WhatsApp
        </a>
        <button type="button" onClick={clear} className="mt-3 w-full text-sm text-mist-2 underline-offset-4 hover:text-beacon">
          Clear list
        </button>
      </aside>
    </div>
  );
}
