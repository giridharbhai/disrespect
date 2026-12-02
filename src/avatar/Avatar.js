import Phaser from 'phaser';
import { drip, WATER } from '../fx/water.js';
import { sfx } from '../fx/sound.js';
import { speak } from '../fx/voice.js';
import { linesFor, voiceFor, tagFor } from './lines.js';
import { OUTLINE, LINE, shade, curve, blob, box, poly, starPoints } from './draw.js';
import { drawExpressions, expressionFor } from './faces.js';
import { drawHeadDamage, drawBodyDamage, DAMAGE_SCHEDULE } from './damage.js';
import { eyeGeometry, drawNose, drawMoustache, drawGlasses, drawHat, drawHairDry, drawHairWet, drawHairBack } from './parts.js';
import { normalizeLook } from './look.js';

const HIPS_Y = -120; // where the upper body sits when standing
const SIT_Y = -15; // ...and when sitting on the floor

/**
 * The caricature. Origin (0,0) is between the feet, on the floor.
 * Layers:  avatar > upper (above hips) > neck (takes hits) > head (sways)
 */
export class Avatar extends Phaser.GameObjects.Container {
  constructor(scene, x, y, look) {
    super(scene, x, y);
    this.look = look = normalizeLook(look);
    this.eyes = eyeGeometry(look.eyes);
    this.baseY = y;
    this.baseScale = 1; // overall size (see setBaseScale); reactions squash relative to it
    this.blinking = false;
    this.squintUntil = [0, 0];
    this.wetUntil = { head: 0, body: 0 };
    this.down = false; // sitting on the floor after a slip
    this.ko = false; // knocked out: ignores further reactions
    this.damage = {}; // damage layers by name (see damage.js)
    scene.add.existing(this);
    this.setDepth(2);

    this.shadow = this.drawShadow();
    this.legs = this.drawLegs();

    this.upper = scene.add.container(0, HIPS_Y);
    this.add(this.upper);
    this.drawTorso();
    this.tie = this.drawTie();
    const body = drawBodyDamage(scene, look);
    this.upper.add(Object.values(body));
    Object.assign(this.damage, body);
    this.wetShirt = this.drawWetShirt();
    this.drawNameTag();

    this.neck = scene.add.container(0, -400);
    this.upper.add(this.neck);
    this.head = scene.add.container(0, 0);
    this.head.setScale(look.headSize);
    this.neck.add(this.head);
    this.drawHead();
    this.drawStars();

    // Legs stuck out toward you when sitting; in front of the body.
    this.sitLegs = this.drawSitLegs();

    this.startIdle();
    this.once('destroy', () => this.cleanUp());
  }

  /** Make the whole person bigger or smaller (1 = normal). Use this, not setScale. */
  setBaseScale(s) {
    this.baseScale = s;
    return this.setScale(s);
  }

  /** Stop timers and tweens that would otherwise touch this avatar after it's gone. */
  cleanUp() {
    for (const timer of [this.blinkTimer, this.dripTimer, this.starSpin]) if (timer) timer.remove();
    for (const t of [this.breath, this.sway]) if (t) t.remove();
    if (this.syncHairBack) this.scene?.events.off('postupdate', this.syncHairBack);
    if (this.bubble && this.bubble.scene) {
      this.bubble.scene.tweens.killTweensOf(this.bubble);
      this.bubble.destroy();
    }
  }

  // ---------- Drawing ----------

  drawShadow() {
    const g = this.scene.add.graphics();
    g.fillStyle(0x000000, 0.25);
    g.fillEllipse(0, 6, 280, 40);
    this.add(g);
    return g;
  }

  drawLegs() {
    const { pants } = this.look;
    const g = this.scene.add.graphics();
    box(g, pants, -62, -135, 46, 130, 12);
    box(g, pants, 16, -135, 46, 130, 12);
    blob(g, 0x222228, -48, -8, 86, 36);
    blob(g, 0x222228, 48, -8, 86, 36);
    this.add(g);
    return g;
  }

  drawSitLegs() {
    const { pants } = this.look;
    const g = this.scene.add.graphics();
    box(g, pants, -100, -40, 70, 50, 16);
    box(g, pants, 30, -40, 70, 50, 16);
    // Shoe soles facing you
    for (const s of [-1, 1]) {
      blob(g, 0x222228, s * 70, 20, 70, 92);
      g.fillStyle(0x55555f);
      g.fillEllipse(s * 70, 8, 44, 40);
      g.fillEllipse(s * 70, 48, 36, 22);
    }
    g.setVisible(false);
    this.add(g);
    return g;
  }

