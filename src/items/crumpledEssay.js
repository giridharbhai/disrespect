import Phaser from 'phaser';
import { sfx } from '../fx/sound.js';
import { intoWall } from './common.js';

const OUTLINE = 0x2b2b35;
const PAPER = 0xfdfdf6;

/**
 * Crumpled essay: a paper ball. Light, so it's more insult than injury.
 * Head/eye hit: "pap!", a little blink, it bounces off and unfolds on the floor: a big red F-.
 * Body hit: bounces off the chest and unfolds on the floor.
 * Miss: bounces off the wall and unfolds on the floor.
 */
export const crumpledEssay = {
  name: 'Crumpled essay',
  color: PAPER,
  spin: true,

  create(scene) {
    const g = scene.add.graphics();
    const pts = [];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const r = i % 2 ? 26 : 34;
      pts.push({ x: Math.cos(a) * r, y: Math.sin(a) * r });
    }
    g.fillStyle(PAPER);
    g.lineStyle(4, OUTLINE);
    g.fillPoints(pts, true);
    g.strokePoints(pts, true);
    g.lineStyle(2, 0xb5b5aa); // creases
    g.lineBetween(-18, -10, 4, 6);
    g.lineBetween(4, 6, 20, -14);
    g.lineBetween(-10, 18, 14, 14);
    g.lineStyle(2, 0xd33a2c); // a bit of red pen showing
    g.lineBetween(-4, -20, 10, -24);
    return g;
  },

  icon(scene) {
    return this.create(scene);
  },

  onHit(scene, avatar, obj, hit, { power }) {
    sfx.rustle(0.25);
    sfx.poke();
    if (hit.zone === 'body') {
      avatar.flinch();
      avatar.say('essayBody');
    } else {
      avatar.jolt(hit.local.x, Math.min(power, 1));
      avatar.squint(0, 400);
      avatar.squint(1, 400);
      avatar.say('essayHead');
    }
    bounceAndUnfold(scene, obj, hit.local.x >= 0 ? 1 : -1);
  },

  onMiss(scene, obj, { dir }) {
    intoWall(scene, obj, dir, () => {
      sfx.rustle(0.2);
      bounceAndUnfold(scene, obj, dir.x >= 0 ? -1 : 1);
    });
  },
};

/** Bounces up, falls to the floor, and opens out into a page with a big red F-. */
function bounceAndUnfold(scene, obj, side) {
  const x = obj.x + side * Phaser.Math.Between(60, 130);
  scene.tweens.add({ targets: obj, x, duration: 650, ease: 'Linear' });
  scene.tweens.add({
    targets: obj,
    y: obj.y - 70,
    duration: 220,
    ease: 'Quad.easeOut',
    onComplete: () => scene.tweens.add({
      targets: obj,
      y: scene.floorY + 40,
      duration: 430,
      ease: 'Quad.easeIn',
      onComplete: () => {
        sfx.rustle(0.4);
        const page = scene.add.container(obj.x, obj.y).setDepth(5).setScale(0.2).setAngle(Phaser.Math.Between(-12, 12));
        const g = scene.add.graphics();
        g.fillStyle(PAPER);
        g.lineStyle(3, OUTLINE);
        g.fillRect(-60, -42, 120, 84);
        g.strokeRect(-60, -42, 120, 84);
        g.lineStyle(2, 0xcfcfc4);
        for (const ly of [-26, -14, -2, 10, 22, 34]) g.lineBetween(-50, ly, 50, ly);
        g.lineBetween(-30, -26, 30, -14); // crease
        const f = scene.add.text(14, 0, 'F-', { fontFamily: 'Arial Black, Arial, sans-serif', fontSize: '52px', color: '#d33a2c' }).setOrigin(0.5).setAngle(-10);
        page.add([g, f]);
        obj.destroy();
        scene.tweens.add({ targets: page, scale: 1, duration: 250, ease: 'Back.easeOut' });
        scene.tweens.add({ targets: page, alpha: 0, delay: 2200, duration: 500, onComplete: () => page.destroy() });
      },
    }),
  });
}
