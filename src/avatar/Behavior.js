import Phaser from 'phaser';
import * as P from './props.js';
import { sfx } from '../fx/sound.js';
import { splash } from '../fx/water.js';
import { screenSplat } from '../fx/screenSplat.js';

// Where they may walk, and how fast.
const MIN_X = 200;
const MAX_X = 520;
const WALK_SPEED = 0.16; // pixels per millisecond
const STILL_AFTER_HIT = 3500; // ms they stand still after being hit (lets reactions like the banana slip finish)

// Fight-back chance per throw that would hit: rare while smug, more once they're battered and angry.
const FIGHT_CHANCE = (hits) => (hits < 3 ? 1 / 8 : hits < 6 ? 1 / 5 : 1 / 4);

// What they fiddle with while waiting, by type.
const BUSY = {
  boss: (s) => P.mug(s, 'BOSS'),
  colleague: (s) => P.mug(s, '', 0x9fd3c7),
  teacher: (s) => P.book(s),
  parent: (s) => P.newspaper(s),
  grandparent: (s) => P.newspaper(s),
  sibling: (s) => P.phone(s),
  friend: (s) => P.phone(s),
  ex: (s) => P.phone(s),
  karen: (s) => P.phone(s),
  customer: (s) => P.shoppingBag(s),
  neighbor: (s) => P.hose(s),
  noisy: (s) => P.boombox(s),
  // Paths mode people
  sister: (s) => P.phone(s),
  mom: (s) => P.woodenSpoon(s),
  dad: (s) => P.wrench(s),
  delivery: (s) => P.parcel(s, 70, 54),
  landlord: (s) => P.keyRing(s),
  hoa: (s) => P.clipboard(s, 'RULES'),
  lunchLady: (s) => P.ladle(s),
  english: (s) => P.redPen(s),
  math: (s) => P.calculator(s),
  principal: (s) => P.mug(s, '#1'),
  bully: (s) => P.basketball(s),
  roommate: (s) => P.noodleCup(s),
  crush: (s) => P.coffeeCup(s),
  bff: (s) => P.phone(s),
  librarian: (s) => P.book(s, 'SHHH', 0x3aa35b),
  professor: (s) => P.pointer(s),
  manager: (s) => P.tablet(s),
  hr: (s) => P.clipboard(s, 'HR'),
  grandma: (s) => P.knitting(s),
  mailman: (s) => P.envelope(s),
  coach: (s) => P.clipboard(s, 'LAPS'),
  security: (s) => P.flashlight(s),
  it: (s) => P.mug(s, '404'),
  you: (s) => P.phone(s),
};

// What they block with, by type.
const SHIELDS = {
  boss: { color: 0x7a4b2b, text: 'TPS' },
  colleague: { color: 0x7a8aa0, text: 'REPORT' },
  teacher: { color: 0xd33a2c, text: 'MATH', w: 180, h: 220 },
  parent: { color: 0xe9e7df, text: 'NEWS', textColor: '#2b2b35' },
  grandparent: { color: 0xe9e7df, text: 'NEWS', textColor: '#2b2b35' },
  sibling: { color: 0x6a8fc7, text: '' }, // a sofa cushion
  friend: { color: 0xf0c040, text: 'PIZZA', textColor: '#d33a2c' },
  ex: { color: 0xe8436a, text: '' },
  karen: { color: 0x9b59b6, text: '' },
  customer: { color: 0xf08a24, text: 'SALE' },
  neighbor: { color: 0x9aa3ad, text: '', round: true }, // a bin lid
  noisy: { color: 0x3b3f4a, text: 'BASS' }, // a big speaker
  // Paths mode people
  sister: { color: 0xff7aa8, text: '' }, // a fluffy pink pillow
  mom: { color: 0x2b2b35, text: '', round: true }, // a frying pan
  dad: { color: 0x9aa3ad, text: '', round: true }, // a hubcap
  delivery: { color: 0xc9965a, text: 'FRAGILE', textColor: '#d33a2c' },
  landlord: { color: 0xffffff, text: 'LEASE', textColor: '#2b2b35' },
  hoa: { color: 0xb07a4f, text: 'RULES' },
  lunchLady: { color: 0xf08a24, text: 'TRAY' },
  english: { color: 0x8a3a2a, text: 'DICTIONARY', w: 200, h: 230 },
  math: { color: 0xffd34d, text: '1 2 3 4 5 6', w: 300, h: 60, textColor: '#2b2b35' }, // a giant ruler
  principal: { color: 0xb07a4f, text: 'RULES' },
  bully: { color: 0x3d8fe0, text: 'BACKPACK' },
  roommate: { color: 0xe8d3a8, text: 'PIZZA', textColor: '#d33a2c' },
  crush: { color: 0xf2a7b8, text: 'TOTE' },
  bff: { color: 0x9b59b6, text: 'PURSE' },
  librarian: { color: 0x3aa35b, text: 'BIG BOOK', w: 200, h: 230 },
  professor: { color: 0x2b2b35, text: 'THESIS', w: 200, h: 230 },
  manager: { color: 0x555b6e, text: 'AGENDA' },
  hr: { color: 0xd33a2c, text: 'POLICY', w: 200, h: 230 },
  grandma: { color: 0xd98cb3, text: 'KNITTING' }, // her knitting basket
  mailman: { color: 0x6fa0d8, text: 'MAIL' }, // the mailbag
  coach: { color: 0x3d8fe0, text: 'GYM MAT', w: 200, h: 230 },
  security: { color: 0xd33a2c, text: 'STOP', round: true }, // a stop sign
  it: { color: 0x2b2b35, text: 'MONITOR', w: 240, h: 170 },
  you: { color: 0xcfe9f7, text: 'MIRROR', textColor: '#2b2b35', w: 200, h: 240 }, // and it bounces your throw back
};

/**
 * Brings the person to life on the stage: wandering, fiddling with their prop,
 * their signature move, and fighting back (dodge, block, catch & throw back, taunt).
 */