  drawTorso() {
    const { skin, shirt, pants, bodyWidth: bw } = this.look;
    const g = this.scene.add.graphics();

    // Arms with hands, behind the body.
    box(g, shirt, -bw / 2 - 38, -215, 52, 170, 24);
    box(g, shirt, bw / 2 - 14, -215, 52, 170, 24);
    blob(g, skin, -bw / 2 - 12, -40, 56, 56);
    blob(g, skin, bw / 2 + 12, -40, 56, 56);

    // Neck
    box(g, skin, -30, -262, 60, 60, 10);

    // Body and belt
    box(g, shirt, -bw / 2, -235, bw, 240, 44);
    box(g, pants, -bw / 2 + 4, -28, bw - 8, 30, 8);

    // Collar
    g.fillStyle(0xffffff);
    g.lineStyle(LINE - 1, OUTLINE);
    for (const s of [-1, 1]) {
      const pts = [s * 42, -236, s * 2, -236, s * 16, -196];
      g.fillTriangle(...pts);
      g.strokeTriangle(...pts);
    }

    this.upper.add(g);
  }

  // The tie hangs from its knot, so it can be knocked crooked.
  drawTie() {
    if (this.look.tie == null) return null; // no tie
    const c = this.scene.add.container(0, -220);
    const g = this.scene.add.graphics();
    const { tie } = this.look;
    poly(g, tie, [{ x: -14, y: -12 }, { x: 14, y: -12 }, { x: 9, y: 14 }, { x: -9, y: 14 }]);
    poly(g, tie, [{ x: -9, y: 14 }, { x: 9, y: 14 }, { x: 22, y: 140 }, { x: 0, y: 162 }, { x: -22, y: 140 }]);
    c.add(g);
    this.upper.add(c);
    return c;
  }

  // Dark soaked patch on the shirt (hidden until a balloon hits the body).
  drawWetShirt() {
    const g = this.scene.add.graphics();
    g.fillStyle(shade(this.look.shirt, 0.6), 0.5);
    const spots = [[-30, -170, 46], [20, -150, 54], [-10, -100, 50], [45, -95, 38], [-55, -120, 34]];
    for (const [x, y, r] of spots) g.fillCircle(x, y, r);
    g.setVisible(false);
    this.upper.add(g);
    return g;
  }

  // An "I AM" name sticker slapped across the chest.
  drawNameTag() {
    const tag = this.scene.add.container(0, -140);
    tag.setRotation(-0.08);

    const g = this.scene.add.graphics();
    g.fillStyle(0xffffff);
    g.fillRoundedRect(-88, -46, 176, 92, 10);
    g.fillStyle(0xd33a2c);
    g.fillRoundedRect(-88, -46, 176, 32, { tl: 10, tr: 10, bl: 0, br: 0 });
    g.lineStyle(LINE - 1, OUTLINE);
    g.strokeRoundedRect(-88, -46, 176, 92, 10);

    const hello = this.scene.add
      .text(0, -30, tagFor(this.look), { fontFamily: 'Arial, sans-serif', fontSize: '22px', fontStyle: 'bold', color: '#ffffff' })
      .setOrigin(0.5);

    const name = this.scene.add
      .text(0, 16, this.look.name, { fontFamily: 'Arial Black, Arial, sans-serif', fontSize: '38px', color: '#2b2b35' })
      .setOrigin(0.5);
    if (name.width > 160) name.setScale(160 / name.width); // long names shrink to fit

    tag.add([g, hello, name]);
    this.upper.add(tag);
  }

