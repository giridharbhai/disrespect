import Phaser from 'phaser';
import { sfx } from '../fx/sound.js';
import { blob } from '../avatar/draw.js';

const OUTLINE = 0x2b2b35;
const COVER = 0x2f5fd0;
const PAGES = 0xfdfdf6;

/**
 * Heavy textbook: THUD!
 * Head/eye hit: a big jolt, a lump swells up, and the book drops and lands open on the floor.
 * Body hit: "OOF", a flinch, and the book drops.
 * Miss: thuds against the wall and falls open.
 */
export const textbook = {
  name: 'Textbook',
  color: COVER,
  spin: true,

  /** A thick closed book: cover, page edges, title. */
  create(scene) {
    const g = scene.add.graphics();
    g.fillStyle(PAGES);
    g.lineStyle(4, OUTLINE);
    g.fillRect(-44, -30, 88, 64);
    g.strokeRect(-44, -30, 88, 64);
    g.lineStyle(2, 0xcfcfc4);
    for (const y of [-18, -8, 2, 12, 22]) g.lineBetween(-40, y, 40, y); // page edges
    g.fillStyle(COVER);
    g.lineStyle(4, OUTLINE);
    g.fillRoundedRect(-50, -38, 100, 20, 6);
    g.strokeRoundedRect(-50, -38, 100, 20, 6);
    g.fillRoundedRect(-50, 28, 100, 14, 6);
    g.strokeRoundedRect(-50, 28, 100, 14, 6);
    g.fillStyle(0xffd34d);
    g.fillRect(-20, -32, 40, 7); // title on the spine
    return g;
  },

  icon(scene) {
    const g = this.create(scene);
    g.setRotation(-0.25);
    return g;
  },

  onHit(scene, avatar, obj, hit, { power }) {
    sfx.thud();
    sfx.bonk();
    if (hit.zone === 'body') {
      avatar.flinch();
      avatar.say('bookBody');
    } else {
      avatar.jolt(hit.local.x, power + 2.5);
      avatar.squint(0, 900);
      avatar.squint(1, 900);
      lump(scene, avatar, hit.local);
      avatar.say('bookHead');
    }
    fallOpen(scene, obj);
  },

  onMiss(scene, obj, { dir }) {
    scene.tweens.add({
      targets: obj,
      x: obj.x + dir.x * 120,
      y: obj.y + dir.y * 120,
      scale: obj.scale * 0.8,
      duration: 120,
      onComplete: () => {
        sfx.thud();
        fallOpen(scene, obj);
      },
    });
  },
};

/** A big lump on the head that swells up, then shrinks away. */
function lump(scene, avatar, local) {
  const g = scene.add.graphics();
  blob(g, avatar.look.skin, 0, 0, 76, 56);
  g.fillStyle(0xe2626f, 0.4);
  g.fillEllipse(0, 4, 46, 28);
  g.fillStyle(0xffffff, 0.5);
  g.fillEllipse(-12, -10, 20, 10);
  g.setPosition(Phaser.Math.Clamp(local.x, -110, 110), Math.min(local.y, -150));
  g.setScale(0.2);
  avatar.head.add(g);
  scene.tweens.add({ targets: g, scale: 1, duration: 300, ease: 'Back.easeOut' });
  scene.tweens.add({ targets: g, scale: 0, delay: 4000, duration: 400, onComplete: () => g.destroy() });
}

/** Drop to the floor with a thud and lie there open. */
function fallOpen(scene, obj) {
  scene.tweens.add({
    targets: obj,
    y: scene.floorY + 50,
    x: obj.x + Phaser.Math.Between(-60, 60),
    rotation: obj.rotation + Phaser.Math.FloatBetween(2, 4),
    duration: 500,
    ease: 'Quad.easeIn',
    onComplete: () => {
      sfx.thud();
      const x = obj.x;
      const y = obj.y;
      const s = obj.scale;
      obj.destroy();
      const book = scene.add.graphics().setDepth(5);
      book.fillStyle(COVER);
      book.lineStyle(4, OUTLINE);
      book.fillRoundedRect(-62, -20, 124, 40, 6);
      book.strokeRoundedRect(-62, -20, 124, 40, 6);
      book.fillStyle(PAGES);
      book.fillRect(-56, -16, 54, 32);
      book.fillRect(2, -16, 54, 32);
      book.lineStyle(2, 0x8a8578);
      for (const ly of [-8, 0, 8]) {
        book.lineBetween(-50, ly, -8, ly);
        book.lineBetween(8, ly, 50, ly);
      }
      book.setPosition(x, y).setScale(s);
      scene.tweens.add({ targets: book, alpha: 0, delay: 2000, duration: 500, onComplete: () => book.destroy() });
    },
  });
}
