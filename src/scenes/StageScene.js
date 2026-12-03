import Phaser from 'phaser';
import { stopMusic } from '../fx/music.js';
import { Avatar } from '../avatar/Avatar.js';
import { DEFAULT_LOOK, randomLook, withStarterLook } from '../avatar/look.js';
import { Thrower } from '../throw/Thrower.js';
import { ItemPicker } from '../ui/ItemPicker.js';
import { ITEMS, FREE_PLAY, itemsFor } from '../items/index.js';
import { initSound, sfx } from '../fx/sound.js';
import { StartScreen, started } from '../ui/StartScreen.js';
import { makeButton } from '../ui/Button.js';
import { showAd, SKIP_LABEL } from '../ads/ads.js';
import { HealthBar } from '../ui/HealthBar.js';
import { TimerBar } from '../ui/TimerBar.js';
import { EndScreen } from '../ui/EndScreen.js';
import { getBest, saveScore } from '../save/best.js';
import { drawRoom, roomFor, FLOOR_Y } from './rooms.js';
import { Behavior } from '../avatar/Behavior.js';
import { markBeaten, isBeaten } from '../save/progress.js';
import { pathStates, nextPerson, lookFor } from '../paths/progress.js';
import { difficultyAt, BOSS } from '../paths/difficulty.js';

const PERSON_SCALE = 0.75; // size of the person on the stage
const HITS_TO_KO = 10; // Free play: each hit takes 10% of his health (Paths mode: see paths/difficulty.js)

// Timed rounds: knock them out before the clock runs out, or they're back to full health.
const TIME_ATTACK_SECONDS = 60; // TIME ATTACK round length (GT)
const LEVELS = [
  { label: 'EASY', seconds: 30, color: 0x4cc35a },
  { label: 'MEDIUM', seconds: 20, color: 0xffd34d },
  { label: 'HARD', seconds: 10, color: 0xd33a2c },
];
const LEVEL_KEY = 'disrespect.difficulty';

// The room where the avatar stands and gets hit.
export class StageScene extends Phaser.Scene {
  constructor() {
    super('Stage');
  }

