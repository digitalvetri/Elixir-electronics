/**
 * Search content for the inner pages: titles, descriptions, the question each
 * page answers, comparison columns and FAQs. Every figure is taken from the
 * catalogue, which follows the manufacturers' published pages, and the same
 * text feeds both the visible page and its structured data. Manufacturer
 * names are never shown.
 */
import { categories, getCategory, productsIn, type CategorySlug, type Product } from "@/data/catalog";
import { site } from "@/lib/site";

export type Faq = { q: string; a: string };

const BRAND_SUFFIX = ` | ${site.name}`;

/** Longest form of a page title that still fits in 60 characters. */
export function fitTitle(...candidates: string[]) {
  return candidates.find((t) => t.length <= 60) ?? candidates[candidates.length - 1] ?? site.name;
}

/** Trim to a whole sentence or word so a description never ends mid-word. */
export function clip(text: string, max = 155) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const stop = cut.lastIndexOf(". ");
  if (stop > max * 0.5) return cut.slice(0, stop + 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:]$/, "")}…`;
}

// ---------------------------------------------------------------- products

/** "What is the …?" in 40 to 55 words, for the hand-written products. */
export const productAnswers: Record<string, string> = {
  "speedface-v5l":
    "The SpeedFace-V5L is a face and fingerprint attendance and access terminal with a 5-inch touchscreen. It uses visible-light facial recognition with anti-spoofing, stores 10,000 faces, 10,000 fingerprints, 10,000 cards and 200,000 transactions, and connects over TCP/IP, optional Wi-Fi, Wiegand and RS485. Elixir Electronics supplies and installs it in Coimbatore.",
  "speedface-m4":
    "The SpeedFace M4 is an IP66-rated face recognition terminal for doors and gates. It recognises a face in 0.5 seconds or less, stores 6,000 faces, 10,000 cards and 200,000 logs, works from -10 °C to 50 °C and is managed from ZKBio CVSecurity. Elixir Electronics supplies and installs it in Coimbatore.",
  "mb360":
    "The MB360 is a biometric attendance terminal with face and fingerprint recognition and a 2.8-inch screen. It stores 1,500 faces, 2,000 fingerprints, 2,000 cards and 100,000 records, verifies in one second or less, and can drive a door lock, exit button and alarm. Elixir Electronics supplies and installs it in Coimbatore.",
  "aiface-neptune":
    "The AiFace Neptune is a visible-light face attendance terminal with a 4.3-inch touch screen. It stores 500 faces, 1,000 users, 1,000 cards and 150,000 transactions, recognises a face in one second or less, has built-in Wi-Fi and works with eTimeTrackLite software. Elixir Electronics supplies and installs it in Coimbatore.",
  "aiface-uranus":
    "The AiFace Uranus is a compact attendance terminal that accepts fingerprint, face, RFID card or password. It stores 500 users, 2,000 fingerprints, 500 faces and 50,000 records, identifies a user in under one second, controls one door lock and works with eTimeTrackLite. Elixir Electronics supplies and installs it in Coimbatore.",
  "x990":
    "The X990 is a fingerprint time-attendance and access-control terminal with a 3-inch colour screen, keypad and built-in proximity card reader. It stores 10,000 fingerprints, 10,000 cards and 100,000 transactions, identifies a finger in under 0.5 seconds and works with eTimeTrackLite. Elixir Electronics supplies and installs it in Coimbatore.",
  "k90-pro":
    "The K90 Pro is a fingerprint attendance terminal with access control, a card reader and a built-in backup battery. It stores 800 fingerprints, 800 cards and 80,000 transactions, connects over TCP/IP and USB, and works with eTimeTrackLite software. Elixir Electronics supplies and installs it for shops and small offices in Coimbatore.",
  "iclock-990":
    "The iClock 990 is a fingerprint time-attendance and access-control terminal for large workforces. It stores 40,000 users, 40,000 fingerprints, 40,000 cards and 800,000 transactions, has a 3.5-inch colour screen and built-in push data, and works with eTimeTrackLite. Elixir Electronics supplies and installs it in factories in Coimbatore.",
  "p160":
    "The P160 is a palm and fingerprint attendance terminal with a 2.8-inch colour display. It stores 600 palms, 3,000 fingerprints, 10,000 cards and 100,000 logs, verifies in one second or less, and takes an optional access-control module for a door lock and exit button. Elixir Electronics supplies and installs it in Coimbatore.",
  "inbio-460-pro-plus":
    "The InBio 460 Pro Plus is the four-door controller in the InBio Pro Plus series. It authenticates by card, password, fingerprint, face or QR code, holds 100,000 users, 20,000 fingerprints, 3,000 faces and 500,000 transactions, and is managed from ZKBio CVSecurity. Elixir Electronics supplies and installs it in Coimbatore.",
  "c3-200-plus":
    "The C3-200 Plus is a two-door IP access controller in the C3 Plus series. It authenticates by RFID card, password or dynamic QR code, holds 100,000 card users and 500,000 transactions, and takes Wiegand and RS-485 readers. Elixir Electronics supplies and installs it for offices and shops in Coimbatore.",
  "probio-plus":
    "The ProBio Plus is an access-control terminal with visible-light face recognition and an in-glass fingerprint sensor. It recognises a face in under 0.35 seconds, stores 3,000 faces and 3,000 fingerprints as standard, is rated IP65 and is managed from ZKBio CVSecurity. Elixir Electronics supplies and installs it in Coimbatore.",
  "inbio-260":
    "The InBio 260 is a two-door access controller with embedded fingerprint verification. It supports eight readers, holds 30,000 card holders, 3,000 fingerprints and 100,000 log events, connects over TCP/IP or RS-485, and keeps working if the network connection drops. Elixir Electronics supplies and installs it in Coimbatore.",
  "fbl500":
    "The FBL500 is a single-lane flap barrier turnstile in SUS304 stainless steel with retracting acrylic flaps. It has a 600 mm lane, opens in 0.8 seconds, passes up to 30 people a minute, and retracts its flaps automatically in an emergency. Elixir Electronics supplies and installs it in Coimbatore.",
  "ts1000-plus":
    "The TS1000 Plus is a compact vertical tripod turnstile with an SUS304 stainless-steel cabinet. It has a 550 mm lane, passes 25 people a minute, drops its arm automatically when power is off and has a fire-alarm input. Elixir Electronics supplies and installs it at factory and campus gates in Coimbatore.",
  "bg300":
    "The BG300 is a high-speed boom barrier for vehicle gates. It opens in 1.5 to 6 seconds, drives a telescopic straight boom up to 6 m with a 24V DC brushless motor, has an IP54 cabinet and works from -40 °C to 75 °C. Elixir Electronics supplies and installs it in Coimbatore.",
  "lrm300":
    "The LRM300 is a licence plate recognition camera for parking and gate access. It reads plates at 3 to 10 m with 99% or better accuracy, on vehicles moving up to 10 km/h, holds 1,000 allowlist and 1,000 blocklist entries, and is rated IP65. Elixir Electronics supplies and installs it in Coimbatore.",
  "fb-e-1000":
    "The FB-E-1000 is a flap barrier turnstile built from 2 mm SUS304 stainless steel. It has a 550 mm passage, passes 35 people a minute, has infrared anti-clip protection and opens automatically on power failure so the lane can serve as a fire exit. Elixir Electronics supplies and installs it in Coimbatore.",
  "dl-854n28b-e3":
    "The DL-854N28B-E3 is a 4 MP IP dome camera with a Sony STARVIS sensor. It records 2592 × 1520 at 25 frames a second, has a motorised 3.6 to 10.8 mm lens with 3× optical zoom, infrared up to 30 m and built-in face detection. Elixir Electronics supplies and installs it in Coimbatore.",
  "bl-52t28l":
    "The BL-52T28L is a 2 MP IP bullet camera with a Sony Starlight sensor. It records 1080p with H.265+ compression, has a motorised 2.8 to 12 mm lens, 20 to 30 m infrared, an IP67 housing and PoE power, and is viewed on the AntarView app. Elixir Electronics supplies and installs it in Coimbatore.",
  "tl300z":
    "The TL300Z is a fingerprint keypad smart lock with a zinc-alloy body. It opens by fingerprint, passcode, card or smartphone, stores 100 of each credential and runs for up to three years on its batteries. With the optional Zigbee gateway it unlocks remotely from the ZSmart app. Elixir Electronics fits it in Coimbatore.",
  "tl400b":
    "The TL400B is a zinc-alloy smart door lock that opens by fingerprint, password, card, key or smartphone. It stores 100 fingerprints, 100 passwords and 100 cards, uses Bluetooth 4.0 and four AA batteries, and its European-standard mortise locks itself when the door closes. Elixir Electronics supplies and fits it in Coimbatore.",
  "lh6000-hotel-lock":
    "The LH6000 is a hotel room lock that opens with 13.56 MHz Mifare cards. It has an American-standard mortise with five latches, keeps up to 224 audit-trail records, beeps when its battery is low and is managed with ZKBiolock hotel lock software. Elixir Electronics supplies and installs it in Coimbatore.",
  "zk-d3180v":
    "The ZK-D3180V is a walk-through metal detector with 18 detection zones and 500 sensitivity levels. It has a built-in 2 MP camera and 7-inch screen for live video, captures photos linked to alarms and screens up to 40 people a minute. Elixir Electronics supplies and installs it in Coimbatore.",
  "zk-d100s":
    "The ZK-D100S is a hand-held metal detector for screening people at entrances, factory exits and exam halls. It alerts with sound or vibration together with a light, at 75 dB or more, works at 22 kHz on a 7V to 9V supply and is rated IP31. Elixir Electronics supplies it in Coimbatore.",
  "zkx5030c":
    "The ZKX5030C is a dual-energy X-ray baggage scanner for briefcases, carry-on bags and small parcels. Its conveyor runs at 0.20 m/s and carries up to 120 kg, it resolves 38 AWG wire, and it flags high-density items and suspected explosives or drugs. Elixir Electronics supplies and installs it in Coimbatore.",
  "etimetracklite":
    "eTimeTrackLite is centralised time and attendance software. It comes in desktop and web editions, talks to terminals such as the X990, iClock 990 and K90 Pro through BIO-Server, and offers SDK DLLs for third-party integration. Elixir Electronics supplies and installs it for sites in Coimbatore.",
  "zkbio-time-cloud":
    "ZKBio Time Cloud is a cloud-based time and attendance service, hosted on AWS. Staff and managers log in from a PC or the ZKBio Time Cloud app on iOS and Android, which supports remote check-in and check-out, geo-fencing and leave applications. Elixir Electronics supplies it for offices and shops in Coimbatore.",
  "zkbio-cvsecurity":
    "ZKBio CVSecurity is a web-based security platform. It combines personnel, time and attendance, access control, visitor management, parking, elevator control and video management modules in one system, and supports up to 300,000 people, 5,000 controlled doors and 1,024 cameras. Elixir Electronics supplies and installs it in Coimbatore.",
};

/** The answer shown under "What is the …?": hand-written where we have one, otherwise the product's own summary. */
export function productAnswer(p: Product) {
  return productAnswers[p.slug] ?? `${p.summary.replace(/…$/, ".")} ${site.name} supplies and installs it in Coimbatore.`;
}

/** Lower-case a leading ordinary word ("Up to" → "up to") but leave acronyms and names ("PC", "TCP/IP") alone. */
const lower = (v: string) => (/^[A-Z][a-z]/.test(v) ? v.charAt(0).toLowerCase() + v.slice(1) : v);

/** Spec sheets label the same thing in different ways, so look a row up without regard to case. */
function spec(p: Product, ...keys: string[]) {
  const wanted = keys.map((k) => k.toLowerCase());
  const hit = Object.entries(p.specs).find(([k]) => wanted.includes(k.toLowerCase()));
  return hit?.[1];
}

/** Questions answered straight from a product's own spec sheet, most telling first. */
const specQuestions: { keys: string[]; make: (n: string, v: string, p: Product) => Faq }[] = [
  { keys: ["Throughput", "Flow rate", "Pass rate", "Max. Speed of Throughput"], make: (n, v) => ({ q: `How many people can pass through the ${n} per minute?`, a: `The ${n} handles ${lower(v)}.` }) },
  { keys: ["Operating speed", "Opening/Closing Time", "Opening Time"], make: (n, v) => ({ q: `How fast does the ${n} open?`, a: `The ${n} opens in ${v}.` }) },
  { keys: ["Recognition distance"], make: (n, v, p) => (spec(p, "Vehicle speed") ? { q: `From how far can the ${n} read a number plate?`, a: `The ${n} reads plates at ${v}, on vehicles moving ${lower(spec(p, "Vehicle speed") ?? "")}.` } : { q: `From how far does the ${n} recognise its target?`, a: `The ${n} works at ${v}.` }) },
  { keys: ["Resolution"], make: (n, v) => ({ q: `What resolution does the ${n} record?`, a: `The ${n} records ${v}.` }) },
  { keys: ["IR distance"], make: (n, v) => ({ q: `How far can the ${n} see at night?`, a: `The ${n} has an infrared range of ${v}.` }) },
  { keys: ["Detection zones"], make: (n, v) => ({ q: `How many detection zones does the ${n} have?`, a: `The ${n} has ${v} detection zones.` }) },
  { keys: ["Max. load", "Maximum Load"], make: (n, v) => ({ q: `How heavy a bag can the ${n} scan?`, a: `The ${n} carries a load of ${v.replace("≤ ", "up to ").replace("≤", "up to ")}.` }) },
  { keys: ["Battery life"], make: (n, v) => ({ q: `How long do the batteries of the ${n} last?`, a: `The batteries of the ${n} last ${lower(v)}.` }) },
  { keys: ["Card type"], make: (n, v) => ({ q: `Which cards work with the ${n}?`, a: `The ${n} reads ${v} cards.` }) },
  { keys: ["Mobile app"], make: (n, v) => ({ q: `Is there a mobile app for ${n}?`, a: `Yes. The app is ${v}.` }) },
  { keys: ["Max. personnel"], make: (n, v, p) => ({ q: `How large a site can ${n} manage?`, a: `${n} supports up to ${v} people${spec(p, "Max. controlled doors") ? `, ${spec(p, "Max. controlled doors")} controlled doors` : ""}${spec(p, "Max. cameras") ? ` and ${spec(p, "Max. cameras")} cameras` : ""}.` }) },
  { keys: ["Editions"], make: (n, v) => ({ q: `Which editions of ${n} are available?`, a: `The current editions are ${v}.` }) },
  { keys: ["Compatible devices"], make: (n, v) => ({ q: `Which devices work with ${n}?`, a: `${n} works with ${lower(v)}.` }) },
  { keys: ["Hosting"], make: (n, v, p) => ({ q: `Where does ${n} run?`, a: `${n} runs in the ${lower(v)} and is used from ${lower(spec(p, "Access") ?? "a browser")}.` }) },
  { keys: ["Server"], make: (n, v, p) => ({ q: `What server does ${n} need?`, a: `${n} runs on ${v}${spec(p, "Database") ? `, with a ${spec(p, "Database")} database` : ""}.` }) },
  { keys: ["Ingress protection", "Protection level", "Water-proof grade", "IP Rating", "Ingress Protection Rating", "Protection Grade"], make: (n, v) => ({ q: `Is the ${n} protected against dust and water?`, a: `The ${n} is rated ${v}.` }) },
  { keys: ["Communication"], make: (n, v) => ({ q: `How does the ${n} connect?`, a: `The ${n} connects over ${v}.` }) },
  { keys: ["Software", "Supported Software", "Supported Softwares", "Compatibility"], make: (n, v) => ({ q: `Which software works with the ${n}?`, a: `The ${n} works with ${v}.` }) },
  { keys: ["Power supply", "Power", "Working voltage", "Operating Voltage", "Power Requirements", "Input voltage"], make: (n, v) => ({ q: `What power does the ${n} need?`, a: `The ${n} runs on ${v}.` }) },
  { keys: ["Dimensions", "Dimension", "Size", "Dimension (L*W*H)"], make: (n, v) => ({ q: `What are the dimensions of the ${n}?`, a: `The ${n} measures ${v}.` }) },
  { keys: ["Material", "Cabinet Material", "Case Material"], make: (n, v) => ({ q: `What is the ${n} made of?`, a: `The ${n} is made of ${lower(v)}.` }) },
  { keys: ["Display"], make: (n, v) => ({ q: `What display does the ${n} have?`, a: `The ${n} has a ${lower(v)} display.` }) },
];

function capacityFaq(p: Product, n: string): Faq | undefined {
  const rows = Object.entries(p.specs).filter(([k, v]) => /capacity$/i.test(k) && v.length <= 40);
  if (rows.length < 2) return undefined;
  const parts = rows.slice(0, 5).map(([k, v]) => `a ${k.toLowerCase()} of ${v}`);
  const list = `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
  return { q: `What is the capacity of the ${n}?`, a: `The ${n} has ${list}.` };
}

