import Phaser from 'phaser';
import { sfx } from '../fx/sound.js';
import { intoWall, dropToFloor } from './common.js';

const OUTLINE = 0x2b2b35;
const RED = 0xd33a2c;
const METAL = 0xb8bfc8;

/**
 * Stapler: CLUNK!
 * Head/eye hit: a jolt, staples spray out, and a few stay stuck in the hair/forehead for a while.
 * Body hit: a row of staples stuck in the shirt.
 * Miss: clunks on the wall, staples spray on the floor.
 */
export const stapler = {
  name: 'Stapler',
  color: RED,
  spin: true,

  create(scene) {
    const g = scene.add.graphics();
    g.fillStyle(0x2b2b35);
    g.lineStyle(4, OUTLINE);
    g.fillRoundedRect(-52, 6, 104, 16, 6); // base
    g.strokeRoundedRect(-52, 6, 104, 16, 6);
    g.fillStyle(RED);
    g.fillRoundedRect(-56, -16, 108, 22, 10); // top arm
    g.strokeRoundedRect(-56, -16, 108, 22, 10);
    g.fillStyle(METAL);
    g.fillRect(36, -4, 14, 12); // the head where staples come out
    g.fillStyle(0xffffff, 0.4);
    g.fillRect(-48, -12, 70, 4);
    return g;
  },

  icon(scene) {
    return this.create(scene).setRotation(-0.25);
  },

  onHit(scene, avatar, obj, hit, { power }) {
    sfx.thud();
    sfx.clatter();
    spray(scene, obj.x, obj.y);
    if (hit.zone === 'body') {
      avatar.flinch();
      const g = scene.add.graphics();
      staples(g, 4);
      const inUpper = hit.local.y < 10 && Math.abs(hit.local.x) < 200;
      g.setPosition(inUpper ? hit.local.x : 0, inUpper ? hit.local.y : -80).setScale(1.6);
      avatar.upper.add(g);
      scene.tweens.add({ targets: g, alpha: 0, delay: 5000, duration: 800, onComplete: () => g.destroy() });
      avatar.say('staplerBody');
    } else {
      avatar.jolt(hit.local.x, power + 1.5);
      avatar.squint(0, 900);
      avatar.squint(1, 900);
      const g = scene.add.graphics();
      staples(g, 3);
      g.setPosition(Phaser.Math.Clamp(hit.local.x, -90, 90), Math.min(hit.local.y, -110)).setRotation(Phaser.Math.FloatBetween(-0.4, 0.4)).setScale(1.8);
      avatar.head.add(g);
      scene.tweens.add({ targets: g, alpha: 0, delay: 4500, duration: 800, onComplete: () => g.destroy() });
      avatar.say('staplerHead');
    }
    dropToFloor(scene, obj, { onLand: () => sfx.thud() });
  },

  onMiss(scene, obj, { dir }) {
    intoWall(scene, obj, dir, () => {
      sfx.thud();
      sfx.clatter();
      spray(scene, obj.x, obj.y);
      dropToFloor(scene, obj, { onLand: () => sfx.thud() });
    });
  },
};

/** A few staples in a row (stuck in something). */
function staples(g, n) {
  g.lineStyle(4, OUTLINE);
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * 26;
    g.strokeRect(x - 9, -4, 18, 8);
  }
  g.lineStyle(2, 0xe8edf2);
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * 26;
    g.strokeRect(x - 9, -4, 18, 8);
  }
}

/** Little staples flying everywhere and landing on the floor. */
function spray(scene, x, y) {
  for (let i = 0; i < 10; i++) {
    const s = scene.add.rectangle(x, y, 14, 6).setStrokeStyle(3, 0x9aa3ad).setDepth(7);
    scene.tweens.add({
      targets: s,
      x: x + Phaser.Math.Between(-160, 160),
      y: scene.floorY + Phaser.Math.Between(20, 70),
      angle: Phaser.Math.Between(-500, 500),
      duration: Phaser.Math.Between(450, 800),
      ease: 'Quad.easeIn',
      onComplete: () => scene.tweens.add({ targets: s, alpha: 0, delay: 1000, duration: 400, onComplete: () => s.destroy() }),
    });
  }
}
