import { splash, stain } from '../fx/water.js';
import { sfx } from '../fx/sound.js';
import { blob, curve, poly } from '../avatar/draw.js';

const OUTLINE = 0x2b2b35;
const CREAM = 0xfff6e3;
const CREAM_SHADE = 0xf1e2c2;
const TIN = 0xb8bcc6;
const CRUST = 0xd9a45b;
const FACE_MS = 2600; // how long the face stays covered before the wipe

/**
 * Cream pie: SPLAT.
 * Head/eye hit: the face is buried in cream, the eyes blink through two holes,
 *   the tin slides off, then they wipe the cream away in two swipes.
 * Body hit: a cream splat on the clothes that slowly fades.
 * Miss: splats on the wall and slides down.
 */
export const creamPie = {
  name: 'Cream pie',
  splatColor: CREAM, // the mess it makes when thrown back at your screen

  /** Side view, cream facing forward (+x) so it flies cream-first; tin at the back. */
  create(scene) {
    const g = scene.add.graphics();
    // tin (at the back, left)
    poly(g, TIN, [{ x: 0, y: -48 }, { x: 0, y: 48 }, { x: -20, y: 40 }, { x: -20, y: -40 }], 4);
    // crust rim
    g.fillStyle(CRUST);
    g.fillRoundedRect(-6, -52, 14, 104, 6);
    g.lineStyle(4, OUTLINE);
    g.strokeRoundedRect(-6, -52, 14, 104, 6);
    // cream dome with swirls and a cherry
    blob(g, CREAM, 22, 0, 44, 96);
    g.lineStyle(3, CREAM_SHADE);
    curve(g, 22, -30, 36, -10, 24, 10);
    curve(g, 18, 0, 32, 20, 20, 34);
    blob(g, 0xd33a2c, 46, 4, 16, 16);
    return g;
  },

  icon(scene) {
    const g = this.create(scene);
    g.setRotation(-Math.PI / 2);
    g.y = 10;
    return g;
  },

  onHit(scene, avatar, pie, hit, { power }) {
    sfx.splat();
    splash(scene, pie.x, pie.y, { color: CREAM, count: 12, size: 12, spread: 150 });

    if (hit.zone === 'body') {
      pie.destroy();
      avatar.flinch();
      bodySplat(scene, avatar, hit);
      avatar.say('pieBody');
      return;
    }

    avatar.jolt(hit.local.x, power);
    faceFullOfCream(scene, avatar);
    avatar.say('pieFace');

    // The empty pie plate stays stuck over the face for a moment, then slides off.
    pie.destroy();
    const plate = scene.add.graphics();
    blob(plate, TIN, 0, 0, 270, 270);
    plate.lineStyle(5, 0x8e939e);
    plate.strokeCircle(0, 0, 110);
    plate.strokeCircle(0, 0, 80);
    plate.fillStyle(0xffffff, 0.35);
    plate.fillEllipse(-50, -60, 70, 30); // shine
    avatar.head.add(plate);
    plate.setPosition(0, 15);
    scene.tweens.add({ targets: plate, angle: 6, duration: 120, yoyo: true, repeat: 2 }); // wobble
    scene.time.delayedCall(800, () => {
      if (!plate.scene) return;
      avatar.unstickFromHead(plate);
      plate.setDepth(6);
      scene.tweens.add({
        targets: plate,
        y: scene.floorY + 50,
        angle: 30,
        scaleY: 0.35, // turns flat as it lands
        duration: 600,
        ease: 'Quad.easeIn',
        onComplete: () => {
          sfx.thud();
          scene.tweens.add({ targets: plate, alpha: 0, delay: 700, duration: 400, onComplete: () => plate.destroy() });
        },
      });
    });
  },

  onMiss(scene, pie, { dir }) {
    scene.tweens.add({
      targets: pie,
      x: pie.x + dir.x * 120,
      y: pie.y + dir.y * 120,
      scale: pie.scale * 0.8,
      duration: 120,
      onComplete: () => {
        sfx.splat();
        stain(scene, pie.x, pie.y, CREAM);
        splash(scene, pie.x, pie.y, { color: CREAM, count: 8, spread: 100 });
        // The tin slides slowly down the wall.
        scene.tweens.add({
          targets: pie,
          y: pie.y + 120,
          alpha: 0,
          duration: 1400,
          ease: 'Sine.easeIn',
          onComplete: () => pie.destroy(),
        });
      },
    });
  },
};