  create(data = {}) {
    const { width, height } = this.scale;
    initSound(this);
    stopMusic(); // no music while throwing

    const devRandom = import.meta.env.DEV && location.search.includes('random');
    let look = data.look || (devRandom ? randomLook() : { ...DEFAULT_LOOK });
    // Dev only: &room=office|classroom|home|yard|cafe|shop shows that room.
    const devRoom = import.meta.env.DEV && new URLSearchParams(location.search).get('room');
    if (devRoom && !data.id) look = { ...look, room: devRoom };
    // Dev only: &who=teacher:female shows that type (with its starter look).
    const devWho = import.meta.env.DEV && new URLSearchParams(location.search).get('who');
    if (devWho && !data.id) look = withStarterLook(look, ...devWho.split(':'));

    // Paths mode: who this is on the road, and how hard they are.
    this.paths = data.paths; // { id } when playing Paths mode
    this.rage = !this.paths; // RAGE ROOM: no timer, no K.O., a hit counter instead of health (GT)
    this.backTo = data.from || 'Gallery'; // the RAGE ROOM tab they came from
    this.timeAttack = !!data.timeAttack; // TIME ATTACK: like the Rage Room, but 60 s and a best score
    this.bestKey = data.bestKey || 'mine:' + data.id;
    this.over = false;
    this.stop = null;
    if (this.paths) {
      const stops = pathStates().flat();
      const k = stops.findIndex((st) => st.id === this.paths.id);
      this.stop = stops[k];
      this.diff = { ...difficultyAt(Math.max(k, 0), stops.length), ...this.stop?.person.tuning }; // person.tuning: own numbers (YOU)
    }
    this.boss = !!this.stop?.boss;
    this.final = !!this.stop?.person.final; // YOU, the final boss
    this.heals = this.final ? [0.45, 0.75] : []; // SELF-CARE at these shares of the health bar gone
    this.hitsToKo = this.diff ? this.diff.hits : HITS_TO_KO;

    // The room (by their type, or the one picked in the editor).
    this.floorY = FLOOR_Y;
    const floorY = this.floorY;
    drawRoom(this, roomFor(look));


    this.avatar = new Avatar(this, width / 2, floorY + 30, look);
    this.avatar.setBaseScale(PERSON_SCALE * (this.boss ? BOSS.size : 1));
    // The throwables: the path's own 5 in Paths mode, all of them in Free play.
    // (A path whose items aren't built yet uses Free play's for now.)
    let items = this.stop ? itemsFor(this.stop.path.items || []) : [];
    if (items.length < 3) items = itemsFor(FREE_PLAY);
    this.items = items;
    const start = Math.floor(items.length / 2); // the item row starts on its middle item
    this.thrower = new Thrower(this, this.avatar, items[start]);
    this.picker = new ItemPicker(this, items, 1228, (item) => this.thrower.setItem(item), start);
    this.thrower.ignoreBelow = this.picker.top; // sliding the item row never throws

    // Bring them to life: walking, fiddling, signature moves, fighting back.
    // Dev tests (autothrow) keep them still and fair unless &alive or &fight=dodge|block|catch is given.
    const devTest = import.meta.env.DEV && location.search.includes('autothrow');
    const devParams = new URLSearchParams(location.search);
    const devFight = import.meta.env.DEV && devParams.get('fight');
    const alive = !devTest || devParams.has('alive');
    const tuning = this.diff && { ...this.diff }; // Paths mode: walk and fight-back numbers for this person
    this.behavior = new Behavior(this, this.avatar, this.thrower, { alive, fight: devFight || alive, tuning });
    this.thrower.fight = this.behavior;
    if (import.meta.env.DEV && devParams.has('sig')) this.behavior.nextSignature = this.time.now + 600; // dev: signature move now

    // Health: every hit takes a share. At zero he is knocked out.
    this.hits = 0;
    // A scene restart (TRY AGAIN, PLAY AGAIN) keeps old values: clear the end-of-fight flags.
    this.lost = false;
    this.angry = false;
    this.roundLeft = null;
    this.healthBar = new HealthBar(this, width / 2, 150, 'HEALTH');
    this.events.on('hit', () => this.onHit());
    // Scene events outlive a restart: remove this listener when leaving, or hits would count twice.
    this.events.once('shutdown', () => this.events.off('hit'));

    // The round clock: starts on the first throw. Pick the difficulty with the button at the top.
    this.level = Number(localStorage.getItem(LEVEL_KEY)) || 0;
    if (!LEVELS[this.level]) this.level = 0;
    if (import.meta.env.DEV && new URLSearchParams(location.search).has('level')) this.level = Number(new URLSearchParams(location.search).get('level')) || 0; // dev: &level=0|1|2
    this.timerBar = new TimerBar(this, width / 2, 205);
    this.roundLeft = null; // ms left in this round; null = waiting for the first throw
    this.showClock();
    if (this.paths) this.makePathLabel();
    // Paths: SKIP this person (testing now; later "watch an ad to skip", see src/ads/ads.js).
    if (this.paths && !isBeaten(this.paths.id)) { // not for replays of someone already beaten
      this.skipButton = makeButton(this, 640, 58, 140, 64, SKIP_LABEL, () => this.skip(), { color: 0xffd34d, textColor: '#2b2b35', fontSize: 22 })
        .setDepth(30);
    }
    if (this.rage) this.makeRageBar();
    this.events.on('throw', () => this.startRound());
    if (import.meta.env.DEV) window.__stage = this; // for automated tests
    this.events.once('shutdown', () => this.events.off('throw'));

    // Dev only: &speed=N runs the game N times faster (keeps automated tests short).
    const speed = import.meta.env.DEV && Number(new URLSearchParams(location.search).get('speed'));
    if (speed) {
      this.time.timeScale = speed;
      this.tweens.timeScale = speed;
    }
    // Back to the paths map or the gallery (above the K.O. screen too).
    makeButton(this, 62, 58, 92, 76, '<', () => this.scene.start(this.paths ? 'Paths' : this.backTo), { color: 0xffffff, textColor: '#2b2b35', fontSize: 44 })
      .setDepth(30);
    this.personId = data.id;

    if (devTest && !data.again) this.devAutoThrow();
    else if (this.boss) this.bossIntro();
    else if (started || data.again) this.time.delayedCall(400, () => this.avatar.say('greet')); // speech is already unlocked
    else {
      // Opened directly (dev): ask for the unlocking tap here.
      this.thrower.enabled = false;
      new StartScreen(() => {
        this.avatar.say('greet');
        this.time.delayedCall(50, () => (this.thrower.enabled = true)); // so the tap isn't read as a swipe
      });
    }
  }

