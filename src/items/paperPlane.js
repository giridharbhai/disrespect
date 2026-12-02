import Phaser from 'phaser';
import { sfx } from '../fx/sound.js';

const OUTLINE = 0x2b2b35;

/**
 * Paper plane: light and pointy.
 * Eye hit:  sticks in the eye, the eye squeezes shut, then the plane drops off.
 * Head/body hit: bonks off and tumbles to the floor.
 * Miss: glides away into the distance.
 */
export const paperPlane = {
  name: 'Paper plane',

  /** Fluttery paper whoosh for the whole flight. */
  throwSound(seconds) {
    sfx.paperWhoosh(seconds);
  },

  /** Drawn with the nose at (0,0), pointing right. */
  create(scene) {
    const g = scene.add.graphics();
    const top = [{ x: 0, y: 0 }, { x: -82, y: -30 }, { x: -58, y: 0 }];
    const bottom = [{ x: 0, y: 0 }, { x: -82, y: 30 }, { x: -58, y: 0 }];
    g.lineStyle(4, OUTLINE);
    g.fillStyle(0xdfe6ee);
    g.fillPoints(bottom, true);
    g.strokePoints(bottom, true);
    g.fillStyle(0xffffff);
    g.fillPoints(top, true);
    g.strokePoints(top, true);
    g.lineStyle(3, 0x9aa5b4);
    g.lineBetween(-6, 0, -64, 0); // centre fold
    return g;
  },

  /** Centred, pointing up-right, for the item button. */
  icon(scene) {
    const c = scene.add.container(0, 0);
    const p = this.create(scene);
    p.x = 41;
    c.add(p);
    c.setRotation(-Math.PI / 4);
    return c;
  },

  onHit(scene, avatar, plane, hit, { power }) {
    if (hit.zone === 'eye') {
      avatar.stickToHead(plane, hit.local);
      sfx.poke();
      avatar.say('planeEye');
      avatar.squint(hit.eye, 1300);
      avatar.jolt(hit.local.x, power + 2);
      scene.time.delayedCall(1300, () => {
        avatar.unstickFromHead(plane);
        tumble(scene, plane);
      });
      return;
    }

    if (hit.zone === 'head') {
      sfx.bonk();
      avatar.say('planeHead');
      avatar.jolt(hit.local.x, power);
      avatar.squint(0, 250);
      avatar.squint(1, 250);
    } else {
      sfx.thud();
      avatar.say('planeBody');
      avatar.flinch();
    }
    tumble(scene, plane);
  },

  onMiss(scene, plane, { dir }) {
    scene.tweens.add({
      targets: plane,
      x: plane.x + dir.x * 260,
      y: plane.y + dir.y * 260,
      scale: plane.scale * 0.5,
      alpha: 0,
      duration: 450,
      ease: 'Sine.easeOut',
      onComplete: () => plane.destroy(),
    });
  },
};

/** Bounce off and spin down to the floor, then fade. */
function tumble(scene, plane) {
  const floorY = scene.scale.height * 0.78 + 40;
  scene.tweens.add({
    targets: plane,
    x: plane.x + Phaser.Math.Between(-160, 160),
    y: floorY,
    rotation: plane.rotation + Phaser.Math.FloatBetween(-6, 6),
    duration: 750,
    ease: 'Quad.easeIn',
    onComplete: () =>
      scene.tweens.add({ targets: plane, alpha: 0, duration: 600, delay: 400, onComplete: () => plane.destroy() }),
  });
}
