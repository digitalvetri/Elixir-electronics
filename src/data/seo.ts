/**
 * Search content for the inner pages: titles, descriptions, the question each
 * page answers, comparison columns and FAQs. Every figure is taken from the
 * catalogue, which in turn follows the manufacturers' product pages, and the
 * same text feeds both the visible page and its structured data.
 */
import { productsIn, type CategorySlug, type Product } from "@/data/catalog";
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

/** "What is the …?" in 40 to 55 words, one per product. */
export const productAnswers: Record<string, string> = {
  "zkteco-speedface-v5l":
    "The ZKTeco SpeedFace-V5L is a face and fingerprint attendance and access terminal with a 5-inch touchscreen. It uses visible-light facial recognition with anti-spoofing, stores 10,000 faces, 10,000 fingerprints, 10,000 cards and 200,000 transactions, and connects over TCP/IP, optional Wi-Fi, Wiegand and RS485. Elixir Electronics supplies and installs it in Coimbatore.",
  "zkteco-speedface-m4":
    "The ZKTeco SpeedFace M4 is an IP66-rated face recognition terminal for doors and gates. It recognises a face in 0.5 seconds or less, stores 6,000 faces, 10,000 cards and 200,000 logs, works from -10 °C to 50 °C and is managed from ZKBio CVSecurity. Elixir Electronics supplies and installs it in Coimbatore.",
  "zkteco-mb360":
    "The ZKTeco MB360 is a biometric attendance terminal with face and fingerprint recognition and a 2.8-inch screen. It stores 1,500 faces, 2,000 fingerprints, 2,000 cards and 100,000 records, verifies in one second or less, and can drive a door lock, exit button and alarm. Elixir Electronics supplies and installs it in Coimbatore.",
  "essl-aiface-neptune":
    "The eSSL AiFace Neptune is a visible-light face attendance terminal with a 4.3-inch touch screen. It stores 500 faces, 1,000 users, 1,000 cards and 150,000 transactions, recognises a face in one second or less, has built-in Wi-Fi and works with eTimeTrackLite software. Elixir Electronics supplies and installs it in Coimbatore.",
  "essl-aiface-uranus":
    "The eSSL AiFace Uranus is a compact attendance terminal that accepts fingerprint, face, RFID card or password. It stores 500 users, 2,000 fingerprints, 500 faces and 50,000 records, identifies a user in under one second, controls one door lock and works with eTimeTrackLite. Elixir Electronics supplies and installs it in Coimbatore.",
  "essl-x990":
    "The eSSL X990 is a fingerprint time-attendance and access-control terminal with a 3-inch colour screen, keypad and built-in proximity card reader. It stores 10,000 fingerprints, 10,000 cards and 100,000 transactions, identifies a finger in under 0.5 seconds and works with eTimeTrackLite. Elixir Electronics supplies and installs it in Coimbatore.",
  "essl-k90-pro":
    "The eSSL K90 Pro is a fingerprint attendance terminal with access control, a card reader and a built-in backup battery. It stores 800 fingerprints, 800 cards and 80,000 transactions, connects over TCP/IP and USB, and works with eTimeTrackLite software. Elixir Electronics supplies and installs it for shops and small offices in Coimbatore.",
  "essl-iclock-990":
    "The eSSL iClock 990 is a fingerprint time-attendance and access-control terminal for large workforces. It stores 40,000 users, 40,000 fingerprints, 40,000 cards and 800,000 transactions, has a 3.5-inch colour screen and built-in push data, and works with eTimeTrackLite. Elixir Electronics supplies and installs it in factories in Coimbatore.",
  "essl-p160":
    "The eSSL P160 is a palm and fingerprint attendance terminal with a 2.8-inch colour display. It stores 600 palms, 3,000 fingerprints, 10,000 cards and 100,000 logs, verifies in one second or less, and takes an optional access-control module for a door lock and exit button. Elixir Electronics supplies and installs it in Coimbatore.",
  "zkteco-inbio-460-pro-plus":
    "The ZKTeco InBio 460 Pro Plus is the four-door controller in the InBio Pro Plus series. It authenticates by card, password, fingerprint, face or QR code, holds 100,000 users, 20,000 fingerprints, 3,000 faces and 500,000 transactions, and is managed from ZKBio CVSecurity. Elixir Electronics supplies and installs it in Coimbatore.",
  "zkteco-c3-200-plus":
    "The ZKTeco C3-200 Plus is a two-door IP access controller in the C3 Plus series. It authenticates by RFID card, password or dynamic QR code, holds 100,000 card users and 500,000 transactions, and takes Wiegand and RS-485 readers. Elixir Electronics supplies and installs it for offices and shops in Coimbatore.",
  "zkteco-probio-plus":
    "The ZKTeco ProBio Plus is an access-control terminal with visible-light face recognition and an in-glass fingerprint sensor. It recognises a face in under 0.35 seconds, stores 3,000 faces and 3,000 fingerprints as standard, is rated IP65 and is managed from ZKBio CVSecurity. Elixir Electronics supplies and installs it in Coimbatore.",
  "essl-inbio-260":
    "The eSSL InBio 260 is a two-door access controller with embedded fingerprint verification. It supports eight readers, holds 30,000 card holders, 3,000 fingerprints and 100,000 log events, connects over TCP/IP or RS-485, and keeps working if the network connection drops. Elixir Electronics supplies and installs it in Coimbatore.",
  "zkteco-fbl500":
    "The ZKTeco FBL500 is a single-lane flap barrier turnstile in SUS304 stainless steel with retracting acrylic flaps. It has a 600 mm lane, opens in 0.8 seconds, passes up to 30 people a minute, and retracts its flaps automatically in an emergency. Elixir Electronics supplies and installs it in Coimbatore.",
  "zkteco-ts1000-plus":
    "The ZKTeco TS1000 Plus is a compact vertical tripod turnstile with an SUS304 stainless-steel cabinet. It has a 550 mm lane, passes 25 people a minute, drops its arm automatically when power is off and has a fire-alarm input. Elixir Electronics supplies and installs it at factory and campus gates in Coimbatore.",
  "zkteco-bg300":
    "The ZKTeco BG300 is a high-speed boom barrier for vehicle gates. It opens in 1.5 to 6 seconds, drives a telescopic straight boom up to 6 m with a 24V DC brushless motor, has an IP54 cabinet and works from -40 °C to 75 °C. Elixir Electronics supplies and installs it in Coimbatore.",
  "zkteco-lrm300":
    "The ZKTeco LRM300 is a licence plate recognition camera for parking and gate access. It reads plates at 3 to 10 m with 99% or better accuracy, on vehicles moving up to 10 km/h, holds 1,000 allowlist and 1,000 blocklist entries, and is rated IP65. Elixir Electronics supplies and installs it in Coimbatore.",
  "essl-fb-e-1000":
    "The eSSL FB-E-1000 is a flap barrier turnstile built from 2 mm SUS304 stainless steel. It has a 550 mm passage, passes 35 people a minute, has infrared anti-clip protection and opens automatically on power failure so the lane can serve as a fire exit. Elixir Electronics supplies and installs it in Coimbatore.",
  "zkteco-dl-854n28b-e3":
    "The ZKTeco DL-854N28B-E3 is a 4 MP IP dome camera with a Sony STARVIS sensor. It records 2592 × 1520 at 25 frames a second, has a motorised 3.6 to 10.8 mm lens with 3× optical zoom, infrared up to 30 m and built-in face detection. Elixir Electronics supplies and installs it in Coimbatore.",
  "zkteco-bl-52t28l":
    "The ZKTeco BL-52T28L is a 2 MP IP bullet camera with a Sony Starlight sensor. It records 1080p with H.265+ compression, has a motorised 2.8 to 12 mm lens, 20 to 30 m infrared, an IP67 housing and PoE power, and is viewed on the AntarView app. Elixir Electronics supplies and installs it in Coimbatore.",
  "zkteco-tl300z":
    "The ZKTeco TL300Z is a fingerprint keypad smart lock with a zinc-alloy body. It opens by fingerprint, passcode, card or smartphone, stores 100 of each credential and runs for up to three years on its batteries. With the optional Zigbee gateway it unlocks remotely from the ZSmart app. Elixir Electronics fits it in Coimbatore.",
  "essl-tl400b":
    "The eSSL TL400B is a zinc-alloy smart door lock that opens by fingerprint, password, card, key or smartphone. It stores 100 fingerprints, 100 passwords and 100 cards, uses Bluetooth 4.0 and four AA batteries, and its European-standard mortise locks itself when the door closes. Elixir Electronics supplies and fits it in Coimbatore.",
  "zkteco-lh6000-hotel-lock":
    "The ZKTeco LH6000 is a hotel room lock that opens with 13.56 MHz Mifare cards. It has an American-standard mortise with five latches, keeps up to 224 audit-trail records, beeps when its battery is low and is managed with ZKBiolock hotel lock software. Elixir Electronics supplies and installs it in Coimbatore.",
  "zkteco-zk-d3180v":
    "The ZKTeco ZK-D3180V is a walk-through metal detector with 18 detection zones and 500 sensitivity levels. It has a built-in 2 MP camera and 7-inch screen for live video, captures photos linked to alarms and screens up to 40 people a minute. Elixir Electronics supplies and installs it in Coimbatore.",
  "zkteco-zk-d100s":
    "The ZKTeco ZK-D100S is a hand-held metal detector for screening people at entrances, factory exits and exam halls. It alerts with sound or vibration together with a light, at 75 dB or more, works at 22 kHz on a 7V to 9V supply and is rated IP31. Elixir Electronics supplies it in Coimbatore.",
  "zkteco-zkx5030c":
    "The ZKTeco ZKX5030C is a dual-energy X-ray baggage scanner for briefcases, carry-on bags and small parcels. Its conveyor runs at 0.20 m/s and carries up to 120 kg, it resolves 38 AWG wire, and it flags high-density items and suspected explosives or drugs. Elixir Electronics supplies and installs it in Coimbatore.",
  "essl-etimetracklite":
    "eTimeTrackLite is eSSL's centralised time and attendance software. It comes in desktop and web editions, talks to eSSL terminals such as the X990, iClock 990 and K90 Pro through BIO-Server, and offers SDK DLLs for third-party integration. Elixir Electronics installs and configures it for sites in Coimbatore and across Tamil Nadu.",
  "zkteco-zkbio-time-cloud":
    "ZKBio Time Cloud is ZKTeco's cloud-based time and attendance service, hosted on AWS. Staff and managers log in from a PC or the ZKBio Time Cloud app on iOS and Android, which supports remote check-in and check-out, geo-fencing and leave applications. Elixir Electronics sets it up for offices and shops in Coimbatore.",
  "zkteco-zkbio-cvsecurity":
    "ZKBio CVSecurity is ZKTeco's web-based security platform. It combines personnel, time and attendance, access control, visitor management, parking, elevator control and video management modules in one system, and supports up to 300,000 people, 5,000 controlled doors and 1,024 cameras. Elixir Electronics installs and configures it in Coimbatore.",
};