  // ---------- RAGE ROOM: no timer, no K.O. ----------

  /** A hit counter instead of the health and time bars, and a RESET button that heals them. */
  makeRageBar() {
    this.healthBar.c.setVisible(false);
    if (this.timeAttack) this.timerBar.c.y = 150; // the clock goes where health was
    else this.timerBar.c.setVisible(false);
    this.hitText = this.add.text(360, 58, 'HITS  0', { fontFamily: 'Arial Black, Arial, sans-serif', fontSize: '40px', color: '#2b2b35', stroke: '#ffffff', strokeThickness: 8 })
      .setOrigin(0.5).setDepth(30);
    if (this.timeAttack) {
      this.add.text(660, 58, `BEST\n${getBest(this.bestKey)}`, { fontFamily: 'Arial Black, Arial, sans-serif', fontSize: '24px', color: '#d33a2c', stroke: '#ffffff', strokeThickness: 6, align: 'center' })
        .setOrigin(0.5).setDepth(30);
      return;
    }
    makeButton(this, 640, 58, 140, 64, 'RESET', () => this.rageReset(), { color: 0xffd34d, textColor: '#2b2b35', fontSize: 24 }).setDepth(30);
  }

  /** Every hit counts and batters them more (fully battered after 18 hits), but they never go down. */
  rageHit() {
    if (this.over) return; // TIME ATTACK: time is up
    this.hits++;
    this.hitText.setText(`HITS  ${this.hits}`);
    this.tweens.add({ targets: this.hitText, scale: 1.25, duration: 90, yoyo: true });
    this.avatar.setDamage(Math.min(9, Math.ceil(this.hits / 2))); // 10 would be the K.O. look
  }

  /** RESET: healed, counter back to 0. */
  rageReset() {
    this.hits = 0;
    this.hitText.setText('HITS  0');
    this.avatar.heal();
    this.avatar.say('fresh');
  }

  /** TIME ATTACK: time is up. Score, best score (per villain), PLAY AGAIN / PICK ANOTHER. */
  timeAttackEnd() {
    if (this.over) return;
    this.over = true;
    this.roundLeft = null;
    this.timerBar.show(0, 0);
    this.thrower.setActive(false);
    this.picker.setVisible(false);
    const before = getBest(this.bestKey);
    const newBest = saveScore(this.bestKey, this.hits);
    this.avatar.say('timeUp');
    const again = () => this.scene.restart({ look: this.avatar.look, id: this.personId, from: this.backTo, timeAttack: true, bestKey: this.bestKey, again: true });
    this.time.delayedCall(700, () => new EndScreen(this, {
      title: `${this.hits} HITS!`,
      subtitle: newBest ? (before ? 'NEW BEST!' : 'FIRST SCORE!') : `BEST: ${before}`,
      confetti: newBest && this.hits > 0,
      buttons: [{ label: 'PLAY AGAIN', onTap: again }, { label: 'PICK ANOTHER', onTap: () => this.scene.start(this.backTo) }],
    }));
  }

  // ---------- Timed rounds ----------

