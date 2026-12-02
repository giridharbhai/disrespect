# Disrespect – project brief

## The game
A mobile stress-relief game. You create a cartoon avatar of someone who annoys you
(boss, teacher, anyone), give it a name label, and throw things at it.
It reacts in funny, satisfying ways.

## Main rule
Keep the main thing the main thing: make a person, throw stuff, it feels good.
Every new idea goes on the "Later" list unless it makes throwing more fun.

## Version 1 scope
- One avatar with simple customisation and a name label
- Three throwables (first ideas: paper plane, water balloon, banana peel)
- Throwing by touch
- Strong reactions: animation and sound
- Avatars saved on the device. No server, no accounts.

## Not in version 1 (Later list)
Leaderboard, points, combos (fast hit streaks), bigger hits (slow-mo / shake),
sharing, shop, accounts,
photo uploads (never real photos: cartoon only).

## Tech
- HTML5 game using Phaser
- Wrapped as an Android app with Capacitor
- Must stay portable to iOS later: no Android-only features
- Testing: desktop browser and the Android Studio emulator
- No Play Store release planned yet
- Setup: Phaser 4 + Vite. `npm run dev` serves at http://localhost:5173
  (`--host`, so a phone on the same Wi-Fi can open it too).
  Code: `src/main.js` (game config, 720x1280 portrait, FIT scaling),
  `src/scenes/` (one file per scene).
- Dev test shortcut: `?autothrow=eye|head|body|miss&item=plane|balloon|banana&hits=N&speed=N`
  throws once automatically (dev server only); `hits` pre-damages him, `speed` runs
  the game faster. `window.__playAgainReady` is set (dev only) when PLAY AGAIN is tappable.
  These skip the gallery and go straight to the stage; `?random` does too, with a random look. Throw feel is tuned by the constants at the top of
  `src/throw/Thrower.js`.

## How we work
- GT directs and makes all design decisions. GT writes no code.
- Claude writes all code, runs all commands, and fixes its own errors.
- Explain things in short, simple steps. No long theory.
- Build in small steps. After each step, tell GT exactly how to test it.
- Before building, ask GT the open questions below, one at a time.

## Open questions (ask GT first)
1. Avatar style: cute cartoon, ugly-funny caricature, or other?
2. What can be customised on the avatar?
3. Which three throwables, and what does each do on hit?
4. Throw control: swipe, tap, or drag and release?
5. Reactions: wet, dizzy, angry, slipping? Does the avatar talk?
6. Feel: sounds, screen shake, slow motion on big hits?
7. Endless play, or rounds with an end?

