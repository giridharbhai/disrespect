import Phaser from 'phaser';
import { splash, stain } from '../fx/water.js';
import { sfx } from '../fx/sound.js';
import { blob } from '../avatar/draw.js';

const OUTLINE = 0x2b2b35;
const RED = 0xe0362c;
const RED_DARK = 0xb02218;
const SEED = 0xffe08a;
const LEAF = 0x3aa35b;

/**
 * Tomato: SQUISH.
 * Head/eye hit: a red splat right where it hit, seeds and juice running down; fades after a while.
 * Body hit: a red stain on the clothes.
 * Miss: splats on the wall and leaves a red stain.
 */
export const tomato = {
  name: 'Tomato',
  splatColor: RED, // the mess it makes when thrown back at your screen
  color: RED, // for things that need its colour (e.g. a splat thrown back at you)

  create(scene) {
    const g = scene.add.graphics();
    blob(g, RED, 0, 0, 74, 66);
    g.fillStyle(0xffffff, 0.45);
    g.fillEllipse(-14, -14, 20, 12); // shine
    // stalk and leaves on top
    g.fillStyle(LEAF);
    g.lineStyle(3, OUTLINE);
    for (const a of [-0.9, 0, 0.9, 1.8, -1.8]) {
      const pts = [{ x: 0, y: -30 }, { x: Math.cos(a - Math.PI / 2) * 22 - 4, y: -30 + Math.sin(a - Math.PI / 2) * 10 }, { x: Math.cos(a - Math.PI / 2) * 22 + 4, y: -30 + Math.sin(a - Math.PI / 2) * 10 + 6 }];
      g.fillPoints(pts, true);
      g.strokePoints(pts, true);
    }
    return g;
  },

  icon(scene) {
    const g = this.create(scene);
    g.y = 4;
    return g;
  },

  spin: true, // tumbles through the air

  onHit(scene, avatar, obj, hit, { power }) {
    sfx.squish();
    splash(scene, obj.x, obj.y, { color: RED, count: 12, size: 10, spread: 140 });
    obj.destroy();

    if (hit.zone === 'body') {
      avatar.flinch();
      const inUpper = hit.local.y < 10 && Math.abs(hit.local.x) < 200;
      splat(scene, avatar.upper, inUpper ? hit.local.x : 0, inUpper ? hit.local.y : -60, 1, 6000);
      avatar.say('tomatoBody');
      return;
    }
    avatar.jolt(hit.local.x, power);
    avatar.squint(0, 600);
    avatar.squint(1, 600);
    splat(scene, avatar.head, hit.local.x, hit.local.y, 1.3, 4500);
    avatar.say('tomatoFace');
  },

  onMiss(scene, obj, { dir }) {
    scene.tweens.add({
      targets: obj,
      x: obj.x + dir.x * 120,
      y: obj.y + dir.y * 120,
      scale: obj.scale * 0.8,
      duration: 120,
      onComplete: () => {
        sfx.squish();
        stain(scene, obj.x, obj.y, RED);
        splash(scene, obj.x, obj.y, { color: RED, count: 8, spread: 100 });
        obj.destroy();
      },
    });
  },
};

/** A tomato splat with seeds and juice drips, inside `parent`, fading after `ms`. */
function splat(scene, parent, x, y, size, ms) {
  const g = scene.add.graphics();
  g.setPosition(x, y);
  g.setScale(size);
  // irregular splat: a blob with lumps around it
  const lumps = [[0, 0, 90, 80]];
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + Phaser.Math.FloatBetween(-0.3, 0.3);
    const r = Phaser.Math.Between(34, 48);
    lumps.push([Math.cos(a) * r, Math.sin(a) * r * 0.85, Phaser.Math.Between(24, 40), Phaser.Math.Between(22, 36)]);
  }
  g.lineStyle(6, OUTLINE, 0.8);
  for (const [lx, ly, w, h] of lumps) g.strokeEllipse(lx, ly, w, h);
  g.fillStyle(RED);
  for (const [lx, ly, w, h] of lumps) g.fillEllipse(lx, ly, w, h);
  g.fillStyle(RED_DARK);
  g.fillEllipse(6, 6, 44, 36);
  // juice drips
  g.fillStyle(RED);
  for (const [dx, len] of [[-24, 40], [8, 60], [30, 30]]) g.fillRoundedRect(dx - 7, 20, 14, len, 7);
  // seeds
  g.fillStyle(SEED);
  for (let i = 0; i < 9; i++) g.fillEllipse(Phaser.Math.Between(-36, 36), Phaser.Math.Between(-28, 28), 7, 11);
  parent.add(g);
  // drips slowly run down, then it all fades
  scene.tweens.add({ targets: g, y: y + 12, duration: ms, ease: 'Linear' });
  scene.tweens.add({ targets: g, alpha: 0, delay: ms, duration: 1200, onComplete: () => g.destroy() });
}
