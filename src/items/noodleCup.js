import Phaser from 'phaser';
import { sfx } from '../fx/sound.js';
import { splash, stain } from '../fx/water.js';
import { intoWall, dropToFloor, onShirt, stickOn } from './common.js';

const OUTLINE = 0x2b2b35;
const NOODLE = 0xf2d27a;
const BROTH = 0xe0a030;
const CUP_RED = 0xd33a2c;

/**
 * Instant noodles: SPLOSH.
 * Head/eye hit: the cup lands upside down on the head like a hat, noodles hang down over the
 * face like hair, steam rises. After a few seconds the cup tips off.
 * Body hit: noodles dangling off the shirt, a broth stain.
 * Miss: broth splash and a stain on the wall, noodles sliding down.
 */
export const noodleCup = {
  name: 'Instant noodles',
  color: CUP_RED,
  splatColor: BROTH,
  spin: true,

  create(scene) {
    const g = scene.add.graphics();
    drawCup(g);
    g.lineStyle(5, NOODLE);
    for (const x of [-14, 0, 14]) g.lineBetween(x, -34, x + 6, -54);
    return g;
  },

  icon(scene) {
    return this.create(scene);
  },

  onHit(scene, avatar, obj, hit, { power }) {
    sfx.squelch();
    sfx.splash();
    splash(scene, obj.x, obj.y, { color: BROTH, count: 8, size: 9, spread: 120 });
    obj.destroy();
    if (hit.zone === 'body') {
      avatar.flinch();
      const p = onShirt(hit.local);
      const g = scene.add.graphics();
      g.fillStyle(BROTH, 0.5);
      g.fillEllipse(0, 0, 110, 70);
      noodles(g, 70);
      stickOn(scene, avatar.upper, g, p.x, p.y, 6000, { slide: 20 });
      avatar.say('noodleBody');
      return;
    }
    avatar.jolt(hit.local.x, power);
    avatar.squint(0, 1600);
    avatar.squint(1, 1600);
    // The cup sits upside down on top of the head, noodles hanging over the face.
    const c = scene.add.container(0, -190);
    const hang = scene.add.graphics();
    noodles(hang, 190, 140);
    const cup = scene.add.graphics();
    drawCup(cup);
    cup.setRotation(Math.PI).setScale(1.6);
    c.add([hang, cup]);
    c.setScale(0.3);
    avatar.head.add(c);
    scene.tweens.add({ targets: c, scale: 1.5, duration: 150, ease: 'Back.easeOut' });
    scene.tweens.add({ targets: hang, scaleY: 1.06, duration: 300, yoyo: true, repeat: 4 }); // noodles wobble
    sfx.sizzle();
    for (let i = 0; i < 5; i++) scene.time.delayedCall(200 + i * 450, () => avatar.scene && steam(scene, avatar.head, i));
    // Tip the cup off after a while.
    scene.time.delayedCall(3200, () => {
      if (!c.scene) return;
      const p = c.getWorldTransformMatrix();
      const off = scene.add.graphics().setDepth(6);
      drawCup(off);
      off.setPosition(p.tx, p.ty).setRotation(Math.PI).setScale(1.2);
      c.destroy();
      dropToFloor(scene, off, { spin: 4, onLand: () => sfx.thud() });
    });
    avatar.say('noodleHead');
  },

  onMiss(scene, obj, { dir }) {
    intoWall(scene, obj, dir, () => {
      sfx.splash();
      splash(scene, obj.x, obj.y, { color: BROTH, count: 10, size: 10, spread: 140 });
      stain(scene, obj.x, obj.y, BROTH);
      const g = scene.add.graphics().setPosition(obj.x, obj.y).setDepth(2);
      noodles(g, 90);
      scene.tweens.add({ targets: g, y: obj.y + 110, alpha: 0, duration: 2200, ease: 'Sine.easeIn', onComplete: () => g.destroy() });
      dropToFloor(scene, obj);
    });
  },
};

/** The paper cup (open side up). */
function drawCup(g) {
  const pts = [{ x: -34, y: -34 }, { x: 34, y: -34 }, { x: 25, y: 36 }, { x: -25, y: 36 }];
  g.fillStyle(0xffffff);
  g.lineStyle(4, OUTLINE);
  g.fillPoints(pts, true);
  g.strokePoints(pts, true);
  g.fillStyle(CUP_RED);
  g.fillRect(-29, -8, 58, 16);
  g.fillStyle(0xffd34d);
  g.fillCircle(0, 0, 6);
}

/** Wavy noodles hanging down, `len` long, spread over `width`. */
function noodles(g, len, width = 80) {
  g.lineStyle(6, OUTLINE, 0.5);
  const xs = [];
  for (let x = -width / 2; x <= width / 2; x += width / 6) xs.push(x);
  for (const pass of [0, 1]) {
    g.lineStyle(pass ? 5 : 8, pass ? NOODLE : 0xc9a24a);
    for (const [i, x0] of xs.entries()) {
      const l = len * (0.6 + ((i * 37) % 10) / 25);
      g.beginPath();
      g.moveTo(x0, 0);
      for (let y = 0; y <= l; y += 12) g.lineTo(x0 + Math.sin(y / 9 + i) * 6, y);
      g.strokePath();
    }
  }
}

/** A puff of steam rising off the head. */
function steam(scene, head, i) {
  const p = head.getWorldTransformMatrix().transformPoint(Phaser.Math.Between(-60, 60), -260);
  const s = scene.add.circle(p.x, p.y, 16, 0xffffff, 0.7).setDepth(9);
  scene.tweens.add({ targets: s, y: p.y - 120, x: p.x + (i % 2 ? 20 : -20), scale: 2.2, alpha: 0, duration: 1100, onComplete: () => s.destroy() });
}
