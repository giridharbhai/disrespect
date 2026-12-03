// Cartoon sound effects, made with the Web Audio API (no sound files needed).
// Call initSound(scene) once; after that every function here just plays.
import { settings } from '../save/settings.js';

let ctx = null;
let master = null;
let noiseBuffer = null;

export function initSound(scene) {
  if (master) return; // already set up (the scene restarts on "play again")
  ctx = scene.sound && scene.sound.context; // Phaser's Web Audio context (unlocked on first touch)
  if (!ctx) return;
  // Browsers keep audio paused until the player interacts. Phones only count a
  // *finished* tap (touchend / pointerup / click), not finger-down, so listen to those.
  // Kept on for good: phones can pause audio again when the app goes to the background.
  for (const type of ['touchend', 'pointerup', 'click', 'keydown']) {
    window.addEventListener(type, unlockAudio, { passive: true });
  }
  master = ctx.createGain();
  master.gain.value = 0.6;
  master.connect(ctx.destination);
  noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
}

/** The shared audio pieces (for music.js), or null before initSound. */
export function audio() {
  return master ? { ctx, master, noiseBuffer } : null;
}

/**
 * iPhone audio session: left on the normal setting on purpose. 'playback' would play through the
 * silent switch, but then the iPhone pauses game sounds whenever a line is spoken, so hit sounds
 * got cut (GT tested, 2026-12-03). Normal: sounds and speech play together; the silent switch mutes.
 */
// (so there is no audioSession setting here)

function unlockAudio() {
  if (ctx.state === 'running') return;
  ctx.resume();
  // iPhones also want a sound actually started inside the tap: play one silent sample.
  const src = ctx.createBufferSource();
  src.buffer = ctx.createBuffer(1, 1, 22050);
  src.connect(ctx.destination);
  src.start(0);
}

function ready() {
  return settings.sound && ctx && ctx.state === 'running'; // Sound effects off in settings: play nothing
}

/**
 * Ask for the audio back. iPhones pause web audio ('interrupted') while the device speaks a
 * line, and don't always give it back by themselves. Called after every spoken line.
 */
export function resumeAudio() {
  if (!ctx || ctx.state === 'running' || ctx.state === 'closed') return;
  ctx.resume().catch(() => {});
}

/** Gain envelope: quick (or slow) rise, then fade out. */
function envelope(start, dur, vol, attack) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(vol, start + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  g.connect(master);
  return g;
}

/** A pitch sliding from f0 to f1. */
function tone(type, f0, f1, dur, vol, { delay = 0, attack = 0.005 } = {}) {
  const start = ctx.currentTime + delay;
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f0, start);
  o.frequency.exponentialRampToValueAtTime(f1, start + dur);
  o.connect(envelope(start, dur, vol, attack));
  o.start(start);
  o.stop(start + dur + 0.05);
}

/** Filtered noise, filter sweeping from f0 to f1. */
function noise(filter, f0, f1, dur, vol, { delay = 0, attack = 0.005, q = 1 } = {}) {
  const start = ctx.currentTime + delay;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  const f = ctx.createBiquadFilter();
  f.type = filter;
  f.Q.value = q;
  f.frequency.setValueAtTime(f0, start);
  f.frequency.exponentialRampToValueAtTime(f1, start + dur);
  src.connect(f);
  f.connect(envelope(start, dur, vol, attack));
  src.start(start);
  src.stop(start + dur + 0.05);
}

