// The avatar's speaking voice, using the device's built-in text-to-speech.
// Browser: Web Speech API. (The Android/iOS app will need a text-to-speech
// plugin, because app web views don't include this API. Added in step 8.)
import { settings } from '../save/settings.js';
import { audio, resumeAudio } from './sound.js';

// ---- Tuning knobs ----
// Keep these near 1: bending pitch or speed far from normal makes voices sound robotic.
const PITCH = 0.95; // 0..2
const PITCH_WOBBLE = 0.1; // small random change per line
const RATE = 1.05; // 0.1..10
// Apple's speech engine (all iPhone browsers, Safari on Mac) sounds robotic with ANY pitch or speed change.
const APPLE = typeof navigator !== 'undefined' && /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent);
const CANCEL_GAP = 80; // ms between stopping the old line and starting the new one (Android needs a gap)

const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
// Dev only: ?voicedebug shows a diagnostics label. Declared up here because loadVoices() runs right away.
// Works on the published site too (add ?voicedebug to the address), to check which voice is used.
const DEBUG = typeof location !== 'undefined' && location.search.includes('voicedebug');
let lastEvent = 'none yet'; // for the label
let candidates = []; // best-sounding first
const broken = new Map(); // voiceURI -> time it was dropped (voices that keep failing; tried again after a while)
const RETRY_BROKEN_MS = 60000;
const failures = new Map(); // voiceURI -> errors in a row (one error can just be a cut-off line)
const GIVE_UP_AFTER = 3;
let latest = 0; // id of the most recent line
let label = null; // dev-only diagnostics label
const keep = []; // Chrome can garbage-collect a playing utterance (and drop it): hold on to recent ones

// Higher score = more natural-sounding. Devices often hide good neural voices among old robotic ones.
function score(v) {
  let s = 0;
  if (/natural|neural|online|premium|enhanced/i.test(v.name)) s += 10; // modern neural voices
  if (/google/i.test(v.name)) s += 6; // Chrome desktop network voices are decent
  if (/^en[-_](US|GB)/i.test(v.lang)) s += 2;
  if (v.localService) s += 3; // stored on the device: no internet needed, more reliable
  if (/network/i.test(v.name + v.voiceURI)) s -= 4; // phone voices that need downloading
  if (/espeak|robot|novelty/i.test(v.name)) s -= 20;
  // Apple's joke and retro voices: deliberately robotic, never use them.
  if (/\b(albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|kathy|ralph|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)\b/i.test(v.name)) s -= 20;
  // Apple's better-sounding built-in voices.
  if (/\b(daniel|arthur|aaron|martha|catherine|gordon|nicky|samantha|karen|moira|tessa|rishi)\b/i.test(v.name)) s += 2;
  return s;
}

let seenVoices = 0; // how many voices the browser had at the last load

function loadVoices() {
  seenVoices = synth.getVoices().length;
  candidates = synth.getVoices().filter((v) => /^en/i.test(v.lang));
  candidates.sort((a, b) => score(b) - score(a));
  diag({ event: 'voices loaded' });
}

// Which voices are male or female. Voice lists rarely say so, so this goes by known names.
// Android voices have codes like "en-us-x-iom-local" (iom = a male voice).
const FEMALE = /female|woman|zira|samantha|martha|nicky|susan|hazel|karen|moira|tessa|victoria|fiona|serena|aria|jenny|libby|sonia|natasha|catherine|allison|ava|kate|google us english$|-x-(sfg|iob|iog|tpc|tpf|gba|gbc|gbg|afa|afc)/i;
const MALE = /(^|[^e])male|man|david|arthur|aaron|gordon|mark|daniel|george|guy|ryan|james|alex|fred|tom|rishi|andrew|christopher|eric|brian|oliver|thomas|-x-(iol|iom|tpd|gbb|gbd|rjs|aub|aud)/i;

export function genderOf(v) {
  const id = `${v.name} ${v.voiceURI}`;
  if (FEMALE.test(id)) return 'female';
  if (MALE.test(id)) return 'male';
  return null;
}

/**
 * Best voice for a gender that hasn't reported an error; null means "the device default".
 * Voices known to be the other gender are never used. If no voice is known to be female,
 * the device default is used for women (on phones the default is usually female).
 */
function currentVoice(gender = 'male') {
  // The browser fills its voice list a moment after the page starts. If the game spoke
  // before that, the list was empty and the robotic default voice got used: look again.
  if (synth.getVoices().length !== seenVoices) loadVoices();
  const now = performance.now();
  for (const [uri, at] of broken) if (now - at > RETRY_BROKEN_MS) broken.delete(uri); // give it another chance
  const ok = candidates.filter((v) => !broken.has(v.voiceURI) && genderOf(v) !== (gender === 'male' ? 'female' : 'male'));
  const known = ok.find((v) => genderOf(v) === gender);
  if (known) return known;
  return gender === 'female' ? null : ok[0] || null;
}

if (synth) {
  loadVoices();
  synth.addEventListener('voiceschanged', loadVoices);
  // Phone Chrome only allows speech after one *audible* line spoken directly inside a tap
  // (a silent warm-up word doesn't count). The "Tap to start" screen does that: see StartScreen.
}

// Words the voice would otherwise spell out letter by letter, and how to say them instead.
const SAY_AS = [
  [/\bna\b/gi, 'nah'],
  [/\bnyeh\b/gi, 'nyeah'],
  [/\bomg\b/gi, 'oh my god'],
];