export class Behavior {
  /**
   * @param opts.alive  wander / fiddle / signature moves (default true)
   * @param opts.fight  fight back (default true); a string forces that move on every throw that would hit
   * @param opts.tuning Paths mode numbers (see paths/difficulty.js): walkSpeed, walkEvery,
   *                    stillAfterHit, fightChance. Left out = Free play's usual behaviour.
   */
  constructor(scene, avatar, thrower, { alive = true, fight = true, tuning = null } = {}) {
    this.scene = scene;
    this.avatar = avatar;
    this.thrower = thrower;
    this.alive = alive;
    this.fight = fight;
    this.tuning = tuning;
    this.type = avatar.look.type;
    this.acting = false; // doing a signature move, dodge, block...
    this.screenBusy = false; // something is stuck on your screen
    const now = scene.time.now;
    this.hitUntil = now;
    this.nextWalk = now + 2500;
    this.nextUse = now + 1500;
    this.nextSignature = now + Phaser.Math.Between(5000, 8000);

    if (alive) this.holdProp();

    scene.events.on('hit', this.onHit, this);
    scene.events.once('shutdown', () => scene.events.off('hit', this.onHit, this));
    this.loop = scene.time.addEvent({ delay: 250, loop: true, callback: () => this.tick() });
  }

  get now() {
    return this.scene.time.now;
  }

  idle() {
    const a = this.avatar;
    return !a.down && !a.ko && !this.acting && !this.walk && this.now >= this.hitUntil;
  }

  tick() {
    const a = this.avatar;
    if (a.ko) {
      this.stopWalk();
      this.loop.remove();
      return;
    }
    if (!this.alive || !this.idle()) return;
    if (this.now >= this.nextSignature) {
      this.nextSignature = this.now + Phaser.Math.Between(10000, 16000);
      this.signature();
    } else if (this.now >= this.nextWalk) {
      const every = this.tuning ? this.tuning.walkEvery : 4250;
      this.nextWalk = this.now + Phaser.Math.Between(every * 0.6, every * 1.4);
      let x = Phaser.Math.Between(MIN_X, MAX_X);
      if (Math.abs(x - a.x) < 90) x = a.x < 360 ? MAX_X - Phaser.Math.Between(0, 80) : MIN_X + Phaser.Math.Between(0, 80);
      if (this.type === 'you') this.teleportTo(x);
      else this.walkTo(x);
    } else if (this.now >= this.nextUse && this.prop) {
      this.nextUse = this.now + Phaser.Math.Between(3500, 7000);
      this.useProp();
    }
  }

  onHit() {
    this.hitUntil = this.now + (this.tuning ? this.tuning.stillAfterHit : STILL_AFTER_HIT);
    this.stopWalk();
  }

  // ---------- Walking ----------