export const sfx = {
  whoosh() {
    if (!ready()) return;
    noise('bandpass', 400, 1800, 0.28, 0.35, { attack: 0.08, q: 2 });
  },
  /** Paper plane in flight: an airy whoosh that flutters like paper, lasting the whole flight. */
  paperWhoosh(seconds = 0.5) {
    if (!ready()) return;
    const start = ctx.currentTime;
    const dur = Math.max(0.3, seconds);
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = 1.5;
    f.frequency.setValueAtTime(700, start);
    f.frequency.exponentialRampToValueAtTime(2600, start + dur * 0.4);
    f.frequency.exponentialRampToValueAtTime(900, start + dur);
    const env = envelope(start, dur, 0.5, dur * 0.3);
    // Flutter: the volume wobbles quickly, like paper flapping in the air.
    const flutter = ctx.createGain();
    flutter.gain.value = 0.6;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 22;
    const depth = ctx.createGain();
    depth.gain.value = 0.4;
    lfo.connect(depth);
    depth.connect(flutter.gain);
    src.connect(f);
    f.connect(flutter);
    flutter.connect(env);
    src.start(start);
    lfo.start(start);
    src.stop(start + dur + 0.05);
    lfo.stop(start + dur + 0.05);
  },
  /** Banana peel hit: a twangy cartoon string pluck ("bwoing"). */
  pluck() {
    if (!ready()) return;
    const start = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(330, start);
    o.frequency.exponentialRampToValueAtTime(220, start + 0.5); // the twang bends down
    const vib = ctx.createOscillator(); // wobble
    vib.frequency.value = 9;
    const vibDepth = ctx.createGain();
    vibDepth.gain.value = 6;
    vib.connect(vibDepth);
    vibDepth.connect(o.frequency);
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.Q.value = 6;
    f.frequency.setValueAtTime(4000, start);
    f.frequency.exponentialRampToValueAtTime(300, start + 0.5);
    o.connect(f);
    f.connect(envelope(start, 0.6, 0.5, 0.004));
    o.start(start);
    vib.start(start);
    o.stop(start + 0.65);
    vib.stop(start + 0.65);
  },
  poke() {
    if (!ready()) return;
    tone('square', 900, 1500, 0.06, 0.15);
    tone('sine', 700, 180, 0.3, 0.35, { delay: 0.04 });
  },
  bonk() {
    if (!ready()) return;
    tone('sine', 520, 240, 0.14, 0.6);
    tone('triangle', 1040, 500, 0.08, 0.2);
  },
  thud() {
    if (!ready()) return;
    tone('sine', 170, 55, 0.2, 0.7);
    noise('lowpass', 600, 200, 0.08, 0.3);
  },
  /** Water balloon: a wet SPLOOSH (pop, thump, big splash, then droplets). */
  splash() {
    if (!ready()) return;
    tone('triangle', 1400, 500, 0.04, 0.35); // the balloon popping
    tone('sine', 220, 70, 0.25, 0.6); // the wet thump
    noise('lowpass', 6000, 250, 0.8, 0.8, { attack: 0.01 }); // the big splash
    noise('bandpass', 2500, 900, 0.5, 0.25, { delay: 0.05, q: 3 });
    for (let i = 0; i < 9; i++) {
      const f = 600 + Math.random() * 1100;
      tone('sine', f, f * 1.8, 0.05, 0.18, { delay: 0.12 + i * 0.07 + Math.random() * 0.04 }); // drips
    }
  },
  /** Cream pie: a thick, wet SPLAT. */
  splat() {
    if (!ready()) return;
    tone('sine', 180, 50, 0.22, 0.8); // the thump of the tin
    noise('lowpass', 2500, 200, 0.45, 0.7, { attack: 0.004 }); // squishy splat
    noise('bandpass', 900, 400, 0.3, 0.3, { delay: 0.03, q: 4 });
  },
  /** Tomato: a juicy squish. */
  squish() {
    if (!ready()) return;
    tone('sine', 300, 90, 0.12, 0.6);
    noise('lowpass', 3500, 300, 0.35, 0.6, { attack: 0.003 });
    for (let i = 0; i < 4; i++) {
      const f = 500 + Math.random() * 700;
      tone('sine', f, f * 1.5, 0.04, 0.14, { delay: 0.08 + i * 0.06 });
    }
  },
  /** Rubber chicken: a strangled SQUAWK. */
  squawk() {
    if (!ready()) return;
    const start = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(900, start);
    o.frequency.exponentialRampToValueAtTime(1500, start + 0.08);
    o.frequency.exponentialRampToValueAtTime(500, start + 0.55);
    const vib = ctx.createOscillator(); // the rubbery wobble
    vib.frequency.value = 28;
    const depth = ctx.createGain();
    depth.gain.value = 90;
    vib.connect(depth);
    depth.connect(o.frequency);
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 1400;
    f.Q.value = 2;
    o.connect(f);
    f.connect(envelope(start, 0.6, 0.6, 0.02));
    o.start(start);
    vib.start(start);
    o.stop(start + 0.65);
    vib.stop(start + 0.65);
  },
  /** Pillow: a soft POOF. */
  poof() {
    if (!ready()) return;
    noise('lowpass', 1500, 200, 0.4, 0.7, { attack: 0.01 });
    tone('sine', 120, 60, 0.15, 0.4);
  },
  /** Sneeze: "ah... ah..." then a sharp CHOO. */
  sneeze() {
    if (!ready()) return;
    noise('bandpass', 2500, 900, 0.35, 0.6, { attack: 0.005, q: 1.5 });
    tone('sine', 400, 150, 0.2, 0.3);
  },
  /** Wiping cream off: a short squelch. */
  squelch() {
    if (!ready()) return;
    noise('bandpass', 600, 1800, 0.18, 0.35, { attack: 0.02, q: 5 });
  },
  squeak() {
    if (!ready()) return;
    tone('triangle', 900, 1400, 0.12, 0.25);
  },
  slip() {
    if (!ready()) return;
    tone('sine', 300, 1300, 0.3, 0.3, { attack: 0.03 }); // slide whistle up
  },
  plop() {
    if (!ready()) return;
    tone('sine', 140, 40, 0.3, 0.9);
    noise('lowpass', 800, 150, 0.12, 0.4);
  },
  /** Sad trombone: wah, wah, wah, waaaah. */
  ko() {
    if (!ready()) return;
    const notes = [392, 370, 349, 330];
    notes.forEach((f, i) => {
      const last = i === notes.length - 1;
      tone('sawtooth', f, f * 0.97, last ? 0.9 : 0.32, 0.18, { delay: i * 0.38, attack: 0.04 });
      tone('sine', f / 2, (f / 2) * 0.97, last ? 0.9 : 0.32, 0.3, { delay: i * 0.38, attack: 0.04 });
    });
  },
  /** Slipper: a sharp flat THWACK. */
  slap() {
    if (!ready()) return;
    noise('highpass', 2500, 900, 0.09, 0.9, { attack: 0.002 });
    noise('bandpass', 1200, 500, 0.14, 0.5, { attack: 0.002, q: 2 });
    tone('sine', 220, 90, 0.08, 0.35);
  },
  /** Paper unrolling: a soft crinkly rustle. */
  rustle(dur = 0.5) {
    if (!ready()) return;
    for (let i = 0; i < 5; i++) noise('bandpass', 3500, 2000, 0.08, 0.25, { delay: (i * dur) / 5, q: 1.5 });
  },
  /** A small plastic clatter (remote, batteries). */
  clatter() {
    if (!ready()) return;
    for (let i = 0; i < 3; i++) tone('square', 1400 - i * 250, 900 - i * 150, 0.04, 0.08, { delay: i * 0.07 });
  },
  /** Dodgeball: a rubbery BOING. */
  boing() {
    if (!ready()) return;
    tone('sine', 180, 520, 0.12, 0.6, { attack: 0.003 });
    tone('triangle', 520, 260, 0.35, 0.3, { delay: 0.1 });
  },
  /** A little dry cough (chalk dust). */
  cough() {
    if (!ready()) return;
    for (let i = 0; i < 2; i++) noise('bandpass', 900, 400, 0.12, 0.5, { delay: i * 0.22, attack: 0.005, q: 3 });
  },
  /** One thump of loud music: kick drum + a note. */
  beat() {
    if (!ready()) return;
    tone('sine', 150, 45, 0.18, 0.8);
    tone('square', [330, 392, 440, 523][Math.floor(Math.random() * 4)], 330, 0.12, 0.1, { delay: 0.05 });
  },
  /** Ba-dum TSS (after a dad joke). */
  rimshot() {
    if (!ready()) return;
    tone('sine', 200, 120, 0.12, 0.6);
    tone('sine', 160, 90, 0.14, 0.6, { delay: 0.16 });
    noise('highpass', 6000, 3000, 0.5, 0.35, { delay: 0.34 });
  },
  /** SHHHH! */
  shush() {
    if (!ready()) return;
    noise('highpass', 3000, 2500, 0.9, 0.5, { attack: 0.08 });
  },
  /** Phone camera shutter. */
  camera() {
    if (!ready()) return;
    noise('bandpass', 4000, 2000, 0.05, 0.6, { q: 2 });
    noise('bandpass', 3000, 1500, 0.05, 0.5, { delay: 0.08, q: 2 });
  },
  /** Knuckle crack. */
  crack() {
    if (!ready()) return;
    noise('highpass', 2500, 1500, 0.03, 0.8, { attack: 0.001 });
  },
  /** Glass / screen cracking. */
  shatter() {
    if (!ready()) return;
    noise('highpass', 5000, 2500, 0.35, 0.6, { attack: 0.001 });
    for (let i = 0; i < 4; i++) tone('triangle', 2400 + i * 700, 1800 + i * 500, 0.06, 0.15, { delay: 0.03 + i * 0.05 });
  },
  /** Hot! Hiss of steam. */
  sizzle() {
    if (!ready()) return;
    noise('highpass', 7000, 5000, 0.7, 0.25, { attack: 0.02 });
  },
  /** A coach's whistle: two shrill blasts. */
  whistle() {
    if (!ready()) return;
    tone('square', 2700, 2600, 0.18, 0.08);
    tone('square', 2700, 2600, 0.4, 0.08, { delay: 0.24 });
    tone('sine', 2750, 2650, 0.4, 0.12, { delay: 0.24 });
  },
  /** Victory fanfare: ta-ta-ta-taaa! (path complete) */
  cheer() {
    if (!ready()) return;
    const notes = [523, 659, 784, 1047];
    notes.forEach((f, i) => {
      const last = i === notes.length - 1;
      tone('square', f, f, last ? 0.7 : 0.14, 0.12, { delay: i * 0.15, attack: 0.01 });
      tone('triangle', f, f, last ? 0.7 : 0.14, 0.25, { delay: i * 0.15, attack: 0.01 });
    });
  },
  click() {
    if (!ready()) return;
    tone('sine', 700, 1000, 0.05, 0.2);
  },
};