/** Up to four questions for a product page: two from its spec sheet, then price and installation. */
export function productFaqs(p: Product): Faq[] {
  const isSoftware = p.category === "software";
  const n = p.name;
  const out: Faq[] = [];
  const cap = capacityFaq(p, n);
  if (cap) out.push(cap);
  for (const rule of specQuestions) {
    if (out.length >= 2) break;
    const value = spec(p, ...rule.keys);
    if (value && value.length <= 120) out.push(rule.make(n, value, p));
  }
  const the = isSoftware ? "" : "the ";
  out.push({
    q: `What is the price of ${the}${n} in Coimbatore?`,
    a: `We quote ${the}${n} on request, because the price depends on quantity, accessories and installation. Add it to your quote list or message us on WhatsApp for a quotation.`,
  });
  out.push({
    q: `Does ${site.name} install ${the}${n}?`,
    a: `Yes. ${site.name} supplies and installs ${the}${n} in Coimbatore.`,
  });
  return out;
}

export function productMeta(p: Product) {
  const n = p.name;
  const range = getCategory(p.category)?.short ?? "";
  const title = fitTitle(`${n} in Coimbatore${BRAND_SUFFIX}`, `${n}${BRAND_SUFFIX}`, `${n} in Coimbatore`, n);
  const tail = ` Supplied and installed in Coimbatore by ${site.name}.`;
  const first = `${p.summary.split(". ")[0]?.replace(/[.…]$/, "")}.`;
  const description = [p.summary + tail, first + tail].find((d) => d.length <= 155) ?? clip(`${n}: ${range.toLowerCase()} supplied and installed in Coimbatore by ${site.name}. ${p.summary}`);
  return { title, description };
}

