import type { Metadata } from "next";
import "@fontsource-variable/sora";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { WhatsAppFab } from "@/components/site/WhatsAppFab";
import { EnquiryProvider } from "@/components/site/enquiry";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { BorderLight } from "@/components/motion/BorderLight";
import { ScrollFx } from "@/components/motion/ScrollFx";
import { categories } from "@/data/catalog";
import { site } from "@/lib/site";
import { themeScript } from "@/lib/theme-script";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `Security Systems in Coimbatore | ${site.name}`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  other: {
    "claude:search":
      "Website for Elixir Electronics, a security systems supplier and installer in Coimbatore. Browse biometric attendance terminals, access control, turnstiles, boom barriers, CCTV and smart locks from ZKTeco and eSSL, with manufacturer photos and specifications. Build a quote list and send it on WhatsApp.",
  },
  openGraph: {
    type: "website",
    siteName: site.name,
    title: `${site.name}: security systems partner, Coimbatore`,
    description: site.description,
    locale: "en_IN",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // The sales line in site.ts is still a placeholder; keep it out of the structured data until it is real.
  const phone = site.phone.includes("99999") ? undefined : site.phone;
  const business = {
    "@type": "LocalBusiness",
    "@id": `${site.url}/#business`,
    name: site.name,
    description: site.description,
    url: `${site.url}/`,
    ...(phone ? { telephone: phone } : {}),
    email: site.email,
    foundingDate: String(site.foundedYear),
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      opens: "09:30",
      closes: "19:00",
    },
    knowsAbout: ["CCTV installation", "Biometric attendance systems", "Access control systems", "Turnstiles and boom barriers", "Smart locks", "Security inspection"],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Security systems",
      itemListElement: categories.map((c) => ({ "@type": "OfferCatalog", name: c.name, url: `${site.url}/products/${c.slug}/` })),
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: site.address.line1,
      addressLocality: "Coimbatore",
      addressRegion: "Tamil Nadu",
      postalCode: "641006",
      addressCountry: "IN",
    },
    areaServed: site.serviceAreas.map((a) => ({ "@type": "City", name: a })),
    brand: site.brands.map((b) => ({ "@type": "Brand", name: b })),
  };
  const org = {
    "@context": "https://schema.org",
    "@graph": [
      business,
      { "@type": "WebSite", "@id": `${site.url}/#website`, url: `${site.url}/`, name: site.name, inLanguage: "en-IN", publisher: { "@id": `${site.url}/#business` } },
    ],
  };
  return (
    <html lang="en-IN" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="font-sans">
        <SmoothScroll />
        <BorderLight />
        <ScrollFx />
        <EnquiryProvider>
          <Header />
          <main>{children}</main>
          <Footer />
          <WhatsAppFab />
        </EnquiryProvider>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(org) }} />
      </body>
    </html>
  );
}