/** Cover the face in cream (head coordinates), with two eye holes that blink. */
function faceFullOfCream(scene, avatar) {
  if (avatar.cream) avatar.cream.destroy(); // a second pie replaces the first

  const layer = scene.add.container(0, 0);
  const g = scene.add.graphics();
  // A lumpy mass of cream over the face, with drips running down.
  const lumps = [
    [0, 10, 300, 250], [-110, -40, 120, 120], [110, -30, 120, 120], [-60, 110, 140, 110],
    [70, 110, 140, 110], [0, -80, 180, 110],
  ];
  g.lineStyle(10, OUTLINE);
  for (const [x, y, w, h] of lumps) g.strokeEllipse(x, y, w, h);
  g.fillStyle(CREAM);
  for (const [x, y, w, h] of lumps) g.fillEllipse(x, y, w, h);
  for (const [x, len] of [[-120, 10], [-40, 40], [50, 0], [125, 25]]) {
    g.fillRoundedRect(x - 13, 120, 26, 40 + len, 13);
    g.lineStyle(5, OUTLINE);
    g.strokeRoundedRect(x - 13, 120, 26, 40 + len, 13);
  }
  g.fillStyle(CREAM);
  g.fillEllipse(0, 125, 280, 50); // smooth over the tops of the drips
  g.lineStyle(4, CREAM_SHADE);
  curve(g, -90, -10, -40, -40, 0, -10);
  curve(g, 20, 40, 70, 10, 110, 40);
  blob(g, 0xd33a2c, 30, -95, 30, 30); // the cherry landed on top
  layer.add(g);

  // Eyes blinking through holes in the cream.
  const eyes = avatar.eyes.map((e) => {
    const c = scene.add.container(e.x, e.y);
    const hole = scene.add.graphics();
    blob(hole, 0xffffff, 0, 0, e.r * 1.4, e.r * 1.4);
    hole.fillStyle(OUTLINE);
    hole.fillCircle(0, 0, e.pr);
    c.add(hole);
    layer.add(c);
    return c;
  });
  const blink = scene.tweens.add({
    targets: eyes, scaleY: 0.1, duration: 90, yoyo: true, repeat: -1, repeatDelay: 900,
  });

  avatar.head.add(layer);
  avatar.cream = layer;

  // The wipe: two swipes, each clearing part of the cream, then it's gone.
  const wipe = (delay, toAlpha, onDone) =>
    scene.time.delayedCall(delay, () => {
      if (!layer.scene) return;
      sfx.squelch();
      scene.tweens.add({ targets: layer, alpha: toAlpha, x: layer.x + 25, duration: 220, onComplete: onDone });
    });
  wipe(FACE_MS, 0.45);
  wipe(FACE_MS + 600, 0, () => {
    blink.remove();
    layer.destroy();
    if (avatar.cream === layer) avatar.cream = null;
  });
}

/** A cream splat on the clothes that fades away slowly. */
function bodySplat(scene, avatar, hit) {
  const inUpper = hit.local.y < 10 && Math.abs(hit.local.x) < 200;
  const x = inUpper ? hit.local.x : 0;
  const y = inUpper ? hit.local.y : -60;
  const g = scene.add.graphics();
  g.lineStyle(8, OUTLINE);
  g.strokeEllipse(x, y, 110, 80);
  g.fillStyle(CREAM);
  g.fillEllipse(x, y, 110, 80);
  for (const [dx, len] of [[-30, 50], [10, 70], [35, 40]]) g.fillRoundedRect(x + dx - 9, y + 20, 18, len, 9);
  blob(g, 0xd33a2c, x + 12, y - 10, 18, 18);
  avatar.upper.add(g);
  scene.tweens.add({ targets: g, alpha: 0, delay: 4000, duration: 1500, onComplete: () => g.destroy() });
}
