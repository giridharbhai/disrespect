import Phaser from 'phaser';
import { splash, stain } from '../fx/water.js';
import { sfx } from '../fx/sound.js';
import { bounceOff } from './rubberChicken.js';

const OUTLINE = 0x2b2b35;
const JELLY = 0x4cc35a;
const JELLY_DARK = 0x2f9a3e;
const CUP = 0xffffff;

/**
 * Jelly cup (school lunch): SPLORP!
 * Head/eye hit: a wobbling green jelly blob sits on the face, slowly slides down and drops off.
 * Body hit: a jelly blob wobbles on the shirt.
 * Miss: green splat on the wall.
 * The empty cup bounces off.
 */
export const jellyCup = {
  name: 'Jelly cup',
  color: JELLY,
  splatColor: JELLY,
  spin: true,

  /** A plastic cup with wobbly green jelly bulging out of the top. */
  create(scene) {
    const g = scene.add.graphics();
    // jelly dome
    g.fillStyle(JELLY);
    g.lineStyle(4, OUTLINE);
    g.fillEllipse(0, -14, 64, 40);
    g.strokeEllipse(0, -14, 64, 40);
    g.fillStyle(0xffffff, 0.45);
    g.fillEllipse(-12, -22, 18, 9);
    // cup
    g.fillStyle(CUP);
    g.fillPoints([{ x: -34, y: -10 }, { x: 34, y: -10 }, { x: 24, y: 32 }, { x: -24, y: 32 }], true);
    g.strokePoints([{ x: -34, y: -10 }, { x: 34, y: -10 }, { x: 24, y: 32 }, { x: -24, y: 32 }], true);
    g.fillStyle(JELLY, 0.5);
    g.fillPoints([{ x: -30, y: -6 }, { x: 30, y: -6 }, { x: 22, y: 28 }, { x: -22, y: 28 }], true); // jelly seen through the cup
    return g;
  },

  icon(scene) {
    return this.create(scene);
  },

  onHit(scene, avatar, obj, hit, { power }) {
    sfx.squelch();
    sfx.squish();
    splash(scene, obj.x, obj.y, { color: JELLY, count: 8, size: 9, spread: 100 });
    if (hit.zone === 'body') {
      avatar.flinch();
      const inUpper = hit.local.y < 10 && Math.abs(hit.local.x) < 200;
      blob(scene, avatar, avatar.upper, inUpper ? hit.local.x : 0, inUpper ? hit.local.y : -80, 1.1);
      avatar.say('jellyBody');
    } else {
      avatar.jolt(hit.local.x, power);
      if (hit.zone === 'eye') avatar.squint(hit.eye, 1500);
      blob(scene, avatar, avatar.head, Phaser.Math.Clamp(hit.local.x, -90, 90), Phaser.Math.Clamp(hit.local.y, -110, 40), 1.4);
      avatar.say('jellyHead');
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
        sfx.squelch();
        stain(scene, obj.x, obj.y, JELLY);
        splash(scene, obj.x, obj.y, { color: JELLY, count: 8, spread: 100 });
        bounceOff(scene, obj, dir.x >= 0 ? -1 : 1);
      },
    });
  },
};

/** A wobbling jelly blob stuck inside `parent`; it slides down slowly, then plops to the floor. */
function blob(scene, avatar, parent, x, y, size) {
  const g = scene.add.graphics();
  g.fillStyle(JELLY, 0.92);
  g.lineStyle(5, OUTLINE, 0.8);
  g.fillEllipse(0, 0, 100, 74);
  g.strokeEllipse(0, 0, 100, 74);
  g.fillStyle(JELLY_DARK, 0.6);
  g.fillEllipse(10, 14, 60, 30);
  g.fillStyle(0xffffff, 0.55);
  g.fillEllipse(-22, -16, 30, 14);
  g.setPosition(x, y).setScale(0.3 * size);
  parent.add(g);
  scene.tweens.add({ targets: g, scale: size, duration: 160, ease: 'Back.easeOut' });
  // jelly wobble
  scene.tweens.add({ targets: g, scaleX: size * 1.12, scaleY: size * 0.88, delay: 160, duration: 140, yoyo: true, repeat: 6, ease: 'Sine.easeInOut' });
  // slide down...
  scene.tweens.add({ targets: g, y: y + 60, delay: 400, duration: 2600, ease: 'Sine.easeIn' });
  // ...and plop off onto the floor
  scene.time.delayedCall(3000, () => {
    if (!g.scene) return;
    const m = g.getWorldTransformMatrix();
    const wx = m.tx;
    const wy = m.ty;
    g.destroy();
    if (avatar.ko) return;
    const drop = scene.add.ellipse(wx, wy, 70 * size * avatar.baseScale, 50 * size * avatar.baseScale, JELLY).setStrokeStyle(4, OUTLINE).setDepth(6);
    scene.tweens.add({
      targets: drop,
      y: scene.floorY + 40,
      duration: 350,
      ease: 'Quad.easeIn',
      onComplete: () => {
        sfx.squelch();
        drop.setScale(1.6, 0.5);
        scene.tweens.add({ targets: drop, alpha: 0, delay: 1500, duration: 500, onComplete: () => drop.destroy() });
      },
    });
  });
}