/** Lower-case a leading ordinary word ("Up to" → "up to") but leave acronyms and names ("PC", "TCP/IP") alone. */
const lower = (v: string) => (/^[A-Z][a-z]/.test(v) ? v.charAt(0).toLowerCase() + v.slice(1) : v);

/** Questions answered straight from a product's own spec sheet, most telling first. */
const specQuestions: { keys: string[]; make: (n: string, v: string, p: Product) => Faq }[] = [
  { keys: ["Throughput", "Flow rate", "Pass rate"], make: (n, v) => ({ q: `How many people can pass through the ${n} per minute?`, a: `The ${n} handles ${lower(v)}.` }) },
  { keys: ["Operating speed"], make: (n, v, p) => ({ q: `How fast does the ${n} open?`, a: `The ${n} opens in ${v}${p.specs["Boom length"] ? `, with a boom ${lower(p.specs["Boom length"])}` : ""}.` }) },
  { keys: ["Recognition distance"], make: (n, v, p) =>
      p.specs["Vehicle speed"]
        ? { q: `From how far can the ${n} read a number plate?`, a: `The ${n} reads plates at ${v}, on vehicles moving ${lower(p.specs["Vehicle speed"])}.` }
        : { q: `From how far can the ${n} recognise a face?`, a: `The ${n} recognises a face at ${v}.` },
  },
  { keys: ["Resolution"], make: (n, v) => ({ q: `What resolution does the ${n} record?`, a: `The ${n} records ${v}.` }) },
  { keys: ["IR distance"], make: (n, v) => ({ q: `How far can the ${n} see at night?`, a: `The ${n} has an infrared range of ${v}.` }) },
  { keys: ["Detection zones"], make: (n, v, p) => ({ q: `How many detection zones does the ${n} have?`, a: `The ${n} has ${v} detection zones${p.specs.Sensitivity ? ` and ${lower(p.specs.Sensitivity)} of sensitivity` : ""}.` }) },
  { keys: ["Max. load"], make: (n, v, p) => ({ q: `How heavy a bag can the ${n} scan?`, a: `The ${n} carries a load of ${v.replace("≤ ", "up to ")}${p.specs["Conveyor speed"] ? ` on a conveyor running at ${p.specs["Conveyor speed"]}` : ""}.` }) },
  { keys: ["Alarm"], make: (n, v, p) => ({ q: `How does the ${n} alert the operator?`, a: `The ${n} alerts with ${lower(v)}${p.specs["Alarm volume"] ? `, at ${p.specs["Alarm volume"].replace("≥ ", "")} or more` : ""}.` }) },
  { keys: ["Battery life"], make: (n, v) => ({ q: `How long do the batteries of the ${n} last?`, a: `The batteries of the ${n} last ${lower(v)}.` }) },
  { keys: ["Card type"], make: (n, v) => ({ q: `Which cards open the ${n}?`, a: `The ${n} reads ${v} cards.` }) },
  { keys: ["Mobile app"], make: (n, v, p) => ({ q: `Is there a mobile app for ${n}?`, a: `Yes. The app is ${v}${p.specs["Mobile functions"] ? `, and it covers ${lower(p.specs["Mobile functions"])}` : ""}.` }) },
  { keys: ["Max. personnel"], make: (n, v, p) => ({ q: `How large a site can ${n} manage?`, a: `${n} supports up to ${v} people${p.specs["Max. controlled doors"] ? `, ${p.specs["Max. controlled doors"]} controlled doors` : ""}${p.specs["Max. cameras"] ? ` and ${p.specs["Max. cameras"]} cameras` : ""}.` }) },
  { keys: ["Editions"], make: (n, v) => ({ q: `Which editions of ${n} are available?`, a: `The current editions are ${v}.` }) },
  { keys: ["Compatible devices"], make: (n, v) => ({ q: `Which devices work with ${n}?`, a: `${n} works with ${lower(v)}.` }) },
  { keys: ["Hosting"], make: (n, v, p) => ({ q: `Where does ${n} run?`, a: `${n} runs in the ${lower(v)} and is used from ${lower(p.specs.Access ?? "a browser")}.` }) },
  { keys: ["Server"], make: (n, v, p) => ({ q: `What server does ${n} need?`, a: `${n} runs on ${v}${p.specs.Database ? `, with a ${p.specs.Database} database` : ""}.` }) },
  { keys: ["Ingress protection", "Protection level", "Water-proof grade"], make: (n, v) => ({ q: `Is the ${n} protected against dust and water?`, a: `The ${n} is rated ${v}.` }) },
  { keys: ["Communication"], make: (n, v) => ({ q: `How does the ${n} connect?`, a: `The ${n} connects over ${v}.` }) },
  { keys: ["Software"], make: (n, v) => ({ q: `Which software works with the ${n}?`, a: `The ${n} works with ${v}.` }) },
  { keys: ["Power supply", "Power", "Working voltage"], make: (n, v) => ({ q: `What power does the ${n} need?`, a: `The ${n} runs on ${v}.` }) },
  { keys: ["Dimensions", "Size"], make: (n, v) => ({ q: `What are the dimensions of the ${n}?`, a: `The ${n} measures ${v}.` }) },
];

