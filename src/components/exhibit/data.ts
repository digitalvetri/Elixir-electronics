/**
 * Everything the exhibition says. Product facts come from the manufacturers'
 * own data sheets (linked in `source`); nothing here is estimated. The smoke
 * detector chapter is a labelled, unbranded illustration of the working
 * principle and carries no specification numbers.
 */

export type ChapterId = "dome" | "x990" | "kr500e" | "smoke";

export interface Caption {
  kicker: string;
  title: string;
  line: string;
}

export interface Callout {
  id: string;
  text: string;
  /** Local-time window (0..1 within the chapter) when the label shows. */
  from: number;
  to: number;
  /** Which side of its anchor the label sits on. */
  side: "l" | "r";
}

export interface Control {
  id: string;
  label: string;
  /** Label once the control has been used (for toggles). */
  alt?: string;
  /** Local-time window when the control is offered. */
  from: number;
  to: number;
}

export interface Chapter {
  id: ChapterId;
  rail: string;
  name: string;
  brand: string | null;
  /** Backdrop colour of the studio cove. */
  backdrop: string;
  dark?: boolean;
  /** Five captions: reveal, form, anatomy, principle part one, principle part two. */
  captions: [Caption, Caption, Caption, Caption, Caption];
  callouts: Callout[];
  controls: Control[];
  summary: {
    title: string;
    benefits: string[];
    applications: string[];
    specs: [string, string][];
    href?: string;
    note?: string;
  };
  source?: { label: string; url: string };
  illustrative?: boolean;
}

/** Local-time beat boundaries shared by every chapter. */
export const BEATS = [0, 0.18, 0.3, 0.5, 0.67, 0.84] as const;
export const SUMMARY: [number, number] = [0.84, 0.955];

