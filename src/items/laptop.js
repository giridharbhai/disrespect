import Phaser from 'phaser';
import { sfx } from '../fx/sound.js';
import { intoWall } from './common.js';

const OUTLINE = 0x2b2b35;
const BODY = 0x9aa3ad;
const SCREEN = 0x2f5fd0;

/**
 * Laptop: CRACK!
 * Head/eye hit: a huge jolt, dizzy stars, a lump; the screen shatters.
 * Body hit: "OOF", doubled over a bit; the screen cracks.
 * It drops to the floor and lies there open, showing a blue error screen ":(".
 * Miss: smashes on the wall, same blue screen on the floor.
 */
export const laptop = {
  name: 'Laptop',
  color: SCREEN,
  spin: true,

  /** A half-open laptop seen from the side-ish: screen on top, keyboard below. */
  create(scene) {
    const g = scene.add.graphics();
    g.fillStyle(BODY);
    g.lineStyle(4, OUTLINE);
    g.fillRoundedRect(-50, -44, 100, 62, 6); // lid
    g.strokeRoundedRect(-50, -44, 100, 62, 6);
    g.fillStyle(SCREEN);
    g.fillRect(-42, -37, 84, 48);
    g.fillStyle(0xffffff, 0.3);
    g.fillTriangle(-42, -37, -10, -37, -42, -5); // shine
    g.fillStyle(BODY);
    g.fillRoundedRect(-58, 18, 116, 16, 6); // keyboard base
    g.strokeRoundedRect(-58, 18, 116, 16, 6);
    return g;
  },

  icon(scene) {
    return this.create(scene).setRotation(-0.15);
  },

  onHit(scene, avatar, obj, hit, { power }) {
    sfx.thud();
    sfx.shatter();
    glass(scene, obj.x, obj.y);
    if (hit.zone === 'body') {
      avatar.flinch();
      scene.tweens.add({ targets: avatar.upper, angle: 8, duration: 120, yoyo: true, hold: 300 });
      avatar.say('laptopBody');
    } else {
      avatar.jolt(hit.local.x, power + 3);
      avatar.squint(0, 1200);
      avatar.squint(1, 1200);
      if (!avatar.down && !avatar.ko) {
        avatar.showStars(true);
        scene.time.delayedCall(1500, () => !avatar.down && !avatar.ko && avatar.scene && avatar.showStars(false));
      }
      avatar.say('laptopHead');
    }
    crashOnFloor(scene, obj);
  },

  onMiss(scene, obj, { dir }) {
    intoWall(scene, obj, dir, () => {
      sfx.shatter();
      glass(scene, obj.x, obj.y);
      crashOnFloor(scene, obj);
    });
  },
};

/** Little shards of screen glass flying out. */
function glass(scene, x, y) {
  for (let i = 0; i < 8; i++) {
    const s = scene.add.triangle(x, y, 0, 0, 16, 4, 6, 18, 0xbfe3ff).setStrokeStyle(2, OUTLINE).setDepth(7);
    scene.tweens.add({
      targets: s,
      x: x + Phaser.Math.Between(-150, 150),
      y: scene.floorY + Phaser.Math.Between(20, 70),
      angle: Phaser.Math.Between(-400, 400),
      duration: Phaser.Math.Between(450, 800),
      ease: 'Quad.easeIn',
      onComplete: () => scene.tweens.add({ targets: s, alpha: 0, delay: 1200, duration: 400, onComplete: () => s.destroy() }),
    });
  }
}

/** Falls, lands with a clunk and lies open with a cracked blue error screen. */
function crashOnFloor(scene, obj) {
  scene.tweens.add({
    targets: obj,
    y: scene.floorY + 30,
    x: obj.x + Phaser.Math.Between(-50, 50),
    rotation: 0,
    duration: 480,
    ease: 'Quad.easeIn',
    onComplete: () => {
      sfx.thud();
      const x = obj.x;
      const y = obj.y;
      obj.destroy();
      const c = scene.add.container(x, y).setDepth(5);
      const g = scene.add.graphics();
      g.fillStyle(BODY);
      g.lineStyle(4, OUTLINE);
      g.fillRoundedRect(-70, -84, 140, 90, 6);
      g.strokeRoundedRect(-70, -84, 140, 90, 6);
      g.fillStyle(SCREEN);
      g.fillRect(-62, -76, 124, 74);
      g.lineStyle(2, 0xffffff, 0.8); // cracks
      g.lineBetween(-30, -76, -10, -40);
      g.lineBetween(-10, -40, -40, -10);
      g.lineBetween(-10, -40, 30, -50);
      g.lineBetween(30, -50, 60, -30);
      g.fillStyle(BODY);
      g.lineStyle(4, OUTLINE);
      g.fillRoundedRect(-80, 4, 160, 18, 6);
      g.strokeRoundedRect(-80, 4, 160, 18, 6);
      const face = scene.add.text(14, -50, ':(', { fontFamily: 'Arial, sans-serif', fontSize: '36px', color: '#ffffff' }).setOrigin(0.5);
      const err = scene.add.text(10, -18, 'ERROR', { fontFamily: 'Arial Black, Arial, sans-serif', fontSize: '14px', color: '#ffffff' }).setOrigin(0.5);
      c.add([g, face, err]);
      c.setScale(0.8);
      scene.tweens.add({ targets: c, alpha: 0, delay: 2400, duration: 500, onComplete: () => c.destroy() });
    },
  });
}