  makeLevelButton() {
    if (this.levelButton) this.levelButton.destroy();
    const lv = LEVELS[this.level];
    this.levelButton = makeButton(this, 360, 58, 230, 70, `${lv.label} ${lv.seconds}s`, () => {
      this.level = (this.level + 1) % LEVELS.length;
      localStorage.setItem(LEVEL_KEY, this.level);
      this.roundLeft = null; // new difficulty: the clock waits for the next throw
      this.showClock();
      // ...and a fresh start: full health, no bruises (not after a knock-out: PLAY AGAIN does that).
      if (this.hits > 0 && this.hits < this.hitsToKo) {
        this.hits = 0;
        this.healthBar.refill();
        this.avatar.heal();
        this.avatar.say('fresh');
      }
      this.makeLevelButton();
    }, { color: lv.color, textColor: '#2b2b35', fontSize: 28 }).setDepth(30);
  }

  /** Paths mode: where you are on the road, instead of the difficulty button. */
  /** Paths: count this person as beaten (after an ad, once ads are on): the normal K.O. and NEXT. */
  skip() {
    if (this.hits >= this.hitsToKo || this.lost) return; // already over
    showAd(() => {
      if (this.hits >= this.hitsToKo || this.lost) return;
      this.skipButton?.setVisible(false);
      this.hits = this.hitsToKo - 1;
      this.onHit(); // the last hit: knocked out, marked beaten, K.O. screen
    });
  }

  makePathLabel() {
    const s = this.stop;
    const text = !s ? 'STORY' : this.final ? 'FINAL BOSS' : this.boss ? `${s.path.name} BOSS` : `${s.path.name}  ${s.i + 1}/${s.path.people.length}`;
    const t = this.add.text(360, 58, text, { fontFamily: 'Arial Black, Arial, sans-serif', fontSize: '32px', color: this.boss ? '#d33a2c' : '#2b2b35', stroke: '#ffffff', strokeThickness: 8 })
      .setOrigin(0.5).setDepth(30);
    if (t.width > 440) t.setScale(440 / t.width);
  }

  /** Seconds for one round. */
  roundSeconds() {
    if (this.timeAttack) return TIME_ATTACK_SECONDS;
    return this.diff ? this.diff.seconds : LEVELS[this.level].seconds;
  }

  startRound() {
    if (this.rage && !this.timeAttack) return; // RAGE ROOM: no clock
    if (this.roundLeft != null || this.over || (!this.rage && this.hits >= this.hitsToKo) || this.lost) return; // already running, he's down, or you lost
    this.roundLeft = this.roundSeconds() * 1000;
  }

  showClock() {
    const total = this.roundSeconds() * 1000;
    const left = this.roundLeft ?? total;
    this.timerBar.show(left / total, left / 1000);
  }

  update(time, delta) {
    if (this.roundLeft == null || this.over || (!this.rage && this.hits >= this.hitsToKo)) return;
    this.roundLeft -= delta * this.time.timeScale;
    if (this.roundLeft <= 0) {
      this.timeUp();
      if (this.over) return; // TIME ATTACK ended: keep the clock at 0
    }
    this.showClock();
  }

  /** Too slow. Free play: they shake it off and are back to full health. Paths mode: you lose. */
  timeUp() {
    if (this.timeAttack) return this.timeAttackEnd();
    if (this.paths) return this.lose();
    this.roundLeft = null;
    this.hits = 0;
    this.healthBar.refill();
    this.avatar.heal();
    this.avatar.say('back');
  }

  onHit() {
    if (this.rage) return this.rageHit();
    if (this.hits >= this.hitsToKo || this.lost) return; // already down, or time ran out
    this.hits++;
    this.healthBar.set(1 - this.hits / this.hitsToKo);
    this.avatar.setDamage(Math.round((this.hits * 10) / this.hitsToKo)); // the battered look goes in 10 steps
    if (this.boss && !this.angry && this.hits >= this.hitsToKo / 2 && this.hits < this.hitsToKo) this.getAngry();
    if (this.diff?.timePerHit && this.roundLeft != null && this.hits < this.hitsToKo) this.addTime(this.diff.timePerHit);
    if (this.heals.length && this.hits >= this.hitsToKo * this.heals[0] && this.hits < this.hitsToKo) {
      this.heals.shift();
      this.time.delayedCall(700, () => this.selfCare());
    }
    if (this.hits < this.hitsToKo) return;
    this.skipButton?.setVisible(false);

    // Knocked out: stop throwing, let the last hit land, then down he goes.
    this.thrower.setActive(false);
    this.picker.setVisible(false);
    this.time.delayedCall(350, () => this.avatar.knockOut());
    this.roundLeft = null;
    if (this.paths) {
      markBeaten(this.paths.id); // the next person unlocks
      this.time.delayedCall(2200, () => this.pathsWin());
      return;
    }
    const again = () => this.scene.restart({ look: this.avatar.look, id: this.personId, again: true });
    this.time.delayedCall(2200, () => new EndScreen(this, { buttons: [{ label: 'PLAY AGAIN', onTap: again }] }));
  }