/**
 * The text as the voice should say it (the bubble keeps the funny spelling):
 * SHOUTED words in lower case (some voices spell capitals out), long stretched letters
 * cut to two ("MOOOM" -> "moom"), and hyphens between words read as spaces ("Na-na" -> "nah nah").
 */
export function forSpeech(text) {
  let t = text.replace(/\b[A-Z]{2,}\b/g, (w) => (w === 'OK' ? w : w.toLowerCase()));
  t = t.replace(/([a-z])\1{2,}/gi, '$1$1');
  t = t.replace(/([a-z])-([a-z])/gi, '$1 $2');
  for (const [re, say] of SAY_AS) t = t.replace(re, say);
  return t;
}

/** True once a line has been spoken this visit (phones then allow speech without a tap). */
export let speechUnlocked = false;

/** Say a line out loud, cutting off whatever he was saying before. */
export function speak(text, { useVoice = true, gender = 'male', pitch = 0, rate = 0 } = {}) {
  if (!synth || !settings.speech) return; // Speech off in settings: bubbles only
  const id = ++latest;
  const busy = synth.speaking || synth.pending;
  if (busy) synth.cancel();
  synth.resume(); // Chrome can get stuck "paused"; harmless otherwise

  const v = useVoice ? currentVoice(gender) : null;
  const u = new SpeechSynthesisUtterance(forSpeech(text));
  if (v) {
    u.voice = v;
    u.lang = v.lang;
  }
  u.pitch = APPLE ? 1 : PITCH + pitch + (Math.random() - 0.5) * PITCH_WOBBLE;
  u.rate = APPLE ? 1 : RATE + rate;
  keep.push(u);
  if (keep.length > 10) keep.shift();

  const t0 = performance.now();
  const ms = () => Math.round(performance.now() - t0);
  u.onstart = () => {
    if (v) failures.delete(v.voiceURI); // it works: forget earlier hiccups
    diag({ v, event: `started after ${ms()}ms` });
  };
  u.onend = () => {
    resumeAudio(); // iPhone: give the sound effects and music their audio back
    diag({ v, event: `finished after ${ms()}ms` });
  };
  u.onerror = (e) => {
    resumeAudio();
    if (e.error === 'interrupted' || e.error === 'canceled') return;
    diag({ v, event: `ERROR "${e.error}" after ${ms()}ms` });
    // Only blame the voice for voice problems. "not-allowed" (no tap yet) and the like
    // say nothing about the voice, so it must not be marked broken for those.
    const voiceProblem = ['voice-unavailable', 'language-unavailable', 'synthesis-unavailable', 'synthesis-failed'];
    if (v && id === latest && voiceProblem.includes(e.error)) {
      // Online voices sometimes fail once (e.g. after being cut off). Only switch to the
      // next (usually more robotic) voice if this one keeps failing.
      // Each failed line counts once (no instant retry with the same voice, which would
      // fail again and use up all the chances in one go).
      const n = (failures.get(v.voiceURI) || 0) + 1;
      failures.set(v.voiceURI, n);
      if (n >= GIVE_UP_AFTER) {
        broken.set(v.voiceURI, performance.now());
        failures.delete(v.voiceURI);
        speak(text, { useVoice, gender, pitch, rate }); // say it with the next voice
      }
    }
  };
  setTimeout(() => {
    if (id === latest && !synth.speaking) diag({ v, event: `nothing yet after ${ms()}ms` });
  }, 4000);

  // After a cancel, Android needs a moment before it accepts a new line.
  if (busy) setTimeout(() => synth.speak(u), CANCEL_GAP);
  else synth.speak(u);
  speechUnlocked = true;
  diag({ v, event: 'sent' });
}

// ---------- Dev only: diagnostics label (tap it to test speech straight from your tap) ----------
// Shown only with ?voicedebug in the address (see DEBUG at the top).

function diag({ v = currentVoice(), event }) {
  if (!DEBUG || !synth) return;
  lastEvent = event;
  if (!label) {
    label = document.createElement('div');
    label.style.cssText =
      'position:fixed;left:4px;right:4px;top:4px;font:11px/1.35 sans-serif;color:#fff;background:rgba(0,0,0,.6);padding:4px 6px;border-radius:4px;z-index:9;white-space:pre-wrap';
    label.addEventListener('click', (e) => {
      e.stopPropagation();
      speak('Testing, one, two, three.', { useVoice: false }); // device default voice, inside a real tap
    });
    document.body.appendChild(label);
  }
  const name = v ? `${v.name} [${v.lang}, ${v.localService ? 'on device' : 'online'}]` : 'device default';
  label.textContent =
    `voices: ${synth.getVoices().length} (english ${candidates.length}) | dropped: ${[...broken.keys()].join(', ') || 'none'}\n` +
    `top: ${candidates.slice(0, 4).map((c) => `${c.name} (${score(c)})`).join(' / ')}\n` +
    `using: ${name}\n` +
    `last: ${event} | speaking=${synth.speaking} pending=${synth.pending} paused=${synth.paused}\n` +
    `settings: speech=${settings.speech} sound=${settings.sound} music=${settings.music}
` +
    `audio: ${audioState()} | session: ${navigator.audioSession ? navigator.audioSession.type : 'n/a'}
` +
    `(tap here to test the default voice)`;
}

/** The sound effects' audio state (running / suspended / interrupted), for the label. */
function audioState() {
  const a = audio();
  return a ? a.ctx.state : 'not set up';
}

// Keep the label fresh (audio state changes on taps).
if (DEBUG) setInterval(() => diag({ event: lastEvent }), 1000);