## Decisions
(Claude adds GT's answers here.)
1. Avatar style: ugly-funny caricature (big head, exaggerated goofy features).
2. Customisation: face parts (eyes, nose, mouth, brows), hair (style, colour, bald),
   skin & body (tone, head size, body shape), outfit & extras (shirt/tie colour,
   glasses, moustache, hat). A few options each, plus the name label.
3. Throwables: paper plane, water balloon, banana peel. (Cream pie → Later list.)
   Picked with three round buttons at the bottom of the screen.
4. Throw control: swipe / flick. Swipe direction and speed set the throw.
5. Reactions: item-specific. Paper plane pokes the eye, water balloon soaks it
   (dripping, flat hair), banana peel makes it slip and fall.
   As built: plane sticks in the eye; balloon on head = wet flat hair over one eye
   + drips, on body = wet shirt, miss = wall stain; banana on head = hat, then
   drops to his feet and he slips (lands on his butt, dizzy stars, gets up).
   Talking: short speech bubbles ("Hey!", "My hair!!", "Not again..."), and he also
   says each line out loud (device text-to-speech; GT changed this from "no voice").
   Lines live in `src/avatar/lines.js`, voice knobs in `src/fx/voice.js`.
   Step 8 must add a Capacitor text-to-speech plugin: app web views lack the Web Speech API.
   Voice: best-scored English voice (male preferred; GT keeps the male one on phone).
   Phone Chrome speech can jam (fully close Chrome to clear it); `?voicedebug` shows a
   diagnostics label (tap it to test). Code always cancels with a gap before speaking.
   Phone Chrome only allows speech after an AUDIBLE line spoken inside a real tap
   (silent warm-up doesn't count): the "Tap to start" screen's greeting does this,
   inside a DOM click handler (`src/ui/StartScreen.js`). Keep that for any new start flow.
   The start screen is an HTML element, not part of the canvas: Phaser blocks "click"
   on its canvas for touches, so a canvas click listener never fires on phones.
   Test phone taps with the touch-emulation test (`tapstart`), not just mouse clicks.
6. Feel: sound effects only (whoosh on throw, a hit sound per item).
   No screen shake, slow-mo or vibration in version 1.
   (This replaces "screen shake" in the Version 1 scope above.)
7. Play: until "defeated". Each hit leaves the avatar more battered, until it
   finally collapses or gives up. Then you can play again.
   Step 6 details (GT): 10 hits to KO, health bar at the top (-10% per hit),
   PLAY AGAIN button. Defeat = knocked out (falls flat, X eyes, tongue out, stars,
   sad trombone). Battered look, all four: bruises & bumps, bandages, messy clothes,
   smug -> worried -> scared face. Order editable in `src/avatar/damage.js`.
8. Step 7 (GT): up to 6 saved avatars; opens on a gallery (cards, + NEW, EDIT button on each card and on the stage,
   < back button on the stage); the creator works by tapping a part of the avatar to cycle
   it, with a panel of < > rows and colour dots for that part (+ RANDOM, SAVE, DELETE).
   Tap the name tag to rename. Choices live in `src/avatar/look.js` (CHOICES), drawings in
   `src/avatar/parts.js`, part-to-panel mapping in `src/scenes/CreatorScene.js` (PARTS).
   Saved in localStorage (`src/save/avatars.js`); first launch has the default BOSS.
   "Tap to start" (speech unlock) is now on the gallery.
9. Voice packs (GT, moved up from the Later list): each avatar has a gender (male/female:
   picks the voice and words like Mom/Dad) and a type: parent, sibling, grandparent, boss,
   teacher, colleague, customer, friend, neighbor, ex, Karen/Kevin. Each type has its own lines and
   small pitch/speed changes (`src/avatar/lines.js`, PACKS; `{male|female}` word swaps) and
   a starter look applied when you pick it (`src/avatar/look.js`, STARTERS). Set by tapping
   the name tag in the creator: ONE "Who" list with the gender built in (Dad, Mom,
   Boss (man), Boss (woman)...) so voice and type always match; plus RENAME / HEAR.
   Sticker reads I AM YOUR MOM / I AM THE CUSTOMER / I AM KAREN; typed names: I AM DAVE. Female voices: known names
   only; if the device has none, its default voice is used (usually female on phones).
## Plan: round 2 (GT, 2026-12-02): A-E all built (2026-12-02)
Item carousel starts on the middle item (pie). Rooms: `src/scenes/rooms.js`. Walking, props,
signature moves and fight back: `src/avatar/Behavior.js` (props drawn in `src/avatar/props.js`).
Voice text is cleaned before speaking so words aren't spelled out (`forSpeech` in `src/fx/voice.js`).
Timed rounds (GT, 2026-12-02): EASY 30s / MEDIUM 20s / HARD 10s, button at the top of the stage
(tap to change, remembered). Clock starts on the first throw. Time up = full health, damage gone,
"I'm back!" (line key `back`); next throw starts a new clock. Code: StageScene (LEVELS), `src/ui/TimerBar.js`.
Dev: `&level=0|1|2`, `window.__stage.timeUp()`.
TO FIX LATER (GT, 2026-12-02): voice still sounds robotic on iPhone Chrome (Apple engine, "Samantha").
Done so far: normal pitch/speed on Apple, novelty voices avoided, good Apple voices preferred,
a voice is only dropped after 3 failed lines (retried after 1 min). PC Chrome is fine (Google UK English Male).
`?voicedebug` label shows top-ranked and dropped voices.
More dev params: `&item=pie|tomato|chicken|pillow`, `&room=office|classroom|home|yard|cafe|shop`,
`&who=teacher:female`, `&alive` (walk/signature in autothrow tests), `&sig` (signature move now),
`&fight=dodge|block|catch` (every throw). Headless test browser is slow: use `&speed=3`.
A. Swipeable item row (slide to see all 7), then new items one at a time:
   cream pie (face covered, eyes blink through, wipes it off; body = cream on shirt),
   tomato (red splat + seeds + drips; wall stain on a miss),
   rubber chicken (SQUAWK, bonk, lump, a feather or two),
   pillow (POOF, feathers float down, feathers stuck in hair, sneeze).
B. Rooms, chosen by type (office/shop, classroom, living room/kitchen, front yard,
   cafe), changeable in the editor.
C. Moving targets: busy with a type-matched thing (phone, coffee, reading) and
   wandering left/right now and then.
D. Signature moves, one per type: Boss checks watch / "You're fired!"; Mom/Dad wag finger;
   sibling tongue out / "MOOOM!"; grandparent's false teeth fly out; teacher hands a
   DETENTION slip; colleague hides behind a mug; customer waves a receipt "REFUND!";
   friend asks for money with puppy eyes; neighbor shakes fist with a hose; ex checks
   phone / blows a kiss; Karen/Kevin "I'm calling your manager!" on the phone.
E. Fight back: dodge, catch & throw back (screen splat you swipe away), block with a
   type-matched object, taunt. Rare when smug (~1 in 8 throws), more when angry (~1 in 4).
Then step 8 (Android app).
