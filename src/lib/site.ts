/**
 * Site-wide settings. Everything a real launch must confirm with the client
 * is marked TODO; placeholders are deliberately obvious.
 */
export const site = {
  name: "Elixir Electronics",
  tagline: "Security systems partner, Coimbatore",
  description:
    "Authorised partner for ZKTeco and eSSL in Coimbatore. Biometric attendance, access control, turnstiles, CCTV, smart locks and inspection systems, supplied and installed across Tamil Nadu since 2005.",
  // Where the site is served. The deploy sets NEXT_PUBLIC_SITE_URL; the fallback is the planned domain (TODO confirm).
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://elixirelectronics.in").replace(/\/$/, ""),
  foundedYear: 2005,
  address: {
    line1: "No. 89-A, Nava India Road",
    line2: "Avarampalayam, Coimbatore 641006",
    region: "Tamil Nadu, India",
  },
  // TODO replace with the business WhatsApp number in international format, digits only
  whatsapp: "919999999999",
  // TODO replace with the sales line
  phone: "+91 99999 99999",
  email: "sales@elixirelectronics.in", // TODO confirm
  hours: "Mon to Sat, 9:30 am to 7 pm",
  serviceAreas: [
    "Coimbatore",
    "Tiruppur",
    "Erode",
    "Salem",
    "Pollachi",
    "Ooty",
    "Palakkad",
    "Madurai",
  ],
  brands: ["ZKTeco", "eSSL"],
} as const;

export function whatsappLink(message: string) {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
}
