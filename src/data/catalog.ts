/**
 * Product catalogue. Specifications are drawn from public supplier
 * material and dealer datasheets and MUST be verified against the current
 * ZKTeco / eSSL price list before launch. No prices are shown on the site;
 * every product leads to a quote request.
 */

export type Brand = "ZKTeco" | "eSSL";

export type CategorySlug =
  | "time-attendance"
  | "access-control"
  | "entrance-control"
  | "video-surveillance"
  | "smart-locks"
  | "security-inspection"
  | "software";

export type DeviceModel =
  | "face-terminal"
  | "fingerprint-terminal"
  | "controller"
  | "flap-barrier"
  | "tripod-turnstile"
  | "boom-barrier"
  | "dome-camera"
  | "bullet-camera"
  | "smart-lock"
  | "metal-detector"
  | "xray-scanner"
  | "software";

export interface Category {
  slug: CategorySlug;
  name: string;
  short: string;
  description: string;
  model: DeviceModel;
}

export interface Product {
  slug: string;
  name: string;
  brand: Brand;
  category: CategorySlug;
  model: DeviceModel;
  summary: string;
  highlights: string[];
  specs: Record<string, string>;
  useCases: string[];
  featured?: boolean;
}

export const categories: Category[] = [
  {
    slug: "time-attendance",
    name: "Time & attendance",
    short: "Attendance",
    description:
      "Face, fingerprint, palm and card terminals that record who came in and when, and push it straight into payroll.",
    model: "face-terminal",
  },
  {
    slug: "access-control",
    name: "Access control",
    short: "Access",
    description:
      "Standalone door terminals, readers and multi-door controllers that decide who opens which door, and when.",
    model: "controller",
  },
  {
    slug: "entrance-control",
    name: "Entrance control",
    short: "Entrances",
    description:
      "Flap barriers, tripod and full-height turnstiles for people, boom barriers and number-plate cameras for vehicles.",
    model: "flap-barrier",
  },
  {
    slug: "video-surveillance",
    name: "Video surveillance",
    short: "CCTV",
    description:
      "IP and analog HD cameras, recorders and video door phones, designed as complete site packages.",
    model: "dome-camera",
  },
  {
    slug: "smart-locks",
    name: "Smart locks",
    short: "Locks",
    description:
      "Fingerprint, PIN, card and app-controlled locks for homes, hotel rooms, cabinets and server racks.",
    model: "smart-lock",
  },
  {
    slug: "security-inspection",
    name: "Security inspection",
    short: "Inspection",
    description:
      "Walk-through and hand-held metal detectors and X-ray baggage scanners for high-footfall entrances.",
    model: "metal-detector",
  },
  {
    slug: "software",
    name: "Software",
    short: "Software",
    description:
      "Attendance, shift and payroll software that turns device logs into salary sheets and reports.",
    model: "software",
  },
];

