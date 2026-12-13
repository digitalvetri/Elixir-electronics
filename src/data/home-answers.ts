/**
 * Question-and-answer content for the home page. The same text feeds the
 * visible sections and the FAQPage / WebPage structured data, so the two can
 * never drift apart. Product figures come from the manufacturers' pages.
 */

export const homeMeta = {
  title: "Security Systems in Coimbatore | Elixir Electronics",
  description:
    "CCTV, biometric attendance and access control in Coimbatore from an authorised ZKTeco and eSSL partner. Installed and supported since 2005. Get a quote.",
};

/** Section headings phrased as the question a buyer types, each with a stand-alone answer. */
export const answers = {
  ranges: {
    q: "What security systems do we install?",
    a: "Elixir Electronics supplies and installs seven ranges of security systems in Coimbatore: biometric time and attendance, access control, entrance control, video surveillance, smart locks, security inspection and software. Every model comes from ZKTeco or eSSL, and each product page carries the manufacturer's photos and specifications.",
  },
  sites: {
    q: "Which security system suits your site?",
    a: "The right system depends on the site, not the product. Factories usually need turnstiles, fingerprint or face terminals and a boom barrier. Offices need face terminals, flap barriers and door controllers. Apartments need boom barriers, number-plate cameras and smart locks. We size each one on a site visit.",
  },
  models: {
    q: "Which models should you look at first?",
    a: "Start with four models that cover most sites: the ZKTeco SpeedFace-V5L, which holds 10,000 faces and 10,000 fingerprints; the eSSL AiFace Neptune face terminal with built-in Wi-Fi; the eSSL X990 fingerprint terminal for 10,000 fingerprints; and the ZKTeco InBio 460 Pro Plus four-door controller.",
  },
  terminals: {
    q: "Which biometric attendance terminal fits your headcount?",
    a: "Choose by headcount and by how staff will punch. The eSSL K90 Pro holds 800 fingerprints for a shop or small office, the X990 holds 10,000, and the iClock 990 holds 40,000 for large factories. For touch-free punching, the ZKTeco SpeedFace-V5L recognises 10,000 faces.",
  },
  installer: {
    q: "Why buy from an installer?",
    a: "Buy from an installer because a security system only works when the wiring, the software and the support are right. Elixir Electronics supplies genuine ZKTeco and eSSL devices, installs them with its own technicians and supports them afterwards, and has done so in Coimbatore since 2005.",
  },
  process: {
    q: "How does a security system installation work?",
    a: "Installation takes four steps: a site visit to count doors, lanes and people; a proposal listing models, quantities and installation; mounting, wiring and enrolling the devices, with the software set to your shifts and holidays; then training for your HR and security staff, with support afterwards.",
  },
} as const;

/** Attendance terminals side by side. Capacities are the manufacturers' published figures. */
export const terminalTable: { slug: string; punch: string; capacity: string; records: string; fit: string }[] = [
  { slug: "essl-k90-pro", punch: "Fingerprint, card", capacity: "800 fingerprints", records: "80,000", fit: "Shops and small offices" },
  { slug: "essl-x990", punch: "Fingerprint, card", capacity: "10,000 fingerprints", records: "100,000", fit: "Offices and mid-size factories" },
  { slug: "essl-iclock-990", punch: "Fingerprint, card", capacity: "40,000 fingerprints", records: "800,000", fit: "Large factories" },
  { slug: "essl-aiface-neptune", punch: "Face, card", capacity: "500 faces", records: "150,000", fit: "Small teams that want face punching" },
  { slug: "zkteco-speedface-v5l", punch: "Face, fingerprint, card", capacity: "10,000 faces", records: "200,000", fit: "Offices and factories" },
];

export const faqs: { q: string; a: string }[] = [
  {
    q: "Is Elixir Electronics an authorised ZKTeco and eSSL dealer in Coimbatore?",
    a: "Yes. Elixir Electronics is an authorised partner for ZKTeco and eSSL in Coimbatore and has supplied and installed their systems since 2005. Every product on this site is a current model listed on zkteco.in or esslsecurity.com.",
  },
  {
    q: "How much does a CCTV or biometric attendance system cost in Coimbatore?",
    a: "The cost depends on the number of cameras, doors or employees, the models chosen and the cabling the site needs, so we do not publish a price list. Send your site type and headcount on WhatsApp, or add products to the quote list, and we will quote for supply and installation.",
  },
  {
    q: "Which biometric attendance machine is best for a factory?",
    a: "For a large workforce, the eSSL iClock 990 stores 40,000 fingerprints and 800,000 attendance records on one terminal. Our factory package pairs it with a ZKTeco TS1000 Plus tripod turnstile at the gate and eTimeTrackLite software for attendance reports.",
  },
  {
    q: "Which areas does Elixir Electronics cover?",
    a: "We are based in Coimbatore and install across Tamil Nadu. Our regular service areas are Coimbatore, Tiruppur, Erode, Salem, Pollachi, Ooty, Palakkad and Madurai.",
  },
  {
    q: "Do you install and maintain the systems you sell?",
    a: "Yes. Our technicians survey the site, run the wiring, mount the devices and configure the software, then train your staff. Annual maintenance is available after installation.",
  },
];
