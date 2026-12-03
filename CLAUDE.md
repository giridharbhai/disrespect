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
TO FIX LATER (GT, 2026-12-03): the swipe still feels wrong on the phone (up-left throws sometimes went straight;
also lag in Mayhem). Tried: direction from the whole swipe: GT said it made everything worse, so it was UNDONE (Thrower.handleSwipe
is back to the original last-120ms flick). Mayhem pre-draws 6 targets (POOL_SIZE). Investigate on the phone with GT.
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

## Where we are (2026-12-02) - read this first when continuing
- Everything above is built, committed and pushed; live at https://giridharbhai.github.io/disrespect/
  (GitHub Pages rebuilds on every push to main).
- Recent GT tweaks: item carousel (centre item chosen, starts on the pie, no arrows); person on the
  stage at 3/4 size (`PERSON_SCALE` in StageScene); no "Swipe up to throw" hint; no EDIT button on
  the stage (edit from the gallery card); room wall decorations kept below the health/timer bars.
- Git rule: work locally; commit and push only when GT says "commit and push".
- Next, GT to choose:
  1. Fix the robotic iPhone voice (see TO FIX LATER above).
  2. Step 8: Android app with Capacitor + a text-to-speech plugin.
  3. More ideas offered (not decided): combos, bullseye target, room objects you can hit,
     charge throw, more items (water gun, egg, snowball...), unlockable items, victory photo.

