import { sfx } from '../fx/sound.js';
import { shade } from '../avatar/draw.js';
import { bounceOff } from './rubberChicken.js';

const OUTLINE = 0x2b2b35;
const SOLE = 0xd33a2c;
const STRAP = 0x3d8fe0;

/**
 * Slipper / flip-flop: THWACK!
 * Head/eye hit: a big jolt and a red slipper-shaped mark on the face that slowly fades.
 * Body hit: a dusty sole print on the clothes.
 * Then it bounces off and lands on the floor.
 */
export const slipper = {
  name: 'Slipper',
  color: SOLE,
  spin: true, // flips end over end

  /** Flip-flop seen from above: long sole, toe to the right, a strap. */
  create(scene) {
    const g = scene.add.graphics();
    drawSole(g, SOLE, 1);
    // the strap (a V from the toe post)
    g.lineStyle(9, OUTLINE);
    g.beginPath();
    g.moveTo(-6, -22);
    g.lineTo(30, 0);
    g.lineTo(-6, 22);
    g.strokePath();
    g.lineStyle(6, STRAP);
    g.beginPath();
    g.moveTo(-6, -22);
    g.lineTo(30, 0);
    g.lineTo(-6, 22);
    g.strokePath();
    g.fillStyle(STRAP);
    g.fillCircle(30, 0, 5);
    return g;
  },

  icon(scene) {
    const g = this.create(scene);
    g.setRotation(-0.6);
    return g;
  },

  onHit(scene, avatar, obj, hit, { power }) {
    sfx.slap();
    if (hit.zone === 'body') {
      avatar.flinch();
      const inUpper = hit.local.y < 10 && Math.abs(hit.local.x) < 200;
      print(scene, avatar.upper, inUpper ? hit.local.x : 40, inUpper ? hit.local.y : -80, 0x7a5a3a, 0.35, 5000);
      avatar.say('slipperBody');
    } else {
      avatar.jolt(hit.local.x, power + 2);
      avatar.squint(0, 700);
      avatar.squint(1, 700);
      // The mark lands on the cheek on the side it came from.
      const side = hit.local.x >= 0 ? 1 : -1;
      print(scene, avatar.head, side * 80, 40, 0xe0362c, 0.7, 6000, side * 0.4, 1.5);
      avatar.say('slipperFace');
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
        sfx.slap(); // smacks the wall
        bounceOff(scene, obj, dir.x >= 0 ? -1 : 1);
      },
    });
  },
};

/** The sole outline (toe to the right). */
function drawSole(g, color, alpha) {
  g.fillStyle(color, alpha);
  g.lineStyle(4, OUTLINE, alpha);
  const pts = [];
  for (let i = 0; i <= 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    // wider at the toe (right), narrow at the arch, round heel (left)
    const x = Math.cos(a) * 52;
    const widthHere = 22 + 8 * Math.cos(a) - 4 * Math.cos(2 * a);
    pts.push({ x, y: Math.sin(a) * widthHere });
  }
  g.fillPoints(pts, true);
  if (alpha >= 1) {
    g.strokePoints(pts, true);
    g.fillStyle(shade(color, 0.8));
    g.fillEllipse(-26, 0, 30, 22); // heel wear
  }
}

/** A slipper-shaped mark inside `parent`, fading after `ms`. */
function print(scene, parent, x, y, color, alpha, ms, angle = 0, size = 1.05) {
  const g = scene.add.graphics();
  drawSole(g, color, alpha);
  // tread lines
  g.lineStyle(3, color, Math.min(1, alpha + 0.2));
  for (const dx of [-30, -12, 6, 24]) g.lineBetween(dx, -14, dx, 14);
  g.setPosition(x, y).setRotation(Math.PI / 2 + angle).setScale(0.3);
  parent.add(g);
  scene.tweens.add({ targets: g, scale: size, duration: 120, ease: 'Back.easeOut' });
  scene.tweens.add({ targets: g, alpha: 0, delay: ms, duration: 1200, onComplete: () => g.destroy() });
}