  walkTo(x) {
    const a = this.avatar;
    const from = a.x;
    const duration = Math.abs(x - from) / (this.tuning ? this.tuning.walkSpeed : WALK_SPEED);
    this.walk = this.scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration,
      onUpdate: (tw) => {
        const t = tw.getValue();
        const step = Math.sin(((t * duration) / 170) * Math.PI); // one step every 170 ms
        a.x = Phaser.Math.Linear(from, x, t);
        a.y = a.baseY - Math.abs(step) * 9;
        a.angle = step * 2.5;
      },
      onComplete: () => {
        a.y = a.baseY;
        a.angle = 0;
        this.walk = null;
      },
    });
  }

  stopWalk() {
    if (!this.walk) return;
    this.walk.remove();
    this.walk = null;
    const a = this.avatar;
    if (!a.down) a.y = a.baseY;
    a.angle = 0;
  }

  // ---------- Busy with their thing ----------

  holdProp() {
    const make = BUSY[this.type];
    if (!make) return;
    const bw = this.avatar.look.bodyWidth;
    this.hand = this.scene.add.container(bw / 2 + 14, -44);
    this.prop = make(this.scene);
    this.prop.setScale(0.85);
    this.prop.y = -28;
    this.hand.add(this.prop);
    this.avatar.upper.add(this.hand);
  }

  /** Lift the prop and look at it for a moment (sip, scroll, read). */
  useProp() {
    const a = this.avatar;
    const t = this.scene.tweens;
    t.add({ targets: this.hand, y: -110, angle: -14, duration: 300, yoyo: true, hold: 1100, ease: 'Sine.easeInOut' });
    t.add({ targets: a.pupils, x: 10, y: 12, duration: 250, yoyo: true, hold: 1150 });
  }

  // ---------- Signature moves ----------

  /** Do this type's signature move; acting is set until it's over. */
  signature() {
    const move = SIGNATURES[this.type] || SIGNATURES.boss;
    this.acting = true;
    const ms = move(this);
    this.avatar.say('signature');
    this.scene.time.delayedCall(ms, () => (this.acting = false));
  }

  /** Add obj to a part of the avatar at (x, y), popping in. */
  pop(parent, obj, x, y, scale = 1) {
    obj.setPosition(x, y).setScale(0);
    parent.add(obj);
    this.scene.tweens.add({ targets: obj, scale, duration: 200, ease: 'Back.easeOut' });
    return obj;
  }

  /** Shrink away and destroy after ms. */
  later(obj, ms) {
    this.scene.tweens.add({ targets: obj, scale: 0, delay: ms, duration: 180, onComplete: () => obj.destroy() });
  }

  /** World position of a point on the head / upper body. */
  headPoint(x, y) {
    return this.avatar.head.getWorldTransformMatrix().transformPoint(x, y);
  }

  // ---------- YOU (the final boss): teleporting and self-care ----------

  /** Poof! Gone, and back somewhere else. keepActing: part of a bigger move, don't end it. */
  teleportTo(x, { keepActing = false } = {}) {
    const a = this.avatar;
    const s = this.scene;
    this.acting = true;
    poof(s, a.x, a.y - 200);
    sfx.poof();
    s.tweens.add({
      targets: a, alpha: 0, duration: 110,
      onComplete: () => {
        if (a.ko) return a.setAlpha(1);
        a.x = x;
        poof(s, a.x, a.y - 200);
        s.tweens.add({ targets: a, alpha: 1, duration: 140, onComplete: () => !keepActing && (this.acting = false) });
      },
    });
  }

  /** Teleports away just before the throw lands. */
  teleportDodge(aim, duration) {
    const a = this.avatar;
    a.dodging = true;
    const x = aim.x < 360 ? Phaser.Math.Between(430, 540) : Phaser.Math.Between(180, 290);
    this.scene.time.delayedCall(duration * 0.35, () => !a.ko && this.teleportTo(x, { keepActing: true }));
    this.scene.time.delayedCall(duration + 150, () => !a.ko && a.say('dodge'));
    this.scene.time.delayedCall(duration + 600, () => {
      a.dodging = false;
      this.acting = false;
      if (!a.ko && Math.random() < 0.5) this.taunt();
    });
  }

  /** SELF-CARE: a green face mask with cucumber slices, sparkles. (The scene gives the health back.) */
  selfCare() {
    const a = this.avatar;
    const s = this.scene;
    if (a.ko) return;
    this.stopWalk();
    const g = s.add.graphics();
    g.fillStyle(0x9ed89a, 0.9);
    g.fillEllipse(0, 20, 300, 260);
    for (const e of a.eyes) {
      g.fillStyle(0xc9f2a8);
      g.fillCircle(e.x, e.y, e.r * 0.9);
      g.lineStyle(4, 0x3aa35b);
      g.strokeCircle(e.x, e.y, e.r * 0.9);
    }
    g.setAlpha(0);
    a.head.add(g);
    s.tweens.add({ targets: g, alpha: 1, duration: 200 });
    s.tweens.add({ targets: g, alpha: 0, delay: 1800, duration: 300, onComplete: () => g.destroy() });
    sfx.pluck();
    for (let i = 0; i < 8; i++) {
      const p = this.headPoint(Phaser.Math.Between(-200, 200), Phaser.Math.Between(-260, 120));
      const st = s.add.star(p.x, p.y, 4, 5, 16, 0xffffff).setStrokeStyle(3, 0x4cc35a).setDepth(9).setScale(0);
      s.tweens.add({ targets: st, scale: 1, angle: 90, duration: 300, delay: i * 80, yoyo: true, hold: 250, onComplete: () => st.destroy() });
    }
    burst(this, 'SELF-CARE!', 0x4cc35a, '#ffffff', -60);
    a.say('heal');
  }

  // ---------- Fighting back ----------

  /**
   * Called by the Thrower as a throw leaves your hand. Returns 'dodge' | 'block' | 'catch' | null.
   * info: { aim, duration, willHit }
   */
  planThrow({ aim, duration, willHit }) {
    const a = this.avatar;
    if (!this.fight || !willHit || a.down || a.ko || this.acting || this.screenBusy) return null;
    const forced = typeof this.fight === 'string' ? this.fight : null;
    const chance = this.tuning ? this.tuning.fightChance : FIGHT_CHANCE(this.scene.hits || 0);
    if (!forced && Math.random() > chance) return null;
    const plans = this.type === 'you' ? ['dodge', 'dodge', 'block', 'catch'] : ['dodge', 'block', 'catch'];
    const plan = forced || Phaser.Utils.Array.GetRandom(plans);
    this.stopWalk();
    this.acting = true;
    if (plan === 'dodge' && this.type === 'you') this.teleportDodge(aim, duration);
    else if (plan === 'dodge') this.dodge(aim, duration);
    if (plan === 'block') this.raiseShield(aim, duration);
    return plan;
  }

  /** Lean right out of the way at the last moment (the throw then misses). */
  dodge(aim, duration) {
    const a = this.avatar;
    const away = aim.x < a.x ? 1 : -1;
    const t = this.scene.tweens;
    a.dodging = true; // decided now, so the throw can't land before the lean starts
    this.scene.time.delayedCall(duration * 0.4, () => {
      if (a.ko) return;
      sfx.whoosh();
      t.add({ targets: a, angle: away * 24, x: Phaser.Math.Clamp(a.x + away * 80, 120, 600), duration: 130, ease: 'Quad.easeOut' });
    });
    this.scene.time.delayedCall(duration + 150, () => {
      if (a.ko) return;
      a.say('dodge');
      if (Math.random() < 0.5) this.scene.time.delayedCall(500, () => this.taunt());
    });
    this.scene.time.delayedCall(duration + 600, () => {
      a.dodging = false;
      if (a.ko) return;
      t.add({ targets: a, angle: 0, duration: 250, ease: 'Back.easeOut', onComplete: () => (this.acting = false) });
    });
  }

  /** Hold up a type-matched object right where the throw is going to land. */
  raiseShield(aim, duration) {
    const a = this.avatar;
    const local = a.getWorldTransformMatrix().applyInverse(aim.x, aim.y);
    const s = P.shield(this.scene, SHIELDS[this.type] || SHIELDS.boss);
    this.scene.time.delayedCall(duration * 0.3, () => {
      if (a.ko) return s.destroy();
      a.shield = s;
      this.pop(a, s, Phaser.Math.Clamp(local.x, -120, 120), Math.min(local.y, -200));
    });
    // Safety: if the throw somehow didn't land, lower it anyway.
    this.scene.time.delayedCall(duration + 1500, () => this.lowerShield(s));
  }

  lowerShield(s) {
    if (this.avatar.shield === s) this.avatar.shield = null;
    if (!s.scene) return;
    this.scene.tweens.add({ targets: s, scale: 0, duration: 180, onComplete: () => s.destroy() });
    this.acting = false;
  }

  /** The throw hit the shield: it bounces off and drops. */
  blocked(obj, item) {
    const s = this.avatar.shield;
    if (this.type === 'you' && item) {
      // The mirror: your throw bounces straight back at you.
      sfx.boing();
      this.scene.time.delayedCall(300, () => s && this.lowerShield(s));
      return this.caught(obj, item);
    }
    sfx.thud();
    this.avatar.say('block');
    if (s) this.scene.tweens.add({ targets: s, angle: 8, duration: 70, yoyo: true, repeat: 1 });
    this.scene.tweens.add({ targets: obj, y: obj.y - 60, x: obj.x + Phaser.Math.Between(-60, 60), duration: 200, ease: 'Quad.easeOut' });
    this.scene.tweens.add({
      targets: obj,
      y: this.scene.floorY + 40,
      rotation: obj.rotation + 3,
      delay: 200,
      duration: 450,
      ease: 'Quad.easeIn',
      onComplete: () => this.scene.tweens.add({ targets: obj, alpha: 0, delay: 600, duration: 300, onComplete: () => obj.destroy() }),
    });
    this.scene.time.delayedCall(700, () => s && this.lowerShield(s));
  }

  /** They catch it... and throw it right back at your screen. */
  caught(obj, item) {
    const a = this.avatar;
    const scene = this.scene;
    sfx.click();
    const above = this.headPoint(0, -250);
    a.say('catch');
    scene.tweens.add({ targets: obj, x: above.x, y: above.y, rotation: 0, scale: 0.9, duration: 200, ease: 'Quad.easeOut' });
    scene.time.delayedCall(700, () => {
      if (!obj.scene) return;
      this.screenBusy = true;
      this.thrower.setActive(false);
      sfx.whoosh();
      obj.setDepth(25);
      scene.tweens.add({
        targets: obj,
        x: scene.scale.width / 2,
        y: scene.scale.height * 0.45,
        scale: 3.2,
        rotation: Math.PI * 2 - Math.PI / 2, // ends face-on, like its button icon
        duration: 380,
        ease: 'Quad.easeIn',
        onComplete: () => {
          if (item.splatColor != null) sfx.splat();
          else sfx.bonk();
          this.acting = false;
          scene.time.delayedCall(300, () => this.taunt());
          screenSplat(scene, obj, item.splatColor, () => {
            this.screenBusy = false;
            if (!a.ko) this.thrower.setActive(true);
          });
        },
      });
    });
  }

  /** A throw missed (or they dodged it): sometimes they rub it in. */
  missed() {
    const a = this.avatar;
    if (a.ko || a.down) return;
    if (this.fight && !this.acting && Math.random() < 0.5) this.scene.time.delayedCall(250, () => this.taunt());
    else if (Math.random() < 0.5) this.scene.time.delayedCall(250, () => a.say('miss'));
  }

  /** Tongue out, a little hop or two: "Na-na na-na na!" */
  taunt() {
    const a = this.avatar;
    if (a.ko || a.down || this.tongueOut) return;
    this.tongueOut = true;
    a.say('taunt');
    const tg = this.pop(a.head, P.tongue(this.scene), 0, 128);
    this.scene.tweens.add({ targets: tg, scaleY: 0.8, duration: 120, yoyo: true, repeat: 4 });
    this.later(tg, 1300);
    if (!this.walk && !a.dodging) {
      this.scene.tweens.add({ targets: a, y: a.baseY - 35, duration: 150, yoyo: true, repeat: 1, ease: 'Quad.easeOut', onComplete: () => !a.down && (a.y = a.baseY) });
    }
    this.scene.time.delayedCall(1500, () => (this.tongueOut = false));
  }
}

