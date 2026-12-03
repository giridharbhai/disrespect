import Phaser from 'phaser';
import { sfx } from '../fx/sound.js';
import { bounceOff } from './rubberChicken.js';

const OUTLINE = 0x2b2b35;
const BODY = 0x3b3f4a;
const BATTERY = 0xf0c040;

/**
 * TV remote: BONK + click!
 * Any hit: the battery cover flies off and two batteries pop out and bounce on the floor.
 * Head/eye hit: a jolt and a squint. Body hit: a flinch.
 */
export const tvRemote = {
  name: 'TV remote',
  color: BODY,
  spin: true,

  /** Remote seen from the front, long side horizontal (top end to the right). */
  create(scene) {
    const g = scene.add.graphics();
    g.fillStyle(BODY);
    g.fillRoundedRect(-58, -20, 116, 40, 14);
    g.lineStyle(4, OUTLINE);
    g.strokeRoundedRect(-58, -20, 116, 40, 14);
    g.fillStyle(0xe0362c);
    g.fillCircle(42, 0, 8); // power button
    g.fillStyle(0xcfd3da);
    for (const x of [-36, -22, -8, 8]) {
      g.fillCircle(x, -7, 4);
      g.fillCircle(x, 7, 4);
    }
    g.fillStyle(0x5aa9e6);
    g.fillRoundedRect(20, -6, 10, 12, 3); // little screen/arrow pad
    return g;
  },

  icon(scene) {
    const g = this.create(scene);
    g.setRotation(-0.5);
    return g;
  },

  onHit(scene, avatar, obj, hit, { power }) {
    sfx.bonk();
    sfx.clatter();
    batteries(scene, obj.x, obj.y);
    if (hit.zone === 'body') {
      avatar.flinch();
      avatar.say('remoteBody');
    } else {
      avatar.jolt(hit.local.x, power + 1);
      avatar.squint(hit.zone === 'eye' ? hit.eye : 0, 600);
      avatar.say('remoteHead');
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
        sfx.clatter();
        batteries(scene, obj.x, obj.y);
        bounceOff(scene, obj, dir.x >= 0 ? -1 : 1);
      },
    });
  },
};

/** The battery cover and two batteries fly out, bounce on the floor and roll a bit. */
function batteries(scene, x, y) {
  const parts = [];
  for (let i = 0; i < 2; i++) {
    const g = scene.add.graphics();
    g.fillStyle(BATTERY);
    g.fillRoundedRect(-14, -6, 28, 12, 4);
    g.fillStyle(OUTLINE);
    g.fillRect(-14, -6, 9, 12); // black end
    g.fillStyle(0xcfd3da);
    g.fillRect(14, -3, 3, 6); // + tip
    g.lineStyle(2, OUTLINE);
    g.strokeRoundedRect(-14, -6, 28, 12, 4);
    parts.push(g);
  }
  const cover = scene.add.graphics();
  cover.fillStyle(BODY);
  cover.fillRoundedRect(-18, -10, 36, 20, 5);
  cover.lineStyle(2, OUTLINE);
  cover.strokeRoundedRect(-18, -10, 36, 20, 5);
  parts.push(cover);

  parts.forEach((g, i) => {
    g.setPosition(x, y).setDepth(7);
    const side = i === 0 ? -1 : i === 1 ? 1 : Phaser.Math.RND.sign();
    const land = { x: x + side * Phaser.Math.Between(60, 150), y: scene.floorY + Phaser.Math.Between(25, 60) };
    // up and out, then down to the floor with a little bounce
    scene.tweens.add({ targets: g, x: land.x, duration: 750, ease: 'Linear' });
    scene.tweens.add({ targets: g, angle: side * Phaser.Math.Between(400, 800), duration: 750 });
    scene.tweens.add({
      targets: g,
      y: y - Phaser.Math.Between(60, 120),
      duration: 250,
      ease: 'Quad.easeOut',
      onComplete: () =>
        scene.tweens.add({
          targets: g,
          y: land.y,
          duration: 500,
          ease: 'Bounce.easeOut',
          onComplete: () => {
            sfx.clatter();
            scene.tweens.add({ targets: g, x: g.x + side * 30, angle: g.angle + side * 180, duration: 400, ease: 'Quad.easeOut' });
            scene.tweens.add({ targets: g, alpha: 0, delay: 2000, duration: 500, onComplete: () => g.destroy() });
          },
        }),
    });
  });
}