// ---------------------------------------------------------------- categories

/** The search phrase each range is known by, used in its heading and title. */
const categoryHeadings: Record<CategorySlug, string> = {
  "face-recognition": "Face recognition attendance systems",
  "fingerprint-attendance": "Fingerprint attendance machines",
  "standalone-access": "Standalone access control terminals",
  "access-control": "Access control panels",
  readers: "RFID readers and cards",
  "electric-locks": "Electromagnetic locks and exit buttons",
  "smart-locks": "Smart door locks",
  "hotel-locks": "Hotel door locks",
  safes: "Electronic safe lockers",
  "speed-gates": "Flap barriers and swing barriers",
  turnstiles: "Tripod and full-height turnstiles",
  "boom-barriers": "Boom barriers and parking systems",
  "gate-automation": "Gate motors and shutter openers",
  "video-surveillance": "CCTV cameras",
  "metal-detectors": "Metal detectors",
  "baggage-scanners": "X-ray baggage scanners",
  software: "Attendance and security software",
  "other-equipment": "Guard patrol and retail security systems",
};

const listNames = (names: string[]) => (names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}` : (names[0] ?? ""));

/** Title, description, direct answer and questions for a range, written from what is in it. */
export function categorySeo(slug: CategorySlug) {
  const c = categories.find((x) => x.slug === slug)!;
  const list = productsIn(slug);
  const heading = categoryHeadings[slug];
  const h1 = `${heading} in Coimbatore`;
  const title = fitTitle(`${heading} in Coimbatore${BRAND_SUFFIX}`, `${heading}, Coimbatore${BRAND_SUFFIX}`, `${heading}${BRAND_SUFFIX}`, heading);
  const description = clip(`${list.length} ${c.plural} supplied and installed in Coimbatore by ${site.name}. Compare specifications and photos, and ask for a quote.`);
  const samples = listNames(list.slice(0, 3).map((p) => p.name));
  const q = `Which ${c.plural} does ${site.name} supply?`;
  const a = `${site.name} supplies and installs ${list.length} ${c.plural} in Coimbatore, including the ${samples}. ${c.description} Each product page shows the manufacturer's photo and published specifications, and every model can be added to a quote list.`;
  const faqs: Faq[] = [
    { q: `How many ${c.plural} are in the range?`, a: `There are ${list.length} ${c.plural} on this site, including the ${samples}. Each has its own page with a photo and the published specifications.` },
    { q: `How do I choose between the ${c.plural}?`, a: `Compare the models in the table on this page, then open a product for its full specification. If you are unsure, send us the type of site and what you need, and ask which model fits.` },
    priceFaq,
    installFaq,
  ];
  return { h1, title, description, q, a, faqs };
}

