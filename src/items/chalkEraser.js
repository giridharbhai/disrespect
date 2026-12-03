import Phaser from 'phaser';
import { sfx } from '../fx/sound.js';
import { bounceOff } from './rubberChicken.js';

const OUTLINE = 0x2b2b35;
const WOOD = 0xb07a4f;
const FELT = 0x55555f;
const CHALK = 0xf4f4f0;

/**
 * Chalk board eraser: POOF! A cloud of chalk dust.
 * Head/eye hit: a white dusty patch on the face, a dust cloud, and a little cough.
 * Body hit: a white eraser-shaped print on the clothes.
 * Miss: a dust cloud against the wall.
 */
export const chalkEraser = {
  name: 'Chalk eraser',
  color: WOOD,
  spin: true,

  /** Wooden block on top, grey felt below, dusted with chalk. */
  create(scene) {
    const g = scene.add.graphics();
    g.fillStyle(WOOD);
    g.lineStyle(4, OUTLINE);
    g.fillRoundedRect(-46, -20, 92, 26, 8);
    g.strokeRoundedRect(-46, -20, 92, 26, 8);
    g.fillStyle(FELT);
    g.fillRect(-46, 4, 92, 16);
    g.strokeRect(-46, 4, 92, 16);
    g.fillStyle(CHALK, 0.8);
    for (const x of [-34, -14, 8, 30]) g.fillEllipse(x, 14, 14, 6);
    g.fillStyle(0xffffff, 0.35);
    g.fillRect(-40, -16, 80, 5); // shine on the wood
    return g;
  },

  icon(scene) {
    const g = this.create(scene);
    g.setRotation(-0.3);
    return g;
  },

  onHit(scene, avatar, obj, hit, { power }) {
    sfx.poof();
    sfx.thud();
    dust(scene, obj.x, obj.y, 14);
    if (hit.zone === 'body') {
      avatar.flinch();
      const inUpper = hit.local.y < 10 && Math.abs(hit.local.x) < 200;
      patch(scene, avatar.upper, inUpper ? hit.local.x : 0, inUpper ? hit.local.y : -90, 1, 6000, true);
      avatar.say('eraserBody');
    } else {
      avatar.jolt(hit.local.x, power);
      avatar.squint(0, 1200);
      avatar.squint(1, 1200);
      patch(scene, avatar.head, Phaser.Math.Clamp(hit.local.x, -80, 80), Phaser.Math.Clamp(hit.local.y, -80, 60), 1.6, 5000, false);
      scene.time.delayedCall(700, () => {
        if (avatar.ko) return;
        sfx.cough();
        const mouth = avatar.head.getWorldTransformMatrix().transformPoint(0, 110);
        dust(scene, mouth.x, mouth.y, 5);
      });
      avatar.say('eraserHead');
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
        sfx.poof();
        dust(scene, obj.x, obj.y, 12);
        bounceOff(scene, obj, dir.x >= 0 ? -1 : 1);
      },
    });
  },
};

/** A puff of chalk dust: soft white circles spreading and fading. */
function dust(scene, x, y, count) {
  for (let i = 0; i < count; i++) {
    const c = scene.add.circle(x, y, Phaser.Math.Between(14, 30), CHALK, 0.85).setDepth(7);
    const a = Phaser.Math.FloatBetween(0, Math.PI * 2);
    const d = Phaser.Math.Between(30, 110);
    scene.tweens.add({
      targets: c,
      x: x + Math.cos(a) * d,
      y: y + Math.sin(a) * d * 0.7 - 20,
      scale: 2.2,
      alpha: 0,
      duration: Phaser.Math.Between(700, 1200),
      ease: 'Quad.easeOut',
      onComplete: () => c.destroy(),
    });
  }
}

/** A white dusty patch (eraser-shaped on clothes, a smudge on the face) inside `parent`. */
function patch(scene, parent, x, y, size, ms, square) {
  const g = scene.add.graphics();
  g.fillStyle(CHALK, 0.9);
  if (square) g.fillRoundedRect(-46, -14, 92, 28, 6);
  else for (const [dx, dy, w, h] of [[0, 0, 110, 70], [-40, 14, 50, 40], [40, -10, 56, 44], [10, 26, 60, 30]]) g.fillEllipse(dx, dy, w, h);
  g.fillStyle(0xffffff, 0.5);
  for (let i = 0; i < 8; i++) g.fillCircle(Phaser.Math.Between(-40, 40), Phaser.Math.Between(-18, 18), Phaser.Math.Between(2, 5));
  g.setPosition(x, y).setScale(0.3 * size).setRotation(Phaser.Math.FloatBetween(-0.3, 0.3));
  parent.add(g);
  scene.tweens.add({ targets: g, scale: size, duration: 120, ease: 'Back.easeOut' });
  scene.tweens.add({ targets: g, alpha: 0, delay: ms, duration: 1200, onComplete: () => g.destroy() });
}
