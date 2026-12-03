import Phaser from 'phaser';
import { sfx } from '../fx/sound.js';
import { blob } from '../avatar/draw.js';

const OUTLINE = 0x2b2b35;
const RED = 0xd33a2c;

/**
 * Dodgeball: BOING!
 * Head/eye hit: a huge jolt, dizzy stars for a moment, a red round mark.
 * Body hit: they double over a little ("Oof!").
 * The ball bounces back towards you and bounces away across the floor.
 */
export const dodgeball = {
  name: 'Dodgeball',
  color: RED,
  spin: true,

  create(scene) {
    const g = scene.add.graphics();
    blob(g, RED, 0, 0, 70, 70);
    g.lineStyle(3, 0x9a2018);
    g.beginPath();
    g.arc(-46, 0, 40, -0.8, 0.8);
    g.strokePath();
    g.beginPath();
    g.arc(46, 0, 40, Math.PI - 0.8, Math.PI + 0.8);
    g.strokePath();
    g.fillStyle(0xffffff, 0.4);
    g.fillEllipse(-14, -16, 20, 12);
    return g;
  },

  icon(scene) {
    return this.create(scene);
  },

  onHit(scene, avatar, obj, hit, { power }) {
    sfx.boing();
    if (hit.zone === 'body') {
      sfx.thud();
      avatar.flinch();
      scene.tweens.add({ targets: avatar.upper, angle: 8, duration: 120, yoyo: true, hold: 300, ease: 'Quad.easeOut' });
      avatar.say('ballBody');
    } else {
      avatar.jolt(hit.local.x, power + 3);
      avatar.squint(0, 1000);
      avatar.squint(1, 1000);
      mark(scene, avatar.head, Phaser.Math.Clamp(hit.local.x, -100, 100), Phaser.Math.Clamp(hit.local.y, -120, 60));
      // Seeing stars for a moment (not while already down or knocked out: those have their own stars).
      if (!avatar.down && !avatar.ko) {
        avatar.showStars(true);
        scene.time.delayedCall(1400, () => {
          if (!avatar.down && !avatar.ko && avatar.scene) avatar.showStars(false);
        });
      }
      avatar.say('ballHead');
    }
    rebound(scene, obj);
  },

  onMiss(scene, obj, { dir }) {
    scene.tweens.add({
      targets: obj,
      x: obj.x + dir.x * 120,
      y: obj.y + dir.y * 120,
      scale: obj.scale * 0.8,
      duration: 120,
      onComplete: () => {
        sfx.boing();
        rebound(scene, obj);
      },
    });
  },
};

/** A round red mark that fades. */
function mark(scene, head, x, y) {
  const g = scene.add.graphics();
  g.fillStyle(0xe0362c, 0.35);
  g.fillCircle(0, 0, 46);
  g.fillStyle(0xe0362c, 0.3);
  g.fillCircle(0, 0, 28);
  g.setPosition(x, y);
  head.add(g);
  scene.tweens.add({ targets: g, alpha: 0, delay: 4000, duration: 1000, onComplete: () => g.destroy() });
}

/** The ball flies back towards you (getting bigger), then drops and bounces away across the floor. */
function rebound(scene, obj) {
  const side = obj.x < scene.scale.width / 2 ? -1 : 1;
  scene.tweens.add({ targets: obj, scale: obj.scale * 1.5, y: obj.y - 80, x: obj.x + side * 60, duration: 220, ease: 'Quad.easeOut' });
  scene.tweens.add({
    targets: obj,
    y: scene.floorY + 120,
    delay: 220,
    duration: 380,
    ease: 'Bounce.easeOut',
    onComplete: () => {
      sfx.boing();
      scene.tweens.add({
        targets: obj,
        x: side < 0 ? -80 : scene.scale.width + 80,
        rotation: obj.rotation + side * 8,
        duration: 900,
        ease: 'Quad.easeIn',
        onComplete: () => obj.destroy(),
      });
    },
  });
}
