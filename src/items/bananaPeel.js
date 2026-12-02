import Phaser from 'phaser';
import { sfx } from '../fx/sound.js';

const OUTLINE = 0x2b2b35;
const YELLOW = 0xffd43b;
const INSIDE = 0xfff3b0;

/**
 * Banana peel: spins through the air.
 * Head/eye hit: lands on his head like a hat, he looks up at it, then it drops to his feet and he slips.
 * Body hit: drops straight to his feet and he slips.
 * Miss: falls on the floor and fades.
 */
export const bananaPeel = {
  name: 'Banana peel',
  spin: true,

  /** Drawn centred: stem on top, three floppy flaps hanging down. */
  create(scene) {
    const g = scene.add.graphics();
    g.lineStyle(4, OUTLINE);
    const flapL = [{ x: -10, y: -8 }, { x: -46, y: 22 }, { x: -60, y: 48 }, { x: -40, y: 46 }, { x: -4, y: 14 }];
    const flapR = flapL.map((p) => ({ x: -p.x, y: p.y }));
    const flapM = [{ x: -10, y: 4 }, { x: -9, y: 52 }, { x: 0, y: 62 }, { x: 9, y: 52 }, { x: 10, y: 4 }];
    for (const flap of [flapL, flapR]) {
      g.fillStyle(YELLOW);
      g.fillPoints(flap, true);
      g.strokePoints(flap, true);
    }
    g.fillStyle(INSIDE);
    g.fillPoints(flapM, true);
    g.strokePoints(flapM, true);
    // Body and stem
    g.fillStyle(YELLOW);
    g.fillEllipse(0, -12, 36, 42);
    g.strokeEllipse(0, -12, 36, 42);
    g.fillStyle(0x6b4a2b);
    g.fillRect(-5, -46, 10, 16);
    g.strokeRect(-5, -46, 10, 16);
    // Brown tips
    g.fillStyle(0x6b4a2b);
    g.fillCircle(-56, 47, 5);
    g.fillCircle(56, 47, 5);
    g.fillCircle(0, 60, 5);
    return g;
  },

  icon(scene) {
    const g = this.create(scene);
    g.setScale(0.9);
    g.y = -4;
    return g;
  },

  onHit(scene, avatar, peel, hit, { power }) {
    if (hit.zone === 'body') {
      sfx.pluck();
      sfx.thud();
      avatar.flinch();
      dropToFeet(scene, avatar, peel);
      return;
    }
    // A hat!
    avatar.jolt(hit.local.x, power);
    peel.setRotation(0);
    peel.setScale(1.5);
    avatar.stickToHead(peel, { x: 10, y: -172 });
    avatar.lookUp(1600);
    sfx.pluck();
    avatar.say('bananaHat');
    scene.time.delayedCall(1800, () => {
      avatar.unstickFromHead(peel);
      dropToFeet(scene, avatar, peel);
    });
  },

  onMiss(scene, peel) {
    scene.tweens.add({
      targets: peel,
      y: scene.floorY + 60,
      rotation: peel.rotation + 3,
      duration: 500,
      ease: 'Quad.easeIn',
      onComplete: () => scene.tweens.add({ targets: peel, alpha: 0, delay: 500, duration: 500, onComplete: () => peel.destroy() }),
    });
  },
};

/** Fall to the floor right in front of his feet, then he steps on it and slips. */
function dropToFeet(scene, avatar, peel) {
  scene.tweens.add({
    targets: peel,
    x: avatar.x + Phaser.Math.Between(-30, 30),
    y: avatar.baseY + 30,
    rotation: 0,
    scale: 0.8,
    duration: 420,
    ease: 'Bounce.easeOut',
    onComplete: () => {
      scene.time.delayedCall(150, () => {
        avatar.slip();
        // The peel shoots out from under him.
        scene.tweens.add({
          targets: peel,
          x: peel.x + Phaser.Math.Between(0, 1) * 2 * 320 - 320,
          rotation: 8,
          alpha: 0,
          duration: 600,
          ease: 'Quad.easeOut',
          onComplete: () => peel.destroy(),
        });
      });
    },
  });
}