  drawHead() {
    const { skin, hair } = this.look;
    const dark = shade(skin, 0.85);

    // Long or curly hair hangs behind the head AND the body (so it never covers the shirt
    // or name tag). It lives behind the torso and copies the head's movement every frame.
    const back = this.scene.add.graphics();
    drawHairBack(back, hair.style, hair.color);
    this.hairBack = this.scene.add.container(0, 0, [back]);
    this.upper.addAt(this.hairBack, 0);
    const m = new Phaser.GameObjects.Components.TransformMatrix();
    const u = new Phaser.GameObjects.Components.TransformMatrix();
    const out = new Phaser.GameObjects.Components.TransformMatrix();
    this.syncHairBack = () => {
      if (!this.head.scene) return;
      this.head.getWorldTransformMatrix(m);
      this.upper.getWorldTransformMatrix(u);
      u.invert();
      u.multiply(m, out);
      const d = out.decomposeMatrix();
      this.hairBack.setPosition(d.translateX, d.translateY).setRotation(d.rotation).setScale(d.scaleX, d.scaleY);
    };
    this.scene.events.on('postupdate', this.syncHairBack);

    const g = this.scene.add.graphics();
    // Ears, then the big head over them.
    blob(g, skin, -165, 12, 62, 94);
    blob(g, skin, 165, 12, 62, 94);
    g.fillStyle(dark);
    g.fillEllipse(-165, 12, 26, 50);
    g.fillEllipse(165, 12, 26, 50);
    blob(g, skin, 0, 0, 330, 370);

    // Bald shine
    g.fillStyle(0xffffff, 0.35);
    g.fillEllipse(55, -140, 70, 28);

    // Eye whites and the nose
    for (const e of this.eyes) blob(g, 0xffffff, e.x, e.y, e.r * 2, e.r * 2);
    drawNose(g, this.look.nose, skin);
    this.head.add(g);

    this.pupils = this.scene.add.graphics();
    this.pupils.fillStyle(OUTLINE);
    for (const e of this.eyes) this.pupils.fillCircle(e.px, e.py, e.pr);
    this.head.add(this.pupils);

    // Smug, heavy eyelids covering the top of each eye (only with the smug face).
    this.lids = this.scene.add.graphics();
    for (const e of this.eyes) {
      this.lids.fillStyle(skin);
      this.lids.lineStyle(LINE, OUTLINE);
      this.lids.beginPath();
      this.lids.arc(e.x, e.y, e.r, Math.PI + 0.35, Math.PI * 2 - 0.35, false);
      this.lids.closePath();
      this.lids.fillPath();
      this.lids.strokePath();
    }
    this.head.add(this.lids);

    // Brows and mouth: one face at a time (smug / worried / scared / ko).
    this.faces = drawExpressions(this.scene, this.look, this.eyes);
    this.head.add(Object.values(this.faces));
    this.expression = 'smug';

    const tache = this.scene.add.graphics();
    drawMoustache(tache, this.look.moustache, hair.color);
    this.head.add(tache);

    // Per eye: a relaxed closed eye (for blinks) and a squeezed-shut eye (for pain).
    this.closedEyes = [];
    this.painEyes = [];
    this.eyes.forEach((e, i) => {
      const c = this.scene.add.graphics();
      blob(c, skin, e.x, e.y, e.r * 2, e.r * 2);
      c.lineStyle(LINE, OUTLINE);
      curve(c, e.x - e.r + 6, e.y + 4, e.x, e.y + 16, e.x + e.r - 6, e.y + 4);
      c.setVisible(false);
      this.closedEyes.push(c);

      const p = this.scene.add.graphics();
      blob(p, skin, e.x, e.y, e.r * 2, e.r * 2);
      p.lineStyle(LINE + 2, OUTLINE);
      const s = i === 0 ? 1 : -1; // ">" on the left eye, "<" on the right
      p.strokePoints([
        { x: e.x - s * e.r * 0.5, y: e.y - e.r * 0.45 },
        { x: e.x + s * e.r * 0.45, y: e.y },
        { x: e.x - s * e.r * 0.5, y: e.y + e.r * 0.45 },
      ]);
      p.setVisible(false);
      this.painEyes.push(p);

      this.head.add([c, p]);
    });

    const specs = this.scene.add.graphics();
    drawGlasses(specs, this.look.glasses, this.eyes);
    this.head.add(specs);

    // Hair on top of the face, so wet strands can flop over an eye. Then the hat.
    this.hairDry = this.scene.add.graphics();
    drawHairDry(this.hairDry, hair.style, hair.color);
    this.hairWet = this.scene.add.graphics();
    drawHairWet(this.hairWet, hair.style, hair.color);
    this.hairWet.setVisible(false);
    const hat = this.scene.add.graphics();
    drawHat(hat, this.look.hat);
    this.head.add([this.hairDry, this.hairWet, hat]);

    // Bruises, bumps and bandages on top of everything.
    const dmg = drawHeadDamage(this.scene, this.look);
    this.head.add(Object.values(dmg));
    Object.assign(this.damage, dmg);
  }

