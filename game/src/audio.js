// Synthesised sound for Gobble Escape!: no audio files, every effect is a
// few WebAudio oscillators, so the game stays a handful of static files and
// loads nothing over the network.

let ctx = null;
let muted = false;

function ensureContext() {
  if (ctx === null) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

/** Call once from a real user gesture (start button, first keypress). */
export function unlockAudio() {
  ensureContext();
}

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function tone(freq, dur, type, vol, slideTo) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo !== undefined) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, vol, lowpass) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const gain = ac.createGain();
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ac.destination);
  src.start(t0);
}

/** The turkey's jump chirp: a quick rising peep. */
export function playJump() {
  tone(420, 0.14, 'sine', 0.16, 760);
}

/** A corn pickup: two bright plucks. */
export function playPickup() {
  tone(880, 0.09, 'triangle', 0.18);
  setTimeout(() => tone(1320, 0.12, 'triangle', 0.16), 70);
}

/** A golden feather: a little arpeggio. */
export function playFeather() {
  [660, 880, 1100, 1320].forEach((f, i) => setTimeout(() => tone(f, 0.12, 'triangle', 0.16), i * 60));
}

/** A stumble: a dull thud plus a squawk. */
export function playStumble() {
  noiseBurst(0.18, 0.3, 500);
  tone(300, 0.22, 'sawtooth', 0.14, 120);
}

/** The farmer's grab: a descending gobble. */
export function playCaught() {
  [520, 430, 340, 260].forEach((f, i) => setTimeout(() => tone(f, 0.16, 'sawtooth', 0.16), i * 130));
  noiseBurst(0.4, 0.25, 400);
}

/** Escape fanfare: a rising major run. */
export function playEscape() {
  [523, 659, 784, 1047, 1319].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.18), i * 110));
}

/** A soft click for menus and buttons. */
export function playClick() {
  tone(700, 0.06, 'square', 0.08);
}

/** The title-screen gobble: three quick low honks. */
export function playGobble() {
  [380, 340, 300].forEach((f, i) => setTimeout(() => tone(f, 0.13, 'sawtooth', 0.12), i * 120));
}