  // ---------- Paths mode: win, lose, boss ----------

  /** Start a Paths fight with this person (null = everything is done: back to the map). */
  playPerson(s) {
    if (!s) return this.scene.start('Paths');
    this.scene.start('Stage', { look: lookFor(s.path, s.person), paths: { id: s.id } });
  }

  /** Knocked out in Paths mode: on to the next person, or a celebration when a path is done. */
  /** Extra seconds on the clock (YOU: every hit), up to the full round time. A green +2s pops up. */
  addTime(seconds) {
    const total = this.roundSeconds() * 1000;
    this.roundLeft = Math.min(total, this.roundLeft + seconds * 1000);
    this.showClock();
    const t = this.add.text(this.scale.width / 2 + 230, 205, `+${seconds}s`, { fontFamily: 'Arial Black, Arial, sans-serif', fontSize: '34px', color: '#4cc35a', stroke: '#ffffff', strokeThickness: 7 })
      .setOrigin(0.5).setDepth(31);
    this.tweens.add({ targets: t, y: 160, alpha: 0, duration: 900, ease: 'Quad.easeOut', onComplete: () => t.destroy() });
  }

  /** YOU heals: 3 hits back. */
  selfCare() {
    if (this.lost || this.hits >= this.hitsToKo || this.avatar.ko) return;
    this.hits = Math.max(0, this.hits - 3);
    this.healthBar.set(1 - this.hits / this.hitsToKo);
    this.avatar.setDamage(Math.round((this.hits * 10) / this.hitsToKo));
    this.behavior.selfCare();
  }

  pathsWin() {
    // NEXT = the person right after this one on the road (also when replaying someone already
    // beaten), or, if that one is still locked, whoever is up next.
    const stops = pathStates().flat();
    const after = stops[stops.findIndex((st) => st.id === this.paths.id) + 1];
    const next = after && after.state !== 'locked' ? after : nextPerson();
    const toMap = { label: 'MAP', onTap: () => this.scene.start('Paths') };
    if (!this.boss) {
      new EndScreen(this, { buttons: [{ label: 'NEXT  >', onTap: () => this.playPerson(next) }, toMap] });
      return;
    }
    sfx.cheer();
    new EndScreen(this, {
      title: this.final ? 'YOU BEAT\nYOURSELF!' : next ? `${this.stop.path.name}\nCOMPLETE!` : 'STORY\nCOMPLETE!',
      subtitle: this.final ? 'Inner peace unlocked!' : next ? 'Everyone here is beaten!' : 'You beat everyone!',
      confetti: true,
      buttons: next && next.p !== this.stop.p
        ? [{ label: `ON TO ${next.path.name}`, onTap: () => this.playPerson(next) }, toMap]
        : [{ label: 'MAP', onTap: () => this.scene.start('Paths') }],
    });
  }

  /** Paths mode: the clock ran out. They laugh at you; try again. */
  lose() {
    this.lost = true;
    this.skipButton?.setVisible(false);
    this.roundLeft = null;
    this.timerBar.show(0, 0);
    this.thrower.setActive(false);
    this.picker.setVisible(false);
    this.behavior.stopWalk();
    this.behavior.alive = false;
    this.avatar.say('timeUp');
    this.time.delayedCall(900, () => this.behavior.taunt());
    const again = () => this.scene.restart({ look: this.avatar.look, paths: this.paths, again: true });
    this.time.delayedCall(1600, () =>
      new EndScreen(this, {
        title: "TIME'S UP!",
        titleColor: '#ff6b5e',
        buttonsAt: 0.74, // low, so you can still see them laughing at you
        buttons: [{ label: 'TRY AGAIN', onTap: again }, { label: 'MAP', onTap: () => this.scene.start('Paths') }],
      }),
    );
  }