export const products: Product[] = [
  // ---------- Time & attendance ----------
  {
    slug: "zkteco-speedface-v5l",
    name: "SpeedFace V5L",
    brand: "ZKTeco",
    category: "time-attendance",
    model: "face-terminal",
    featured: true,
    summary:
      "Visible-light face terminal that verifies in under a second, with fingerprint, card and QR as backups. The workhorse for offices and factories.",
    highlights: [
      "Face verification under 0.3 s, works in low light",
      "Anti-spoofing: rejects photos and video replays",
      "Fingerprint, RFID card and QR code fallback",
      "Mask detection and body-temperature module option",
    ],
    specs: {
      "Verification modes": "Face, fingerprint, card, password, QR",
      "Face capacity": "6,000 templates",
      "Fingerprint capacity": "10,000 templates",
      "Transaction storage": "200,000 logs",
      Display: '5" touch screen',
      Communication: "TCP/IP, Wi-Fi, Wiegand in/out, RS485",
      "Access control": "Lock relay, door sensor, exit button, alarm",
      Software: "ZKBio Time, ZKBio Access, eTimeTrackLite",
      "Operating temp": "-10 °C to 45 °C",
    },
    useCases: ["office", "factory", "hospital"],
  },
  {
    slug: "zkteco-speedface-m4",
    name: "SpeedFace M4",
    brand: "ZKTeco",
    category: "time-attendance",
    model: "face-terminal",
    summary:
      "Compact visible-light face and palm terminal for entrances where contactless verification matters.",
    highlights: [
      "Face and palm, fully contactless",
      "Dual camera with liveness detection",
      "Slim body for glass partitions and narrow frames",
    ],
    specs: {
      "Verification modes": "Face, palm, card, password",
      "Face capacity": "3,000 templates",
      "Palm capacity": "3,000 templates",
      "Transaction storage": "150,000 logs",
      Display: '4.3" touch screen',
      Communication: "TCP/IP, Wi-Fi, Wiegand out",
      Software: "ZKBio Time, ZKBio Access",
    },
    useCases: ["office", "hospital", "retail"],
  },
  {
    slug: "zkteco-mb360",
    name: "MB360",
    brand: "ZKTeco",
    category: "time-attendance",
    model: "face-terminal",
    summary:
      "Entry-level hybrid terminal with face, fingerprint and card, built for small offices and shops.",
    highlights: [
      "Face plus fingerprint at a small-business price",
      "Battery backup for power cuts",
      "Simple USB export of attendance logs",
    ],
    specs: {
      "Verification modes": "Face, fingerprint, card, password",
      "Face capacity": "1,500 templates",
      "Fingerprint capacity": "2,000 templates",
      "Transaction storage": "100,000 logs",
      Display: '2.8" colour TFT',
      Communication: "TCP/IP, USB host",
      Backup: "Built-in battery, up to 4 hours",
      Software: "ZKTime.Net 3.0, eTimeTrackLite",
    },
    useCases: ["retail", "office"],
  },
  {
    slug: "essl-aiface-neptune",
    name: "AiFace Neptune",
    brand: "eSSL",
    category: "time-attendance",
    model: "face-terminal",
    featured: true,
    summary:
      "eSSL's visible-light face terminal with a large screen and fast deep-learning matching, paired with eTimeTrackLite.",
    highlights: [
      "Deep-learning face algorithm, works with masks",
      "Large 8-inch display with photo capture",
      "Native eTimeTrackLite integration",
    ],
    specs: {
      "Verification modes": "Face, card, password",
      "Face capacity": "10,000 templates",
      "Transaction storage": "500,000 logs",
      Display: '8" touch screen',
      Communication: "TCP/IP, Wi-Fi, Wiegand out, RS485",
      "Access control": "Lock relay, door sensor, exit button",
      Software: "eTimeTrackLite desktop and web",
    },
    useCases: ["factory", "campus", "office"],
  },
  {
    slug: "essl-aiface-uranus",
    name: "AiFace Uranus",
    brand: "eSSL",
    category: "time-attendance",
    model: "face-terminal",
    summary:
      "Multi-biometric terminal combining face, fingerprint and card for sites that want every option in one unit.",
    highlights: [
      "Face, fingerprint, card and password in one terminal",
      "Visible-light recognition with anti-spoofing",
      "Supports multi-door controllers via Wiegand",
    ],
    specs: {
      "Verification modes": "Face, fingerprint, card, password",
      "Face capacity": "6,000 templates",
      "Fingerprint capacity": "10,000 templates",
      "Transaction storage": "300,000 logs",
      Display: '5" touch screen',
      Communication: "TCP/IP, Wi-Fi, Wiegand, RS485",
      Software: "eTimeTrackLite desktop and web",
    },
    useCases: ["factory", "campus"],
  },
  {
    slug: "essl-x990",
    name: "X990",
    brand: "eSSL",
    category: "time-attendance",
    model: "fingerprint-terminal",
    featured: true,
    summary:
      "The best-selling fingerprint attendance and access terminal in South India. Reliable, simple and payroll-ready.",
    highlights: [
      "10,000 fingerprint templates, 100,000 logs",
      "Door lock relay and anti-passback built in",
      "Works with eTimeTrackLite desktop and web",
    ],
    specs: {
      "Verification modes": "Fingerprint, card, password",
      "Fingerprint capacity": "10,000 templates",
      "Card capacity": "10,000",
      "Transaction storage": "100,000 logs",
      Display: '3" colour TFT',
      Communication: "TCP/IP, USB host, Wiegand out, RS485 option",
      "Access control": "12 V lock relay, door sensor, exit button, alarm",
      Software: "eTimeTrackLite desktop and web",
    },
    useCases: ["factory", "office", "retail"],
  },
  {
    slug: "essl-k90-pro",
    name: "K90 Pro",
    brand: "eSSL",
    category: "time-attendance",
    model: "fingerprint-terminal",
    summary:
      "Fingerprint and card attendance for small teams, with a battery backup for sites with unreliable power.",
    highlights: [
      "800 fingerprints, 80,000 transactions",
      "Battery backup included",
      "Simple door access with relay output",
    ],
    specs: {
      "Verification modes": "Fingerprint, card, password",
      "Fingerprint capacity": "800 templates",
      "Card capacity": "800",
      "Transaction storage": "80,000 logs",
      Communication: "TCP/IP, USB host",
      Power: "12 V DC, 1.5 A, built-in battery",
      Dimensions: "185 × 140 × 30 mm",
      Software: "eTimeTrackLite",
    },
    useCases: ["retail", "office"],
  },
  {
    slug: "essl-iclock-990",
    name: "iClock 990",
    brand: "eSSL",
    category: "time-attendance",
    model: "fingerprint-terminal",
    summary:
      "High-capacity fingerprint terminal for large factories: 40,000 users and 800,000 transactions.",
    highlights: [
      "40,000 fingerprint templates",
      "800,000 transaction storage for long shifts",
      "Compatible with multi-door controllers via Wiegand",
    ],
    specs: {
      "Verification modes": "Fingerprint, card, password",
      "Fingerprint capacity": "40,000 templates",
      "Transaction storage": "800,000 logs",
      Display: '3.5" colour TFT',
      Communication: "TCP/IP, USB host, Wiegand in/out, RS232/485",
      "Access control": "Lock relay, door sensor, exit button, alarm",
      Software: "eTimeTrackLite desktop and web",
    },
    useCases: ["factory"],
  },
  {
    slug: "essl-p160",
    name: "P160",
    brand: "eSSL",
    category: "time-attendance",
    model: "fingerprint-terminal",
    summary:
      "Palm, fingerprint and card terminal for hygienic, contactless attendance in hospitals and food plants.",
    highlights: [
      "Contactless palm recognition",
      "600 palms, 3,000 fingerprints, 10,000 cards",
      "Ideal where gloves or wet hands are common",
    ],
    specs: {
      "Verification modes": "Palm, fingerprint, card, password",
      "Palm capacity": "600 templates",
      "Fingerprint capacity": "3,000 templates",
      "Card capacity": "10,000",
      Communication: "TCP/IP, USB host, Wiegand out",
      Software: "eTimeTrackLite",
    },
    useCases: ["hospital", "factory"],
  },

  // ---------- Access control ----------
  {
    slug: "zkteco-inbio-460-pro",
    name: "InBio 460 Pro",
    brand: "ZKTeco",
    category: "access-control",
    model: "controller",
    featured: true,
    summary:
      "Four-door biometric access controller that sits in the server room and manages readers, locks and alarms across a floor.",
    highlights: [
      "Controls 4 doors, 8 readers, 4 locks",
      "Fingerprint and card matching on the panel",
      "Anti-passback, interlock, first-card open, time zones",
    ],
    specs: {
      Doors: "4 (one-way) or 2 (two-way)",
      Readers: "8 × Wiegand or RS485 readers",
      "Fingerprint capacity": "20,000 templates",
      "Card capacity": "60,000",
      "Transaction storage": "100,000 events",
      Inputs: "4 door sensors, 4 exit buttons, 4 auxiliary",
      Outputs: "4 lock relays, 4 auxiliary relays",
      Communication: "TCP/IP, RS485",
      Software: "ZKBio Access, ZKBio CVSecurity",
    },
    useCases: ["office", "campus", "hospital"],
  },
  {
    slug: "zkteco-c3-200",
    name: "C3-200",
    brand: "ZKTeco",
    category: "access-control",
    model: "controller",
    summary:
      "Two-door RFID access control panel for offices that want card access on a few doors with central management.",
    highlights: [
      "2 doors, 4 readers",
      "30,000 cards, 100,000 events",
      "Time zones, holidays and anti-passback",
    ],
    specs: {
      Doors: "2 (one-way) or 1 (two-way)",
      Readers: "4 × Wiegand readers",
      "Card capacity": "30,000",
      "Transaction storage": "100,000 events",
      Communication: "TCP/IP, RS485",
      Software: "ZKBio Access",
    },
    useCases: ["office", "retail"],
  },
  {
    slug: "zkteco-proface-x",
    name: "ProFace X",
    brand: "ZKTeco",
    category: "access-control",
    model: "face-terminal",
    summary:
      "Flagship face and palm access terminal for lobbies and high-security doors, with recognition at up to 3 metres.",
    highlights: [
      "Recognises faces at up to 3 m while walking",
      "Palm verification and anti-spoofing",
      "IP68 rated, works outdoors",
    ],
    specs: {
      "Verification modes": "Face, palm, card, password",
      "Face capacity": "30,000 templates",
      "Palm capacity": "5,000 templates",
      "Transaction storage": "1,000,000 logs",
      Display: '8" touch screen',
      Communication: "TCP/IP, Wi-Fi, Wiegand, RS485",
      Rating: "IP68",
      Software: "ZKBio Access, ZKBio CVSecurity",
    },
    useCases: ["office", "campus", "hospital"],
  },
  {
    slug: "essl-inbio-260",
    name: "InBio 260",
    brand: "eSSL",
    category: "access-control",
    model: "controller",
    summary:
      "Two-door fingerprint access controller for clinics, labs and small offices.",
    highlights: [
      "2 doors, 4 readers",
      "3,000 fingerprints, 30,000 cards",
      "Anti-passback and interlock",
    ],
    specs: {
      Doors: "2 (one-way) or 1 (two-way)",
      Readers: "4 × Wiegand or RS485",
      "Fingerprint capacity": "3,000 templates",
      "Card capacity": "30,000",
      Communication: "TCP/IP, RS485",
      Software: "eSSL Access Manager",
    },
    useCases: ["office", "hospital"],
  },

  // ---------- Entrance control ----------
  {
    slug: "zkteco-fbl5000",
    name: "FBL5000 flap barrier",
    brand: "ZKTeco",
    category: "entrance-control",
    model: "flap-barrier",
    featured: true,
    summary:
      "Fast, quiet flap barrier for lobbies and campuses. Add face terminals on the cabinet and nobody queues.",
    highlights: [
      "Up to 35 people per minute per lane",
      "Brushless motor, 0.5 s open time",
      "Anti-pinch, anti-tailgating infrared sensors",
      "Integrates face, card and QR readers",
    ],
    specs: {
      Throughput: "30 to 35 passes per minute",
      "Lane width": "600 mm standard, 900 mm wheelchair option",
      "Open time": "0.5 s",
      Material: "304 stainless steel, acrylic wings",
      Sensors: "6 pairs of infrared sensors per lane",
      Power: "AC 100 to 240 V",
      "Reader options": "ProFace X, SpeedFace, card, QR",
      Software: "ZKBio Access",
    },
    useCases: ["campus", "office"],
  },
  {
    slug: "zkteco-ts1000-pro",
    name: "TS1000 Pro tripod turnstile",
    brand: "ZKTeco",
    category: "entrance-control",
    model: "tripod-turnstile",
    summary:
      "Rugged tripod turnstile for factory gates and stadium entries where thousands pass each shift.",
    highlights: [
      "Drop-arm for emergency exit",
      "Bi-directional, 25 passes per minute",
      "Fits fingerprint or card readers on top",
    ],
    specs: {
      Throughput: "25 passes per minute",
      "Passage width": "550 mm",
      Material: "304 stainless steel",
      "Emergency mode": "Arm drops on power failure",
      Power: "AC 100 to 240 V",
      Software: "ZKBio Access",
    },
    useCases: ["factory", "campus"],
  },
  {
    slug: "zkteco-bg300",
    name: "BG300 boom barrier",
    brand: "ZKTeco",
    category: "entrance-control",
    model: "boom-barrier",
    featured: true,
    summary:
      "Boom barrier for apartment and factory gates, opened by RFID tags, number-plate camera or remote.",
    highlights: [
      "Straight arm up to 6 m",
      "Opens in 3 s, rated for 3,000 cycles a day",
      "Pairs with LPR camera for touch-free entry",
    ],
    specs: {
      "Arm length": "3 m, 4.5 m or 6 m",
      "Open time": "3 s (3 m arm)",
      Duty: "Heavy duty, continuous",
      Control: "Remote, push button, loop detector, LPR, RFID",
      Housing: "Powder-coated steel, IP54",
      Power: "AC 220 V",
    },
    useCases: ["apartment", "factory"],
  },
  {
    slug: "zkteco-lpr-camera",
    name: "LPRC300 number-plate camera",
    brand: "ZKTeco",
    category: "entrance-control",
    model: "bullet-camera",
    summary:
      "Reads Indian number plates day and night and opens the barrier for registered vehicles.",
    highlights: [
      "Recognises plates at up to 20 m",
      "Whitelist and blacklist managed in software",
      "Triggers boom barrier directly",
    ],
    specs: {
      Resolution: "2 MP",
      "Recognition distance": "3 to 20 m",
      Illumination: "Built-in white light and IR",
      Output: "Relay to barrier, TCP/IP to software",
      Rating: "IP67",
      Software: "ZKBio Parking",
    },
    useCases: ["apartment", "factory", "retail"],
  },
  {
    slug: "essl-tk-series-turnstile",
    name: "TK-series flap barrier",
    brand: "eSSL",
    category: "entrance-control",
    model: "flap-barrier",
    summary:
      "eSSL flap barrier series for colleges and IT parks, ready for AiFace terminals.",
    highlights: [
      "Stainless steel cabinets with LED lane indicators",
      "Integrates AiFace and card readers",
      "Fire-alarm input opens all lanes",
    ],
    specs: {
      Throughput: "30 passes per minute",
      "Lane width": "600 mm",
      Material: "304 stainless steel",
      Power: "AC 220 V",
      Software: "eTimeTrackLite, eSSL Access Manager",
    },
    useCases: ["campus", "office"],
  },

  // ---------- Video surveillance ----------
  {
    slug: "zkteco-dome-4mp",
    name: "4 MP IP dome camera",
    brand: "ZKTeco",
    category: "video-surveillance",
    model: "dome-camera",
    featured: true,
    summary:
      "Vandal-resistant indoor and outdoor dome with 30 m night vision for lobbies, corridors and shop floors.",
    highlights: [
      "4 MP, 30 m infrared night vision",
      "IK10 vandal-resistant, IP67 weatherproof",
      "Motion detection and line crossing alerts",
    ],
    specs: {
      Resolution: "4 MP (2560 × 1440)",
      Lens: "2.8 mm fixed",
      "Night vision": "30 m IR",
      Rating: "IP67, IK10",
      Power: "PoE or 12 V DC",
      Compression: "H.265+",
    },
    useCases: ["retail", "office", "hospital", "campus"],
  },
  {
    slug: "zkteco-bullet-5mp",
    name: "5 MP IP bullet camera",
    brand: "ZKTeco",
    category: "video-surveillance",
    model: "bullet-camera",
    summary:
      "Outdoor bullet camera with 50 m night vision for perimeters, parking and loading bays.",
    highlights: [
      "5 MP with 50 m infrared range",
      "Smart IR avoids over-exposed faces",
      "IP67 for monsoon conditions",
    ],
    specs: {
      Resolution: "5 MP",
      Lens: "3.6 mm fixed",
      "Night vision": "50 m IR",
      Rating: "IP67",
      Power: "PoE or 12 V DC",
      Compression: "H.265+",
    },
    useCases: ["factory", "apartment"],
  },
  {
    slug: "essl-nvr-16ch",
    name: "16-channel NVR",
    brand: "eSSL",
    category: "video-surveillance",
    model: "controller",
    summary:
      "Network recorder for up to 16 IP cameras with mobile viewing and 30 days of storage.",
    highlights: [
      "16 channels, 8 PoE ports",
      "Up to 2 × 10 TB drives",
      "Mobile app for live view and playback",
    ],
    specs: {
      Channels: "16",
      "PoE ports": "8",
      Storage: "2 SATA bays, up to 10 TB each",
      Output: "HDMI 4K, VGA",
      Compression: "H.265+",
    },
    useCases: ["retail", "office", "factory"],
  },

  // ---------- Smart locks ----------
  {
    slug: "zkteco-al40b",
    name: "AL40B smart lock",
    brand: "ZKTeco",
    category: "smart-locks",
    model: "smart-lock",
    featured: true,
    summary:
      "Fingerprint, PIN, card and app lock for apartment doors and offices, with mechanical key backup.",
    highlights: [
      "Fingerprint unlock in 0.5 s",
      "Bluetooth app with temporary codes for guests",
      "Mechanical key and USB emergency power",
    ],
    specs: {
      "Unlock modes": "Fingerprint, PIN, RFID card, Bluetooth app, key",
      "Fingerprint capacity": "100",
      "User capacity": "300",
      Power: "4 × AA batteries, 12 months typical",
      "Door thickness": "38 to 55 mm",
      Finish: "Matte black or satin nickel",
    },
    useCases: ["apartment", "office"],
  },
  {
    slug: "essl-tl400b",
    name: "TL400B smart lock",
    brand: "eSSL",
    category: "smart-locks",
    model: "smart-lock",
    summary:
      "Slim smart lock with fingerprint, password, card and BLE 4.0 smartphone access.",
    highlights: [
      "Four ways to unlock",
      "Low-battery alert and emergency USB power",
      "Anti-peep password",
    ],
    specs: {
      "Unlock modes": "Fingerprint, password, RFID, Bluetooth",
      "Fingerprint capacity": "100",
      Power: "4 × AA batteries",
      "Door thickness": "40 to 60 mm",
    },
    useCases: ["apartment"],
  },
  {
    slug: "zkteco-lh6000-hotel-lock",
    name: "LH6000 hotel lock",
    brand: "ZKTeco",
    category: "smart-locks",
    model: "smart-lock",
    summary:
      "RFID hotel lock with front-desk card encoder software for lodges and serviced apartments.",
    highlights: [
      "Guest, staff and master card levels",
      "Audit trail of every opening",
      "Low-battery indicator",
    ],
    specs: {
      "Unlock modes": "RFID card, mechanical key",
      Software: "ZKTeco hotel lock system",
      Power: "4 × AA batteries",
      Finish: "Stainless steel",
    },
    useCases: ["hospital", "retail"],
  },

  // ---------- Security inspection ----------
  {
    slug: "zkteco-zk-d3180s",
    name: "ZK-D3180S walk-through detector",
    brand: "ZKTeco",
    category: "security-inspection",
    model: "metal-detector",
    featured: true,
    summary:
      "18-zone walk-through metal detector for malls, exam halls, temples and event entrances.",
    highlights: [
      "18 detection zones show where the metal is",
      "Counts people and alarms",
      "Assembles in 20 minutes, no tools",
    ],
    specs: {
      Zones: "18",
      Sensitivity: "100 adjustable levels",
      "Passage size": "2000 × 700 mm",
      Power: "AC 100 to 240 V",
      Rating: "IP55",
    },
    useCases: ["campus", "retail"],
  },
  {
    slug: "zkteco-zk-d100s",
    name: "ZK-D100S hand-held detector",
    brand: "ZKTeco",
    category: "security-inspection",
    model: "metal-detector",
    summary:
      "Hand-held metal detector for guards at gates and event entries.",
    highlights: ["Sound and vibration alert", "Rechargeable battery", "Lightweight, one-hand use"],
    specs: {
      Alert: "Sound, LED, vibration",
      Battery: "Rechargeable 9 V",
      Weight: "350 g",
    },
    useCases: ["campus", "factory"],
  },
  {
    slug: "zkteco-blade-5030",
    name: "BLADE5030 X-ray scanner",
    brand: "ZKTeco",
    category: "security-inspection",
    model: "xray-scanner",
    summary:
      "Compact X-ray baggage scanner for hotels, courts and corporate lobbies.",
    highlights: [
      "500 × 300 mm tunnel for bags and parcels",
      "Dual-energy imaging separates organic and metal",
      "Low radiation, safe for film and food",
    ],
    specs: {
      Tunnel: "500 × 300 mm",
      "Conveyor speed": "0.2 m/s",
      "Steel penetration": "34 mm",
      Power: "AC 220 V",
    },
    useCases: ["office", "campus"],
  },

  // ---------- Software ----------
  {
    slug: "essl-etimetracklite",
    name: "eTimeTrackLite",
    brand: "eSSL",
    category: "software",
    model: "software",
    featured: true,
    summary:
      "Attendance, shift and payroll software that collects logs from every eSSL and ZKTeco device and produces salary sheets.",
    highlights: [
      "Desktop and web editions",
      "Shifts, overtime, leave and holidays",
      "Payroll and statutory reports",
      "Mobile app for managers",
    ],
    specs: {
      Editions: "Desktop, web, cloud",
      Devices: "eSSL and ZKTeco fingerprint and face terminals",
      Reports: "Daily, monthly, late, early, overtime, payroll",
      Integrations: "Excel, Tally, HRMS export",
    },
    useCases: ["factory", "office", "campus", "hospital", "retail"],
  },
  {
    slug: "zkteco-zkbio-time",
    name: "ZKBio Time",
    brand: "ZKTeco",
    category: "software",
    model: "software",
    summary:
      "Web-based attendance platform for multi-site businesses with mobile punch and GPS.",
    highlights: ["Multi-branch, multi-company", "Mobile app punch with GPS", "API for HR systems"],
    specs: {
      Editions: "Web, cloud",
      Devices: "ZKTeco terminals, mobile app",
      Reports: "Attendance, leave, overtime, scheduling",
      Integrations: "REST API",
    },
    useCases: ["office", "retail"],
  },
  {
    slug: "zkteco-zkbio-access",
    name: "ZKBio Access",
    brand: "ZKTeco",
    category: "software",
    model: "software",
    summary:
      "Access control management for controllers, terminals, turnstiles and barriers on one screen.",
    highlights: ["Real-time door monitoring", "Visitor and parking modules", "Elevator control"],
    specs: {
      Editions: "On-premise",
      Devices: "InBio, C3, ProFace, SpeedFace, barriers",
      Modules: "Access, visitor, parking, elevator",
    },
    useCases: ["office", "campus", "hospital"],
  },
];