function capacityFaq(p: Product, n: string): Faq | undefined {
  const rows = Object.entries(p.specs).filter(([k]) => /capacity$/i.test(k));
  if (rows.length < 2) return undefined;
  const parts = rows.map(([k, v]) => `a ${k.toLowerCase()} of ${v}`);
  const list = `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
  return { q: `What is the capacity of the ${n}?`, a: `The ${n} has ${list}.` };
}

/** Four questions for a product page: two from its spec sheet, then price and installation. */
export function productFaqs(p: Product): Faq[] {
  const isSoftware = p.category === "software";
  const n = `${p.brand} ${p.name}`.replace(/^eSSL eTimeTrackLite$/, "eTimeTrackLite").replace(/^ZKTeco ZKBio/, "ZKBio");
  const out: Faq[] = [];
  const cap = capacityFaq(p, n);
  if (cap) out.push(cap);
  for (const rule of specQuestions) {
    if (out.length >= 2) break;
    const key = rule.keys.find((k) => p.specs[k]);
    const value = key ? p.specs[key] : undefined;
    if (value) out.push(rule.make(n, value, p));
  }
  const the = isSoftware ? "" : "the ";
  out.push({
    q: `What is the price of ${the}${n} in Coimbatore?`,
    a: `We quote ${the}${n} on request, because the price depends on quantity, accessories and installation. Add it to your quote list or message us on WhatsApp for a quotation.`,
  });
  out.push({
    q: `Does ${site.name} install ${the}${n}?`,
    a: `Yes. ${site.name} is an authorised ${p.brand} partner and ${isSoftware ? "installs and configures" : "supplies and installs"} ${the}${n} in Coimbatore and across Tamil Nadu.`,
  });
  return out;
}

export function productMeta(p: Product) {
  const n = `${p.brand} ${p.name}`;
  const title = fitTitle(`${n} in Coimbatore${BRAND_SUFFIX}`, `${n}${BRAND_SUFFIX}`, `${n} in Coimbatore`, n);
  const tail = ` Supplied and installed in Coimbatore by ${site.name}.`;
  const first = `${p.summary.split(". ")[0]?.replace(/\.$/, "")}.`;
  const description = [p.summary + tail, first + tail].find((d) => d.length <= 155) ?? clip(p.summary);
  return { title, description };
}

// ---------------------------------------------------------------- categories

type Column = { label: string; keys: string[] };

export const categorySeo: Record<
  CategorySlug,
  { h1: string; title: string; description: string; q: string; a: string; columns: Column[]; faqs: Faq[] }
> = {
  "time-attendance": {
    h1: "Biometric attendance systems in Coimbatore",
    title: `Biometric Attendance in Coimbatore${BRAND_SUFFIX}`,
    description: "Face, fingerprint and palm attendance terminals from ZKTeco and eSSL, supplied and installed in Coimbatore. Compare capacities and get a quote.",
    q: "Which biometric attendance system should you choose?",
    a: "Choose a biometric attendance system by headcount and punch method. Elixir Electronics supplies nine ZKTeco and eSSL terminals in Coimbatore, from the eSSL K90 Pro for 800 fingerprints to the iClock 990 for 40,000, plus face terminals such as the ZKTeco SpeedFace-V5L for 10,000 faces and the palm-reading eSSL P160.",
    columns: [
      { label: "Faces", keys: ["Face capacity"] },
      { label: "Fingerprints", keys: ["Fingerprint capacity"] },
      { label: "Cards", keys: ["Card capacity"] },
      { label: "Records", keys: ["Transaction capacity", "Transactions", "Record capacity", "Transaction storage", "Log capacity"] },
      { label: "Display", keys: ["Display"] },
    ],
    faqs: [
      { q: "Which attendance machine holds the most users?", a: "The eSSL iClock 990 holds the most: 40,000 users, 40,000 fingerprints and 800,000 transactions. For face recognition, the ZKTeco SpeedFace-V5L stores 10,000 faces." },
      { q: "Is face or fingerprint attendance better?", a: "Face terminals verify without touch, and the ZKTeco SpeedFace-V5L and SpeedFace M4 include anti-spoofing against photos, videos and 3D masks. Fingerprint terminals such as the eSSL X990 hold 10,000 fingerprints and also read proximity cards. The SpeedFace-V5L accepts both face and fingerprint." },
      { q: "Which software do these attendance terminals use?", a: "The eSSL terminals work with eTimeTrackLite, in desktop and web editions. The ZKTeco SpeedFace-V5L and SpeedFace M4 are managed from ZKBio CVSecurity." },
      { q: "Can an attendance terminal also open a door?", a: "Yes. The eSSL X990, iClock 990 and K90 Pro have a 12V lock relay, and the ZKTeco SpeedFace-V5L connects to an electric lock, door sensor and exit button." },
    ],
  },
  "access-control": {
    h1: "Access control systems in Coimbatore",
    title: `Access Control Systems in Coimbatore${BRAND_SUFFIX}`,
    description: "Door controllers and face terminals from ZKTeco and eSSL for two and four doors, supplied and installed in Coimbatore. Compare models and get a quote.",
    q: "Which access control system suits your doors?",
    a: "Choose an access control system by the number of doors and how people will identify themselves. Elixir Electronics supplies the two-door ZKTeco C3-200 Plus and eSSL InBio 260, the four-door ZKTeco InBio 460 Pro Plus, and the ZKTeco ProBio Plus face and fingerprint door terminal, and installs them in Coimbatore.",
    columns: [
      { label: "Doors", keys: ["Doors", "Access points"] },
      { label: "Authentication", keys: ["Authentication"] },
      { label: "Users or cards", keys: ["User capacity", "Card holders"] },
      { label: "Fingerprints", keys: ["Fingerprint capacity"] },
      { label: "Records", keys: ["Transaction capacity", "Log events"] },
    ],
    faqs: [
      { q: "What is the difference between a door controller and a door terminal?", a: "A controller such as the ZKTeco C3-200 Plus sits in a panel and manages the readers on several doors. A terminal such as the ZKTeco ProBio Plus is mounted at the door and verifies the face, fingerprint or card itself." },
      { q: "How many doors can one controller manage?", a: "The ZKTeco C3-200 Plus and the eSSL InBio 260 each control two doors. The ZKTeco InBio 460 Pro Plus controls four." },
      { q: "Which controller supports fingerprint and face?", a: "The ZKTeco InBio 460 Pro Plus authenticates by card, password, fingerprint, face or QR code, and holds 20,000 fingerprints and 3,000 faces. The eSSL InBio 260 has embedded fingerprint verification for 3,000 fingerprints. The C3-200 Plus works with cards, passwords and QR codes." },
      { q: "Which software manages these access control systems?", a: "The ZKTeco InBio 460 Pro Plus and ProBio Plus are managed from ZKBio CVSecurity, ZKTeco's web-based security platform." },
    ],
  },
  "entrance-control": {
    h1: "Turnstiles, flap barriers and boom barriers in Coimbatore",
    title: `Turnstiles & Boom Barriers, Coimbatore${BRAND_SUFFIX}`,
    description: "Flap barriers, tripod turnstiles, boom barriers and number-plate cameras from ZKTeco and eSSL, installed in Coimbatore. Compare models and get a quote.",
    q: "Which entrance control system do you need?",
    a: "Use a flap barrier or tripod turnstile for people and a boom barrier for vehicles. Elixir Electronics supplies the ZKTeco FBL500 and eSSL FB-E-1000 flap barriers, the ZKTeco TS1000 Plus tripod turnstile, the BG300 boom barrier and the LRM300 licence plate camera, and installs them in Coimbatore.",
    columns: [
      { label: "Lane or boom", keys: ["Lane width", "Pass width", "Boom length"] },
      { label: "Throughput or speed", keys: ["Throughput", "Flow rate", "Pass rate", "Operating speed", "Vehicle speed"] },
      { label: "Protection", keys: ["Ingress protection", "Protection level"] },
      { label: "Size", keys: ["Dimensions", "Size"] },
    ],
    faqs: [
      { q: "How many people can pass through a turnstile per minute?", a: "The eSSL FB-E-1000 flap barrier passes 35 people a minute and the ZKTeco FBL500 passes 30. The ZKTeco TS1000 Plus tripod turnstile passes 25." },
      { q: "What happens to a turnstile in a power cut or fire?", a: "The eSSL FB-E-1000 opens automatically when power fails. The ZKTeco FBL500 retracts its flaps in an emergency, and on power failure when its battery is fitted. The TS1000 Plus drops its arm when power is off and has a fire-alarm input." },
      { q: "How fast does a boom barrier open?", a: "The ZKTeco BG300 opens in 1.5 to 6 seconds, depending on boom length, and takes a telescopic boom up to 6 m." },
      { q: "Can a boom barrier open by number plate?", a: "Yes. The ZKTeco LRM300 reads number plates at 3 to 10 m and has two relays and a barrier status input, so it can open a boom barrier for vehicles on its allowlist." },
    ],
  },
  "video-surveillance": {
    h1: "CCTV cameras in Coimbatore",
    title: `CCTV Cameras in Coimbatore${BRAND_SUFFIX}`,
    description: "ZKTeco 4 MP dome and 2 MP bullet IP cameras, supplied and installed in Coimbatore by Elixir Electronics. Compare lens and night vision, and get a quote.",
    q: "Which CCTV camera should you choose?",
    a: "Choose a dome camera for indoor ceilings and a bullet camera for outdoor walls. Elixir Electronics supplies the ZKTeco DL-854N28B-E3 4 MP dome, with a 3.6 to 10.8 mm motorised lens and 30 m infrared, and the IP67-rated BL-52T28L 2 MP bullet with a 2.8 to 12 mm lens, in Coimbatore.",
    columns: [
      { label: "Resolution", keys: ["Resolution"] },
      { label: "Lens", keys: ["Lens"] },
      { label: "IR distance", keys: ["IR distance"] },
      { label: "Compression", keys: ["Compression"] },
      { label: "Protection", keys: ["Ingress protection"] },
    ],
    faqs: [
      { q: "What is the difference between a dome and a bullet camera?", a: "A dome camera sits in a low-profile housing that mounts on a ceiling. A bullet camera, such as the IP67-rated ZKTeco BL-52T28L, has a long housing on a wall bracket and suits outdoor walls and perimeters." },
      { q: "How far can these CCTV cameras see at night?", a: "The ZKTeco DL-854N28B-E3 dome has an infrared range of 30 m. The BL-52T28L bullet has an infrared range of 20 to 30 m." },
      { q: "What resolution do the cameras record?", a: "The DL-854N28B-E3 records 4 MP (2592 × 1520) at 25 frames a second. The BL-52T28L records 2 MP, which is 1080p (1920 × 1080)." },
      { q: "Can I watch the cameras on a phone?", a: "The ZKTeco BL-52T28L has built-in cloud viewing through the AntarView mobile app." },
    ],
  },
  "smart-locks": {
    h1: "Smart door locks in Coimbatore",
    title: `Smart Door Locks in Coimbatore${BRAND_SUFFIX}`,
    description: "Fingerprint, card and app-controlled door locks for homes, offices and hotel rooms, supplied and fitted in Coimbatore. Compare models and get a quote.",
    q: "Which smart lock fits your door?",
    a: "Pick a smart lock by who uses the door. For homes and offices, the ZKTeco TL300Z and eSSL TL400B open by fingerprint, code, card or smartphone and store 100 of each credential. For hotel rooms, the ZKTeco LH6000 opens with Mifare cards. Elixir Electronics supplies and fits them in Coimbatore.",
    columns: [
      { label: "Opens with", keys: ["Unlock methods", "Card type"] },
      { label: "Fingerprints", keys: ["Fingerprint capacity"] },
      { label: "Cards", keys: ["Card capacity"] },
      { label: "Power", keys: ["Battery life", "Power"] },
      { label: "Material", keys: ["Material"] },
    ],
    faqs: [
      { q: "Can a smart lock be opened from a phone?", a: "Yes. The ZKTeco TL300Z can be unlocked remotely from the ZSmart app when the optional Zigbee gateway is added. The eSSL TL400B connects to a smartphone over Bluetooth 4.0." },
      { q: "What happens when the batteries run low?", a: "The eSSL TL400B sounds a low-battery alarm and has external terminals for back-up power from a 9V battery. The ZKTeco TL300Z has a Micro-USB port for emergency power, and the LH6000 beeps when its battery is low." },
      { q: "How long do smart lock batteries last?", a: "The ZKTeco TL300Z runs for up to three years, about 20,000 openings, on its batteries. The eSSL TL400B uses four AA alkaline batteries." },
      { q: "Which lock is made for hotels?", a: "The ZKTeco LH6000 is a hotel lock that opens with 13.56 MHz Mifare cards and keeps up to 224 audit-trail records. It is managed with ZKBiolock hotel lock software." },
    ],
  },
  "security-inspection": {
    h1: "Metal detectors and X-ray baggage scanners in Coimbatore",
    title: `Metal Detectors & X-Ray Scanners${BRAND_SUFFIX}`,
    description: "Walk-through and hand-held metal detectors and an X-ray baggage scanner from ZKTeco, supplied and installed in Coimbatore. Compare and get a quote.",
    q: "Which security inspection equipment do you need?",
    a: "Use a walk-through metal detector to screen people, a hand-held detector for follow-up checks and an X-ray scanner for bags. Elixir Electronics supplies the 18-zone ZKTeco ZK-D3180V walk-through detector, the ZK-D100S hand-held detector and the ZKX5030C dual-energy X-ray baggage scanner in Coimbatore.",
    columns: [
      { label: "Throughput or load", keys: ["Throughput", "Max. load"] },
      { label: "Sensitivity or wire resolution", keys: ["Sensitivity", "Wire resolution"] },
      { label: "Software", keys: ["Software"] },
      { label: "Power", keys: ["Power supply", "Operating voltage", "Power consumption"] },
    ],
    faqs: [
      { q: "How many people can a walk-through metal detector screen?", a: "The ZKTeco ZK-D3180V screens up to 40 people a minute. It has 18 detection zones and 500 adjustable sensitivity levels." },
      { q: "What can the X-ray baggage scanner take?", a: "The ZKTeco ZKX5030C scans briefcases, carry-on bags and small parcels. Its conveyor carries up to 120 kg at 0.20 m/s." },
      { q: "Does the walk-through detector record who set off the alarm?", a: "Yes. The ZK-D3180V has a built-in 2 MP camera and a 7-inch screen, and captures photos linked to each alarm." },
      { q: "What does a hand-held metal detector find?", a: "The ZKTeco ZK-D100S finds metal items such as knives and guns. It alerts with sound or vibration together with a light, at 75 dB or more." },
    ],
  },
  software: {
    h1: "Attendance and security software in Coimbatore",
    title: `Attendance Software in Coimbatore${BRAND_SUFFIX}`,
    description: "eTimeTrackLite, ZKBio Time Cloud and ZKBio CVSecurity attendance and access software, installed and configured in Coimbatore. Ask which one fits.",
    q: "Which attendance or access software do you need?",
    a: "Match the software to your devices. eSSL terminals use eTimeTrackLite, in desktop and web editions. ZKBio Time Cloud is ZKTeco's cloud attendance service with a mobile app, and ZKBio CVSecurity is ZKTeco's web platform for attendance, access control, visitors, parking and video. Elixir Electronics installs and configures all three in Coimbatore.",
    columns: [
      { label: "Editions or hosting", keys: ["Editions", "Hosting", "Version"] },
      { label: "Runs on", keys: ["Access", "Server"] },
      { label: "Mobile app", keys: ["Mobile app"] },
    ],
    faqs: [
      { q: "Which software works with eSSL attendance machines?", a: "eTimeTrackLite. The eSSL X990, iClock 990, K90 Pro, AiFace Neptune and AiFace Uranus all list it as their supported software." },
      { q: "Is there cloud attendance software with a mobile app?", a: "Yes. ZKBio Time Cloud is hosted on AWS and has an app for iOS and Android with remote check-in and check-out, geo-fencing and leave applications." },
      { q: "How large a site can ZKBio CVSecurity manage?", a: "ZKBio CVSecurity supports up to 300,000 people, 5,000 access-controlled doors and 1,024 surveillance cameras, depending on the server." },
      { q: "Do you install the software as well?", a: "Yes. Elixir Electronics installs the software, configures it with your shifts and holidays, and trains your staff to use it." },
    ],
  },
};

/** Comparison rows for a category, read from each product's own specs so the table cannot drift from the product pages. */
export function categoryTable(slug: CategorySlug) {
  const { columns } = categorySeo[slug];
  const rows = productsIn(slug).map((p) => ({
    product: p,
    cells: columns.map((c) => {
      const key = c.keys.find((k) => p.specs[k]);
      return key ? (p.specs[key] ?? "–") : "–";
    }),
  }));
  return { columns: columns.map((c) => c.label), rows };
}

// ---------------------------------------------------------------- solutions

export const solutionSeo: Record<string, { h1: string; title: string; description: string; q: string; a: string; faqs: Faq[] }> = {
  factory: {
    h1: "Attendance and security systems for factories in Coimbatore",
    title: `Factory Attendance & Security Systems${BRAND_SUFFIX}`,
    description: "Tripod turnstiles, fingerprint attendance, boom barriers and CCTV for factories and warehouses in Coimbatore, installed by Elixir Electronics.",
    q: "What security system does a factory need?",
    a: "A factory usually needs a tripod turnstile and a high-capacity attendance terminal at the gate, a boom barrier for trucks, bullet cameras on the perimeter and attendance software. Elixir Electronics installs this set in Coimbatore with the ZKTeco TS1000 Plus, eSSL iClock 990, ZKTeco BG300, BL-52T28L camera and eTimeTrackLite.",
    faqs: [
      { q: "Which attendance machine handles a large workforce?", a: "The eSSL iClock 990 stores 40,000 fingerprints and 800,000 attendance records on one terminal, and works with eTimeTrackLite software." },
      { q: "How do you stop buddy punching in a factory?", a: "Fingerprint and face terminals record the person, not a card, so one worker cannot punch for another. Placing the terminal at a tripod turnstile such as the ZKTeco TS1000 Plus, which has anti-tailgating, ties each entry to a punch." },
      { q: "How fast can workers enter at shift change?", a: "The ZKTeco TS1000 Plus passes 25 people a minute per lane. We set the number of lanes from your shift headcount during the site visit." },
      { q: "Can trucks and staff vehicles be controlled too?", a: "Yes. The ZKTeco BG300 boom barrier opens in 1.5 to 6 seconds and takes a telescopic boom up to 6 m." },
    ],
  },
  office: {
    h1: "Access control and attendance systems for offices in Coimbatore",
    title: `Office Access Control & Attendance${BRAND_SUFFIX}`,
    description: "Face attendance, lobby flap barriers, door controllers and CCTV for offices and IT parks in Coimbatore, installed by Elixir Electronics. Get a quote.",
    q: "What security system does an office need?",
    a: "An office usually needs a face terminal at reception, flap barriers in the lobby, a door controller for cabins and the server room, dome cameras in corridors and attendance software. Elixir Electronics installs this set in Coimbatore with the ZKTeco SpeedFace-V5L, FBL500, InBio 460 Pro Plus, DL-854N28B-E3 camera and ZKBio Time Cloud.",
    faqs: [
      { q: "Can staff enter the office without a card?", a: "Yes. The ZKTeco SpeedFace-V5L verifies by face or fingerprint and stores 10,000 of each, with card and password as alternatives." },
      { q: "How do you secure a server room?", a: "A door controller such as the ZKTeco InBio 460 Pro Plus manages four doors and authenticates by card, password, fingerprint, face or QR code, with access levels set for each door." },
      { q: "How many people can a lobby flap barrier pass?", a: "The ZKTeco FBL500 passes up to 30 people a minute per lane and opens in 0.8 seconds." },
      { q: "Can attendance be checked from a phone?", a: "Yes. ZKBio Time Cloud has an iOS and Android app with remote check-in and check-out, geo-fencing and leave applications." },
    ],
  },
  campus: {
    h1: "Security and attendance systems for colleges and schools in Coimbatore",
    title: `College & School Security Systems${BRAND_SUFFIX}`,
    description: "Gate flap barriers, face attendance, walk-through metal detectors and CCTV for colleges and schools in Coimbatore, installed by Elixir Electronics.",
    q: "What security system does a college or school need?",
    a: "A campus usually needs flap barriers with face attendance at the main gate, a walk-through metal detector for events and exams, cameras across the grounds and attendance software. Elixir Electronics installs this set in Coimbatore with the eSSL FB-E-1000, AiFace Neptune, ZKTeco ZK-D3180V, DL-854N28B-E3 camera and eTimeTrackLite.",
    faqs: [
      { q: "How do you stop proxy attendance on campus?", a: "Face terminals such as the eSSL AiFace Neptune record the person's own face, with anti-spoofing against photos, videos and 3D masks." },
      { q: "How quickly can students pass the gate?", a: "The eSSL FB-E-1000 flap barrier passes 35 people a minute per lane, with anti-tailgating and anti-reverse passage." },
      { q: "Can you screen people at exams and events?", a: "Yes. The ZKTeco ZK-D3180V walk-through metal detector screens up to 40 people a minute, and the ZK-D100S hand-held detector covers follow-up checks." },
    ],
  },
  apartment: {
    h1: "Gate and door security for apartments in Coimbatore",
    title: `Apartment Gate & Door Security${BRAND_SUFFIX}`,
    description: "Boom barriers, number-plate cameras, smart door locks and CCTV for apartments and gated communities in Coimbatore, installed by Elixir Electronics.",
    q: "What security system does an apartment community need?",
    a: "An apartment community usually needs a boom barrier with a number-plate camera at the gate, smart locks on flat doors and cameras on each block. Elixir Electronics installs this set in Coimbatore with the ZKTeco BG300 boom barrier, LRM300 licence plate camera, TL300Z smart lock and BL-52T28L bullet camera.",
    faqs: [
      { q: "Can the gate open for residents' vehicles automatically?", a: "Yes. The ZKTeco LRM300 reads number plates at 3 to 10 m on vehicles moving up to 10 km/h, holds an allowlist of 1,000 plates and has relays to drive a boom barrier." },
      { q: "Can a flat door open without a key?", a: "Yes. The ZKTeco TL300Z opens by fingerprint, passcode, card or smartphone and stores 100 of each." },
      { q: "Are the outdoor cameras weatherproof?", a: "The ZKTeco BL-52T28L bullet camera is rated IP67 and has an infrared range of 20 to 30 m." },
    ],
  },
  retail: {
    h1: "Attendance and CCTV for shops and showrooms in Coimbatore",
    title: `Shop Attendance & CCTV Systems${BRAND_SUFFIX}`,
    description: "Compact attendance terminals, dome cameras and smart locks for shops and showrooms in Coimbatore, installed by Elixir Electronics. Get a quote.",
    q: "What security system does a shop need?",
    a: "A shop usually needs a compact attendance terminal for staff, dome cameras over the shop floor and a smart lock on the stock room. Elixir Electronics installs this set in Coimbatore with the ZKTeco MB360 or eSSL K90 Pro terminal, the DL-854N28B-E3 dome camera and the TL300Z smart lock.",
    faqs: [
      { q: "Which attendance machine suits a small team?", a: "The eSSL K90 Pro stores 800 fingerprints and 80,000 transactions and has a built-in backup battery. The ZKTeco MB360 adds face recognition for 1,500 faces." },
      { q: "How do I control who enters the stock room?", a: "The ZKTeco TL300Z smart lock opens by fingerprint, passcode, card or smartphone. With the optional Zigbee gateway, its log history can be checked from the ZSmart app." },
      { q: "What camera suits a shop floor?", a: "The ZKTeco DL-854N28B-E3 dome records 4 MP through a motorised 3.6 to 10.8 mm lens, and has built-in face detection and line-crossing detection." },
    ],
  },
  hospital: {
    h1: "Access control and attendance for hospitals and clinics in Coimbatore",
    title: `Hospital Access Control & Attendance${BRAND_SUFFIX}`,
    description: "Face and palm attendance, ward and pharmacy door control and CCTV for hospitals and clinics in Coimbatore, installed by Elixir Electronics.",
    q: "What security system does a hospital need?",
    a: "A hospital usually needs face or palm terminals for staff attendance, door controllers for wards, pharmacies and records rooms, and cameras in waiting areas. Elixir Electronics installs this set in Coimbatore with the eSSL P160, ZKTeco SpeedFace M4, InBio 460 Pro Plus controller and DL-854N28B-E3 dome camera.",
    faqs: [
      { q: "Can hospital staff punch without touching a sensor?", a: "Yes. The ZKTeco SpeedFace M4 recognises a face in 0.5 seconds or less, with card and password as alternatives." },
      { q: "How do you restrict wards and the pharmacy?", a: "The ZKTeco InBio 460 Pro Plus controls four doors and authenticates by card, password, fingerprint, face or QR code." },
      { q: "Will the terminal work at an outdoor entrance?", a: "The ZKTeco SpeedFace M4 is rated IP66 and works from -10 °C to 50 °C." },
    ],
  },
};

// ---------------------------------------------------------------- shared

/** The four steps of an installation, used as a numbered list on the home, services and contact pages. */
export const installSteps: [string, string][] = [
  ["Site visit", "We walk the site with you, count doors, lanes and people, and check power and network points."],
  ["Proposal", "A clear bill of materials with models, quantities, installation and AMC."],
  ["Installation", "Devices mounted, wired and enrolled. Software configured with your shifts, grace periods and holidays."],
  ["Training and support", "Your HR and security staff trained on the software. Then we stay on call."],
];

export const areasFaq: Faq = {
  q: `Which areas does ${site.name} cover?`,
  a: `We are based in Coimbatore and install across Tamil Nadu. Our regular service areas are ${site.serviceAreas.slice(0, -1).join(", ")} and ${site.serviceAreas[site.serviceAreas.length - 1]}.`,
};

export const installFaq: Faq = {
  q: "Do you install and maintain the systems you sell?",
  a: "Yes. Our technicians survey the site, run the wiring, mount the devices and configure the software, then train your staff. Annual maintenance is available after installation.",
};

export const priceFaq: Faq = {
  q: "How do I get a price?",
  a: "Add products to the quote list and send it on WhatsApp, or message us with your site type and headcount. We quote for supply and installation together.",
};
