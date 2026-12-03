import Phaser from 'phaser';
import { sfx } from '../fx/sound.js';
import { featherBurst } from '../fx/feathers.js';
import { blob, poly, curve, shade } from '../avatar/draw.js';

const OUTLINE = 0x2b2b35;
const RUBBER = 0xf3d36b;
const COMB = 0xd33a2c;
const BEAK = 0xf08a24;

/**
 * Rubber chicken: SQUAWK + BONK.
 * Head/eye hit: big bonk, a lump swells up where it hit, a few feathers float down.
 * Body hit: squawk, flinch, feathers.
 * Then it bounces off and flops on the floor.
 */
export const rubberChicken = {
  name: 'Rubber chicken',
  color: RUBBER,
  spin: true, // cartwheels through the air

  /** Plucked rubber chicken, head to the right, legs dangling. */
  create(scene) {
    const g = scene.add.graphics();
    // legs
    g.lineStyle(6, BEAK);
    g.lineBetween(-20, 18, -30, 44);
    g.lineBetween(-4, 20, -6, 46);
    // body
    blob(g, RUBBER, -12, 0, 76, 50);
    // long floppy neck
    g.lineStyle(18, OUTLINE);
    curve(g, 18, -6, 34, -26, 46, -22);
    g.lineStyle(12, RUBBER);
    curve(g, 18, -6, 34, -26, 46, -22);
    // head, comb and beak
    blob(g, RUBBER, 52, -24, 28, 26);
    poly(g, COMB, [{ x: 44, y: -34 }, { x: 48, y: -48 }, { x: 54, y: -38 }, { x: 60, y: -50 }, { x: 62, y: -34 }], 3);
    poly(g, BEAK, [{ x: 64, y: -28 }, { x: 80, y: -22 }, { x: 64, y: -18 }], 3);
    g.fillStyle(OUTLINE);
    g.fillCircle(55, -27, 3); // eye
    // a wing
    g.lineStyle(3, shade(RUBBER, 0.75));
    curve(g, -30, -4, -12, -14, 6, -2);
    return g;
  },

  icon(scene) {
    const g = this.create(scene);
    g.setRotation(-0.4);
    g.x = -6;
    g.y = 6;
    return g;
  },

  onHit(scene, avatar, obj, hit, { power }) {
    sfx.squawk();
    featherBurst(scene, obj.x, obj.y, { count: 3, color: 0xfff3c4, spread: 90 });

    if (hit.zone === 'body') {
      sfx.thud();
      avatar.flinch();
      avatar.say('chickenBody');
    } else {
      sfx.bonk();
      avatar.jolt(hit.local.x, power + 1.5);
      avatar.squint(0, 500);
      avatar.squint(1, 500);
      lump(scene, avatar, hit.local);
      avatar.say('chickenHead');
    }
    bounceOff(scene, obj, hit.local.x >= 0 ? 1 : -1);
  },

  onMiss(scene, obj, { dir }) {
    sfx.squawk();
    scene.tweens.add({
      targets: obj,
      x: obj.x + dir.x * 200,
      y: obj.y + dir.y * 200,
      scale: obj.scale * 0.6,
      rotation: obj.rotation + 6,
      alpha: 0,
      duration: 500,
      onComplete: () => obj.destroy(),
    });
  },
};

/** A shiny pink lump that swells up on the head, then shrinks away. */
function lump(scene, avatar, local) {
  const g = scene.add.graphics();
  blob(g, 0xf2a0a0, 0, 0, 60, 46);
  g.fillStyle(0xffffff, 0.6);
  g.fillEllipse(-10, -8, 16, 9);
  g.setPosition(Phaser.Math.Clamp(local.x, -120, 120), Math.min(local.y, -60));
  g.setScale(0.2);
  avatar.head.add(g);
  scene.tweens.add({ targets: g, scale: 1, duration: 250, ease: 'Back.easeOut' });
  scene.tweens.add({ targets: g, scale: 0, delay: 3500, duration: 400, onComplete: () => g.destroy() });
}

/** Bounce up and away, then flop onto the floor and lie there for a bit. (Also used by other items.) */
export function bounceOff(scene, obj, side) {
  const x1 = obj.x + side * Phaser.Math.Between(90, 160);
  scene.tweens.add({ targets: obj, x: x1, duration: 700, ease: 'Linear' });
  scene.tweens.add({
    targets: obj,
    y: obj.y - 90,
    duration: 260,
    ease: 'Quad.easeOut',
    onComplete: () =>
      scene.tweens.add({
        targets: obj,
        y: scene.floorY + 50,
        rotation: obj.rotation + side * 4,
        duration: 440,
        ease: 'Quad.easeIn',
        onComplete: () => {
          sfx.thud();
          obj.setRotation(side * 0.2);
          scene.tweens.add({ targets: obj, alpha: 0, delay: 1500, duration: 500, onComplete: () => obj.destroy() });
        },
      }),
  });
}
