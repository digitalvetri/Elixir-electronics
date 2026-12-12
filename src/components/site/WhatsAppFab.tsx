"use client";

import { useEnquiry } from "./enquiry";
import { WhatsAppIcon } from "./Buttons";

export function WhatsAppFab() {
  const { whatsappUrl, items, ready } = useEnquiry();
  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-5 right-5 z-40 inline-flex h-12 items-center gap-2 rounded-full bg-[#25D366] pl-4 pr-5 text-sm font-semibold text-white shadow-lift transition-transform hover:brightness-95 active:scale-95 sm:hidden"
    >
      <WhatsAppIcon className="size-5" />
      {ready && items.length ? `Quote ${items.length}` : "Chat"}
    </a>
  );
}