  // Little yellow stars that circle the head when he is dazed.
  drawStars() {
    const c = this.scene.add.container(0, -215);
    for (let i = 0; i < 3; i++) {
      const g = this.scene.add.graphics();
      const pts = starPoints(0, 0, 22, 9);
      g.fillStyle(0xffd34d);
      g.fillPoints(pts, true);
      g.lineStyle(4, OUTLINE);
      g.strokePoints(pts, true);
      c.add(g);
    }
    c.setVisible(false);
    this.neck.add(c);
    this.stars = c;
    this.placeStars(0);
  }

  /** Put the stars around a flat circle above the head, turned by angle a. */
  placeStars(a) {
    this.stars.list.forEach((g, i) => {
      const t = a + (i * Math.PI * 2) / 3;
      g.setPosition(Math.cos(t) * 110, Math.sin(t) * 30);
      g.setScale(0.8 + 0.25 * Math.sin(t)); // nearer = bigger
    });
  }

  showStars(on) {
    this.stars.setVisible(on);
    if (on && !this.starSpin) {
      this.starSpin = this.scene.tweens.addCounter({
        from: 0,
        to: Math.PI * 2,
        duration: 800,
        repeat: -1,
        onUpdate: (tw) => this.placeStars(tw.getValue()),
      });
    } else if (!on && this.starSpin) {
      this.starSpin.remove();
      this.starSpin = null;
    }
  }

  // ---------- Idle life ----------

  startIdle() {
    // Breathing
    this.breath = this.scene.tweens.add({
      targets: this.upper, scaleY: 1.015, duration: 1200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
    });
    // Smug head sway
    this.head.setAngle(-2);
    this.sway = this.scene.tweens.add({
      targets: this.head, angle: 2, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
    });
    // Blink now and then
    const blink = () => {
      if (this.ko || !this.scene) return;
      this.blinking = true;
      this.refreshEyes();
      this.scene.time.delayedCall(120, () => {
        if (!this.scene) return;
        this.blinking = false;
        this.refreshEyes();
      });
      this.blinkTimer = this.scene.time.delayedCall(Phaser.Math.Between(2000, 5000), blink);
    };
    this.blinkTimer = this.scene.time.delayedCall(2000, blink);
  }

  refreshEyes() {
    const now = this.scene.time.now;
    for (let i = 0; i < 2; i++) {
      const pain = !this.ko && now < this.squintUntil[i];
      this.painEyes[i].setVisible(pain);
      this.closedEyes[i].setVisible(!this.ko && this.blinking && !pain);
    }
  }

  // ---------- Damage and health ----------

  setExpression(name) {
    if (name === this.expression) return;
    this.expression = name;
    for (const [key, g] of Object.entries(this.faces)) g.setVisible(key === name);
    this.lids.setVisible(name === 'smug');
    this.pupils.setVisible(name !== 'ko');
  }

  /** Show the wear and tear for this many hits taken (0..10). */
  setDamage(hits) {
    for (const step of DAMAGE_SCHEDULE) {
      if (hits < step.at) continue;
      for (const name of step.show) {
        if (name === 'tieCrooked') {
          if (this.tie && !this.tieKnocked) {
            this.tieKnocked = true;
            this.scene.tweens.add({ targets: this.tie, angle: 24, duration: 400, ease: 'Back.easeOut' });
          }
          continue;
        }
        const g = this.damage[name];
        if (g && !g.visible) {
          g.setVisible(true).setAlpha(0);
          this.scene.tweens.add({ targets: g, alpha: 1, duration: 200 });
        }
      }
    }
    this.setExpression(expressionFor(hits));
  }

  /** All better: bruises, plasters and messy clothes fade away and the smug face returns. */
  heal() {
    if (this.ko) return;
    for (const g of Object.values(this.damage)) {
      if (!g.visible) continue;
      this.scene.tweens.add({ targets: g, alpha: 0, duration: 400, onComplete: () => g.setVisible(false).setAlpha(1) });
    }
    if (this.tie && this.tieKnocked) {
      this.tieKnocked = false;
      this.scene.tweens.add({ targets: this.tie, angle: 0, duration: 400, ease: 'Back.easeOut' });
    }
    this.setExpression(expressionFor(0));
  }

