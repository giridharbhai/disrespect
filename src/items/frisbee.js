import Phaser from 'phaser';
import { sfx } from '../fx/sound.js';
import { intoWall } from './common.js';

const OUTLINE = 0x2b2b35;
const DISC = 0xff7a1a;

/**
 * Frisbee: BONK!
 * Head/eye hit: a big jolt, a red line mark across the forehead, it pings off spinning.
 * Body hit: they flinch, it drops and rolls on its edge, wobbling to a stop.
 * Miss: hits the wall, drops and does the wobble on the floor.
 */
export const frisbee = {
  name: 'Frisbee',
  color: DISC,
  spin: true,

  create(scene) {
    const g = scene.add.graphics();
    g.fillStyle(DISC);
    g.lineStyle(4, OUTLINE);
    g.fillEllipse(0, 0, 96, 36);
    g.strokeEllipse(0, 0, 96, 36);
    g.lineStyle(3, 0xc85a10);
    g.strokeEllipse(0, -2, 64, 20);
    g.fillStyle(0xffffff, 0.45);
    g.fillEllipse(-20, -8, 26, 7);
    return g;
  },

  icon(scene) {
    return this.create(scene).setRotation(-0.3);
  },

  onHit(scene, avatar, obj, hit, { power }) {
    sfx.bonk();
    if (hit.zone === 'body') {
      sfx.thud();
      avatar.flinch();
      avatar.say('frisbeeBody');
      wobble(scene, obj);
      return;
    }
    avatar.jolt(hit.local.x, power + 2);
    avatar.squint(0, 900);
    avatar.squint(1, 900);
    // A red line mark where the rim hit.
    const m = scene.add.graphics();
    m.fillStyle(0xe0362c, 0.45);
    m.fillRoundedRect(-70, -8, 140, 16, 8);
    m.setPosition(Phaser.Math.Clamp(hit.local.x, -60, 60), Phaser.Math.Clamp(hit.local.y, -110, 40)).setRotation(Phaser.Math.FloatBetween(-0.3, 0.3));
    avatar.head.add(m);
    scene.tweens.add({ targets: m, alpha: 0, delay: 3500, duration: 800, onComplete: () => m.destroy() });
    avatar.say('frisbeeHead');
    // Pings off high and away, spinning.
    const side = hit.local.x >= 0 ? 1 : -1;
    scene.tweens.add({ targets: obj, x: obj.x + side * 500, y: obj.y - 300, rotation: obj.rotation + side * 12, scale: obj.scale * 0.7, duration: 700, ease: 'Quad.easeOut', onComplete: () => obj.destroy() });
  },

  onMiss(scene, obj, { dir }) {
    intoWall(scene, obj, dir, () => {
      sfx.bonk();
      wobble(scene, obj);
    });
  },
};

/** Drops to the floor and wobbles flat like a spinning plate, then fades. */
function wobble(scene, obj) {
  scene.tweens.add({
    targets: obj,
    y: scene.floorY + 50,
    rotation: 0,
    duration: 450,
    ease: 'Quad.easeIn',
    onComplete: () => {
      sfx.clatter();
      scene.tweens.add({ targets: obj, scaleY: obj.scaleY * 0.5, rotation: 0.25, duration: 90, yoyo: true, repeat: 6, ease: 'Sine.easeInOut' });
      scene.tweens.add({ targets: obj, x: obj.x + Phaser.Math.Between(-80, 80), duration: 1300, ease: 'Quad.easeOut' });
      scene.tweens.add({ targets: obj, alpha: 0, delay: 2200, duration: 400, onComplete: () => obj.destroy() });
    },
  });
}
