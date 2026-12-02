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
};

// What they block with, by type.
const SHIELDS = {
  boss: { color: 0x7a4b2b, text: 'TPS' },
  colleague: { color: 0x7a8aa0, text: 'REPORT' },
  teacher: { color: 0xd33a2c, text: 'MATHS', w: 180, h: 220 },
  parent: { color: 0xe9e7df, text: 'NEWS', textColor: '#2b2b35' },
  grandparent: { color: 0xe9e7df, text: 'NEWS', textColor: '#2b2b35' },
  sibling: { color: 0x6a8fc7, text: '' }, // a sofa cushion
  friend: { color: 0xf0c040, text: 'PIZZA', textColor: '#d33a2c' },
  ex: { color: 0xe8436a, text: '' },
  karen: { color: 0x9b59b6, text: '' },
  customer: { color: 0xf08a24, text: 'SALE' },
  neighbor: { color: 0x9aa3ad, text: '', round: true }, // a bin lid
};

/**
 * Brings the person to life on the stage: wandering, fiddling with their prop,
 * their signature move, and fighting back (dodge, block, catch & throw back, taunt).
 */
export class Behavior {
  /**
   * @param opts.alive  wander / fiddle / signature moves (default true)
   * @param opts.fight  fight back (default true); a string forces that move on every throw that would hit
   */
  constructor(scene, avatar, thrower, { alive = true, fight = true } = {}) {
    this.scene = scene;
    this.avatar = avatar;
    this.thrower = thrower;
    this.alive = alive;
    this.fight = fight;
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
      this.nextWalk = this.now + Phaser.Math.Between(2500, 6000);
      let x = Phaser.Math.Between(MIN_X, MAX_X);
      if (Math.abs(x - a.x) < 90) x = a.x < 360 ? MAX_X - Phaser.Math.Between(0, 80) : MIN_X + Phaser.Math.Between(0, 80);
      this.walkTo(x);
    } else if (this.now >= this.nextUse && this.prop) {
      this.nextUse = this.now + Phaser.Math.Between(3500, 7000);
      this.useProp();
    }
  }

  onHit() {
    this.hitUntil = this.now + STILL_AFTER_HIT;
    this.stopWalk();
  }

  // ---------- Walking ----------

  walkTo(x) {
    const a = this.avatar;
    const from = a.x;
    const duration = Math.abs(x - from) / WALK_SPEED;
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

  // ---------- Fighting back ----------

  /**
   * Called by the Thrower as a throw leaves your hand. Returns 'dodge' | 'block' | 'catch' | null.
   * info: { aim, duration, willHit }
   */
  planThrow({ aim, duration, willHit }) {
    const a = this.avatar;
    if (!this.fight || !willHit || a.down || a.ko || this.acting || this.screenBusy) return null;
    const forced = typeof this.fight === 'string' ? this.fight : null;
    if (!forced && Math.random() > FIGHT_CHANCE(this.scene.hits || 0)) return null;
    const plan = forced || Phaser.Utils.Array.GetRandom(['dodge', 'block', 'catch']);
    this.stopWalk();
    this.acting = true;
    if (plan === 'dodge') this.dodge(aim, duration);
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
  blocked(obj) {
    const s = this.avatar.shield;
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
    const c = b.pop(a.head, P.clockIcon(b.scene), -210, -170);
    b.scene.tweens.add({ targets: c, angle: 12, duration: 120, yoyo: true, repeat: 5 });
    b.scene.tweens.add({ targets: a.pupils, x: 12, y: 14, duration: 200, yoyo: true, hold: 900 });
    b.later(c, 1500);
    return 1900;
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
    return 2600;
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
    return 2100;
  },

  // Waves a long receipt: "REFUND!"
  customer(b) {
    const a = b.avatar;
    const r = b.pop(a.upper, P.receipt(b.scene), -a.look.bodyWidth / 2 - 40, -200, 1.4);
    r.setAngle(-18);
    b.scene.tweens.add({ targets: r, angle: 18, duration: 140, yoyo: true, repeat: 5 });
    b.later(r, 1700);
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
};
