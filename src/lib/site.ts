/**
 * Site-wide facts. Only what the client has confirmed or what their own public
 * listing states belongs here; nothing on the site may claim more than this.
 */
export const site = {
  name: "Elixir Electronics",
  tagline: "Security systems partner, Coimbatore",
  description:
    "Authorised partner for ZKTeco and eSSL in Coimbatore. Biometric attendance, access control, turnstiles, boom barriers, CCTV, smart locks and inspection systems, supplied and installed since 2005.",
  // Where the site is served. The deploy sets NEXT_PUBLIC_SITE_URL; the fallback is the planned domain (TODO confirm).
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://elixirelectronics.in").replace(/\/$/, ""),
  foundedYear: 2005,
  // From the company's public IndiaMART and Kompass listings.
  address: {
    line1: "No. 89-A, Nava India Road",
    line2: "Avarampalayam, Coimbatore 641006",
    region: "Tamil Nadu, India",
  },
  // TODO the business WhatsApp number in international format, digits only (for example 919876543210).
  // While this is empty, WhatsApp buttons open WhatsApp with the message filled in and let the visitor pick the chat.
  whatsapp: "",
  brands: ["ZKTeco", "eSSL"],
} as const;

export function whatsappLink(message: string) {
  const text = encodeURIComponent(message);
  return site.whatsapp ? `https://wa.me/${site.whatsapp}?text=${text}` : `https://wa.me/?text=${text}`;
}

/** Share image for social cards. Absolute, because pages that set their own Open Graph data do not inherit the layout's. */
export const ogImages = [{ url: `${site.url}/og.png`, width: 1200, height: 630, alt: `${site.name}: security systems in Coimbatore` }];
