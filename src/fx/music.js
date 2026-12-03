// Menu music: "revenge" (GT's pick of 7 tries), made in code with Web Audio like the sound
// effects: no files, no licences. Dark and mysterious: D minor with eerie wrong-sounding notes,
// a tense pulsing low bass, a sparse glass-bell melody, a heartbeat and a ticking clock.
// Plays on the menu screens only (menu, story map, Free play); a fight stops it.
// Turned off with Settings > Music.
import { audio } from './sound.js';
import { settings } from '../save/settings.js';

const BPM = 84;
const STEP = 60 / BPM / 2; // eighth notes
const VOLUME = 0.22;

// The glass-bell melody: MIDI note numbers (60 = middle C), 0 = rest. One step = an eighth note.
const MELODY = [
  74, 0, 0, 0, 0, 0, 77, 0, 75, 0, 0, 0, 74, 0, 0, 0,
  70, 0, 0, 0, 0, 0, 69, 0, 73, 0, 0, 0, 0, 0, 0, 0,
  74, 0, 0, 0, 0, 0, 81, 0, 80, 0, 0, 0, 77, 0, 0, 0,
  75, 0, 0, 0, 74, 0, 70, 0, 69, 0, 0, 0, 73, 0, 0, 0,
];
// The bass: one low note per bar, pulsed on every eighth.
const BASS_ROOTS = [38, 38, 34, 33, 38, 39, 34, 33];

let bus = null; // music volume (fades in/out)
let timer = null;
let step = 0;
let nextTime = 0;
let wanted = false; // on a menu screen and Music is on

const freq = (n) => 440 * Math.pow(2, (n - 69) / 12);

/** Start (or keep playing) the menu music. Safe to call on every menu screen. */
export function startMusic() {
  wanted = true;
  if (!settings.music) return;
  const a = audio();
  if (!a) return;
  if (!bus) {
    bus = a.ctx.createGain();
    bus.gain.value = 0.0001;
    bus.connect(a.master);
  }
  bus.gain.cancelScheduledValues(a.ctx.currentTime);
  bus.gain.setTargetAtTime(VOLUME, a.ctx.currentTime, 0.3); // fade in
  if (timer) return;
  nextTime = 0;
  timer = setInterval(schedule, 50);
}

/** Fade the music out (a fight starts, or Music was turned off). */
export function stopMusic({ leaveScreen = true } = {}) {
  if (leaveScreen) wanted = false;
  const a = audio();
  if (!timer || !a) return;
  bus.gain.cancelScheduledValues(a.ctx.currentTime);
  bus.gain.setTargetAtTime(0.0001, a.ctx.currentTime, 0.15);
  clearInterval(timer);
  timer = null;
}

/** Settings > Music switched: play or stop right away. */
export function musicSettingChanged() {
  if (settings.music && wanted) startMusic();
  else stopMusic({ leaveScreen: false });
}

/** Look-ahead scheduler: books the notes for the next ~0.2 s. Waits while audio is still locked. */
function schedule() {
  const { ctx } = audio();
  if (ctx.state !== 'running') return; // phones: waits for the first tap
  if (nextTime < ctx.currentTime) nextTime = ctx.currentTime + 0.05;
  while (nextTime < ctx.currentTime + 0.2) {
    const i = step % MELODY.length;
    const t = nextTime;
    const root = BASS_ROOTS[Math.floor(i / 8) % BASS_ROOTS.length];
    pulseBass(freq(root), t, STEP * 0.7, i % 2 ? 0.16 : 0.26); // dum-dum-dum-dum
    if (MELODY[i]) glassBell(freq(MELODY[i]), t, 0.22);
    if (i % 8 === 0) heartbeat(t, 0.55); // lub
    if (i % 8 === 1) heartbeat(t, 0.3); // dub
    if (i % 2 === 0) tick(t, (i / 2) % 2 ? 2400 : 1800); // tick-tock
    nextTime += STEP;
    step++;
  }
}

// ---------- The instruments ----------

/** Tense low bass pulse: a filtered saw, short and dark. */
function pulseBass(f, t, dur, vol) {
  const { ctx } = audio();
  const o = ctx.createOscillator();
  const lp = ctx.createBiquadFilter();
  const g = ctx.createGain();
  o.type = 'sawtooth';
  o.frequency.value = f;
  lp.type = 'lowpass';
  lp.frequency.value = 320;
  lp.Q.value = 4;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(lp);
  lp.connect(g);
  g.connect(bus);
  o.start(t);
  o.stop(t + dur + 0.05);
}

/** Eerie glass bell: two sines a little out of tune with a long, slowly dying tail. */
function glassBell(f, t, vol) {
  const { ctx } = audio();
  for (const [mult, v, decay, detune] of [[1, vol, 2.2, 0], [1, vol * 0.6, 2.0, 7], [2.76, vol * 0.25, 0.9, 0]]) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.value = f * mult;
    o.detune.value = detune;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    o.connect(g);
    g.connect(bus);
    o.start(t);
    o.stop(t + decay + 0.05);
  }
}

/** A low heartbeat thump. */
function heartbeat(t, vol) {
  const { ctx } = audio();
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(75, t);
  o.frequency.exponentialRampToValueAtTime(40, t + 0.18);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
  o.connect(g);
  g.connect(bus);
  o.start(t);
  o.stop(t + 0.3);
}

/** A clean clock tick (a tiny high tone, not noise, so it doesn't crackle). */
function tick(t, f) {
  const { ctx } = audio();
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = 'sine';
  o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.06, t + 0.002);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
  o.connect(g);
  g.connect(bus);
  o.start(t);
  o.stop(t + 0.05);
}
