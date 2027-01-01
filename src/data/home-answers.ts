/**
 * Question-and-answer content for the home page. The same text feeds the
 * visible sections and the FAQPage / WebPage structured data, so the two can
 * never drift apart. Product figures come from the manufacturers' pages.
 */
import { categories, products } from "@/data/catalog";

export const homeMeta = {
  title: "Security Systems in Coimbatore | Elixir Electronics",
  description:
    `CCTV, biometric attendance and access control systems, supplied and installed in Coimbatore since 2005. ${products.length} products with specifications. Get a quote.`,
};

/** Section headings phrased as the question a buyer types, each with a stand-alone answer. */
export const answers = {
  ranges: {
    q: "What security systems do we install?",
    a: `Elixir Electronics supplies and installs ${products.length} security products in Coimbatore across ${categories.length} ranges: face and fingerprint attendance terminals, access controllers and readers, turnstiles, flap barriers and boom barriers, CCTV cameras, smart and hotel locks, metal detectors, X-ray scanners and software. Each product page carries the manufacturer's photo and published specifications.`,
  },
  sites: {
    q: "Which security system suits your site?",
    a: "The right system depends on the site, not the product. Factories usually need turnstiles, fingerprint or face terminals and a boom barrier. Offices need face terminals, flap barriers and door controllers. Apartments need boom barriers, number-plate cameras and smart locks. Each site page lists the usual set of devices.",
  },
  models: {
    q: "Which models should you look at first?",
    a: "Start with four models that cover most sites: the SpeedFace-V5L, which holds 10,000 faces and 10,000 fingerprints; the AiFace Neptune face terminal with built-in Wi-Fi; the X990 fingerprint terminal for 10,000 fingerprints; and the InBio 460 Pro Plus four-door controller.",
  },
  terminals: {
    q: "Which biometric attendance terminal fits your headcount?",
    a: "Choose by headcount and by how staff will punch. The K90 Pro holds 800 fingerprints for a shop or small office, the X990 holds 10,000, and the iClock 990 holds 40,000 for large factories. For touch-free punching, the SpeedFace-V5L recognises 10,000 faces.",
  },
  installer: {
    q: "Why buy from an installer?",
    a: "Buy from an installer because a security system only works when the devices, the wiring and the software are set up together. Elixir Electronics both supplies and installs every product on this site, as one team, and has done so in Coimbatore since 2005. One supplier for the whole system means one point of contact.",
  },
  process: {
    q: "How do you get a quote for a security system?",
    a: "To get a quote, choose the products you need, or start from your type of site, and add them to the quote list. Send the list on WhatsApp with the site type and roughly how many people, doors, lanes or cameras it has. Elixir Electronics quotes for supply and installation together.",
  },
} as const;

/** Attendance terminals side by side. Capacities are the manufacturers' published figures. */
export const terminalTable: { slug: string; punch: string; capacity: string; records: string; fit: string }[] = [
  { slug: "k90-pro", punch: "Fingerprint, card", capacity: "800 fingerprints", records: "80,000", fit: "Shops and small offices" },
  { slug: "x990", punch: "Fingerprint, card", capacity: "10,000 fingerprints", records: "100,000", fit: "Offices and mid-size factories" },
  { slug: "iclock-990", punch: "Fingerprint, card", capacity: "40,000 fingerprints", records: "800,000", fit: "Large factories" },
  { slug: "aiface-neptune", punch: "Face, card", capacity: "500 faces", records: "150,000", fit: "Small teams that want face punching" },
  { slug: "speedface-v5l", punch: "Face, fingerprint, card", capacity: "10,000 faces", records: "200,000", fit: "Offices and factories" },
];

export const faqs: { q: string; a: string }[] = [
  {
    q: "What does Elixir Electronics supply?",
    a: `Elixir Electronics supplies and installs ${products.length} security products in ${categories.length} ranges, from attendance terminals and access control to turnstiles, boom barriers, CCTV, locks and inspection equipment. It has worked in Coimbatore since 2005.`,
  },
  {
    q: "How much does a CCTV or biometric attendance system cost in Coimbatore?",
    a: "The cost depends on the number of cameras, doors or employees, the models chosen and the cabling the site needs, so we do not publish a price list. Send your site type and headcount on WhatsApp, or add products to the quote list, and we will quote for supply and installation.",
  },
  {
    q: "Which biometric attendance machine is best for a factory?",
    a: "For a large workforce, the iClock 990 stores 40,000 fingerprints and 800,000 attendance records on one terminal. A typical factory set pairs it with a TS1000 Plus tripod turnstile at the gate and eTimeTrackLite attendance software.",
  },
  {
    q: "Where is Elixir Electronics?",
    a: "Elixir Electronics is at No. 89-A, Nava India Road, Avarampalayam, Coimbatore 641006, Tamil Nadu. It has supplied and installed security systems in Coimbatore since 2005.",
  },
  {
    q: "Do you install the systems you sell?",
    a: "Yes. Elixir Electronics supplies and installs every product on this site as one team.",
  },
];