## Plan: round 3 - Paths mode (renamed STORY for players, GT 2026-12-03: it's one road. Code and files
## still say "paths"; player text says STORY, "HOME COMPLETE!", "STORY COMPLETE!") (GT, 2026-12-03) - STILL BEING REFINED, nothing built yet
Two modes on the first screen: PATHS (new) and FREE PLAY (today's game: gallery + creator).
No collection book. 5 paths, in this order; beat all 5 people on a path to unlock the next.
Each path has 5 people, easiest first, each harder than the last.
The list must be ONE simple editable list (add / remove / rename / reorder people and paths easily).
NEW PEOPLE (GT, 2026-12-03, BUILT): 6 per chapter now (31 with YOU). Added: GRANDMA (after Dad; parlor room; plate of
spaghetti "EAT! EAT!"), MAILMAN (Neighborhood 1st; street; letter in a puddle "NOT MY PROBLEM!"), PE COACH (School 4th;
gym; whistle "DROP AND GIVE ME 20!"), SECURITY (sticker I AM CAMPUS SECURITY; University 1st; parking lot; TICKET! slips),
IT GUY (Work 2nd; server room; screen goes black "REBOOTING..."). Types grandma/mailman/coach/security/it; new sfx whistle.
- HOME: Sister, Brother, Mom, Dad, Grandpa
- NEIGHBORHOOD: Best friend, Delivery guy, Landlord, Noisy neighbor, HOA Karen
- SCHOOL: Lunch lady, English teacher, Math teacher, Principal, Bully
- UNIVERSITY: Roommate, Crush, Crush's best friend, Librarian, Professor
- WORK: Colleague, Manager, HR, CEO, Customer
Angry dog replaced by NOISY NEIGHBOR (GT, 2026-12-03): new type `noisy` (lines.js pack, boombox prop, BASS
speaker shield, signature = boombox up + music notes + beat + head-banging; also in Free play's Who list).
Harder = all four: moves more & faster, fights back more, less time, more hits to KO
(all numbers in one tuning table). Difficulty keeps rising across paths (one long climb).
Time up = you lose: they mock you, TRY AGAIN the same person (unlimited, no penalty).
Person 5 = BOSS fight: "BOSS" intro banner, a bit bigger, angry at half health (shouts,
fastest moves, most fight-back); beating them = path complete celebration, next path unlocks.
Items: each path has its OWN 5 items, never repeated across paths (25 total).
DRAFT list (GT still to confirm): HOME pillow, rubber chicken, slipper, TV remote, toilet roll;
NEIGHBORHOOD water balloon, tomato, egg, rolled newspaper, mud ball; SCHOOL paper plane,
chalk eraser, jelly cup, dodgeball, textbook; UNIVERSITY cream pie, pizza slice, instant
noodles, frisbee, crumpled essay; WORK stapler, laptop (GT), coffee cup, sticky notes, banana peel.
Build one path at a time, starting with Home.
Start menu (GT): title + battered face, two big buttons PATHS (shows progress) and FREE PLAY
(make your own: today's gallery). First tap on either = the speech unlock (replaces "Tap to start";
must stay a DOM click handler, see decision 5). Small gear button: Sound on/off, Voice on/off,
Reset progress (asks "Are you sure?").
Paths screen (GT): one scrolling map with a winding road Home -> Work, each person a round face
on the road: beaten = X eyes + tick, next = glowing, locked = grey; tap a face to fight.
Build steps: 1 start menu (BUILT 2026-12-03: `src/scenes/MenuScene.js`, first scene; first tap goes
through `FirstTapLayer` in `src/ui/StartScreen.js`, which speaks and passes the tap to the button
under it; PATHS shows "coming soon"; gallery has a < back to the menu), 2 settings gear
(BUILT 2026-12-03: `src/ui/SettingsPanel.js`, an HTML panel; Speech + Sound effects switches saved
in `src/save/settings.js`, checked in speak() and sfx; turning Speech on speaks inside the tap;
Reset progress clears `src/save/progress.js`). Phone gotcha: Phaser reacts on finger-lift BEFORE
the page "click", so a page layer opened by a game button catches that click: HTML panels ignore
clicks for 400ms after opening, and FirstTapLayer turns game input off while it's up,
3 paths map + saved progress (BUILT 2026-12-03: THE LIST is `src/paths/paths.js` (name, type, gender,
optional tag/room/look per person); map `src/scenes/PathsScene.js` (scrolling winding road, Home at the
bottom; beaten = X eyes + tick, replayable (GT); next = glow + TAP!; locked = padlock); progress saved by
"PATH/NAME" in `src/save/progress.js`, states/looks in `src/paths/progress.js`; a KO in Paths marks
beaten; menu PATHS shows "Home ★★☆☆☆"), 4 path fights (BUILT 2026-12-03: numbers in `src/paths/difficulty.js` (EASIEST for the 1st person,
HARDEST for the last, blended along the whole road: hits 6->12, seconds 30->20, walk speed/frequency,
still-after-hit, fight-back 5%->35%; BOSS size + angry boosts). StageScene in Paths: label "HOME 2/5" /
"HOME BOSS" instead of the EASY button; time up = TIME'S UP (TRY AGAIN / MAP); KO = NEXT / MAP;
boss = BOSS FIGHT! banner, ANGRY! at half health, PATH COMPLETE! + confetti + fanfare (ON TO <next path>).
New lines timeUp/angry/bossIntro in COMMON (lines.js). EndScreen takes { title, buttons, confetti, buttonsAt }.
Dev: `window.__paths` (map), `window.__stage.onHit()/timeUp()`.), 5 path items, one path at a time (HOME BUILT 2026-12-03: slipper (red sole mark on the cheek / dusty
print on clothes), TV remote (batteries + cover fly out), toilet paper (mummy-wraps head or body, torn off
after ~2.6s; miss = streamer on the wall). All items by key in `src/items/index.js` (ITEMS, FREE_PLAY =
Free play's row, now all 10); each path lists its 5 keys in paths.js `items`; unbuilt keys are skipped and
a path with < 3 built items uses Free play's items for now. Dev `&item=` now takes these keys.
NEIGHBORHOOD BUILT 2026-12-03: egg (yolk + runny white on head/shirt, shell bits, yolk drips; miss = yellow
wall stain), newspaper (WHACK, loose pages sway down), mud ball (brown splat, drips; miss = wall splat).
SCHOOL BUILT 2026-12-03: chalk eraser (dust cloud, white smudge, cough), jelly cup (wobbling blob slides
down and plops off), dodgeball (BOING, dizzy stars, red mark, bounces back out), textbook (THUD, lump, lands open).
OWN PEOPLE (GT, 2026-12-03, BUILT): every Paths person has their own type (lines, prop, signature
move, block object, starter look) and a fitting room (shared only where natural). New types are
Paths-only (`paths: true` in lines.js PACKS, hidden from Free play's Who list): sister (selfie),
mom (wooden spoon), dad (dad joke + rimshot), delivery (tosses parcel), landlord (RENT DUE note),
hoa (VIOLATION note), lunchLady (hairnet, mystery meat on a tray), english (essay with red F),
math (POP QUIZ slips), principal (DETENTION), bully (knuckle crack, LUNCH MONEY!), roommate (eats
your noodles), crush (hair flip, "...WHO ARE YOU?"), bff (OMG/LOL/EW), librarian (SHHHHH!),
professor (ON THE EXAM!), manager (buzzwords), hr (WARNING note). Moves: Behavior.js SIGNATURES
(helpers burst() and flyToScreen()), props in props.js, looks in look.js STARTERS. New rooms in
`src/scenes/morerooms.js`, each person's room set in paths.js. Dev: `?autothrow=none&who=hoa:female&alive&sig`.
UNIVERSITY + WORK BUILT 2026-12-03 (all 25 path items done): pizza slice (sticks to face, cheese strings;
grease stain + pepperoni), instant noodles (cup upside down on head, noodle hair, steam), frisbee (BONK, red
line mark, wobbles on the floor), crumpled essay (bounces, unfolds on the floor: red F-), stapler (staples
spray and stick), laptop (shatters, stars, lies on the floor with a blue ":( ERROR" screen), coffee (brown
splash, steam, red cheeks, fans face), sticky notes (TODO/ASAP notes stick all over, flutter off).
Shared helpers in `src/items/common.js`; new sfx shatter, sizzle. All 25 are in Free play too.
FINAL BOSS "YOU" (GT, 2026-12-03): own last chapter FINAL BOSS (paths.js; was ME) with one person YOU (type `you`,
fixed gender-neutral look (GT): messy curly hair, pyjamas, normal brows; room `night` = bedroom at 3 a.m.). Very hard by powers, not just time:
teleports instead of walking, teleport-dodges, MIRROR block bounces your throw back, SELF-CARE heals 3 hits
twice (at 45% / 75%), signature LIGHTS OUT (room dark, teleports) or DOOMSCROLL (notifications on your
screen), both when angry. person.final / person.tuning in paths.js (16 hits, 40s, 40% fight-back, +2s per hit).
Win = "YOU BEAT YOURSELF!" / "Inner peace unlocked!". Items: pillow, egg, dodgeball, pie, laptop.
MENU MUSIC (GT, 2026-12-03): "revenge" only (GT picked it out of 7 tries; the rest deleted), made in code in
`src/fx/music.js` (MELODY, BASS_ROOTS, BPM 84: pulse bass, glass bell, heartbeat, tick; no pads/noise: GT disliked
those). Plays on menu, story map, Free play gallery/creator; stopped in fights. Settings > Music (on by default).
AMERICAN ENGLISH ONLY (GT, 2026-12-03): no Indian or British words in lines or labels (no chappal, maths, mum...):
use American terms (flip-flop, math, mom).
NO "VILLAIN" ON SCREEN (GT, 2026-12-03): players may pick parents/friends. Player text says target/everyone:
tabs STORY TARGETS / CUSTOM TARGETS; menu taglines "get even with everyone", "pick your target or make your own".
Code names like VillainsScene are fine.
RAGE ROOM (GT, 2026-12-03; was FREE PLAY): menu button RAGE ROOM opens the last-used tab (`src/ui/RageTabs.js`):
STORY VILLAINS (`src/scenes/VillainsScene.js`, all 26 Story people, all unlocked, scrolling, grouped by chapter) and
MY VILLAINS (GalleryScene, custom ones + CUSTOMIZE). Stage rage mode (`this.rage` = not Story): no timer, no K.O.,
HITS counter instead of health, fully battered after 18 hits (damage capped at 9), RESET heals. All 25 items.
Other modes agreed (GT, 2026-12-03), not built yet:
- TIME ATTACK (BUILT 2026-12-03, not yet tested in a browser: test browser kept closing): menu pick('time') sets
  pickMode (RageTabs.js); Stage data { timeAttack, bestKey }; scores in `src/save/best.js`. Same picker as Rage Room (STORY VILLAINS / MY VILLAINS tabs, title TIME ATTACK). 60s clock starts on the
  first throw, count hits, no K.O. End: "N HITS!", BEST SCORE PER VILLAIN (saved), PLAY AGAIN / PICK ANOTHER.
- MAYHEM (BUILT 2026-12-03, untested in a browser: `src/scenes/MayhemScene.js`; tuning at its top: LIVES, pace(),
  BACK/FRONT rows + SPOTS; Thrower.pickTarget picks who was hit; best score key 'mayhem'): no picker, starts right away. Random mix of villains (Story + your own) pop up from behind desks/doors/
  windows, stay a moment, duck. Hit before they duck = +1. Duck unhit = escaped: 5 lives (hearts); 5 escapes =
  "THEY GOT AWAY!" + score + best score, PLAY AGAIN. Speeds up as you score (faster, shorter, several at once).
  NO fight-back at all in Mayhem (no block/dodge/catch/throw-back: GT found it unfair).
Menu has all 4 modes as full-width buttons (GT; soonBadge(), comingSoon() pop-up until built).
FIRST TAP (GT, 2026-12-03): TAP TO START was tried, then removed (GT: useless). The menu uses the invisible
FirstTapLayer again: the first tap anywhere says "Revenge time!" (speech unlock), starts sound + music, and presses
the button under the finger (the gear stays silent; the layer comes back after its panel). Menu is silent until then.
IPHONE AUDIO (GT tested 2026-12-03): do NOT set navigator.audioSession to 'playback' (it plays through the
silent switch but then iPhone pauses web audio while speech plays: hit sounds got cut). Normal session:
speech + effects + music together; silent switch mutes all (web speech can't beat the switch anyway).
After each spoken line resumeAudio() (sound.js) asks for the audio back. Don't resume before every effect:
that cut speech off mid-line. `?voicedebug` label also shows settings + audio state.
DEV ONLY (GT, 2026-12-03): on the dev server every locked face on the map can be tapped (to test any
person); the live site / app keep locks.
SKIP button (GT, 2026-12-03): top-right on every Paths fight; counts the person as beaten (normal K.O. +
NEXT). For testing now; later "watch an ad to skip" (GT): all ad code in `src/ads/ads.js` (ADS_ON flag,
showAd(onReward, onCancel) stub to fill with a rewarded-ad plugin in the app).
Fixes 2026-12-03: TRY AGAIN kept the "lost" flag (now reset in StageScene create); "ew" removed from lines
(voices spell it out).
Fix 2026-12-03: K.O. NEXT goes to the person right after this one on the road (not the first unbeaten).
