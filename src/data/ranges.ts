/**
 * The ranges and site types, without any product data. Components that run
 * in the browser import from here so the full catalogue stays on the server.
 */

export type CategorySlug =
  | "face-recognition"
  | "fingerprint-attendance"
  | "standalone-access"
  | "access-control"
  | "readers"
  | "electric-locks"
  | "smart-locks"
  | "hotel-locks"
  | "safes"
  | "speed-gates"
  | "turnstiles"
  | "boom-barriers"
  | "gate-automation"
  | "video-surveillance"
  | "metal-detectors"
  | "baggage-scanners"
  | "software"
  | "other-equipment";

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
  /** Lower-case plural for sentences: "… supplies 59 face recognition terminals". */
  plural: string;
  description: string;
  model: DeviceModel;
}

export const categories: Category[] = [
  { slug: "face-recognition", name: "Face recognition terminals", short: "Face", plural: "face recognition terminals", description: "Face attendance and access terminals, from compact desk units to weatherproof door stations.", model: "face-terminal" },
  { slug: "fingerprint-attendance", name: "Fingerprint attendance", short: "Fingerprint", plural: "fingerprint attendance terminals", description: "Fingerprint, palm and card terminals that record who came in and when.", model: "fingerprint-terminal" },
  { slug: "standalone-access", name: "Standalone access terminals", short: "Door terminals", plural: "standalone access terminals", description: "Door terminals that check a face, fingerprint, card or PIN and release the lock themselves.", model: "fingerprint-terminal" },
  { slug: "access-control", name: "Access controllers", short: "Controllers", plural: "access controllers", description: "One-door to multi-door control panels, elevator controllers and expansion boards.", model: "controller" },
  { slug: "readers", name: "Readers and cards", short: "Readers", plural: "readers, cards and tags", description: "RFID, QR, biometric and long-range readers, USB enrolment readers, cards and tags.", model: "controller" },
  { slug: "electric-locks", name: "Electric locks and accessories", short: "Locks and exits", plural: "electric locks and door accessories", description: "Electromagnetic locks, bolts and strikes, exit buttons, door bells, power supplies and enclosures.", model: "smart-lock" },
  { slug: "smart-locks", name: "Smart door locks", short: "Smart locks", plural: "smart door locks", description: "Fingerprint, password, card and app-controlled locks for homes and offices.", model: "smart-lock" },
  { slug: "hotel-locks", name: "Hotel locks", short: "Hotel locks", plural: "hotel locks", description: "Card-operated room locks and the cards and encoders that go with them.", model: "smart-lock" },
  { slug: "safes", name: "Safe lockers", short: "Safes", plural: "safe lockers", description: "Electronic safes for homes, offices and hotel rooms.", model: "smart-lock" },
  { slug: "speed-gates", name: "Flap and swing barriers", short: "Speed gates", plural: "flap and swing barriers", description: "Flap barriers and swing barriers for lobbies and controlled pedestrian lanes.", model: "flap-barrier" },
  { slug: "turnstiles", name: "Turnstiles", short: "Turnstiles", plural: "turnstiles", description: "Tripod and full-height turnstiles for factory gates, campuses and perimeters.", model: "tripod-turnstile" },
  { slug: "boom-barriers", name: "Boom barriers and parking", short: "Parking", plural: "boom barriers and parking products", description: "Boom barriers, bollards and number-plate cameras, with the sensors and remotes that go with them.", model: "boom-barrier" },
  { slug: "gate-automation", name: "Gate and shutter automation", short: "Gate motors", plural: "gate and shutter automation products", description: "Sliding-gate and swing-gate motors and rolling-shutter openers.", model: "boom-barrier" },
  { slug: "video-surveillance", name: "CCTV cameras", short: "CCTV", plural: "CCTV cameras and video intercom products", description: "IP and HD analog cameras, and video intercom.", model: "dome-camera" },
  { slug: "metal-detectors", name: "Metal detectors", short: "Detectors", plural: "metal detectors", description: "Walk-through and hand-held metal detectors for entrances.", model: "metal-detector" },
  { slug: "baggage-scanners", name: "X-ray baggage scanners", short: "X-ray", plural: "X-ray baggage scanners", description: "X-ray inspection systems for bags and parcels.", model: "xray-scanner" },
  { slug: "software", name: "Software", short: "Software", plural: "software products", description: "Attendance, access-control and security-management software.", model: "software" },
  { slug: "other-equipment", name: "Guard patrol and retail security", short: "More", plural: "guard patrol and retail security products", description: "Guard tour systems, anti-theft tags and gates for shops, and receipt printers.", model: "controller" },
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
    headline: "Shift attendance for a full factory gate",
    description:
      "Tripod turnstiles with fingerprint or face terminals at the gate, boom barriers for trucks, bullet cameras on the perimeter and eTimeTrackLite for the attendance records.",
    problems: ["Buddy punching", "Gate crowding at shift change", "Overtime disputes", "Vehicle entry logs"],
    recommended: ["ts1000-plus", "iclock-990", "bg300", "bl-52t28l", "etimetracklite"],
    zone: "gate",
  },
  {
    slug: "office",
    name: "Offices and IT parks",
    headline: "Walk in, get recognised, door opens",
    description:
      "Face terminals at reception, flap barriers in the lobby, a multi-door controller for cabins and server room, and dome cameras in corridors.",
    problems: ["Visitor control", "Unlocked server rooms", "Manual attendance registers", "Lost access cards"],
    recommended: ["speedface-v5l", "fbl500", "inbio-460-pro-plus", "dl-854n28b-e3", "zkbio-time-cloud"],
    zone: "lobby",
  },
  {
    slug: "campus",
    name: "Colleges and schools",
    headline: "Know who is on campus, every hour of the day",
    description:
      "Flap barriers with face recognition at the main gate, walk-through detectors for events, cameras across the campus and attendance software.",
    problems: ["Proxy attendance", "Outsiders on campus", "Hostel entry at night", "Exam-hall security"],
    recommended: ["fb-e-1000", "aiface-neptune", "zk-d3180v", "dl-854n28b-e3", "etimetracklite"],
    zone: "lobby",
  },
  {
    slug: "apartment",
    name: "Apartments and gated communities",
    headline: "Residents drive in, the gate reads the plate",
    description:
      "Boom barriers with number-plate cameras for residents, smart locks on flat doors, and cameras on every block and lift lobby.",
    problems: ["Gate congestion", "Unknown vehicles", "Delivery and domestic help entry", "Lost keys"],
    recommended: ["bg300", "lrm300", "tl300z", "bl-52t28l"],
    zone: "gate",
  },
  {
    slug: "retail",
    name: "Shops and showrooms",
    headline: "Staff attendance and cameras for the shop floor",
    description:
      "A compact face or fingerprint terminal for staff, dome cameras over the shop floor, and a smart lock on the stock room.",
    problems: ["Staff timing", "Shrinkage", "Owner away from the shop", "Stock-room access"],
    recommended: ["mb360", "k90-pro", "dl-854n28b-e3", "tl300z"],
    zone: "perimeter",
  },
  {
    slug: "hospital",
    name: "Hospitals and clinics",
    headline: "Face and palm recognition for staff, controlled doors for wards",
    description:
      "Palm and face terminals for staff, access controllers for wards, pharmacies and records rooms, and cameras in waiting areas.",
    problems: ["Hygiene at touch sensors", "Restricted wards", "Night-shift attendance", "Pharmacy access"],
    recommended: ["p160", "speedface-m4", "inbio-460-pro-plus", "dl-854n28b-e3"],
    zone: "office",
  },
];

export function getCategory(slug: string) {
  return categories.find((c) => c.slug === slug);
}
export function getSolution(slug: string) {
  return solutions.find((s) => s.slug === slug);
}