  /** Boss fights start with a banner. */
  bossIntro() {
    const { width, height } = this.scale;
    const c = this.add.container(width / 2, height * 0.42).setDepth(25).setScale(0).setAngle(-6);
    const big = this.add.text(0, 0, this.final ? 'FINAL BOSS!' : 'BOSS FIGHT!', { fontFamily: 'Arial Black, Arial, sans-serif', fontSize: '92px', color: '#ffd34d', stroke: '#2b2b35', strokeThickness: 14 }).setOrigin(0.5);
    const who = this.add.text(0, 86, this.avatar.look.name, { fontFamily: 'Arial Black, Arial, sans-serif', fontSize: '48px', color: '#ffffff', stroke: '#2b2b35', strokeThickness: 10 }).setOrigin(0.5);
    c.add([big, who]);
    this.tweens.add({ targets: c, scale: 1, duration: 450, ease: 'Back.easeOut' });
    this.tweens.add({ targets: c, scale: 0, alpha: 0, delay: 1800, duration: 300, onComplete: () => c.destroy() });
    this.time.delayedCall(500, () => this.avatar.say('bossIntro'));
  }

  /** Boss at half health: angry! Faster, and fights back more. */
  getAngry() {
    this.angry = true;
    const t = this.behavior.tuning;
    if (t) {
      t.walkSpeed *= BOSS.angryWalkSpeed;
      t.walkEvery *= BOSS.angryWalkEvery;
      t.fightChance = Math.min(0.9, t.fightChance + BOSS.angryFightChance);
      this.behavior.nextWalk = this.time.now + 1500;
    }
    this.time.delayedCall(700, () => {
      if (this.avatar.ko) return;
      this.avatar.say('angry');
      const head = this.avatar.head.getWorldTransformMatrix().transformPoint(0, -260);
      const txt = this.add.text(head.x, head.y, 'ANGRY!', { fontFamily: 'Arial Black, Arial, sans-serif', fontSize: '64px', color: '#d33a2c', stroke: '#ffffff', strokeThickness: 10 })
        .setOrigin(0.5).setDepth(15).setScale(0);
      this.tweens.add({ targets: txt, scale: 1, duration: 250, ease: 'Back.easeOut' });
      this.tweens.add({ targets: txt, y: txt.y - 60, alpha: 0, delay: 1300, duration: 400, onComplete: () => txt.destroy() });
      this.tweens.add({ targets: this.avatar, x: this.avatar.x + 10, duration: 50, yoyo: true, repeat: 5 });
      // A red glow around them while they're angry.
      this.cameras.main.flash(250, 211, 58, 44);
    });
  }

  // Dev only: ?autothrow=eye|head|body|miss[&item=<key from items/index.js, e.g. plane|slipper|remote|toiletPaper>][&hits=N]
  // picks the item and throws once at that spot after 1 second.
  devAutoThrow() {
    const params = new URLSearchParams(location.search);
    const target = params.get('autothrow');
    if (!target) return;
    const index = Math.max(0, this.items.indexOf(ITEMS[params.get('item')]));
    // &hits=N starts him already that battered (to check damage stages quickly).
    const pre = Number(params.get('hits')) || 0;
    for (let i = 0; i < pre; i++) this.onHit();
    this.picker.select(index);
    this.thrower.setItem(this.items[index]);
    this.time.delayedCall(1000, () => {
      const head = this.avatar.head.getWorldTransformMatrix();
      const e = this.avatar.eyes[0];
      const points = {
        eye: head.transformPoint(e.x, e.y),
        head: head.transformPoint(40, -120),
        body: this.avatar.upper.getWorldTransformMatrix().transformPoint(60, -120),
        miss: { x: 650, y: 400 },
      };
      const p = points[target];
      if (p) this.thrower.throwAt(p.x, p.y);
    });
  }
}
