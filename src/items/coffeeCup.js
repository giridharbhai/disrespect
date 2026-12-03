import Phaser from 'phaser';
import { sfx } from '../fx/sound.js';
import { splash, stain, drip } from '../fx/water.js';
import { intoWall, dropToFloor, onShirt } from './common.js';

const OUTLINE = 0x2b2b35;
const COFFEE = 0x7a4b2b;

/**
 * Coffee cup: SPLASH... HOT HOT HOT!
 * Head/eye hit: coffee splashes over the face, drips from the chin, steam rises, the face goes red
 * and they fan themselves.
 * Body hit: a big brown stain on the shirt, steam.
 * Miss: brown splash and stain on the wall.
 */
export const coffeeCup = {
  name: 'Coffee',
  color: COFFEE,
  splatColor: COFFEE,
  spin: true,

  create(scene) {
    const g = scene.add.graphics();
    const pts = [{ x: -26, y: -32 }, { x: 26, y: -32 }, { x: 19, y: 38 }, { x: -19, y: 38 }];
    g.fillStyle(0xffffff);
    g.lineStyle(4, OUTLINE);
    g.fillPoints(pts, true);
    g.strokePoints(pts, true);
    g.fillStyle(0x2b2b35);
    g.fillRoundedRect(-30, -42, 60, 13, 5); // lid
    g.fillStyle(0xb07a4f);
    g.fillRect(-23, -4, 46, 18); // sleeve
    g.fillStyle(0xffffff);
    g.fillCircle(0, 5, 5);
    return g;
  },

  icon(scene) {
    return this.create(scene);
  },

  onHit(scene, avatar, obj, hit, { power }) {
    sfx.splash();
    sfx.sizzle();
    splash(scene, obj.x, obj.y, { color: COFFEE, count: 14, size: 10, spread: 160 });
    if (hit.zone === 'body') {
      avatar.flinch();
      const p = onShirt(hit.local);
      const g = scene.add.graphics();
      g.fillStyle(COFFEE, 0.6);
      for (const [dx, dy, w, h] of [[0, 0, 120, 90], [-30, 50, 30, 70], [24, 46, 22, 50]]) g.fillEllipse(dx, dy, w, h);
      g.setPosition(p.x, p.y);
      avatar.upper.add(g);
      scene.tweens.add({ targets: g, alpha: 0, delay: 6000, duration: 1200, onComplete: () => g.destroy() });
      steamFrom(scene, () => avatar.upper.getWorldTransformMatrix().transformPoint(p.x, p.y - 30), 4);
      avatar.say('coffeeBody');
    } else {
      avatar.jolt(hit.local.x, power);
      avatar.squint(0, 1500);
      avatar.squint(1, 1500);
      // brown wet face + red hot cheeks
      const g = scene.add.graphics();
      g.fillStyle(COFFEE, 0.45);
      g.fillEllipse(0, 0, 180, 120);
      g.fillStyle(0xe0362c, 0.35);
      g.fillCircle(-80, 40, 30);
      g.fillCircle(80, 40, 30);
      g.setPosition(Phaser.Math.Clamp(hit.local.x * 0.5, -40, 40), 20);
      avatar.head.add(g);
      scene.tweens.add({ targets: g, alpha: 0, delay: 4000, duration: 1000, onComplete: () => g.destroy() });
      steamFrom(scene, () => avatar.head.getWorldTransformMatrix().transformPoint(0, -160), 6);
      for (let i = 0; i < 3; i++) {
        scene.time.delayedCall(500 + i * 450, () => {
          if (!avatar.scene || avatar.ko) return;
          const c = avatar.head.getWorldTransformMatrix().transformPoint(Phaser.Math.Between(-40, 40), 150);
          drip(scene, c.x, c.y, COFFEE);
        });
      }
      fan(scene, avatar);
      avatar.say('coffeeHead');
    }
    dropToFloor(scene, obj, { onLand: () => sfx.thud() });
  },

  onMiss(scene, obj, { dir }) {
    intoWall(scene, obj, dir, () => {
      sfx.splash();
      splash(scene, obj.x, obj.y, { color: COFFEE, count: 12, size: 10, spread: 150 });
      stain(scene, obj.x, obj.y, COFFEE);
      dropToFloor(scene, obj, { onLand: () => sfx.thud() });
    });
  },
};

/** Steam puffs rising from a (moving) point. */
function steamFrom(scene, at, n) {
  for (let i = 0; i < n; i++) {
    scene.time.delayedCall(i * 300, () => {
      const p = at();
      const s = scene.add.circle(p.x + Phaser.Math.Between(-50, 50), p.y, 14, 0xffffff, 0.75).setDepth(9);
      scene.tweens.add({ targets: s, y: p.y - 130, scale: 2.4, alpha: 0, duration: 1100, onComplete: () => s.destroy() });
    });
  }
}

/** Fanning the face with a hand: HOT HOT HOT. */
function fan(scene, avatar) {
  const hand = scene.add.graphics();
  hand.fillStyle(avatar.look.skin);
  hand.lineStyle(4, OUTLINE);
  hand.fillRoundedRect(-24, -36, 48, 72, 20);
  hand.strokeRoundedRect(-24, -36, 48, 72, 20);
  hand.setPosition(150, 60).setScale(0);
  avatar.head.add(hand);
  scene.tweens.add({ targets: hand, scale: 1, duration: 150 });
  scene.tweens.add({ targets: hand, angle: 25, duration: 110, yoyo: true, repeat: 9, delay: 150 });
  scene.tweens.add({ targets: hand, scale: 0, delay: 2400, duration: 150, onComplete: () => hand.destroy() });
}
