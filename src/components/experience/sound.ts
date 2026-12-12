"use client";

import type { Howl } from "howler";
import { assetPath } from "@/data/media";

/**
 * Sound is off until the visitor turns it on, and never starts before a user
 * gesture. The choice is remembered; on a later visit it resumes at the first
 * click, tap or key press rather than on load.
 */

export type Sfx = "servo" | "verify" | "unlock" | "notify" | "alarm" | "tap";
const KEY = "elixir-sound";

let enabled = false;
let unlocked = false;
let ambientWanted = false;
let howls: Partial<Record<Sfx | "ambient", Howl>> | null = null;
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();

const src = (n: string) => [assetPath(`/experience/sfx/${n}.webm`), assetPath(`/experience/sfx/${n}.mp3`)];

async function load() {
  if (howls) return;
  if (!loading) {
    loading = import("howler").then(({ Howl }) => {
      const vol: Record<Sfx, number> = { servo: 0.35, verify: 0.5, unlock: 0.6, notify: 0.4, alarm: 0.32, tap: 0.3 };
      howls = { ambient: new Howl({ src: src("ambient"), loop: true, volume: 0 }) };
      (Object.keys(vol) as Sfx[]).forEach((k) => (howls![k] = new Howl({ src: src(k), volume: vol[k] })));
    });
  }
  await loading;
}

function syncAmbient() {
  const a = howls?.ambient;
  if (!a) return;
  const on = enabled && unlocked && ambientWanted;
  if (on && !a.playing()) {
    a.play();
    a.fade(0, 0.45, 1200);
  } else if (!on && a.playing()) {
    a.fade(a.volume(), 0, 600);
    window.setTimeout(() => {
      if (!(enabled && unlocked && ambientWanted)) a.pause();
    }, 650);
  }
}

export const sound = {
  get enabled() {
    return enabled;
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
  /** Read the saved choice; arm a one-time gesture listener if it was on. */
  init() {
    if (typeof window === "undefined") return;
    if (window.localStorage.getItem(KEY) === "on") {
      enabled = true;
      const first = () => {
        unlocked = true;
        void load().then(syncAmbient);
        window.removeEventListener("pointerdown", first);
        window.removeEventListener("keydown", first);
      };
      window.addEventListener("pointerdown", first, { once: true });
      window.addEventListener("keydown", first, { once: true });
      listeners.forEach((l) => l());
    }
  },
  /** Called from the toggle's click handler, which is itself the user gesture. */
  async set(on: boolean) {
    enabled = on;
    unlocked = true;
    window.localStorage.setItem(KEY, on ? "on" : "off");
    listeners.forEach((l) => l());
    if (on) await load();
    syncAmbient();
    if (on) this.play("tap");
  },
  /** Ambient room tone plays only while the experience is on screen. */
  ambient(on: boolean) {
    ambientWanted = on;
    syncAmbient();
  },
  play(name: Sfx) {
    if (!enabled || !unlocked || !howls) return;
    howls[name]?.play();
  },
};