  /** Health is gone: he keels over, X-eyed, tongue out, stars circling. */
  knockOut() {
    if (this.ko) return;
    this.ko = true;
    const t = this.scene.tweens;
    for (const target of [this, this.upper, this.neck, this.head, this.pupils]) t.killTweensOf(target);
    // Back to a standing pose, then fall.
    this.down = false;
    this.legs.setVisible(true);
    this.sitLegs.setVisible(false);
    this.shadow.setVisible(false);
    this.upper.setPosition(0, HIPS_Y).setScale(1);
    this.neck.setPosition(0, -400).setAngle(0);
    this.head.setAngle(0);
    this.setScale(this.baseScale).setAngle(0).setPosition(this.x, this.baseY);
    this.setExpression('ko');
    this.refreshEyes();
    sfx.ko();
    this.say('ko');

    t.add({
      targets: this,
      angle: 90,
      x: this.scene.scale.width / 2 - 265 * this.baseScale, // lying down, centred on screen
      scale: 0.82 * this.baseScale,
      duration: 700,
      ease: 'Bounce.easeOut',
      onComplete: () => {
        sfx.plop();
        this.showStars(true);
      },
    });
  }

  // ---------- Getting hit ----------

  /**
   * What is at world point (x, y)?
   * Returns { zone: 'eye' | 'head' | 'body', eye?: 0|1, local: {x, y} } or null for a miss.
   * For eye and head hits, local is in head coordinates.
   */
  hitTest(x, y) {
    const h = this.head.getWorldTransformMatrix().applyInverse(x, y);
    for (let i = 0; i < this.eyes.length; i++) {
      const e = this.eyes[i];
      if (Phaser.Math.Distance.Between(h.x, h.y, e.x, e.y) < e.r + 14) {
        return { zone: 'eye', eye: i, local: { x: h.x, y: h.y } };
      }
    }
    if ((h.x / 190) ** 2 + (h.y / 195) ** 2 <= 1) return { zone: 'head', local: { x: h.x, y: h.y } };

    const u = this.upper.getWorldTransformMatrix().applyInverse(x, y);
    const bw = this.look.bodyWidth;
    if (Math.abs(u.x) < bw / 2 + 45 && u.y > -265 && u.y < 5) return { zone: 'body', local: { x: u.x, y: u.y } };

    const a = this.getWorldTransformMatrix().applyInverse(x, y);
    if (Math.abs(a.x) < 70 && a.y > -140 && a.y < 10) return { zone: 'body', local: { x: a.x, y: a.y } };

    return null;
  }

  /**
   * Which part of him is at world point (x, y)? Used by the creator screen.
   * Returns 'hair' | 'eyes' | 'brows' | 'nose' | 'mouth' | 'face' | 'name' | 'tie' | 'shirt' | 'pants' | null.
   */
  partAt(x, y) {
    const h = this.head.getWorldTransformMatrix().applyInverse(x, y);
    if (this.eyes.some((e) => Phaser.Math.Distance.Between(h.x, h.y, e.x, e.y) < e.r + 8)) return 'eyes';
    const inHead = (h.x / 192) ** 2 + (h.y / 198) ** 2 <= 1;
    const hatTop = this.look.hat === 'tophat' ? -340 : this.look.hat === 'party' ? -360 : -280;
    if (h.y < -128 && h.y > hatTop && Math.abs(h.x) < 215) return 'hair'; // top of the head, hair and hat
    if (inHead && h.y >= -150 && h.y < -55 && Math.abs(h.x) < 135) return 'brows';
    if ((h.x / 62) ** 2 + ((h.y - 50) / 50) ** 2 <= 1) return 'nose';
    if (inHead && h.y >= 88 && h.y < 175 && Math.abs(h.x) < 100) return 'mouth';
    if (inHead || (Math.abs(Math.abs(h.x) - 165) < 35 && Math.abs(h.y - 12) < 50)) return 'face'; // incl. ears

    const u = this.upper.getWorldTransformMatrix().applyInverse(x, y);
    const bw = this.look.bodyWidth;
    if (Math.abs(u.x) < 92 && u.y > -190 && u.y < -90) return 'name';
    if (this.tie && Math.abs(u.x) < 26 && u.y > -236 && u.y < -56) return 'tie';
    if (Math.abs(u.x) < bw / 2 + 45 && u.y > -265 && u.y < 5) return 'shirt';

    const a = this.getWorldTransformMatrix().applyInverse(x, y);
    if (Math.abs(a.x) < 100 && a.y > -140 && a.y < 20) return 'pants';
    return null;
  }

