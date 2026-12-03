import Phaser from 'phaser';
import { splash, stain, drip } from '../fx/water.js';
import { sfx } from '../fx/sound.js';

const OUTLINE = 0x2b2b35;
const SHELL = 0xfbf3e4;
const YOLK = 0xffc21a;
const WHITE = 0xfdfbf0; // the runny egg white

/**
 * Egg: CRACK!
 * Head/eye hit: shell bits fly, a yolk sits where it hit with runny white dripping down; fades.
 * Body hit: yolk and goo on the clothes.
 * Miss: cracks on the wall and leaves a yellow stain.
 */
export const egg = {
  name: 'Egg',
  color: YOLK,
  splatColor: YOLK, // the mess it makes when thrown back at your screen
  spin: true,

  create(scene) {
    const g = scene.add.graphics();
    g.fillStyle(SHELL);
    g.lineStyle(4, OUTLINE);
    g.fillEllipse(0, 0, 54, 70);
    g.strokeEllipse(0, 0, 54, 70);
    g.fillStyle(0xffffff, 0.8);
    g.fillEllipse(-10, -14, 12, 18); // shine
    g.fillStyle(0xe8dcc4);
    g.fillCircle(12, 14, 3); // speckles
    g.fillCircle(4, 22, 2);
    return g;
  },

  icon(scene) {
    return this.create(scene);
  },

  onHit(scene, avatar, obj, hit, { power }) {
    crack(scene, obj.x, obj.y);
    obj.destroy();
    if (hit.zone === 'body') {
      avatar.flinch();
      const inUpper = hit.local.y < 10 && Math.abs(hit.local.x) < 200;
      goo(scene, avatar.upper, inUpper ? hit.local.x : 0, inUpper ? hit.local.y : -60, 1, 6000);
      avatar.say('eggBody');
      return;
    }
    avatar.jolt(hit.local.x, power);
    avatar.squint(0, 800);
    avatar.squint(1, 800);
    goo(scene, avatar.head, hit.local.x, Math.min(hit.local.y, 60), 1.2, 5000);
    // A few drops fall from the chin.
    for (let i = 0; i < 3; i++) {
      scene.time.delayedCall(600 + i * 500, () => {
        if (!avatar.scene || avatar.ko) return;
        const p = avatar.head.getWorldTransformMatrix().transformPoint(Phaser.Math.Between(-40, 40), 150);
        drip(scene, p.x, p.y, YOLK);
      });
    }
    avatar.say('eggHead');
  },

  onMiss(scene, obj, { dir }) {
    scene.tweens.add({
      targets: obj,
      x: obj.x + dir.x * 120,
      y: obj.y + dir.y * 120,
      scale: obj.scale * 0.8,
      duration: 120,
      onComplete: () => {
        crack(scene, obj.x, obj.y);
        stain(scene, obj.x, obj.y, YOLK);
        obj.destroy();
      },
    });
  },
};

/** CRACK: the sound, yolk drops and shell bits flying. */
function crack(scene, x, y) {
  sfx.squish();
  sfx.clatter();
  splash(scene, x, y, { color: YOLK, count: 8, size: 9, spread: 110 });
  for (let i = 0; i < 5; i++) {
    const bit = scene.add.triangle(x, y, 0, 0, 14, 4, 6, 14, SHELL).setStrokeStyle(2, OUTLINE).setDepth(7);
    scene.tweens.add({
      targets: bit,
      x: x + Phaser.Math.Between(-120, 120),
      y: scene.floorY + Phaser.Math.Between(20, 60),
      angle: Phaser.Math.Between(-400, 400),
      duration: Phaser.Math.Between(500, 800),
      ease: 'Quad.easeIn',
      onComplete: () => scene.tweens.add({ targets: bit, alpha: 0, delay: 1200, duration: 400, onComplete: () => bit.destroy() }),
    });
  }
}

/** Runny egg white with a yolk in it, inside `parent`, sliding down slowly and fading after `ms`. */
function goo(scene, parent, x, y, size, ms) {
  const g = scene.add.graphics();
  g.setPosition(x, y).setScale(size);
  // the white: a blob with long runs going down
  const runs = [[-36, 70], [-6, 100], [28, 55]];
  g.lineStyle(8, OUTLINE, 0.6); // outline first, so the runs and blob read as one shape
  g.strokeEllipse(0, 0, 120, 80);
  for (const [dx, len] of runs) g.strokeRoundedRect(dx - 10, 10, 20, len, 10);
  g.fillStyle(WHITE, 0.95);
  g.fillEllipse(0, 0, 120, 80);
  for (const [dx, len] of runs) g.fillRoundedRect(dx - 10, 10, 20, len, 10);
  g.fillStyle(0xffffff);
  g.fillEllipse(-30, -16, 22, 10); // wet shine
  // the yolk
  g.fillStyle(YOLK);
  g.lineStyle(4, OUTLINE, 0.7);
  g.fillCircle(6, -2, 26);
  g.strokeCircle(6, -2, 26);
  g.fillStyle(0xffffff, 0.7);
  g.fillEllipse(-2, -10, 12, 7);
  g.setScale(0.2 * size);
  parent.add(g);
  scene.tweens.add({ targets: g, scale: size, duration: 140, ease: 'Back.easeOut' });
  scene.tweens.add({ targets: g, y: y + 18, duration: ms, ease: 'Linear' });
  scene.tweens.add({ targets: g, alpha: 0, delay: ms, duration: 1200, onComplete: () => g.destroy() });
}