// One signature move per type. Each returns how long it takes (ms).
const SIGNATURES = {
  // Checks the watch, then "You're fired!"
  boss(b) {
    const a = b.avatar;
    const s = b.scene;
    const c = b.pop(a.head, P.clockIcon(b.scene), -210, -170);
    b.scene.tweens.add({ targets: c, angle: 12, duration: 120, yoyo: true, repeat: 5 });
    b.scene.tweens.add({ targets: a.pupils, x: 12, y: 14, duration: 200, yoyo: true, hold: 900 });
    b.later(c, 1500);
    s.time.delayedCall(1100, () => !a.ko && flyToScreen(b, P.slip(s, "YOU'RE FIRED!"), 0, 2.2));
    return 3000;
  },

  // Wags a finger at you.
  parent(b) {
    const a = b.avatar;
    const f = b.pop(a.upper, P.fingerHand(b.scene, a.look.skin), -a.look.bodyWidth / 2 - 50, -330);
    f.setAngle(-22);
    b.scene.tweens.add({ targets: f, angle: 22, duration: 160, yoyo: true, repeat: 4, ease: 'Sine.easeInOut' });
    b.later(f, 1600);
    return 2000;
  },

  // Tongue out, "MOOOM!"
  sibling(b) {
    const a = b.avatar;
    const tg = b.pop(a.head, P.tongue(b.scene), 0, 128);
    b.scene.tweens.add({ targets: tg, scaleY: 0.75, duration: 130, yoyo: true, repeat: 5 });
    a.neck.setAngle(-8);
    b.scene.tweens.add({ targets: a.neck, angle: 8, duration: 200, yoyo: true, repeat: 3, onComplete: () => a.neck.setAngle(0) });
    b.later(tg, 1600);
    // thumbs in the ears, fingers wiggling: NYEH NYEH!
    for (const side of [-1, 1]) {
      const h = b.pop(a.head, P.fingerHand(b.scene, a.look.skin), side * 205, 10, 1.1);
      h.setAngle(side * 70);
      b.scene.tweens.add({ targets: h, angle: side * 95, duration: 110, yoyo: true, repeat: 6 });
      b.later(h, 1600);
    }
    b.scene.time.delayedCall(300, () => !a.ko && burst(b, 'NYEH NYEH!', 0xd33a2c, '#ffffff', -60));
    return 2000;
  },

  // The false teeth fly out, clatter on the floor, then hop back in.
  grandparent(b) {
    const a = b.avatar;
    const s = b.scene;
    const mouth = b.headPoint(0, 115);
    const teeth = P.falseTeeth(s).setDepth(6).setPosition(mouth.x, mouth.y);
    const side = a.x < 360 ? 1 : -1;
    const land = { x: mouth.x + side * 170, y: s.floorY + 30 };
    sfx.pluck();
    s.tweens.add({ targets: teeth, x: land.x, duration: 700, ease: 'Linear' });
    s.tweens.add({
      targets: teeth, y: mouth.y - 120, duration: 280, ease: 'Quad.easeOut',
      onComplete: () => s.tweens.add({ targets: teeth, y: land.y, duration: 420, ease: 'Quad.easeIn', onComplete: () => {
        sfx.thud();
        // chatter on the floor
        s.tweens.add({ targets: teeth, scaleY: 0.6, duration: 80, yoyo: true, repeat: 5 });
      } }),
    });
    s.time.delayedCall(2100, () => {
      const back = b.headPoint(0, 115);
      s.tweens.add({ targets: teeth, x: back.x, y: back.y, scale: 0.4, duration: 350, ease: 'Quad.easeOut', onComplete: () => teeth.destroy() });
    });
    s.time.delayedCall(2500, () => !a.ko && burst(b, 'BACK IN MY DAY...!', 0x9ec5e8, '#2b2b35', -60));
    return 3600;
  },

  // Hands you a DETENTION slip.
  teacher(b) {
    const s = b.scene;
    const hand = b.avatar.upper.getWorldTransformMatrix().transformPoint(b.avatar.look.bodyWidth / 2 + 14, -80);
    const slip = P.slip(s, 'DETENTION').setDepth(9).setPosition(hand.x, hand.y).setScale(0.4);
    sfx.paperWhoosh(0.4);
    s.tweens.add({ targets: slip, x: s.scale.width / 2, y: 560, scale: 2.4, angle: -6, duration: 420, ease: 'Back.easeOut' });
    s.tweens.add({ targets: slip, alpha: 0, y: 640, delay: 1600, duration: 300, onComplete: () => slip.destroy() });
    return 2200;
  },

  // Hides behind a big coffee mug.
  colleague(b) {
    const a = b.avatar;
    const m = b.pop(a.head, P.mug(b.scene), 0, 90, 2.6);
    b.scene.tweens.add({ targets: m, x: 12, duration: 300, yoyo: true, repeat: 2 });
    b.later(m, 1700);
    for (let i = 0; i < 3; i++) {
      b.scene.time.delayedCall(1500 + i * 250, () => !a.ko && flyToScreen(b, P.slip(b.scene, 'REPLY ALL'), 0, 1.7, { x: 200 + i * 160, y: 460 + (i % 2) * 150, angle: (i - 1) * 12 }));
    }
    return 3400;
  },

  // Waves a long receipt: "REFUND!"
  customer(b) {
    const a = b.avatar;
    const r = b.pop(a.upper, P.receipt(b.scene), -a.look.bodyWidth / 2 - 40, -200, 1.4);
    r.setAngle(-18);
    b.scene.tweens.add({ targets: r, angle: 18, duration: 140, yoyo: true, repeat: 5 });
    b.later(r, 1700);
    // stomps his foot
    for (let i = 0; i < 3; i++) {
      b.scene.time.delayedCall(250 + i * 400, () => {
        if (a.ko) return;
        sfx.thud();
        b.scene.tweens.add({ targets: a, y: a.y - 18, duration: 90, yoyo: true, ease: 'Quad.easeOut' });
      });
    }
    b.scene.time.delayedCall(500, () => !a.ko && burst(b, 'REFUND! NOW!', 0xd33a2c, '#ffffff', -60));
    return 2100;
  },

  // Big shiny puppy eyes: "Can I borrow twenty bucks?"
  friend(b) {
    const a = b.avatar;
    const g = b.scene.add.graphics();
    for (const e of a.eyes) {
      g.fillStyle(0x2b2b35);
      g.fillCircle(e.x, e.y + 4, e.r * 0.72);
      g.fillStyle(0xffffff);
      g.fillCircle(e.x - e.r * 0.25, e.y - e.r * 0.15, e.r * 0.24);
      g.fillCircle(e.x + e.r * 0.2, e.y + e.r * 0.25, e.r * 0.1);
    }
    a.head.add(g);
    a.lids.setAlpha(0);
    a.pupils.setVisible(false);
    g.setAlpha(0);
    b.scene.tweens.add({ targets: g, alpha: 1, duration: 200 });
    const palm = b.pop(a.upper, P.fist(b.scene, a.look.skin), a.look.bodyWidth / 2 + 40, -120, 1.1);
    b.scene.tweens.add({ targets: palm, y: -140, duration: 300, yoyo: true, repeat: 2 });
    b.later(palm, 1800);
    b.scene.time.delayedCall(400, () => !a.ko && burst(b, '$20? PLEASE?', 0x4cc35a, '#ffffff', -60));
    b.scene.time.delayedCall(1900, () => {
      g.destroy();
      a.lids.setAlpha(1);
      if (!a.ko) a.pupils.setVisible(true);
    });
    return 2200;
  },

  // Shakes a fist, hose spraying everywhere: "Get off my lawn!"
  neighbor(b) {
    const a = b.avatar;
    const s = b.scene;
    const f = b.pop(a.upper, P.fist(s, a.look.skin), -a.look.bodyWidth / 2 - 50, -330);
    s.tweens.add({ targets: f, x: f.x + 16, y: -350, duration: 90, yoyo: true, repeat: 7 });
    b.later(f, 1600);
    if (b.hand) {
      s.tweens.add({ targets: b.hand, angle: -60, duration: 200, yoyo: true, hold: 1200 });
      for (let i = 0; i < 6; i++) {
        s.time.delayedCall(250 + i * 180, () => {
          const p = b.hand.getWorldTransformMatrix().transformPoint(0, -80);
          splash(s, p.x, p.y, { count: 6, spread: 120, size: 9 });
        });
      }
    }
    return 2000;
  },

  // Blows you a kiss.
  ex(b) {
    const s = b.scene;
    const mouth = b.headPoint(0, 115);
    const h = P.heart(s).setDepth(9).setPosition(mouth.x, mouth.y).setScale(0.3);
    s.tweens.add({ targets: h, x: s.scale.width / 2, y: 600, scale: 2.4, duration: 700, ease: 'Sine.easeOut' });
    s.tweens.add({ targets: h, alpha: 0, delay: 1200, duration: 400, onComplete: () => h.destroy() });
    return 2000;
  },

  // Phone to the ear: "I'm calling your manager!"
  karen(b) {
    const a = b.avatar;
    const ph = b.pop(a.head, P.phone(b.scene), 185, 30, 1.3);
    ph.setAngle(12);
    if (b.hand) {
      b.hand.setVisible(false); // the phone moved from her hand to her ear
      b.scene.time.delayedCall(2100, () => b.hand.setVisible(true));
    }
    b.scene.tweens.add({ targets: a.neck, angle: -6, duration: 300, yoyo: true, hold: 1200 });
    b.later(ph, 1900);
    return 2300;
  },

  // Holds the boombox up high and blasts music: notes fly out, the beat thumps.
  noisy(b) {
    const a = b.avatar;
    const s = b.scene;
    if (b.hand) s.tweens.add({ targets: b.hand, y: -230, angle: -10, duration: 250, yoyo: true, hold: 1700 });
    for (let i = 0; i < 8; i++) {
      s.time.delayedCall(300 + i * 220, () => {
        if (a.ko) return;
        sfx.beat();
        const from = b.hand ? b.hand.getWorldTransformMatrix().transformPoint(0, -30) : b.headPoint(0, -200);
        const n = P.musicNote(s, [0xd33a2c, 0x3d8fe0, 0x4cc35a, 0xffd34d][i % 4]).setPosition(from.x, from.y).setDepth(9);
        s.tweens.add({
          targets: n,
          x: from.x + Phaser.Math.Between(-140, 140),
          y: from.y - Phaser.Math.Between(120, 240),
          angle: Phaser.Math.Between(-30, 30),
          alpha: 0,
          duration: 1100,
          ease: 'Sine.easeOut',
          onComplete: () => n.destroy(),
        });
      });
    }
    // Head-banging to the beat.
    s.tweens.add({ targets: a.neck, angle: 8, duration: 110, yoyo: true, repeat: 7, delay: 300 });
    return 2300;
  },

  // ---------- Paths mode people ----------

  // Selfie! The phone goes up, flash, "#ugh".
  sister(b) {
    const a = b.avatar;
    const s = b.scene;
    if (b.hand) b.hand.setVisible(false);
    const ph = b.pop(a.head, P.phone(s), 190, -60, 1.5);
    ph.setAngle(-15);
    s.tweens.add({ targets: a.neck, angle: -10, duration: 250 });
    s.time.delayedCall(700, () => {
      if (a.ko) return;
      sfx.camera();
      s.cameras.main.flash(180, 255, 255, 255);
      burst(b, '#UGH', 0xff7aa8, '#ffffff', -150);
    });
    s.time.delayedCall(1800, () => {
      s.tweens.add({ targets: a.neck, angle: 0, duration: 250 });
      if (b.hand) b.hand.setVisible(true);
    });
    b.later(ph, 1700);
    return 2200;
  },

  // Waves the wooden spoon: "Do you want the SPOON?!"
  mom(b) {
    const a = b.avatar;
    const sp = b.pop(a.upper, P.woodenSpoon(b.scene), -a.look.bodyWidth / 2 - 50, -330, 1.8);
    sp.setAngle(-30);
    b.scene.tweens.add({ targets: sp, angle: 30, duration: 150, yoyo: true, repeat: 5, ease: 'Sine.easeInOut' });
    b.later(sp, 1800);
    return 2200;
  },

  // A dad joke... ba-dum TSS.
  dad(b) {
    const s = b.scene;
    s.tweens.add({ targets: b.avatar.neck, angle: 6, duration: 300, yoyo: true, hold: 800 });
    s.time.delayedCall(1100, () => {
      if (b.avatar.ko) return;
      sfx.rimshot();
      burst(b, 'BA-DUM TSS!', 0xffd34d, '#2b2b35', -40);
    });
    return 2600;
  },

  // Tosses your parcel over his shoulder. CRASH. "Delivered!"
  delivery(b) {
    const a = b.avatar;
    const s = b.scene;
    if (b.hand) b.hand.setVisible(false);
    const from = b.headPoint(120, 0);
    const box = P.parcel(s).setPosition(from.x, from.y).setDepth(1);
    const side = a.x < 360 ? 1 : -1;
    s.tweens.add({ targets: box, x: from.x + side * 220, angle: side * 300, duration: 700, ease: 'Linear' });
    s.tweens.add({
      targets: box, y: from.y - 160, duration: 300, ease: 'Quad.easeOut',
      onComplete: () => s.tweens.add({ targets: box, y: s.floorY + 20, duration: 400, ease: 'Quad.easeIn', onComplete: () => {
        sfx.thud();
        sfx.clatter();
        burst(b, 'DELIVERED!', 0xffffff, '#3aa35b', -40);
        s.tweens.add({ targets: box, alpha: 0, delay: 900, duration: 300, onComplete: () => box.destroy() });
      } }),
    });
    s.time.delayedCall(1900, () => b.hand && b.hand.setVisible(true));
    return 2300;
  },

  // Jangles the keys and slaps a RENT DUE notice on your screen.
  landlord(b) {
    if (b.hand) b.scene.tweens.add({ targets: b.hand, angle: 20, duration: 80, yoyo: true, repeat: 5 });
    flyToScreen(b, P.slip(b.scene, 'RENT DUE!'), 300);
    return 2400;
  },

  // Hands you a VIOLATION notice: "Your grass is 2 millimetres too long!"
  hoa(b) {
    flyToScreen(b, P.slip(b.scene, 'VIOLATION'), 200);
    return 2300;
  },

  // Slops grey mystery meat onto a tray.
  lunchLady(b) {
    const a = b.avatar;
    const s = b.scene;
    const tray = b.pop(a.upper, s.add.container(0, 0, [P.lunchTray(s)]), 0, -70, 1.4); // a container, so the meat can land on it
    s.time.delayedCall(450, () => {
      if (a.ko || !tray.scene) return;
      const meat = P.mysteryMeat(s).setPosition(30, -220);
      tray.add(meat);
      s.tweens.add({ targets: meat, y: -12, duration: 300, ease: 'Bounce.easeOut', onComplete: () => sfx.squelch() });
      s.tweens.add({ targets: meat, scaleY: 0.8, scaleX: 1.15, delay: 300, duration: 140, yoyo: true, repeat: 3 });
    });
    if (b.hand) s.tweens.add({ targets: b.hand, angle: -50, duration: 250, yoyo: true, hold: 200 });
    b.later(tray, 1900);
    return 2300;
  },

  // Holds your essay up to the screen: a giant red F. "See me after class!"
  english(b) {
    flyToScreen(b, P.essayF(b.scene), 200, 1.6);
    return 2400;
  },

  // POP QUIZ! Three quiz slips land on your screen.
  math(b) {
    for (let i = 0; i < 3; i++) {
      b.scene.time.delayedCall(i * 250, () => !b.avatar.ko && flyToScreen(b, P.slip(b.scene, 'POP QUIZ!'), 0, 1.8, { x: 200 + i * 160, y: 480 + (i % 2) * 140, angle: (i - 1) * 10 }));
    }
    return 2600;
  },

  // DETENTION! "My office. NOW."
  principal(b) {
    flyToScreen(b, P.slip(b.scene, 'DETENTION'), 200);
    return 2300;
  },

  // Cracks the knuckles, then flexes: "Give me your lunch money!"
  bully(b) {
    const a = b.avatar;
    const s = b.scene;
    const f1 = b.pop(a.upper, P.fist(s, a.look.skin), -30, -170);
    const f2 = b.pop(a.upper, P.fist(s, a.look.skin), 30, -170);
    for (let i = 0; i < 3; i++) {
      s.time.delayedCall(250 + i * 220, () => {
        if (a.ko) return;
        sfx.crack();
        s.tweens.add({ targets: [f1, f2], scale: 1.15, duration: 60, yoyo: true });
      });
    }
    b.later(f1, 1000);
    b.later(f2, 1000);
    s.time.delayedCall(1100, () => {
      if (a.ko) return;
      s.tweens.add({ targets: a.upper, scaleX: 1.12, duration: 200, yoyo: true, hold: 500 }); // flex
      burst(b, 'LUNCH MONEY!', 0xd33a2c, '#ffffff', -60);
    });
    return 2400;
  },

  // Eats your food: "Was this yours?" Slurp.
  roommate(b) {
    const a = b.avatar;
    const s = b.scene;
    if (b.hand) b.hand.setVisible(false);
    const cup = b.pop(a.head, P.noodleCup(s), 60, 150, 1.6);
    s.tweens.add({ targets: cup, y: 120, angle: -20, duration: 200, yoyo: true, repeat: 3, delay: 200 });
    for (let i = 0; i < 3; i++) s.time.delayedCall(300 + i * 400, () => !a.ko && sfx.squelch());
    s.time.delayedCall(1500, () => !a.ko && burst(b, 'WAS THIS YOURS?', 0xffe08a, '#2b2b35', -40));
    s.time.delayedCall(1700, () => b.hand && b.hand.setVisible(true));
    b.later(cup, 1600);
    return 2600;
  },

  // Hair flip, sparkles... and "Sorry, who are you?"
  crush(b) {
    const a = b.avatar;
    const s = b.scene;
    s.tweens.add({ targets: a.neck, angle: -14, duration: 160, yoyo: true, ease: 'Quad.easeOut' });
    for (let i = 0; i < 6; i++) {
      const p = b.headPoint(Phaser.Math.Between(-180, 180), Phaser.Math.Between(-220, 40));
      const st = s.add.star(p.x, p.y, 4, 4, 14, 0xffffff).setStrokeStyle(3, 0xffd34d).setDepth(9).setScale(0);
      s.tweens.add({ targets: st, scale: 1, angle: 90, duration: 300, delay: i * 90, yoyo: true, hold: 300, onComplete: () => st.destroy() });
    }
    s.time.delayedCall(900, () => !a.ko && burst(b, '...WHO ARE YOU?', 0xf2a7b8, '#ffffff', -60));
    return 2400;
  },

  // Gossip: OMG, LOL, YUCK pop out of her phone.
  bff(b) {
    const s = b.scene;
    ['OMG', 'LOL', 'YUCK!'].forEach((w, i) => {
      s.time.delayedCall(i * 400, () => !b.avatar.ko && burst(b, w, [0x9b59b6, 0x3d8fe0, 0xff7aa8][i], '#ffffff', -40 - i * 50, (i - 1) * 160));
    });
    return 2400;
  },

  // "You look too thin! EAT!": a plate piled with spaghetti flies at your screen.
  grandma(b) {
    flyToScreen(b, P.foodPlate(b.scene), 200, 2.2);
    b.scene.time.delayedCall(500, () => !b.avatar.ko && burst(b, 'EAT! EAT!', 0xd98cb3, '#ffffff', -60));
    return 2400;
  },

  // Drops your letter in a puddle: "Not my problem!"
  mailman(b) {
    const s = b.scene;
    const a = b.avatar;
    const x = a.x + 170;
    const y = s.floorY + 40;
    const puddle = s.add.ellipse(x, y, 190, 46, 0x6fa0d8, 0.85).setDepth(3).setScale(0);
    s.tweens.add({ targets: puddle, scale: 1, duration: 300 });
    const hand = a.upper.getWorldTransformMatrix().transformPoint(a.look.bodyWidth / 2 + 14, -80);
    const env = P.envelope(s).setPosition(hand.x, hand.y).setDepth(4);
    s.tweens.add({
      targets: env, x, y: y - 6, angle: 200, duration: 600, delay: 250, ease: 'Quad.easeIn',
      onComplete: () => sfx.splash(),
    });
    s.time.delayedCall(900, () => !a.ko && burst(b, 'NOT MY PROBLEM!', 0x6fa0d8, '#ffffff', -60));
    s.tweens.add({ targets: [puddle, env], alpha: 0, delay: 2600, duration: 400, onComplete: () => { puddle.destroy(); env.destroy(); } });
    return 2600;
  },

  // Blows the whistle: "DROP AND GIVE ME 20!"
  coach(b) {
    const a = b.avatar;
    const w = b.pop(a.head, P.whistle(b.scene), 40, 130, 1.4);
    sfx.whistle();
    b.scene.time.delayedCall(500, () => !a.ko && burst(b, 'DROP AND GIVE ME 20!', 0xd33a2c, '#ffffff', -60));
    b.later(w, 1200);
    return 2400;
  },

  // Parking tickets for you: "You can't park here!"
  security(b) {
    flyToScreen(b, P.slip(b.scene, 'TICKET!'), 200, 2.2, { x: 260, y: 520, angle: -8 });
    flyToScreen(b, P.slip(b.scene, 'TICKET!'), 700, 2.2, { x: 470, y: 640, angle: 6 });
    b.scene.time.delayedCall(300, () => !b.avatar.ko && burst(b, "YOU CAN'T PARK HERE!", 0x2b2b35, '#ffd34d', -60));
    return 2700;
  },

  // "Have you tried turning it off and on again?" Your screen goes black, then reboots.
  it(b) {
    const s = b.scene;
    burst(b, 'TURN IT OFF AND ON!', 0x3aa35b, '#ffffff', -60);
    const dark = s.add.rectangle(s.scale.width / 2, s.scale.height / 2, s.scale.width, s.scale.height, 0x000000, 0).setDepth(20);
    const t = s.add.text(s.scale.width / 2, 600, 'REBOOTING...', { fontFamily: 'Arial Black, Arial, sans-serif', fontSize: '48px', color: '#3aa35b' })
      .setOrigin(0.5).setDepth(21).setAlpha(0);
    s.time.delayedCall(900, () => {
      if (b.avatar.ko) return;
      sfx.click();
      dark.fillAlpha = 1;
      t.setAlpha(1);
    });
    s.tweens.add({ targets: [dark, t], alpha: 0, delay: 1900, duration: 300, onComplete: () => { dark.destroy(); t.destroy(); } });
    return 2600;
  },

  // Finger to the lips: SHHHHH!
  librarian(b) {
    const a = b.avatar;
    const f = b.pop(a.head, P.fingerHand(b.scene, a.look.skin), 0, 150, 1.3);
    sfx.shush();
    burst(b, 'SHHHHH!', 0x3aa35b, '#ffffff', -60);
    b.later(f, 1500);
    return 2000;
  },

  // Taps the board with the pointer: "That's on the exam!"
  professor(b) {
    if (b.hand) b.scene.tweens.add({ targets: b.hand, angle: -70, duration: 150, yoyo: true, repeat: 3 });
    for (let i = 0; i < 4; i++) b.scene.time.delayedCall(150 + i * 300, () => !b.avatar.ko && sfx.click());
    b.scene.time.delayedCall(800, () => !b.avatar.ko && burst(b, 'ON THE EXAM!', 0x2f5d46, '#f4f4ee', -60));
    return 2400;
  },

  // Buzzwords: SYNERGY! CIRCLE BACK! ASAP!
  manager(b) {
    const s = b.scene;
    ['SYNERGY!', 'CIRCLE BACK!', 'ASAP!'].forEach((w, i) => {
      s.time.delayedCall(i * 450, () => !b.avatar.ko && burst(b, w, 0x555b6e, '#ffd34d', -30 - i * 55, (i - 1) * 150));
    });
    return 2500;
  },

  // A WRITTEN WARNING for your file.
  hr(b) {
    flyToScreen(b, P.slip(b.scene, 'WARNING'), 200);
    return 2300;
  },

  // YOU: LIGHTS OUT (the room goes dark, they teleport in the dark) or DOOMSCROLL
  // (phone notifications splat all over your screen). Angry: both.
  you(b) {
    const s = b.scene;
    const a = b.avatar;
    const angry = s.angry;
    const which = angry ? 'both' : Math.random() < 0.5 ? 'dark' : 'scroll';
    let ms = 0;
    if (which !== 'scroll') {
      const dark = s.add.rectangle(s.scale.width / 2, s.scale.height / 2, s.scale.width, s.scale.height, 0x0a0a1a, 0).setDepth(20);
      const t = s.add.text(s.scale.width / 2, 520, 'LIGHTS OUT!', { fontFamily: 'Arial Black, Arial, sans-serif', fontSize: '64px', color: '#ffd34d', stroke: '#2b2b35', strokeThickness: 10 }).setOrigin(0.5).setDepth(21).setAlpha(0);
      sfx.click();
      s.tweens.add({ targets: dark, fillAlpha: 0.9, duration: 200 });
      s.tweens.add({ targets: t, alpha: 1, duration: 200, yoyo: true, hold: 700 });
      s.time.delayedCall(1100, () => !a.ko && b.teleportTo(Phaser.Math.Between(200, 520), { keepActing: true }));
      s.tweens.add({ targets: dark, fillAlpha: 0, delay: 2600, duration: 300, onComplete: () => { dark.destroy(); t.destroy(); } });
      ms = 3000;
    }
    if (which !== 'dark') {
      const start = ms ? 2900 : 0;
      const msgs = ['99+ LIKES', 'NEW EMAIL', 'BREAKING NEWS', 'u up?'];
      msgs.forEach((m, i) => s.time.delayedCall(start + i * 220, () => {
        if (a.ko) return;
        sfx.camera();
        flyToScreen(b, P.notification(s, m), 0, 2.1, { x: 220 + (i % 2) * 280, y: 420 + i * 120, angle: (i % 2 ? 6 : -6) });
      }));
      ms = start + 2600;
    }
    return ms;
  },
};