  /** Head snaps away from the hit side, then wobbles back. */
  jolt(fromX, power = 1) {
    if (this.ko) return;
    const t = this.scene.tweens;
    t.killTweensOf(this.neck);
    const dir = fromX < 0 ? 1 : -1;
    const kick = Phaser.Math.Clamp(8 + power * 2, 8, 20) * dir;
    t.add({
      targets: this.neck,
      angle: kick,
      x: dir * 12,
      duration: 70,
      ease: 'Quad.easeOut',
      onComplete: () => t.add({ targets: this.neck, angle: 0, x: 0, duration: 700, ease: 'Elastic.easeOut' }),
    });
  }

  /** Whole body squashes for a moment. */
  flinch() {
    if (this.down || this.ko) return;
    const t = this.scene.tweens;
    t.killTweensOf(this);
    const s = this.baseScale;
    this.setScale(s);
    t.add({ targets: this, scaleX: 1.06 * s, scaleY: 0.94 * s, duration: 80, yoyo: true, ease: 'Quad.easeOut' });
  }

  /** Squeeze one eye (0 or 1) shut for ms. */
  squint(eye, ms) {
    this.squintUntil[eye] = Math.max(this.squintUntil[eye], this.scene.time.now + ms);
    this.refreshEyes();
    this.scene.time.delayedCall(ms + 20, () => this.refreshEyes());
  }

  /** Roll the eyes up (at something on his head) for ms. */
  lookUp(ms) {
    if (this.ko) return;
    const t = this.scene.tweens;
    t.killTweensOf(this.pupils);
    t.add({ targets: this.pupils, y: -14, duration: 150, ease: 'Quad.easeOut' });
    t.add({ targets: this.pupils, y: 0, delay: ms, duration: 200 });
  }

  /** Get wet: where = 'head' (flat hair, drips) or 'body' (wet shirt, drips). */
  soak(where, ms) {
    this.wetUntil[where] = Math.max(this.wetUntil[where], this.scene.time.now + ms);
    this.refreshWet();
    if (this.dripTimer) return;
    this.dripTimer = this.scene.time.addEvent({
      delay: 110,
      loop: true,
      callback: () => {
        const now = this.scene.time.now;
        const head = now < this.wetUntil.head;
        const body = now < this.wetUntil.body;
        if (!head && !body) {
          this.dripTimer.remove();
          this.dripTimer = null;
          this.refreshWet();
          return;
        }
        if (head) {
          // Drip from the jaw line.
          const a = Phaser.Math.FloatBetween(0.1, 0.9) * Math.PI;
          const p = this.head.getWorldTransformMatrix().transformPoint(Math.cos(a) * 165, Math.sin(a) * 180);
          drip(this.scene, p.x, p.y);
        }
        if (body && Math.random() < 0.6) {
          const bw = this.look.bodyWidth;
          const p = this.upper.getWorldTransformMatrix().transformPoint(Phaser.Math.Between(-bw / 2 + 15, bw / 2 - 15), 0);
          drip(this.scene, p.x, p.y);
        }
      },
    });
  }

  refreshWet() {
    const now = this.scene.time.now;
    const head = now < this.wetUntil.head;
    this.hairWet.setVisible(head);
    this.hairDry.setVisible(!head);
    this.wetShirt.setVisible(now < this.wetUntil.body);
  }

