import Phaser from 'phaser';
import { Avatar } from '../avatar/Avatar.js';
import { DEFAULT_LOOK, randomLook, withStarterLook } from '../avatar/look.js';
import { Thrower } from '../throw/Thrower.js';
import { ItemPicker } from '../ui/ItemPicker.js';
import { paperPlane } from '../items/paperPlane.js';
import { waterBalloon } from '../items/waterBalloon.js';
import { bananaPeel } from '../items/bananaPeel.js';
import { creamPie } from '../items/creamPie.js';
import { tomato } from '../items/tomato.js';
import { rubberChicken } from '../items/rubberChicken.js';
import { pillow } from '../items/pillow.js';
import { initSound } from '../fx/sound.js';
import { StartScreen, started } from '../ui/StartScreen.js';
import { makeButton } from '../ui/Button.js';
import { HealthBar } from '../ui/HealthBar.js';
import { TimerBar } from '../ui/TimerBar.js';
import { EndScreen } from '../ui/EndScreen.js';
import { drawRoom, roomFor, FLOOR_Y } from './rooms.js';
import { Behavior } from '../avatar/Behavior.js';

const ITEMS = [paperPlane, waterBalloon, bananaPeel, creamPie, tomato, rubberChicken, pillow];
const START_ITEM = Math.floor(ITEMS.length / 2); // the carousel starts on its middle item (the cream pie)
const PERSON_SCALE = 0.75; // size of the person on the stage
const HITS_TO_KO = 10; // each hit takes 10% of his health