/** A puff of purple smoke (teleporting). */
function poof(s, x, y) {
  for (let i = 0; i < 9; i++) {
    const c = s.add.circle(x + Phaser.Math.Between(-60, 60), y + Phaser.Math.Between(-120, 160), Phaser.Math.Between(20, 40), 0xb9a7f2, 0.85).setDepth(8);
    s.tweens.add({ targets: c, scale: 1.8, alpha: 0, y: c.y - 40, duration: Phaser.Math.Between(350, 600), onComplete: () => c.destroy() });
  }
}

/** A word bubble that pops up above their head and floats away. dx shifts it sideways. */
function burst(b, text, color, textColor, dy = -40, dx = 0) {
  const s = b.scene;
  const p = b.headPoint(dx, -260 + dy);
  const w = P.wordBurst(s, text, color, textColor).setPosition(Phaser.Math.Clamp(p.x, 140, 580), Math.max(p.y, 300)).setDepth(12).setScale(0);
  s.tweens.add({ targets: w, scale: 1, duration: 220, ease: 'Back.easeOut' });
  s.tweens.add({ targets: w, y: w.y - 50, alpha: 0, delay: 1100, duration: 400, onComplete: () => w.destroy() });
}

/** A note/slip from their hand flies at your screen, hangs there, then drops away. */
function flyToScreen(b, obj, delay = 0, size = 2.4, to = null) {
  const s = b.scene;
  const a = b.avatar;
  const hand = a.upper.getWorldTransformMatrix().transformPoint(a.look.bodyWidth / 2 + 14, -80);
  obj.setDepth(13).setPosition(hand.x, hand.y).setScale(0.4).setAlpha(0);
  const target = to || { x: s.scale.width / 2, y: 560, angle: -6 };
  s.time.delayedCall(delay, () => {
    if (a.ko) return obj.destroy();
    obj.setAlpha(1);
    sfx.paperWhoosh(0.4);
    s.tweens.add({ targets: obj, x: target.x, y: target.y, scale: size, angle: target.angle, duration: 420, ease: 'Back.easeOut' });
    s.tweens.add({ targets: obj, alpha: 0, y: target.y + 80, delay: 1700, duration: 300, onComplete: () => obj.destroy() });
  });
}