/** Comparison rows for a range: the specification rows most of its products share, read from each product's own sheet. */
export function categoryTable(slug: CategorySlug, maxRows = 12) {
  const list = productsIn(slug);
  const count = new Map<string, { label: string; n: number }>();
  for (const p of list) {
    for (const [k, v] of Object.entries(p.specs)) {
      if (v.length > 60) continue;
      const key = k.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
      const e = count.get(key) ?? { label: k, n: 0 };
      e.n += 1;
      count.set(key, e);
    }
  }
  const columns = [...count.entries()]
    .filter(([, e]) => e.n >= Math.max(2, Math.ceil(list.length * 0.3)))
    .sort((x, y) => y[1].n - x[1].n)
    .slice(0, 4);
  const norm = (k: string) => k.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const rows = list
    .map((p) => ({
      product: p,
      cells: columns.map(([key]) => Object.entries(p.specs).find(([k, v]) => norm(k) === key && v.length <= 60)?.[1] ?? "–"),
    }))
    .sort((x, y) => y.cells.filter((c) => c !== "–").length - x.cells.filter((c) => c !== "–").length)
    .slice(0, maxRows);
  return { columns: columns.map(([, e]) => e.label), rows, total: list.length };
}

// ---------------------------------------------------------------- solutions

export const solutionSeo: Record<string, { h1: string; title: string; description: string; q: string; a: string; faqs: Faq[] }> = {
  factory: {
    h1: "Attendance and security systems for factories in Coimbatore",
    title: `Factory Attendance & Security Systems${BRAND_SUFFIX}`,
    description: "Tripod turnstiles, fingerprint attendance, boom barriers and CCTV for factories and warehouses in Coimbatore, installed by Elixir Electronics.",
    q: "What security system does a factory need?",
    a: "A factory usually needs a tripod turnstile and a high-capacity attendance terminal at the gate, a boom barrier for trucks, bullet cameras on the perimeter and attendance software. Elixir Electronics installs this set in Coimbatore with the TS1000 Plus, iClock 990, BG300, BL-52T28L camera and eTimeTrackLite.",
    faqs: [
      { q: "Which attendance machine handles a large workforce?", a: "The iClock 990 stores 40,000 fingerprints and 800,000 attendance records on one terminal, and works with eTimeTrackLite software." },
      { q: "How do you stop buddy punching in a factory?", a: "Fingerprint and face terminals record the person, not a card, so one worker cannot punch for another. Placing the terminal at a tripod turnstile such as the TS1000 Plus, which has anti-tailgating, ties each entry to a punch." },
      { q: "How fast can workers enter at shift change?", a: "The TS1000 Plus passes 25 people a minute per lane, so the number of lanes follows from the shift headcount." },
      { q: "Can trucks and staff vehicles be controlled too?", a: "Yes. The BG300 boom barrier opens in 1.5 to 6 seconds and takes a telescopic boom up to 6 m." },
    ],
  },
  office: {
    h1: "Access control and attendance systems for offices in Coimbatore",
    title: `Office Access Control & Attendance${BRAND_SUFFIX}`,
    description: "Face attendance, lobby flap barriers, door controllers and CCTV for offices and IT parks in Coimbatore, installed by Elixir Electronics. Get a quote.",
    q: "What security system does an office need?",
    a: "An office usually needs a face terminal at reception, flap barriers in the lobby, a door controller for cabins and the server room, dome cameras in corridors and attendance software. Elixir Electronics installs this set in Coimbatore with the SpeedFace-V5L, FBL500, InBio 460 Pro Plus, DL-854N28B-E3 camera and ZKBio Time Cloud.",
    faqs: [
      { q: "Can staff enter the office without a card?", a: "Yes. The SpeedFace-V5L verifies by face or fingerprint and stores 10,000 of each, with card and password as alternatives." },
      { q: "How do you secure a server room?", a: "A door controller such as the InBio 460 Pro Plus manages four doors and authenticates by card, password, fingerprint, face or QR code, with access levels set for each door." },
      { q: "How many people can a lobby flap barrier pass?", a: "The FBL500 passes up to 30 people a minute per lane and opens in 0.8 seconds." },
      { q: "Can attendance be checked from a phone?", a: "Yes. ZKBio Time Cloud has an iOS and Android app with remote check-in and check-out, geo-fencing and leave applications." },
    ],
  },
  campus: {
    h1: "Security and attendance systems for colleges and schools in Coimbatore",
    title: `College & School Security Systems${BRAND_SUFFIX}`,
    description: "Gate flap barriers, face attendance, walk-through metal detectors and CCTV for colleges and schools in Coimbatore, installed by Elixir Electronics.",
    q: "What security system does a college or school need?",
    a: "A campus usually needs flap barriers with face attendance at the main gate, a walk-through metal detector for events and exams, cameras across the grounds and attendance software. Elixir Electronics installs this set in Coimbatore with the FB-E-1000, AiFace Neptune, ZK-D3180V, DL-854N28B-E3 camera and eTimeTrackLite.",
    faqs: [
      { q: "How do you stop proxy attendance on campus?", a: "Face terminals such as the AiFace Neptune record the person's own face, with anti-spoofing against photos, videos and 3D masks." },
      { q: "How quickly can students pass the gate?", a: "The FB-E-1000 flap barrier passes 35 people a minute per lane, with anti-tailgating and anti-reverse passage." },
      { q: "Can you screen people at exams and events?", a: "Yes. The ZK-D3180V walk-through metal detector screens up to 40 people a minute, and the ZK-D100S hand-held detector covers follow-up checks." },
    ],
  },
  apartment: {
    h1: "Gate and door security for apartments in Coimbatore",
    title: `Apartment Gate & Door Security${BRAND_SUFFIX}`,
    description: "Boom barriers, number-plate cameras, smart door locks and CCTV for apartments and gated communities in Coimbatore, installed by Elixir Electronics.",
    q: "What security system does an apartment community need?",
    a: "An apartment community usually needs a boom barrier with a number-plate camera at the gate, smart locks on flat doors and cameras on each block. Elixir Electronics installs this set in Coimbatore with the BG300 boom barrier, LRM300 licence plate camera, TL300Z smart lock and BL-52T28L bullet camera.",
    faqs: [
      { q: "Can the gate open for residents' vehicles automatically?", a: "Yes. The LRM300 reads number plates at 3 to 10 m on vehicles moving up to 10 km/h, holds an allowlist of 1,000 plates and has relays to drive a boom barrier." },
      { q: "Can a flat door open without a key?", a: "Yes. The TL300Z opens by fingerprint, passcode, card or smartphone and stores 100 of each." },
      { q: "Are the outdoor cameras weatherproof?", a: "The BL-52T28L bullet camera is rated IP67 and has an infrared range of 20 to 30 m." },
    ],
  },
  retail: {
    h1: "Attendance and CCTV for shops and showrooms in Coimbatore",
    title: `Shop Attendance & CCTV Systems${BRAND_SUFFIX}`,
    description: "Compact attendance terminals, dome cameras and smart locks for shops and showrooms in Coimbatore, installed by Elixir Electronics. Get a quote.",
    q: "What security system does a shop need?",
    a: "A shop usually needs a compact attendance terminal for staff, dome cameras over the shop floor and a smart lock on the stock room. Elixir Electronics installs this set in Coimbatore with the MB360 or K90 Pro terminal, the DL-854N28B-E3 dome camera and the TL300Z smart lock.",
    faqs: [
      { q: "Which attendance machine suits a small team?", a: "The K90 Pro stores 800 fingerprints and 80,000 transactions and has a built-in backup battery. The MB360 adds face recognition for 1,500 faces." },
      { q: "How do I control who enters the stock room?", a: "The TL300Z smart lock opens by fingerprint, passcode, card or smartphone. With the optional Zigbee gateway, its log history can be checked from the ZSmart app." },
      { q: "What camera suits a shop floor?", a: "The DL-854N28B-E3 dome records 4 MP through a motorised 3.6 to 10.8 mm lens, and has built-in face detection and line-crossing detection." },
    ],
  },
  hospital: {
    h1: "Access control and attendance for hospitals and clinics in Coimbatore",
    title: `Hospital Access Control & Attendance${BRAND_SUFFIX}`,
    description: "Face and palm attendance, ward and pharmacy door control and CCTV for hospitals and clinics in Coimbatore, installed by Elixir Electronics.",
    q: "What security system does a hospital need?",
    a: "A hospital usually needs face or palm terminals for staff attendance, door controllers for wards, pharmacies and records rooms, and cameras in waiting areas. Elixir Electronics installs this set in Coimbatore with the P160, SpeedFace M4, InBio 460 Pro Plus controller and DL-854N28B-E3 dome camera.",
    faqs: [
      { q: "Can hospital staff punch without touching a sensor?", a: "Yes. The SpeedFace M4 recognises a face in 0.5 seconds or less, with card and password as alternatives." },
      { q: "How do you restrict wards and the pharmacy?", a: "The InBio 460 Pro Plus controls four doors and authenticates by card, password, fingerprint, face or QR code." },
      { q: "Will the terminal work at an outdoor entrance?", a: "The SpeedFace M4 is rated IP66 and works from -10 °C to 50 °C." },
    ],
  },
};

// ---------------------------------------------------------------- shared

/** How to ask for a quote, as a numbered list on the home, services and contact pages. */
export const quoteSteps: [string, string][] = [
  ["Choose", "Pick the products you need, or start from your type of site, and add them to the quote list."],
  ["Send", "Send the list on WhatsApp with the site type and roughly how many people, doors, lanes or cameras it has."],
  ["Quote", "We quote for supply and installation together."],
];

export const locationFaq: Faq = {
  q: `Where is ${site.name}?`,
  a: `${site.name} is at ${site.address.line1}, ${site.address.line2}, Tamil Nadu. It has supplied and installed security systems in Coimbatore since ${site.foundedYear}.`,
};

export const installFaq: Faq = {
  q: "Do you install the systems you sell?",
  a: `Yes. ${site.name} supplies and installs every product on this site as one team.`,
};

export const priceFaq: Faq = {
  q: "How do I get a price?",
  a: "Add products to the quote list and send it on WhatsApp, or message us with your site type and headcount. We quote for supply and installation together.",
};
