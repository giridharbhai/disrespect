import Phaser from 'phaser';
import { sfx } from '../fx/sound.js';
import { stain } from '../fx/water.js';
import { intoWall, stickOn, onFace, onShirt } from './common.js';

const OUTLINE = 0x2b2b35;
const CRUST = 0xd9a45b;
const CHEESE = 0xffd34d;
const PEPPERONI = 0xc0392b;
const GREASE = 0xe0a030;

/**
 * Pizza slice: SPLAT.
 * Head/eye hit: the slice sticks to the face, cheese strings hanging off, then slowly slides off.
 * Body hit: an orange grease stain with a pepperoni stuck on it.
 * Miss: sticks to the wall, then slides down.
 */
export const pizzaSlice = {
  name: 'Pizza slice',
  color: CHEESE,
  splatColor: CHEESE,
  spin: true,

  create(scene) {
    const g = scene.add.graphics();
    drawSlice(g);
    return g;
  },

  icon(scene) {
    return this.create(scene).setRotation(0.4);
  },

  onHit(scene, avatar, obj, hit, { power }) {
    sfx.splat();
    obj.destroy();
    if (hit.zone === 'body') {
      avatar.flinch();
      const p = onShirt(hit.local);
      const g = scene.add.graphics();
      g.fillStyle(GREASE, 0.6);
      g.fillEllipse(0, 0, 110, 80);
      blobPepperoni(g, 6, -4, 22);
      stickOn(scene, avatar.upper, g, p.x, p.y, 6000, { slide: 10 });
      avatar.say('pizzaBody');
      return;
    }
    avatar.jolt(hit.local.x, power);
    avatar.squint(0, 1400);
    avatar.squint(1, 1400);
    const p = onFace(hit.local);
    const g = scene.add.graphics();
    drawSlice(g, true);
    g.setRotation(Phaser.Math.FloatBetween(-0.5, 0.5));
    stickOn(scene, avatar.head, g, p.x, p.y, 3200, { size: 2.2, slide: 160 });
    avatar.say('pizzaHead');
  },

  onMiss(scene, obj, { dir }) {
    intoWall(scene, obj, dir, () => {
      sfx.splat();
      stain(scene, obj.x, obj.y, GREASE);
      scene.tweens.add({ targets: obj, y: obj.y + 120, duration: 1800, ease: 'Sine.easeIn' });
      scene.tweens.add({ targets: obj, alpha: 0, delay: 1500, duration: 400, onComplete: () => obj.destroy() });
    });
  },
};

/** A triangle slice: crust on top, cheese, pepperoni. With strings = cheese strings hanging down. */
function drawSlice(g, strings = false) {
  if (strings) {
    g.lineStyle(5, CHEESE);
    for (const [x, len] of [[-14, 46], [2, 70], [14, 38]]) g.lineBetween(x, 20, x + 2, 20 + len);
  }
  g.fillStyle(CHEESE);
  g.lineStyle(4, OUTLINE);
  g.fillTriangle(-38, -30, 38, -30, 0, 44);
  g.strokeTriangle(-38, -30, 38, -30, 0, 44);
  g.fillStyle(CRUST);
  g.fillRoundedRect(-44, -42, 88, 16, 8);
  g.strokeRoundedRect(-44, -42, 88, 16, 8);
  for (const [x, y] of [[-14, -12], [12, -8], [0, 14]]) blobPepperoni(g, x, y, 9);
}

function blobPepperoni(g, x, y, r) {
  g.fillStyle(PEPPERONI);
  g.fillCircle(x, y, r);
  g.fillStyle(0x8e2a1f);
  g.fillCircle(x - r * 0.3, y - r * 0.2, r * 0.2);
  g.fillCircle(x + r * 0.3, y + r * 0.25, r * 0.15);
}