export interface Solution {
  slug: string;
  name: string;
  headline: string;
  description: string;
  problems: string[];
  recommended: string[]; // product slugs
  zone: "gate" | "lobby" | "office" | "server" | "perimeter";
}

export const solutions: Solution[] = [
  {
    slug: "factory",
    name: "Factories and warehouses",
    headline: "Shift attendance that survives 2,000 workers at 6 am",
    description:
      "Tripod turnstiles with fingerprint or face terminals at the gate, boom barriers for trucks, bullet cameras on the perimeter and eTimeTrackLite to turn it all into payroll.",
    problems: ["Buddy punching", "Gate crowding at shift change", "Overtime disputes", "Vehicle entry logs"],
    recommended: ["zkteco-ts1000-pro", "essl-iclock-990", "zkteco-bg300", "zkteco-bullet-5mp", "essl-etimetracklite"],
    zone: "gate",
  },
  {
    slug: "office",
    name: "Offices and IT parks",
    headline: "Walk in, get recognised, door opens",
    description:
      "Face terminals at reception, flap barriers in the lobby, a multi-door controller for cabins and server room, and dome cameras in corridors.",
    problems: ["Visitor control", "Unlocked server rooms", "Manual attendance registers", "Lost access cards"],
    recommended: ["zkteco-speedface-v5l", "zkteco-fbl5000", "zkteco-inbio-460-pro", "zkteco-dome-4mp", "zkteco-zkbio-time"],
    zone: "lobby",
  },
  {
    slug: "campus",
    name: "Colleges and schools",
    headline: "Know who is on campus, every hour of the day",
    description:
      "Flap barriers with face recognition at the main gate, walk-through detectors for events, cameras across the campus and attendance that reaches parents.",
    problems: ["Proxy attendance", "Outsiders on campus", "Hostel entry at night", "Exam-hall security"],
    recommended: ["essl-tk-series-turnstile", "essl-aiface-neptune", "zkteco-zk-d3180s", "zkteco-dome-4mp", "essl-etimetracklite"],
    zone: "lobby",
  },
  {
    slug: "apartment",
    name: "Apartments and gated communities",
    headline: "Residents glide in, visitors get logged",
    description:
      "Boom barriers with number-plate cameras for residents, smart locks on flat doors, and cameras on every block and lift lobby.",
    problems: ["Gate congestion", "Unknown vehicles", "Delivery and domestic help entry", "Lost keys"],
    recommended: ["zkteco-bg300", "zkteco-lpr-camera", "zkteco-al40b", "zkteco-bullet-5mp"],
    zone: "gate",
  },
  {
    slug: "retail",
    name: "Shops and showrooms",
    headline: "Attendance and cameras in a single afternoon's install",
    description:
      "A compact face or fingerprint terminal for staff, dome cameras with a recorder you can watch from your phone, and a smart lock on the stock room.",
    problems: ["Staff timing", "Shrinkage", "Owner away from the shop", "Stock-room access"],
    recommended: ["zkteco-mb360", "essl-k90-pro", "zkteco-dome-4mp", "essl-nvr-16ch", "zkteco-al40b"],
    zone: "perimeter",
  },
  {
    slug: "hospital",
    name: "Hospitals and clinics",
    headline: "Contactless access for people who cannot stop to touch a sensor",
    description:
      "Palm and face terminals for staff, access controllers for wards, pharmacies and records rooms, and cameras in waiting areas.",
    problems: ["Hygiene at touch sensors", "Restricted wards", "Night-shift attendance", "Pharmacy access"],
    recommended: ["essl-p160", "zkteco-speedface-m4", "zkteco-inbio-460-pro", "zkteco-dome-4mp"],
    zone: "office",
  },
];

// ---------- helpers ----------
export function getCategory(slug: string) {
  return categories.find((c) => c.slug === slug);
}
export function getProduct(slug: string) {
  return products.find((p) => p.slug === slug);
}
export function productsIn(category: CategorySlug) {
  return products.filter((p) => p.category === category);
}
export function getSolution(slug: string) {
  return solutions.find((s) => s.slug === slug);
}
export function relatedProducts(p: Product, n = 3) {
  return products
    .filter((x) => x.slug !== p.slug)
    .sort((a, b) => score(b, p) - score(a, p))
    .slice(0, n);
}
function score(a: Product, p: Product) {
  let s = 0;
  if (a.category === p.category) s += 3;
  if (a.brand === p.brand) s += 1;
  s += a.useCases.filter((u) => p.useCases.includes(u)).length;
  return s;
}