// Timed rounds: knock them out before the clock runs out, or they're back to full health.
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

    const devRandom = import.meta.env.DEV && location.search.includes('random');
    let look = data.look || (devRandom ? randomLook() : { ...DEFAULT_LOOK });
    // Dev only: &room=office|classroom|home|yard|cafe|shop shows that room.
    const devRoom = import.meta.env.DEV && new URLSearchParams(location.search).get('room');
    if (devRoom && !data.id) look = { ...look, room: devRoom };
    // Dev only: &who=teacher:female shows that type (with its starter look).
    const devWho = import.meta.env.DEV && new URLSearchParams(location.search).get('who');
    if (devWho && !data.id) look = withStarterLook(look, ...devWho.split(':'));

    // The room (by their type, or the one picked in the editor).
    this.floorY = FLOOR_Y;
    const floorY = this.floorY;
    drawRoom(this, roomFor(look));


    this.avatar = new Avatar(this, width / 2, floorY + 30, look);
    this.avatar.setBaseScale(PERSON_SCALE);
    this.thrower = new Thrower(this, this.avatar, ITEMS[START_ITEM]);
    this.picker = new ItemPicker(this, ITEMS, 1228, (item) => this.thrower.setItem(item), START_ITEM);
    this.thrower.ignoreBelow = this.picker.top; // sliding the item row never throws

    // Bring them to life: walking, fiddling, signature moves, fighting back.
    // Dev tests (autothrow) keep them still and fair unless &alive or &fight=dodge|block|catch is given.
    const devTest = import.meta.env.DEV && location.search.includes('autothrow');
    const devParams = new URLSearchParams(location.search);
    const devFight = import.meta.env.DEV && devParams.get('fight');
    const alive = !devTest || devParams.has('alive');
    this.behavior = new Behavior(this, this.avatar, this.thrower, { alive, fight: devFight || alive });
    this.thrower.fight = this.behavior;
    if (import.meta.env.DEV && devParams.has('sig')) this.behavior.nextSignature = this.time.now + 600; // dev: signature move now

    // Health: every hit takes 10%. At zero he is knocked out.
    this.hits = 0;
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
    this.makeLevelButton();
    this.events.on('throw', () => this.startRound());
    if (import.meta.env.DEV) window.__stage = this; // for automated tests
    this.events.once('shutdown', () => this.events.off('throw'));

    // Dev only: &speed=N runs the game N times faster (keeps automated tests short).
    const speed = import.meta.env.DEV && Number(new URLSearchParams(location.search).get('speed'));
    if (speed) {
      this.time.timeScale = speed;
      this.tweens.timeScale = speed;
    }
    // Back to the gallery (above the K.O. screen too).
    makeButton(this, 62, 58, 92, 76, '<', () => this.scene.start('Gallery'), { color: 0xffffff, textColor: '#2b2b35', fontSize: 44 })
      .setDepth(30);
    // Edit the person you're throwing at.
    this.personId = data.id;
    if (this.personId)
      makeButton(this, 640, 58, 140, 76, 'EDIT', () => this.scene.start('Creator', { id: this.personId, look: this.avatar.look }), {
        color: 0xffd34d, textColor: '#2b2b35', fontSize: 30,
      }).setDepth(30);

    if (devTest && !data.again) this.devAutoThrow();
    else if (started || data.again)this.time.delayedCall(400, () => this.avatar.say('greet')); // speech is already unlocked
    else {
      // Opened directly (dev): ask for the unlocking tap here.
      this.thrower.enabled = false;
      new StartScreen(() => {
        this.avatar.say('greet');
        this.time.delayedCall(50, () => (this.thrower.enabled = true)); // so the tap isn't read as a swipe
      });
    }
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
      if (this.hits > 0 && this.hits < HITS_TO_KO) {
        this.hits = 0;
        this.healthBar.refill();
        this.avatar.heal();
        this.avatar.say('fresh');
      }
      this.makeLevelButton();
    }, { color: lv.color, textColor: '#2b2b35', fontSize: 28 }).setDepth(30);
  }

  startRound() {
    if (this.roundLeft != null || this.hits >= HITS_TO_KO) return; // already running, or he's down
    this.roundLeft = LEVELS[this.level].seconds * 1000;
  }

  showClock() {
    const total = LEVELS[this.level].seconds * 1000;
    const left = this.roundLeft ?? total;
    this.timerBar.show(left / total, left / 1000);
  }

  update(time, delta) {
    if (this.roundLeft == null || this.hits >= HITS_TO_KO) return;
    this.roundLeft -= delta * this.time.timeScale;
    if (this.roundLeft <= 0) this.timeUp();
    this.showClock();
  }

  /** Too slow: they shake it off and are back to full health. */
  timeUp() {
    this.roundLeft = null;
    this.hits = 0;
    this.healthBar.refill();
    this.avatar.heal();
    this.avatar.say('back');
  }

  onHit() {
    if (this.hits >= HITS_TO_KO) return; // already down
    this.hits++;
    this.healthBar.set(1 - this.hits / HITS_TO_KO);
    this.avatar.setDamage(this.hits);
    if (this.hits < HITS_TO_KO) return;

    // Knocked out: stop throwing, let the last hit land, then down he goes.
    this.thrower.setActive(false);
    this.picker.setVisible(false);
    this.time.delayedCall(350, () => this.avatar.knockOut());
    this.time.delayedCall(2200, () => new EndScreen(this, () => this.scene.restart({ look: this.avatar.look, id: this.personId, again: true })));
  }

  // Dev only: ?autothrow=eye|head|body|miss[&item=plane|balloon|banana][&hits=N]
  // picks the item and throws once at that spot after 1 second.
  devAutoThrow() {
    const params = new URLSearchParams(location.search);
    const target = params.get('autothrow');
    if (!target) return;
    const index = { plane: 0, balloon: 1, banana: 2, pie: 3, tomato: 4, chicken: 5, pillow: 6 }[params.get('item')] ?? 0;
    // &hits=N starts him already that battered (to check damage stages quickly).
    const pre = Number(params.get('hits')) || 0;
    for (let i = 0; i < pre; i++) this.onHit();
    this.picker.select(index);
    this.thrower.setItem(ITEMS[index]);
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
