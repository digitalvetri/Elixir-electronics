/**
 * Product catalogue. Every product is a current model listed on zkteco.in or
 * esslsecurity.com; names, summaries, highlights and specs are taken from
 * those official product pages. No prices are shown on the site; every
 * product leads to a quote request.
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
      "Face, fingerprint and palm terminals that record who came in and when, and send it to your attendance software.",
    model: "face-terminal",
  },
  {
    slug: "access-control",
    name: "Access control",
    short: "Access",
    description:
      "Door terminals and multi-door controllers that decide who opens which door, and when.",
    model: "controller",
  },
  {
    slug: "entrance-control",
    name: "Entrance control",
    short: "Entrances",
    description:
      "Flap barriers and tripod turnstiles for people, boom barriers and number-plate cameras for vehicles.",
    model: "flap-barrier",
  },
  {
    slug: "video-surveillance",
    name: "Video surveillance",
    short: "CCTV",
    description:
      "IP dome and bullet cameras, planned as a complete site package.",
    model: "dome-camera",
  },
  {
    slug: "smart-locks",
    name: "Smart locks",
    short: "Locks",
    description:
      "Fingerprint, password, card and app-controlled locks for homes, offices and hotel rooms.",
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
      "Attendance and security-management software that turns device logs into reports.",
    model: "software",
  },
];

export const products: Product[] = [
  // ---------- Time & attendance ----------
  {
    slug: "zkteco-speedface-v5l",
    name: "SpeedFace-V5L",
    brand: "ZKTeco",
    category: "time-attendance",
    model: "face-terminal",
    featured: true,
    summary:
      "Face and fingerprint terminal with visible-light face recognition. Card, password and QR code from the mobile app work as well.",
    highlights: [
      "Visible-light facial recognition",
      "Anti-spoofing against photo, video and 3D mask attacks",
      "Face, fingerprint, card or password",
      "Supplement light with adjustable brightness",
    ],
    specs: {
      Display: '5" touchscreen',
      "Face capacity": "10,000",
      "Fingerprint capacity": "10,000",
      "Card capacity": "10,000",
      "Transaction capacity": "200,000",
      Communication: "TCP/IP, Wi-Fi (optional), Wiegand in/out, RS485",
      "Access control interface": "3rd-party electric lock, door sensor, exit button, alarm output, auxiliary input",
      "Card modules": "125 kHz ID (EM) or 13.56 MHz IC (S50/S70)",
      "Power supply": "12V 3A",
      Software: "ZKBio CVSecurity, easy TimePro, BioTime Cloud 2.0",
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
      "IP66-rated visible-light face terminal for doors and gates, with card and password as alternatives.",
    highlights: [
      "Visible-light facial recognition, 0.5 s or less per face",
      "Anti-spoofing against photo, video and 3D mask attacks",
      "IP66, works from -10 °C to 50 °C",
      "6,000 faces, 10,000 cards, 200,000 logs",
    ],
    specs: {
      Display: '5" touch screen',
      "Face capacity": "6,000 (optional 10,000)",
      "Card capacity": "10,000",
      "Transaction capacity": "200,000 (optional 500,000)",
      "Recognition speed": "≤ 0.5 s per face",
      Communication: "TCP/IP, Wiegand in/out, RS485",
      "Access control interface": "3rd-party electric lock, door sensor, exit button, alarm output, aux input",
      "Ingress protection": "IP66",
      "Operating temperature": "-10 °C to 50 °C",
      Software: "ZKBio CVSecurity",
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
      "Attendance terminal with face and fingerprint recognition, card and password, and basic access control. Verifies in under a second.",
    highlights: [
      "Face, fingerprint, card, password or a combination",
      "Verification in 1 second or less",
      "TCP/IP, or USB for manual data transfer",
      "Connects to a lock, exit button and alarm",
    ],
    specs: {
      Display: "2.8-inch TFT",
      "Face capacity": "1,500",
      "Fingerprint capacity": "2,000",
      "Card capacity": "2,000",
      "Record capacity": "100,000",
      "Verification speed": "≤ 1 s",
      "Access control interface": "3rd-party electric lock, door sensor, exit button, alarm",
      Dimensions: "167.5 × 148.8 × 32.2 mm",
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
      "Visible-light face attendance terminal with a 4.3-inch touch screen and built-in Wi-Fi, for use with eTimeTrackLite.",
    highlights: [
      "Visible-light facial recognition in 1 second or less",
      "Anti-spoofing against photo, video and 3D mask attacks",
      "TCP/IP, built-in Wi-Fi and USB host",
      "Drives an electric lock, door sensor and exit button",
    ],
    specs: {
      Display: "4.3-inch touch screen",
      "Face capacity": "500",
      "User capacity": "1,000",
      "Card capacity": "1,000",
      Transactions: "150,000",
      Communication: "TCP/IP, Wi-Fi (inbuilt), USB host",
      "Recognition speed": "≤ 1 s",
      "Power supply": "12V 1.5A",
      Software: "eTimeTrackLite",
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
      "Compact attendance terminal that accepts fingerprint, face, RFID card or password, and controls one door.",
    highlights: [
      "Fingerprint, face, RFID and password",
      "Identification in under 1 second",
      "Controls one lock and exit button",
      "Optional 5V 1900 mAh UPS, up to 3 hours standby",
    ],
    specs: {
      "User capacity": "500",
      "Fingerprint capacity": "2,000",
      "Face capacity": "500",
      "Record capacity": "50,000",
      Display: "2.8-inch colour LCD",
      Communication: "TCP/IP 10/100M, USB 2.0 host",
      Relay: "1",
      "Power supply": "DC 5V 0.8A",
      Dimensions: "167.9 × 151.5 × 30 mm",
      Software: "eTimeTrackLite",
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
      "Fingerprint attendance and access-control terminal with a 3-inch colour screen, keypad and built-in proximity card reader.",
    highlights: [
      "10,000 fingerprints and 10,000 cards",
      "500 DPI optical sensor, identification under 0.5 s",
      "TCP/IP and USB, optional Wi-Fi or GPRS",
      "12V lock relay, door sensor and fire-alarm support",
    ],
    specs: {
      "Fingerprint capacity": "10,000",
      "Card capacity": "10,000",
      "Transaction capacity": "100,000",
      Display: '3" colour TFT',
      "Fingerprint sensor": "500 DPI optical",
      "Identification speed": "< 0.5 s",
      Communication: "TCP/IP, USB (optional Wi-Fi, GPRS)",
      Wiegand: "In and out, 26 or 34 bit",
      "Power supply": "DC 12V 1.5A",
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
      "Fingerprint attendance terminal with access control, a card reader and a built-in backup battery.",
    highlights: [
      "800 fingerprints, 800 cards, 80,000 transactions",
      "500 DPI optical sensor, 1 second or less",
      "Built-in battery backup",
      "12V lock relay with no-touch or push exit button",
    ],
    specs: {
      "Fingerprint capacity": "800",
      "Card capacity": "800",
      "Transaction storage": "80,000",
      "Fingerprint sensor": "500 DPI optical",
      "Identification speed": "≤ 1 s",
      Communication: "TCP/IP, USB host",
      "Power supply": "12V DC 1.5A",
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
      "Fingerprint attendance and access-control terminal that holds 40,000 users, fingerprints and cards on one device.",
    highlights: [
      "40,000 users and 800,000 transactions",
      '3.5" colour TFT',
      "Push data built in, TCP/IP and USB",
      "12V lock relay, door sensor, fire alarm and anti-passback",
    ],
    specs: {
      Users: "40,000",
      "Fingerprint capacity": "40,000",
      "Card capacity": "40,000",
      "Transaction capacity": "800,000",
      Display: '3.5" colour TFT',
      "Fingerprint sensor": "500 DPI optical",
      Communication: "TCP/IP, USB (optional Wi-Fi, GPRS)",
      "Power supply": "DC 12V 3A",
      Dimensions: "210 × 157 × 40 mm",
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
      "Palm and fingerprint attendance terminal with card support and optional access-control modules.",
    highlights: [
      "600 palms, 3,000 fingerprints, 10,000 cards",
      "Verification in 1 second or less",
      "2.8-inch colour display",
      "Access-control module for lock, exit button and alarm",
    ],
    specs: {
      Display: "2.8-inch TFT colour",
      "Palm capacity": "600",
      "Fingerprint capacity": "3,000",
      "Card capacity": "10,000",
      "Log capacity": "100,000",
      Communication: "TCP/IP, USB host",
      "Verification speed": "≤ 1 s",
      "Power supply": "12V 1.5A",
      Dimensions: "179.95 × 134.94 × 38.5 mm",
    },
    useCases: ["hospital", "factory"],
  },

  // ---------- Access control ----------
  {
    slug: "zkteco-inbio-460-pro-plus",
    name: "InBio 460 Pro Plus",
    brand: "ZKTeco",
    category: "access-control",
    model: "controller",
    featured: true,
    summary:
      "Four-door controller from ZKTeco's InBio Pro Plus series, with embedded face and fingerprint authentication and TCP/IP management over LAN or WAN.",
    highlights: [
      "Card, password, fingerprint, face or QR code",
      "100,000 users and cards, 500,000 transactions",
      "Wiegand and RS-485 readers",
      "Managed from ZKBio CVSecurity",
    ],
    specs: {
      Doors: "4",
      "User capacity": "100,000",
      "Card capacity": "100,000",
      "Face capacity": "3,000",
      "Fingerprint capacity": "20,000",
      "Transaction capacity": "500,000",
      Authentication: "Card, password, fingerprint, face, QR code",
      "Power supply": "9.6V to 14.4V DC",
      Software: "ZKBio CVSecurity",
    },
    useCases: ["office", "campus", "hospital"],
  },
  {
    slug: "zkteco-c3-200-plus",
    name: "C3-200 Plus",
    brand: "ZKTeco",
    category: "access-control",
    model: "controller",
    summary:
      "Two-door IP controller from ZKTeco's C3 Plus series, with RFID card and dynamic QR code authentication.",
    highlights: [
      "2 access points",
      "100,000 card users and 500,000 transactions",
      "RS-485 (ZKTeco and OSDP) and Wiegand readers",
      "AES-encrypted storage and reader communication",
    ],
    specs: {
      "Access points": "2",
      "User capacity": "100,000",
      "Card capacity": "100,000",
      "Transaction capacity": "500,000",
      Authentication: "Card, password, QR code",
      "Board dimensions": "175 × 99 × 19.3 mm",
      "Power supply": "9.6V to 14.4V DC",
      "Operating temperature": "0 °C to 45 °C",
    },
    useCases: ["office", "retail"],
  },
  {
    slug: "zkteco-probio-plus",
    name: "ProBio Plus",
    brand: "ZKTeco",
    category: "access-control",
    model: "face-terminal",
    summary:
      "Access-control terminal with visible-light face recognition and an in-glass fingerprint sensor. QR code, card and password also supported.",
    highlights: [
      "Face under 0.35 s, fingerprint under 0.5 s",
      "Recognises faces in the dark without a supplement light",
      "IP65 waterproof and dustproof",
      "HD video door phone via the ZSmart app or SIP",
    ],
    specs: {
      Display: '4" colour touch screen (480 × 800)',
      Camera: "Binocular, 2 MP",
      Authentication: "Face, fingerprint, card, password",
      "User capacity": "3,000 (optional 10,000)",
      "Face capacity": "3,000 (optional 6,000)",
      "Fingerprint capacity": "3,000 (optional 6,000)",
      "Transaction capacity": "200,000",
      "Recognition distance": "50 cm to 200 cm",
      Dimensions: "183 × 88 × 20.5 mm",
      Software: "ZKBio CVSecurity, Easy TimePro, Easy WDMS",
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
      "Two-door access controller with embedded fingerprint verification, connected over TCP/IP or RS-485.",
    highlights: [
      "Keeps working if the network drops; data kept on power loss",
      "Anti-passback, interlock and first-card open",
      "Duress password and auxiliary input/output linkage",
      "1, 2 and 4-door models can be mixed in one system",
    ],
    specs: {
      Doors: "2",
      Readers: "8 (4 RS-485, 26-bit Wiegand)",
      Inputs: "6 (2 exit, 2 door status, 2 aux)",
      Outputs: "4 (2 lock relays, 2 aux relays)",
      "Card holders": "30,000",
      "Fingerprint capacity": "3,000",
      "Log events": "100,000",
      Communication: "TCP/IP, RS-485",
      Power: "9.6V to 14.4V DC",
    },
    useCases: ["office", "hospital"],
  },

  // ---------- Entrance control ----------
  {
    slug: "zkteco-fbl500",
    name: "FBL500 flap barrier",
    brand: "ZKTeco",
    category: "entrance-control",
    model: "flap-barrier",
    featured: true,
    summary:
      "Single-lane flap barrier in SUS304 stainless steel with retracting acrylic flaps.",
    highlights: [
      "Up to 30 people a minute, opens in 0.8 s",
      "Flaps retract automatically in an emergency",
      "Flaps also retract on power failure with the battery fitted",
      "Readers are factory-tested with the barrier before shipping",
    ],
    specs: {
      Cabinet: "SUS304 stainless steel",
      Flaps: "Acrylic, retracting",
      "Lane width": "600 mm",
      Throughput: "30 people per minute",
      "Opening time": "0.8 s",
      MCBF: "2 million",
      Dimensions: "1360 × 280 × 980 mm",
      "Working temperature": "-20 °C to 70 °C",
    },
    useCases: ["campus", "office"],
  },
  {
    slug: "zkteco-ts1000-plus",
    name: "TS1000 Plus tripod turnstile",
    brand: "ZKTeco",
    category: "entrance-control",
    model: "tripod-turnstile",
    summary:
      "Compact vertical tripod turnstile with an SUS304 stainless-steel cabinet and a small footprint.",
    highlights: [
      "25 people a minute",
      "Arm drops automatically when power is off",
      "Fire-alarm input",
      "Works with C3-200, InBio 260 Pro or third-party controllers",
    ],
    specs: {
      Cabinet: "SUS304 stainless steel, 1.2 mm",
      "Lane width": "550 mm",
      "Flow rate": "25 people per minute",
      MCBF: "2 million",
      "Ingress protection": "IPX4",
      Power: "110V/220V AC, 50 to 60 Hz, DC 12V",
      Dimensions: "780 × 750 × 1000 mm",
      Weight: "20 kg",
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
      "High-speed boom barrier with a servomotor drive, telescopic boom up to 6 m and an IP54 cabinet.",
    highlights: [
      "Opens in as little as 1.5 s, adjustable to boom length",
      "24V DC brushless motor, 2 million cycles MCBF",
      "Telescopic straight boom up to 6 m",
      "Delayed automatic close",
    ],
    specs: {
      "Operating speed": "1.5 to 6 s",
      Motor: "24V DC brushless",
      "Boom length": "Up to 6 m",
      "Boom type": "Telescopic straight",
      "Protection level": "IP54",
      "Operating temperature": "-40 °C to 75 °C",
      "Power supply": "24V DC, AC 100 to 240V",
      Dimensions: "360 × 330 × 1000 mm",
    },
    useCases: ["apartment", "factory"],
  },
  {
    slug: "zkteco-lrm300",
    name: "LRM300 licence plate camera",
    brand: "ZKTeco",
    category: "entrance-control",
    model: "bullet-camera",
    summary:
      "Licence plate recognition camera with an embedded deep-learning algorithm. With an allowlist loaded it can run a gate on its own, offline.",
    highlights: [
      "99% or better plate accuracy, day and night",
      "Reads plates at 3 to 10 m, vehicles up to 10 km/h",
      "1,000 allowlist and 1,000 blocklist entries",
      "Two relays and Wiegand to drive a barrier",
    ],
    specs: {
      "Image sensor": '1/2.8" 3 MP CMOS',
      Lens: "Autofocus 3.2 to 11.1 mm",
      "Recognition distance": "3 to 10 m",
      "Vehicle speed": "Up to 10 km/h",
      "Supported region": "India",
      "I/O": "Two relays, RS485, aux I/O, Wiegand in and out",
      "Protection level": "IP65",
      "Working voltage": "12V DC",
    },
    useCases: ["apartment", "factory", "retail"],
  },
  {
    slug: "essl-fb-e-1000",
    name: "FB-E-1000 flap barrier",
    brand: "eSSL",
    category: "entrance-control",
    model: "flap-barrier",
    summary:
      "Flap barrier in 2 mm SUS304 that opens by itself on power failure, so the lane doubles as a fire exit.",
    highlights: [
      "Anti-tailgating and anti-reverse passage",
      "Infrared anti-clip protection",
      "Works with IC and ID cards, QR scanners and face terminals",
      "Relocks automatically if no one passes",
    ],
    specs: {
      Material: "2.0 mm SUS304",
      Size: "1200 × 280 × 980 mm",
      "Pass width": "550 mm",
      "Pass rate": "35 people per minute",
      "Sensor pairs": "3",
      Motor: "DC brushless",
      MCBF: "5 million",
      Environment: "-20 °C to 70 °C",
    },
    useCases: ["campus", "office"],
  },

  // ---------- Video surveillance ----------
  {
    slug: "zkteco-dl-854n28b-e3",
    name: "DL-854N28B-E3 4 MP dome camera",
    brand: "ZKTeco",
    category: "video-surveillance",
    model: "dome-camera",
    featured: true,
    summary:
      "4 MP IP dome camera with a Sony STARVIS sensor, motorised 3.6 to 10.8 mm lens and 30 m infrared.",
    highlights: [
      "4 MP (2592 × 1520) at 25 fps",
      "Motorised lens with 3× optical zoom",
      "Infrared up to 30 m",
      "Face detection, line crossing and area detection",
    ],
    specs: {
      "Image sensor": "1/2.8” Sony STARVIS CMOS",
      Resolution: "4 MP (2592 × 1520)",
      Lens: "Motorised 3.6 to 10.8 mm, F1.7 to F3.3",
      "Optical zoom": "3×",
      "IR distance": "30 m",
      Compression: "H.265+, H.265, H.264",
      WDR: "TWDR",
      "Smart detection": "Face detection, line crossing, area detection, object left/lost, tampering",
    },
    useCases: ["retail", "office", "hospital", "campus"],
  },
  {
    slug: "zkteco-bl-52t28l",
    name: "BL-52T28L 2 MP bullet camera",
    brand: "ZKTeco",
    category: "video-surveillance",
    model: "bullet-camera",
    summary:
      "2 MP IP bullet camera with a Sony Starlight sensor, H.265+ compression, a motorised 2.8 to 12 mm lens and built-in cloud viewing.",
    highlights: [
      "1080p with a Sony Starlight sensor",
      "Motorised 2.8 to 12 mm lens",
      "IP67, PoE or 12V DC",
      "View on the AntarView app",
    ],
    specs: {
      "Image sensor": "1/2.8” 2 MP Sony Starlight",
      Resolution: "1080p (1920 × 1080)",
      Lens: "Motorised 2.8 to 12 mm",
      "IR distance": "20 to 30 m",
      WDR: "120 dB",
      Compression: "H.265+, H.265, H.264+, H.264",
      "Ingress protection": "IP67",
      Power: "PoE (802.3af), DC 12V",
    },
    useCases: ["factory", "apartment"],
  },

  // ---------- Smart locks ----------
  {
    slug: "zkteco-tl300z",
    name: "TL300Z smart lock",
    brand: "ZKTeco",
    category: "smart-locks",
    model: "smart-lock",
    featured: true,
    summary:
      "Fingerprint keypad smart lock in zinc alloy. Add the Zigbee gateway to unlock, share passcodes and check logs from the ZSmart app.",
    highlights: [
      "Fingerprint, passcode, card or smartphone",
      "Remote access through the optional Zigbee gateway",
      "Battery life up to 3 years (about 20,000 openings)",
      "Micro-USB port for emergency power",
    ],
    specs: {
      Material: "Zinc alloy",
      "Unlock methods": "Smartphone, fingerprint, passcode, card",
      "Fingerprint capacity": "100",
      "Passcode capacity": "100",
      "Card capacity": "100",
      "Remote access": "Zigbee gateway required",
      "Battery life": "Up to 3 years",
      "Operating temperature": "-20 °C to 55 °C",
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
      "Zinc-alloy door lock that opens by fingerprint, password, card, key or smartphone, with a self-locking European mortise.",
    highlights: [
      "Fingerprint, password, card, key or smartphone",
      "Locks itself when the door closes",
      "Voice guide with adjustable volume",
      "Alarm for low battery and illegal operation",
    ],
    specs: {
      Material: "Zinc alloy",
      "Unlock methods": "Fingerprint, password, card, key, smartphone",
      "Fingerprint capacity": "100",
      "Password capacity": "100",
      "Card capacity": "100",
      "Card module": "ID",
      Wireless: "BLE 4.0",
      Power: "4 × AA alkaline (not supplied)",
      "Door thickness": "35 to 50 mm (50 to 65 mm optional)",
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
      "Hotel room lock that opens with 13.56 MHz Mifare cards, on an American-standard mortise.",
    highlights: [
      "13.56 MHz Mifare card technology",
      "American-standard mortise with 5 latches",
      "Up to 224 audit-trail records",
      "Warning beeps when the battery is low",
    ],
    specs: {
      "Card type": "ISO14443 Type-A, S70 4KB / S50 1KB",
      Mortise: "American standard, 5 latches",
      "Audit trail": "Up to 224 records",
      Software: "ZKBiolock Hotel Lock System, ZKBiosecurity 3.0",
      Dimensions: "410 × 218 × 145 mm",
    },
    useCases: ["hospital", "retail"],
  },

  // ---------- Security inspection ----------
  {
    slug: "zkteco-zk-d3180v",
    name: "ZK-D3180V walk-through metal detector",
    brand: "ZKTeco",
    category: "security-inspection",
    model: "metal-detector",
    featured: true,
    summary:
      "Walk-through metal detector with 18 detection zones, 500 sensitivity levels, and a built-in 2 MP camera and 7-inch screen for live video.",
    highlights: [
      "18 detection zones, 500 sensitivity levels",
      "2 MP camera and 7-inch screen; alarm-linked photo capture",
      "Up to 40 people a minute",
      "Detects ferrous and non-ferrous metal weapons",
    ],
    specs: {
      "Detection zones": "18",
      Sensitivity: "500 adjustable levels",
      Display: "7-inch LCD (800 × 480)",
      Camera: "Embedded 2 MP",
      Throughput: "Up to 40 people per minute",
      "Alarm tones": "16, volume 0 to 100",
      "Power supply": "AC 100V to 240V (DC 12V 3A)",
      Software: "ZKBio SIS, ZK Metal Detector",
    },
    useCases: ["campus", "retail"],
  },
  {
    slug: "zkteco-zk-d100s",
    name: "ZK-D100S hand-held metal detector",
    brand: "ZKTeco",
    category: "security-inspection",
    model: "metal-detector",
    summary:
      "Hand-held metal detector for screening at entrances, at factory exits and in exam halls.",
    highlights: [
      "Finds knives, guns and other metal contraband",
      "Sound or vibration alarm together with a light",
      "Alarm of 75 dB or more",
      "IP31",
    ],
    specs: {
      Alarm: "Sound (or vibration) and light together",
      "Alarm volume": "≥ 75 dB(A)",
      "Operating frequency": "22 kHz",
      "Operating voltage": "7V to 9V",
      "Operating current": "< 50 mA",
      "Water-proof grade": "IP31",
    },
    useCases: ["campus", "factory"],
  },
  {
    slug: "zkteco-zkx5030c",
    name: "ZKX5030C X-ray baggage scanner",
    brand: "ZKTeco",
    category: "security-inspection",
    model: "xray-scanner",
    summary:
      "Dual-energy X-ray scanner for briefcases, carry-on bags and small parcels, with biometric operator login.",
    highlights: [
      "Dual-energy X-ray generator",
      "38 AWG wire resolution, 32 AWG penetration",
      "High-density alarm and explosive/drug detection aid",
      "1.0 μGy or less per inspection",
    ],
    specs: {
      "Conveyor speed": "0.20 m/s",
      "Max. load": "≤ 120 kg",
      "Wire resolution": "38 AWG",
      Penetration: "32 AWG",
      "Dose per inspection": "≤ 1.0 μGy",
      Software: "ZKBio SIS",
      Dimensions: "1701 × 796 × 1150 mm",
      "Power consumption": "1 kVA",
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
      "eSSL's centralised time and attendance software, in desktop and web editions.",
    highlights: [
      "Desktop and web editions",
      "Talks to devices through BIO-Server",
      "SDK DLLs for third-party integration",
    ],
    specs: {
      Editions: "eTimeTrackLite Desktop 12.2, eTimeTrackLite Web 12.2",
      "Device service": "BIO-Server 3.0",
      SDK: "eTimeTrackLite 32-bit / 64-bit DLL",
      "Compatible devices": "eSSL attendance terminals, including X990, iClock 990, K90 Pro, AiFace Neptune and AiFace Uranus",
    },
    useCases: ["factory", "office", "campus", "hospital", "retail"],
  },
  {
    slug: "zkteco-zkbio-time-cloud",
    name: "ZKBio Time Cloud",
    brand: "ZKTeco",
    category: "software",
    model: "software",
    summary:
      "Cloud-based time and attendance on AWS, used from a PC or the ZKBio Time Cloud app.",
    highlights: [
      "Hosted on AWS, log in from a PC or phone",
      "Remote check-in and check-out with geo-fencing",
      "Leave applications and attendance checks in the app",
    ],
    specs: {
      Hosting: "Cloud (AWS)",
      Access: "PC and smart devices",
      "Mobile app": "ZKBio Time Cloud (iOS and Android)",
      "Mobile functions": "Remote check-in/out, geo-fencing, T&A performance checking, leave application",
    },
    useCases: ["office", "retail"],
  },
  {
    slug: "zkteco-zkbio-cvsecurity",
    name: "ZKBio CVSecurity",
    brand: "ZKTeco",
    category: "software",
    model: "software",
    summary:
      "ZKTeco's web-based security platform for attendance, access control, visitors, parking and video in one system.",
    highlights: [
      "Personnel, attendance, access, visitor, parking and elevator modules",
      "Up to 300,000 people and 5,000 controlled doors",
      "Up to 1,024 surveillance cameras",
      "RESTful API, Active Directory and Microsoft 365 integration",
    ],
    specs: {
      Version: "ZKBio CVSecurity 6.9.0",
      "Max. personnel": "300,000",
      "Max. controlled doors": "5,000",
      "Max. cameras": "1,024",
      Server: "Windows 10/11, Windows Server 2016/2019/2022",
      Database: "PostgreSQL, Oracle, MS-SQL",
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
    recommended: ["zkteco-ts1000-plus", "essl-iclock-990", "zkteco-bg300", "zkteco-bl-52t28l", "essl-etimetracklite"],
    zone: "gate",
  },
  {
    slug: "office",
    name: "Offices and IT parks",
    headline: "Walk in, get recognised, door opens",
    description:
      "Face terminals at reception, flap barriers in the lobby, a multi-door controller for cabins and server room, and dome cameras in corridors.",
    problems: ["Visitor control", "Unlocked server rooms", "Manual attendance registers", "Lost access cards"],
    recommended: ["zkteco-speedface-v5l", "zkteco-fbl500", "zkteco-inbio-460-pro-plus", "zkteco-dl-854n28b-e3", "zkteco-zkbio-time-cloud"],
    zone: "lobby",
  },
  {
    slug: "campus",
    name: "Colleges and schools",
    headline: "Know who is on campus, every hour of the day",
    description:
      "Flap barriers with face recognition at the main gate, walk-through detectors for events, cameras across the campus and attendance software.",
    problems: ["Proxy attendance", "Outsiders on campus", "Hostel entry at night", "Exam-hall security"],
    recommended: ["essl-fb-e-1000", "essl-aiface-neptune", "zkteco-zk-d3180v", "zkteco-dl-854n28b-e3", "essl-etimetracklite"],
    zone: "lobby",
  },
  {
    slug: "apartment",
    name: "Apartments and gated communities",
    headline: "Residents glide in, visitors get logged",
    description:
      "Boom barriers with number-plate cameras for residents, smart locks on flat doors, and cameras on every block and lift lobby.",
    problems: ["Gate congestion", "Unknown vehicles", "Delivery and domestic help entry", "Lost keys"],
    recommended: ["zkteco-bg300", "zkteco-lrm300", "zkteco-tl300z", "zkteco-bl-52t28l"],
    zone: "gate",
  },
  {
    slug: "retail",
    name: "Shops and showrooms",
    headline: "Attendance and cameras in a single afternoon's install",
    description:
      "A compact face or fingerprint terminal for staff, dome cameras over the shop floor, and a smart lock on the stock room.",
    problems: ["Staff timing", "Shrinkage", "Owner away from the shop", "Stock-room access"],
    recommended: ["zkteco-mb360", "essl-k90-pro", "zkteco-dl-854n28b-e3", "zkteco-tl300z"],
    zone: "perimeter",
  },
  {
    slug: "hospital",
    name: "Hospitals and clinics",
    headline: "Face and palm recognition for staff, controlled doors for wards",
    description:
      "Palm and face terminals for staff, access controllers for wards, pharmacies and records rooms, and cameras in waiting areas.",
    problems: ["Hygiene at touch sensors", "Restricted wards", "Night-shift attendance", "Pharmacy access"],
    recommended: ["essl-p160", "zkteco-speedface-m4", "zkteco-inbio-460-pro-plus", "zkteco-dl-854n28b-e3"],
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