  /** Feet fly out, he lands on his butt, sees stars, then gets back up. */
  slip() {
    if (this.down || this.ko) return;
    this.down = true;
    const t = this.scene.tweens;
    t.killTweensOf(this);
    this.setScale(this.baseScale);
    const dir = Math.random() < 0.5 ? -1 : 1;
    sfx.slip();

    // Up in the air, tilting...
    t.add({
      targets: this,
      y: this.baseY - 50,
      angle: dir * 14,
      duration: 150,
      ease: 'Quad.easeOut',
      onComplete: () => {
        if (this.ko) return;
        // ...and down on his butt.
        this.legs.setVisible(false);
        this.sitLegs.setVisible(true);
        this.showStars(true);
        this.squint(0, 900);
        this.squint(1, 900);
        t.add({ targets: this, y: this.baseY, angle: 0, duration: 160, ease: 'Quad.easeIn' });
        t.add({ targets: this.upper, y: SIT_Y, duration: 160, ease: 'Quad.easeIn' });
        this.jolt(dir, 3);
        this.scene.time.delayedCall(150, () => {
          if (this.ko) return;
          sfx.plop();
          this.say('slip');
        });
      },
    });

    // Back on his feet.
    this.scene.time.delayedCall(1900, () => {
      if (this.ko) return;
      this.showStars(false);
      this.sitLegs.setVisible(false);
      this.legs.setVisible(true);
      t.add({
        targets: this.upper,
        y: HIPS_Y,
        duration: 300,
        ease: 'Back.easeOut',
        onComplete: () => {
          this.down = false;
        },
      });
    });
  }

  /** Say a random line for this reaction (from their voice pack) in a speech bubble. */
  say(key) {
    if (this.ko && key !== 'ko') return; // knocked out: only his last words
    const options = linesFor(this.look, key);
    if (!options.length) return;
    this.lastLines = this.lastLines || {};
    const fresh = options.length > 1 ? options.filter((l) => l !== this.lastLines[key]) : options;
    const line = Phaser.Utils.Array.GetRandom(fresh);
    this.lastLines[key] = line;
    speak(line, voiceFor(this.look));
    const scene = this.scene;

    if (this.bubble) {
      scene.tweens.killTweensOf(this.bubble);
      this.bubble.destroy();
    }
    const text = scene.add
      .text(0, 0, line, {
        fontFamily: 'Arial Black, Arial, sans-serif',
        fontSize: '30px',
        color: '#2b2b35',
        align: 'center',
        wordWrap: { width: 260 },
      })
      .setOrigin(0.5);
    const w = text.width + 40;
    const h = text.height + 28;

    // Up and to the right of the head, kept on screen.
    const anchor = this.head.getWorldTransformMatrix().transformPoint(110, -200);
    const x = Phaser.Math.Clamp(anchor.x + w / 2 - 30, w / 2 + 10, scene.scale.width - w / 2 - 10);
    const y = Math.max(anchor.y - h / 2 - 20, h / 2 + 10);

    const bg = scene.add.graphics();
    bg.fillStyle(0xffffff);
    bg.lineStyle(LINE, OUTLINE);
    // Tail pointing down-left at the head
    const tail = [-w / 2 + 30, h / 2 - 4, -w / 2 + 70, h / 2 - 4, -w / 2 + 14, h / 2 + 34];
    bg.fillTriangle(...tail);
    bg.strokeTriangle(...tail);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 22);
    bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 22);
    bg.fillRect(-w / 2 + 33, h / 2 - 8, 34, 6); // hide the outline where the tail joins

    const bubble = scene.add.container(x, y, [bg, text]).setDepth(9).setScale(0);
    this.bubble = bubble;
    scene.tweens.add({ targets: bubble, scale: 1, duration: 180, ease: 'Back.easeOut' });
    scene.tweens.add({
      targets: bubble,
      alpha: 0,
      delay: 1400,
      duration: 250,
      onComplete: () => {
        if (this.bubble === bubble) this.bubble = null;
        bubble.destroy();
      },
    });
  }

  /** Stick an object onto the head at a head-local point (it then moves with the head). */
  stickToHead(obj, local) {
    const s = this.look.headSize;
    const headRot = this.neck.rotation + this.head.rotation;
    this.head.add(obj);
    obj.setPosition(local.x, local.y);
    obj.setScale(obj.scaleX / s, obj.scaleY / s);
    obj.rotation -= headRot;
  }

  /** Take a stuck object off the head and put it back in the scene where it is now. */
  unstickFromHead(obj) {
    if (!obj.parentContainer) return; // already removed (e.g. the scene restarted)
    const m = obj.getWorldTransformMatrix();
    const s = this.look.headSize;
    const headRot = this.neck.rotation + this.head.rotation;
    this.head.remove(obj);
    this.scene.add.existing(obj);
    obj.setPosition(m.tx, m.ty);
    obj.setScale(obj.scaleX * s, obj.scaleY * s);
    obj.rotation += headRot;
  }
}
