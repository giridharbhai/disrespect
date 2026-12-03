import Phaser from 'phaser';
import { sfx } from '../fx/sound.js';
import { bounceOff } from './rubberChicken.js';

const OUTLINE = 0x2b2b35;
const PAPER = 0xe9e7df;
const INK = 0x8a8578;

/**
 * Rolled-up newspaper: WHACK! (like swatting a fly)
 * Head/eye hit: a big jolt, a squint, and loose pages flutter down.
 * Body hit: a flinch and a page or two.
 * Then the roll bounces off onto the floor.
 */
export const newspaper = {
  name: 'Newspaper',
  color: PAPER,
  spin: true,

  /** A rolled-up newspaper with a rubber band round the middle. */
  create(scene) {
    const g = scene.add.graphics();
    g.fillStyle(PAPER);
    g.lineStyle(4, OUTLINE);
    g.fillRoundedRect(-62, -17, 124, 34, 12);
    g.strokeRoundedRect(-62, -17, 124, 34, 12);
    // print lines
    g.lineStyle(3, INK);
    for (const y of [-7, 0, 7]) {
      g.lineBetween(-50, y, -20, y);
      g.lineBetween(16, y, 50, y);
    }
    // the rolled end (spiral)
    g.fillStyle(0xd6d3c8);
    g.fillEllipse(62, 0, 14, 34);
    g.lineStyle(2, OUTLINE);
    g.strokeEllipse(62, 0, 14, 34);
    g.strokeEllipse(62, 0, 6, 16);
    // rubber band
    g.fillStyle(0xd33a2c);
    g.fillRect(-4, -18, 8, 36);
    return g;
  },

  icon(scene) {
    const g = this.create(scene);
    g.setRotation(-0.5);
    return g;
  },

  onHit(scene, avatar, obj, hit, { power }) {
    sfx.slap();
    sfx.rustle(0.3);
    if (hit.zone === 'body') {
      avatar.flinch();
      pages(scene, obj.x, obj.y, 1);
      avatar.say('newsBody');
    } else {
      avatar.jolt(hit.local.x, power + 2);
      avatar.squint(0, 600);
      avatar.squint(1, 600);
      pages(scene, obj.x, obj.y, 3);
      avatar.say('newsHead');
    }
    bounceOff(scene, obj, hit.local.x >= 0 ? 1 : -1);
  },

  onMiss(scene, obj, { dir }) {
    scene.tweens.add({
      targets: obj,
      x: obj.x + dir.x * 120,
      y: obj.y + dir.y * 120,
      scale: obj.scale * 0.8,
      duration: 120,
      onComplete: () => {
        sfx.slap();
        pages(scene, obj.x, obj.y, 1);
        bounceOff(scene, obj, dir.x >= 0 ? -1 : 1);
      },
    });
  },
};

/** Loose newspaper pages swaying down to the floor like falling leaves. */
function pages(scene, x, y, count) {
  for (let i = 0; i < count; i++) {
    const g = scene.add.graphics().setDepth(7);
    g.fillStyle(PAPER);
    g.lineStyle(3, OUTLINE);
    g.fillRect(-30, -22, 60, 44);
    g.strokeRect(-30, -22, 60, 44);
    g.fillStyle(INK);
    g.fillRect(-24, -16, 48, 8); // headline
    g.lineStyle(2, INK);
    for (const ly of [0, 7, 14]) g.lineBetween(-24, ly, 24, ly);
    g.setPosition(x + Phaser.Math.Between(-30, 30), y).setScale(0.6);
    const fall = scene.floorY + Phaser.Math.Between(20, 60) - g.y;
    const duration = 1600 + i * 300;
    scene.tweens.add({ targets: g, y: g.y + fall, scale: 0.8, duration, ease: 'Sine.easeIn' });
    // side-to-side sway while falling
    scene.tweens.add({
      targets: g,
      x: g.x + Phaser.Math.Between(50, 90) * (i % 2 ? 1 : -1),
      angle: i % 2 ? 25 : -25,
      duration: 400,
      yoyo: true,
      repeat: Math.floor(duration / 800),
      ease: 'Sine.easeInOut',
    });
    scene.tweens.add({ targets: g, alpha: 0, delay: duration + 1200, duration: 500, onComplete: () => g.destroy() });
  }
}
