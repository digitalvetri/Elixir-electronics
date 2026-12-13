"use client";

/**
 * Two short sounds made with the Web Audio API, so nothing is downloaded: the
 * terminal's "verified" chime and the click of the 12 V door relay. Silent
 * until the visitor turns sound on from the card.
 */
let ctx: AudioContext | null = null;

function audio() {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

/** Call from a click so browsers allow audio later. */
export function unlockAudio() {
  audio();
}

function tone(a: AudioContext, freq: number, at: number, length: number, gain: number) {
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = "sine";
  o.frequency.setValueAtTime(freq, at);
  g.gain.setValueAtTime(0, at);
  g.gain.linearRampToValueAtTime(gain, at + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, at + length);
  o.connect(g).connect(a.destination);
  o.start(at);
  o.stop(at + length + 0.02);
}

export function playChime() {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + 0.01;
  tone(a, 1046.5, t, 0.22, 0.16);
  tone(a, 1568, t + 0.11, 0.34, 0.13);
}

export function playRelay() {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + 0.01;
  // a very short burst of filtered noise for the contact, a low thump for the armature
  const len = Math.floor(a.sampleRate * 0.03);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 4);
  const n = a.createBufferSource();
  n.buffer = buf;
  const hp = a.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 1800;
  const g = a.createGain();
  g.gain.value = 0.5;
  n.connect(hp).connect(g).connect(a.destination);
  n.start(t);
  const o = a.createOscillator();
  const og = a.createGain();
  o.frequency.setValueAtTime(140, t);
  o.frequency.exponentialRampToValueAtTime(60, t + 0.05);
  og.gain.setValueAtTime(0.25, t);
  og.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
  o.connect(og).connect(a.destination);
  o.start(t);
  o.stop(t + 0.08);
}
