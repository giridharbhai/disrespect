// Cartoon sound effects, made with the Web Audio API (no sound files needed).
// Call initSound(scene) once; after that every function here just plays.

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
  return ctx && ctx.state === 'running';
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
  splash() {
    if (!ready()) return;
    noise('lowpass', 4000, 300, 0.55, 0.6);
    for (let i = 0; i < 5; i++) {
      const f = 700 + Math.random() * 900;
      tone('sine', f, f * 1.6, 0.05, 0.15, { delay: 0.06 + i * 0.06 + Math.random() * 0.03 });
    }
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
  click() {
    if (!ready()) return;
    tone('sine', 700, 1000, 0.05, 0.2);
  },
};
