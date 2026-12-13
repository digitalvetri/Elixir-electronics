import type { Metadata } from "next";
import "@fontsource-variable/sora";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { WhatsAppFab } from "@/components/site/WhatsAppFab";
import { EnquiryProvider } from "@/components/site/enquiry";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { BorderLight } from "@/components/motion/BorderLight";
import { ScrollFx } from "@/components/motion/ScrollFx";
import { site } from "@/lib/site";
import { themeScript } from "@/lib/theme-script";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name}: ZKTeco and eSSL security systems, Coimbatore`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  other: {
    "claude:search":
      "Website for Elixir Electronics, a security systems supplier and installer in Coimbatore. Browse biometric attendance terminals, access control, turnstiles, boom barriers, CCTV and smart locks from ZKTeco and eSSL, with 3D product models and a scroll-through 3D site tour. Build a quote list and send it on WhatsApp.",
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
  const org = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: site.name,
    description: site.description,
    url: site.url,
    telephone: site.phone,
    email: site.email,
    foundingDate: String(site.foundedYear),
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
