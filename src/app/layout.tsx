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
import { site, ogImages } from "@/lib/site";
import { ChapterDots } from "@/components/home/ChapterDots";
import { Intro } from "@/components/home/Intro";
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
      "Website for Elixir Electronics, a security systems supplier and installer in Coimbatore. Browse biometric attendance terminals, access control, turnstiles, boom barriers, CCTV and smart locks, with product photos and specifications. Build a quote list and send it on WhatsApp.",
  },
  openGraph: {
    type: "website",
    siteName: site.name,
    images: ogImages,
    title: `${site.name}: security systems partner, Coimbatore`,
    description: site.description,
    locale: "en_IN",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const business = {
    "@type": "LocalBusiness",
    "@id": `${site.url}/#business`,
    name: site.name,
    description: site.description,
    url: `${site.url}/`,
    logo: `${site.url}/logo.png`,
    image: `${site.url}/logo.png`,
    foundingDate: String(site.foundedYear),
    knowsAbout: ["CCTV installation", "Biometric attendance systems", "Access control systems", "Turnstiles and boom barriers", "Smart locks", "Security inspection"],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Security systems",
      itemListElement: categories.map((c) => ({ "@type": "OfferCatalog", name: c.name, url: `${site.url}/products/${c.slug}/` })),
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: `${site.address.line1}, Avarampalayam`,
      addressLocality: "Coimbatore",
      addressRegion: "Tamil Nadu",
      postalCode: "641006",
      addressCountry: "IN",
    },
    areaServed: { "@type": "City", name: "Coimbatore" },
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
        <Intro />
        <ChapterDots />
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
