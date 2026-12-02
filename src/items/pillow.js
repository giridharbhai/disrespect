import Phaser from 'phaser';
import { sfx } from '../fx/sound.js';
import { featherBurst, makeFeather } from '../fx/feathers.js';
import { curve } from '../avatar/draw.js';

const OUTLINE = 0x2b2b35;
const CLOTH = 0xf4f6fb;
const STITCH = 0xc5cbe0;

/**
 * Pillow: POOF.
 * Any hit: a cloud of feathers bursts out and drifts down.
 * Head/eye hit: a few feathers stay stuck in their hair, and a moment later they SNEEZE.
 * The pillow flops to the floor.
 */
export const pillow = {
  name: 'Pillow',
  color: CLOTH,

  create(scene) {
    const g = scene.add.graphics();
    const pts = [
      { x: -50, y: -30 }, { x: -60, y: -40 }, { x: 0, y: -34 }, { x: 60, y: -40 }, { x: 50, y: -30 },
      { x: 56, y: 0 }, { x: 50, y: 30 }, { x: 60, y: 40 }, { x: 0, y: 34 }, { x: -60, y: 40 }, { x: -50, y: 30 }, { x: -56, y: 0 },
    ];
    g.fillStyle(CLOTH);
    g.lineStyle(4, OUTLINE);
    g.fillPoints(pts, true);
    g.strokePoints(pts, true);
    g.lineStyle(3, STITCH);
    curve(g, -40, -18, 0, -24, 40, -18);
    curve(g, -40, 20, 0, 26, 40, 20);
    return g;
  },

  icon(scene) {
    const g = this.create(scene);
    g.setScale(0.9);
    return g;
  },

  onHit(scene, avatar, obj, hit, { power }) {
    sfx.poof();
    featherBurst(scene, obj.x, obj.y, { count: 14, spread: 170 });

    if (hit.zone === 'body') {
      avatar.flinch();
      avatar.say('pillowBody');
    } else {
      avatar.jolt(hit.local.x, power * 0.6);
      stuckFeathers(scene, avatar);
      avatar.say('pillowHead');
      // The feathers tickle their nose...
      scene.time.delayedCall(1700, () => {
        if (!avatar.scene || avatar.ko) return;
        avatar.say('sneeze');
        scene.time.delayedCall(450, () => {
          if (!avatar.scene || avatar.ko) return;
          sfx.sneeze();
          avatar.jolt(0, 2.5);
          featherBurst(scene, avatar.x, avatar.head.getWorldTransformMatrix().ty, { count: 4, spread: 120 });
        });
      });
    }
    // Flop to the floor.
    scene.tweens.add({
      targets: obj,
      y: scene.floorY + 50,
      x: obj.x + Phaser.Math.Between(-60, 60),
      rotation: Phaser.Math.FloatBetween(-0.4, 0.4),
      duration: 650,
      ease: 'Bounce.easeOut',
      onComplete: () => scene.tweens.add({ targets: obj, alpha: 0, delay: 1500, duration: 500, onComplete: () => obj.destroy() }),
    });
  },

  onMiss(scene, obj, { dir }) {
    scene.tweens.add({
      targets: obj,
      x: obj.x + dir.x * 150,
      y: obj.y + dir.y * 150,
      scale: obj.scale * 0.7,
      duration: 200,
      onComplete: () => {
        sfx.poof();
        featherBurst(scene, obj.x, obj.y, { count: 6, spread: 100 });
        scene.tweens.add({ targets: obj, y: scene.floorY + 30, alpha: 0, duration: 700, onComplete: () => obj.destroy() });
      },
    });
  },
};

/** A few feathers stuck in their hair for a while. */
function stuckFeathers(scene, avatar) {
  const spots = [
    [-90, -150, -0.5],
    [20, -185, 0.2],
    [110, -140, 0.7],
  ];
  for (const [x, y, rot] of spots) {
    const f = makeFeather(scene, 0xffffff, 1.4);
    f.setPosition(x, y);
    f.setRotation(rot);
    avatar.head.add(f);
    scene.tweens.add({ targets: f, alpha: 0, delay: 6000, duration: 800, onComplete: () => f.destroy() });
  }
}