export const chapters: Chapter[] = [
  {
    id: "dome",
    rail: "Dome camera",
    name: "ZKTeco 4 MP IP dome camera",
    brand: "ZKTeco",
    backdrop: "#d9d6d0",
    captions: [
      {
        kicker: "ZKTeco DL-854N28B-E3",
        title: "A 4 MP dome camera, up close.",
        line: "Scroll to turn it, open it and see how it watches a room by day and by night.",
      },
      {
        kicker: "Housing",
        title: "Sealed for ceilings indoors and out.",
        line: "An IP67 housing, 102 mm across, rated for −30 °C to 60 °C.",
      },
      {
        kicker: "Inside the dome",
        title: "Lens, light and sensor.",
        line: "Under the smoked cover sit a motorised lens, four infrared LEDs and a Sony STARVIS image sensor.",
      },
      {
        kicker: "Motorised 3× zoom",
        title: "Wide for the room, tight for the door.",
        line: "The lens moves from 3.6 mm to 10.8 mm, narrowing the view from 93.5° to 29.8° without moving the camera.",
      },
      {
        kicker: "Day and night",
        title: "Four infrared LEDs light the dark.",
        line: "When the lights go out, the camera lights the scene itself with infrared, up to 30 m away.",
      },
    ],
    callouts: [
      { id: "dome-shroud", text: "IP67 housing", from: 0.31, to: 0.495, side: "l" },
      { id: "dome-bubble", text: "Smoked dome cover", from: 0.32, to: 0.495, side: "l" },
      { id: "dome-lens", text: "Motorised lens, 3.6–10.8 mm", from: 0.33, to: 0.495, side: "r" },
      { id: "dome-ir", text: "4 infrared LEDs", from: 0.34, to: 0.495, side: "r" },
      { id: "dome-sensor", text: '1/2.8" Sony STARVIS CMOS', from: 0.35, to: 0.495, side: "r" },
      { id: "dome-fov", text: "93.5° wide", from: 0.52, to: 0.665, side: "r" },
      { id: "dome-range", text: "Infrared reach: up to 30 m", from: 0.7, to: 0.835, side: "r" },
    ],
    controls: [
      { id: "zoom", label: "Zoom in", alt: "Zoom out", from: 0.5, to: 0.67 },
      { id: "night", label: "Lights off", alt: "Lights on", from: 0.67, to: 0.84 },
    ],
    summary: {
      title: "ZKTeco 4 MP IP dome camera",
      benefits: [
        "One camera covers a whole room, then zooms 3× to a doorway",
        "Face detection: up to 30 faces per frame",
        "H.265+ compression keeps recordings smaller",
        "One PoE cable carries power and video",
      ],
      applications: ["Lobbies and corridors", "Shop floors", "Hospitals", "Campuses"],
      specs: [
        ["Model", "DL-854N28B-E3"],
        ["Sensor", '1/2.8" Sony STARVIS CMOS'],
        ["Resolution", "4 MP, 2592 × 1520"],
        ["Lens", "Motorised, 3.6–10.8 mm, 3× optical"],
        ["Field of view", "93.5° to 29.8°"],
        ["Infrared", "4 LEDs, up to 30 m"],
        ["Compression", "H.265+, H.265, H.264"],
        ["Power", "PoE (802.3af) or 12 V DC, under 3 W"],
        ["Protection", "IP67, −30 °C to 60 °C"],
        ["Size, weight", "Ø102 × 93.3 mm, 0.50 kg"],
      ],
      href: "/products/video-surveillance/zkteco-dome-4mp",
    },
    source: { label: "zkteco.in data sheet", url: "https://www.zkteco.in/4MP/DL-854N28B-E3" },
  },
  {
    id: "x990",
    rail: "X990 fingerprint",
    name: "eSSL X990",
    brand: "eSSL",
    backdrop: "#e8e3d9",
    captions: [
      {
        kicker: "eSSL X990",
        title: "Attendance and door access in one terminal.",
        line: "A fingerprint terminal that records who came in, and when, and can release the door for them.",
      },
      {
        kicker: "Form",
        title: "Made to sit on a wall by the door.",
        line: "210 × 157 × 40 mm, powered by 12 V DC.",
      },
      {
        kicker: "Front panel",
        title: "Everything a person needs to check in.",
        line: "Fingerprint, card or PIN. The screen and lights confirm each punch.",
      },
      {
        kicker: "Optical sensor, 500 DPI",
        title: "How a fingerprint becomes an image.",
        line: "Light enters a glass prism. Where a ridge touches the glass, the light escapes; where there is a valley, it reflects onto a tiny camera.",
      },
      {
        kicker: "Matching",
        title: "Identified in under half a second.",
        line: "The terminal compares the ridge pattern with up to 10,000 stored fingerprints, logs the punch and switches its 12 V lock relay.",
      },
    ],
    callouts: [
      { id: "x990-screen", text: '3" colour screen', from: 0.31, to: 0.495, side: "l" },
      { id: "x990-sensor", text: "500 DPI optical fingerprint sensor", from: 0.32, to: 0.495, side: "r" },
      { id: "x990-led", text: "Green and red status light", from: 0.33, to: 0.495, side: "r" },
      { id: "x990-keypad", text: "Keypad for PIN and menus", from: 0.34, to: 0.495, side: "l" },
      { id: "x990-prism", text: "Glass prism", from: 0.555, to: 0.665, side: "r" },
      { id: "x990-led-ir", text: "Light source", from: 0.56, to: 0.665, side: "l" },
      { id: "x990-cmos", text: "Image sensor", from: 0.565, to: 0.665, side: "l" },
      { id: "x990-match", text: "Match under 0.5 s", from: 0.74, to: 0.835, side: "r" },
    ],
    controls: [{ id: "finger", label: "Place a finger", from: 0.67, to: 0.955 }],
    summary: {
      title: "eSSL X990",
      benefits: [
        "Fingerprint, card or PIN, in one terminal",
        "False acceptance rate ≤ 0.0001%, false rejection ≤ 1%",
        "Controls the door: 12 V relay, door sensor, exit button",
        "Works with eTimeTrackLite for payroll-ready reports",
      ],
      applications: ["Time and attendance", "Canteen management", "School attendance", "Production management", "Gyms and clubs"],
      specs: [
        ["Fingerprint sensor", "500 DPI optical"],
        ["Fingerprints", "10,000"],
        ["Cards", "10,000 (proximity built in)"],
        ["Transaction log", "100,000"],
        ["Identification", "Under 0.5 s"],
        ["Display", '3" colour TFT'],
        ["Communication", "TCP/IP, USB; Wi-Fi or GPRS optional"],
        ["Wiegand", "In and out, 26 or 34 bit"],
        ["Power", "12 V DC, 1.5 A"],
        ["Size", "210 × 157 × 40 mm"],
      ],
      href: "/products/time-attendance/essl-x990",
    },
    source: { label: "esslsecurity.com data sheet", url: "https://esslsecurity.com/fingerprint/x990" },
  },
  {
    id: "kr500e",
    rail: "KR500E card reader",
    name: "eSSL KR500E",
    brand: "eSSL",
    backdrop: "#d6cab7",
    captions: [
      {
        kicker: "eSSL KR500E",
        title: "A card reader for the door.",
        line: "A 125 kHz proximity reader. Hold a card near it and the door knows who you are.",
      },
      {
        kicker: "Form",
        title: "17.3 mm thin, 50 g.",
        line: "116 × 75 mm, with a textured black front and two-colour status lights.",
      },
      {
        kicker: "Inside",
        title: "A coil of wire is the antenna.",
        line: "Behind the front cover sit the antenna coil, the red and green indicator lights and a beeper.",
      },
      {
        kicker: "The card has no battery",
        title: "The reader powers the card.",
        line: "The coil sets up a 125 kHz field. Inside about 10 cm, the card's own coil picks up enough energy to wake its chip, which answers with its ID.",
      },
      {
        kicker: "Wiegand output",
        title: "The ID goes to the controller.",
        line: "Within 200 ms the reader beeps, turns green and sends the number down the cable as a 26-bit or 34-bit Wiegand code.",
      },
    ],
    callouts: [
      { id: "kr-cover", text: "Textured front cover", from: 0.31, to: 0.495, side: "l" },
      { id: "kr-coil", text: "Antenna coil, 125 kHz", from: 0.32, to: 0.495, side: "r" },
      { id: "kr-led", text: "Red and green lights, beeper", from: 0.33, to: 0.495, side: "r" },
      { id: "kr-cable", text: "Wiegand cable to controller", from: 0.34, to: 0.495, side: "l" },
      { id: "kr-range", text: "Reads up to 10 cm", from: 0.53, to: 0.665, side: "r" },
      { id: "kr-chip", text: "Card chip and coil", from: 0.58, to: 0.665, side: "l" },
    ],
    controls: [{ id: "card", label: "Present a card", from: 0.5, to: 0.955 }],
    summary: {
      title: "eSSL KR500E",
      benefits: [
        "Reads a proximity card in 200 ms or less",
        "Standard Wiegand output, 26 or 34 bit",
        "Red and green lights and a beeper confirm each read",
        "Works as an exit reader with the eSSL X990",
      ],
      applications: ["Office doors", "Exit side of a fingerprint door", "Server and store rooms"],
      specs: [
        ["Frequency", "125 kHz proximity"],
        ["Read range", "Up to 10 cm"],
        ["Read time", "≤ 200 ms"],
        ["Output", "Wiegand 26 or 34 bit"],
        ["Indicators", "Red and green LEDs, beeper"],
        ["Power", "6–14 V DC, max 70 mA"],
        ["Operating", "−20 °C to 65 °C, 10–90% RH"],
        ["Size", "116 × 75 × 17.3 mm"],
        ["Weight", "50 g"],
      ],
    },
    source: { label: "esslsecurity.com data sheet", url: "https://esslsecurity.com/rfidreaders/kr500e" },
  },
  {
    id: "smoke",
    rail: "Smoke detection",
    name: "Photoelectric smoke detector",
    brand: null,
    backdrop: "#2b2926",
    dark: true,
    illustrative: true,
    captions: [
      {
        kicker: "How it works · illustrative model",
        title: "Seeing smoke before the flames.",
        line: "A generic photoelectric smoke detector, opened up to show the idea behind it. Not a specific product.",
      },
      {
        kicker: "Form",
        title: "Open on every side.",
        line: "Slots all the way round let smoke drift in from any direction.",
      },
      {
        kicker: "Inside the cover",
        title: "A dark chamber with a light inside.",
        line: "Black vanes keep room light out but let air and smoke through. An infrared LED and a light sensor face the chamber at an angle.",
      },
      {
        kicker: "Clean air",
        title: "The light misses the sensor.",
        line: "The LED's beam crosses the chamber and dies in the black vanes. The sensor, off to one side, sees nothing.",
      },
      {
        kicker: "Smoke",
        title: "Smoke bounces the light onto the sensor.",
        line: "Smoke particles scatter the beam. Some of it reaches the sensor; once the signal passes a set level, the detector goes into alarm.",
      },
    ],
    callouts: [
      { id: "sm-cover", text: "Cover with smoke slots", from: 0.31, to: 0.495, side: "l" },
      { id: "sm-chamber", text: "Optical chamber", from: 0.32, to: 0.495, side: "r" },
      { id: "sm-led", text: "Infrared LED", from: 0.5, to: 0.835, side: "l" },
      { id: "sm-pd", text: "Light sensor", from: 0.5, to: 0.835, side: "r" },
      { id: "sm-base", text: "Mounting base", from: 0.33, to: 0.495, side: "l" },
    ],
    controls: [{ id: "smoke", label: "Add smoke", alt: "Clear the air", from: 0.5, to: 0.84 }],
    summary: {
      title: "Fire detection, designed for your site",
      benefits: [
        "Photoelectric detectors respond to the visible smoke of smouldering fires",
        "Detectors, call points and sounders wired back to one panel",
        "Placed after a site survey of rooms, ceilings and airflow",
      ],
      applications: ["Offices", "Server rooms", "Hostels and apartments", "Warehouses"],
      specs: [],
      note: "This chapter explains the principle with an illustrative model. Ask us which detector and panel suit your building.",
    },
  },
];
