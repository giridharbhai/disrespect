import Phaser from 'phaser';
import { splash, stain, drip } from '../fx/water.js';
import { sfx } from '../fx/sound.js';
import { blob } from '../avatar/draw.js';

const OUTLINE = 0x2b2b35;
const MUD = 0x7a5230;
const MUD_DARK = 0x5a3a1f;

/**
 * Mud ball: SPLAT!
 * Head/eye hit: a big brown splat (over an eye if it hit one), lumps and drips; fades slowly.
 * Body hit: mud all over the clothes.
 * Miss: a muddy splat on the wall.
 */
export const mudBall = {
  name: 'Mud ball',
  color: MUD,
  splatColor: MUD,
  spin: true,

  create(scene) {
    const g = scene.add.graphics();
    blob(g, MUD, 0, 0, 68, 62);
    g.fillStyle(MUD_DARK);
    for (const [x, y, r] of [[-12, 8, 7], [14, -6, 6], [4, 16, 4], [-16, -12, 4]]) g.fillCircle(x, y, r);
    g.fillStyle(0x3aa35b);
    g.fillTriangle(6, -30, 12, -44, 16, -28); // a little blade of grass
    g.fillStyle(0xffffff, 0.25);
    g.fillEllipse(-12, -14, 18, 10);
    return g;
  },

  icon(scene) {
    return this.create(scene);
  },

  onHit(scene, avatar, obj, hit, { power }) {
    sfx.splat();
    splash(scene, obj.x, obj.y, { color: MUD, count: 14, size: 10, spread: 150 });
    obj.destroy();
    if (hit.zone === 'body') {
      avatar.flinch();
      const inUpper = hit.local.y < 10 && Math.abs(hit.local.x) < 200;
      splat(scene, avatar.upper, inUpper ? hit.local.x : 0, inUpper ? hit.local.y : -80, 1.2, 7000);
      avatar.say('mudBody');
      return;
    }
    avatar.jolt(hit.local.x, power + 0.5);
    if (hit.zone === 'eye') avatar.squint(hit.eye, 1500);
    splat(scene, avatar.head, hit.local.x, hit.local.y, 1.4, 6000);
    for (let i = 0; i < 2; i++) {
      scene.time.delayedCall(700 + i * 700, () => {
        if (!avatar.scene || avatar.ko) return;
        const p = avatar.head.getWorldTransformMatrix().transformPoint(Phaser.Math.Between(-50, 50), 140);
        drip(scene, p.x, p.y, MUD);
      });
    }
    avatar.say('mudFace');
  },

  onMiss(scene, obj, { dir }) {
    scene.tweens.add({
      targets: obj,
      x: obj.x + dir.x * 120,
      y: obj.y + dir.y * 120,
      scale: obj.scale * 0.8,
      duration: 120,
      onComplete: () => {
        sfx.splat();
        stain(scene, obj.x, obj.y, MUD);
        splash(scene, obj.x, obj.y, { color: MUD, count: 8, spread: 100 });
        obj.destroy();
      },
    });
  },
};

/** A lumpy mud splat with drips inside `parent`, fading after `ms`. */
function splat(scene, parent, x, y, size, ms) {
  const g = scene.add.graphics();
  const lumps = [[0, 0, 100, 84]];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Phaser.Math.FloatBetween(-0.3, 0.3);
    const r = Phaser.Math.Between(38, 54);
    lumps.push([Math.cos(a) * r, Math.sin(a) * r * 0.85, Phaser.Math.Between(26, 44), Phaser.Math.Between(22, 38)]);
  }
  g.lineStyle(6, OUTLINE, 0.8);
  for (const [lx, ly, w, h] of lumps) g.strokeEllipse(lx, ly, w, h);
  g.fillStyle(MUD);
  for (const [lx, ly, w, h] of lumps) g.fillEllipse(lx, ly, w, h);
  g.fillStyle(MUD_DARK);
  for (let i = 0; i < 6; i++) g.fillCircle(Phaser.Math.Between(-36, 36), Phaser.Math.Between(-28, 28), Phaser.Math.Between(4, 9));
  g.fillStyle(MUD);
  for (const [dx, len] of [[-28, 50], [6, 70], [32, 36]]) g.fillRoundedRect(dx - 8, 24, 16, len, 8);
  g.setPosition(x, y).setScale(0.3 * size);
  parent.add(g);
  scene.tweens.add({ targets: g, scale: size, duration: 120, ease: 'Back.easeOut' });
  scene.tweens.add({ targets: g, y: y + 14, duration: ms, ease: 'Linear' });
  scene.tweens.add({ targets: g, alpha: 0, delay: ms, duration: 1400, onComplete: () => g.destroy() });
}
