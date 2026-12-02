import { splash, stain } from '../fx/water.js';
import { sfx } from '../fx/sound.js';

const OUTLINE = 0x2b2b35;
const SOAK_MS = 3500;

/**
 * Water balloon: SPLASH.
 * Head/eye hit: hair goes flat and wet, comb-over flops over his eye, he drips.
 * Body hit: soaked shirt, drips.
 * Miss: splashes on the wall and leaves a wet stain.
 */
export const waterBalloon = {
  name: 'Water balloon',
  splatColor: 0x5aa9e6, // the mess it makes when thrown back at your screen

  /** Drawn centred, knot trailing to the left, so it flies front-first. */
  create(scene) {
    const g = scene.add.graphics();
    g.lineStyle(4, OUTLINE);
    g.fillStyle(0x3d8fe0);
    g.fillTriangle(-40, 0, -54, -10, -54, 10); // knot
    g.strokeTriangle(-40, 0, -54, -10, -54, 10);
    g.fillEllipse(0, 0, 86, 74);
    g.strokeEllipse(0, 0, 86, 74);
    g.fillStyle(0xffffff, 0.6);
    g.fillEllipse(14, -16, 24, 12); // shine
    return g;
  },

  icon(scene) {
    const g = this.create(scene);
    g.setRotation(-Math.PI / 2);
    g.y = -6;
    return g;
  },

  onHit(scene, avatar, balloon, hit, { power }) {
    splash(scene, balloon.x, balloon.y);
    sfx.splash();
    balloon.destroy();

    if (hit.zone === 'body') {
      avatar.flinch();
      avatar.soak('body', SOAK_MS);
      avatar.say('balloonBody');
      return;
    }
    avatar.jolt(hit.local.x, power + 1);
    avatar.squint(0, 450);
    avatar.squint(1, 450);
    avatar.soak('head', SOAK_MS);
    avatar.say('balloonHead');
  },

  onMiss(scene, balloon, { dir }) {
    // Carries on a little further, then bursts against the wall.
    scene.tweens.add({
      targets: balloon,
      x: balloon.x + dir.x * 120,
      y: balloon.y + dir.y * 120,
      scale: balloon.scale * 0.8,
      duration: 120,
      onComplete: () => {
        stain(scene, balloon.x, balloon.y);
        sfx.splash();
        splash(scene, balloon.x, balloon.y, { count: 10, spread: 110 });
        balloon.destroy();
      },
    });
  },
};
