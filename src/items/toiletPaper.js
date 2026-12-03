import Phaser from 'phaser';
import { sfx } from '../fx/sound.js';

const OUTLINE = 0x2b2b35;
const PAPER = 0xfdfdf6;
const SHADOW = 0xdcdcd0;

/**
 * Toilet paper roll: it unravels and wraps them up like a mummy.
 * Head/eye hit: paper wound round the head (over the eyes); after a moment they tear it off.
 * Body hit: paper wound round the body, then torn off.
 * Miss: a long paper streamer hangs from the wall.
 */
export const toiletPaper = {
  name: 'Toilet paper',
  color: PAPER,
  spin: true,

  /** The roll seen from the side, with a loose end flapping. */
  create(scene) {
    const g = scene.add.graphics();
    // loose end
    g.fillStyle(PAPER);
    g.lineStyle(3, OUTLINE);
    const tail = [{ x: 20, y: 26 }, { x: 46, y: 40 }, { x: 40, y: 54 }, { x: 14, y: 40 }];
    g.fillPoints(tail, true);
    g.strokePoints(tail, true);
    // the roll
    g.fillStyle(PAPER);
    g.fillRoundedRect(-36, -30, 72, 60, 12);
    g.lineStyle(4, OUTLINE);
    g.strokeRoundedRect(-36, -30, 72, 60, 12);
    g.fillStyle(SHADOW);
    g.fillRect(-30, -4, 60, 4); // perforation-ish line
    // cardboard tube end
    g.fillStyle(0xc9a26b);
    g.fillEllipse(-36, 0, 18, 56);
    g.fillStyle(0x8a6a3b);
    g.fillEllipse(-36, 0, 8, 26);
    g.lineStyle(3, OUTLINE);
    g.strokeEllipse(-36, 0, 18, 56);
    return g;
  },

  icon(scene) {
    const g = this.create(scene);
    g.x = 4;
    g.y = -6;
    return g;
  },

  onHit(scene, avatar, obj, hit) {
    sfx.thud();
    sfx.rustle(0.6);
    obj.destroy();
    if (hit.zone === 'body') {
      avatar.flinch();
      const bw = avatar.look.bodyWidth;
      wrap(scene, avatar, avatar.upper, [-210, -150, -90, -30], bw + 50, 'paperBody');
    } else {
      avatar.jolt(hit.local.x, 1);
      // Round the head: forehead, over the eyes, round the nose and chin.
      wrap(scene, avatar, avatar.head, [-130, -60, 10, 80], 290, 'paperHead');
    }
  },

  onMiss(scene, obj, { dir }) {
    scene.tweens.add({
      targets: obj,
      x: obj.x + dir.x * 120,
      y: obj.y + dir.y * 120,
      scale: obj.scale * 0.8,
      duration: 120,
      onComplete: () => {
        sfx.rustle(0.4);
        streamer(scene, obj.x, obj.y);
        obj.destroy();
      },
    });
  },
};

/**
 * Paper bands wound round part of the avatar (in that part's coordinates), each popping on
 * in turn; after a moment the person tears it all off.
 */
function wrap(scene, avatar, parent, rows, width, line) {
  const bands = rows.map((y, i) => {
    const g = scene.add.graphics();
    const h = 46;
    const tilt = i % 2 ? 0.08 : -0.08;
    g.fillStyle(PAPER);
    g.lineStyle(4, OUTLINE);
    g.fillRoundedRect(-width / 2, -h / 2, width, h, 14);
    g.strokeRoundedRect(-width / 2, -h / 2, width, h, 14);
    g.lineStyle(2, SHADOW);
    for (let x = -width / 2 + 30; x < width / 2; x += 34) g.lineBetween(x, -h / 2 + 4, x, h / 2 - 4); // perforations
    g.setPosition(0, y).setRotation(tilt).setScale(0, 1);
    parent.add(g);
    scene.tweens.add({ targets: g, scaleX: 1, delay: i * 90, duration: 160, ease: 'Quad.easeOut' });
    return g;
  });
  // A loose end hanging down one side.
  const tail = scene.add.graphics();
  tail.fillStyle(PAPER);
  tail.lineStyle(4, OUTLINE);
  const tx = width / 2 - 20;
  const pts = [{ x: tx - 20, y: 0 }, { x: tx + 20, y: 0 }, { x: tx + 34, y: 90 }, { x: tx + 8, y: 150 }, { x: tx - 8, y: 90 }];
  tail.fillPoints(pts, true);
  tail.strokePoints(pts, true);
  tail.setPosition(0, rows[rows.length - 1]).setAlpha(0);
  parent.add(tail);
  scene.tweens.add({ targets: tail, alpha: 1, delay: rows.length * 90, duration: 150 });
  scene.tweens.add({ targets: tail, angle: 6, duration: 400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  scene.time.delayedCall(450, () => avatar.say(line));

  // Tear it off: the bands fly up and away one by one.
  scene.time.delayedCall(2600, () => {
    if (!tail.scene) return;
    sfx.rustle(0.4);
    [...bands, tail].forEach((g, i) => {
      scene.tweens.killTweensOf(g);
      scene.tweens.add({
        targets: g,
        y: g.y - 160,
        x: g.x + Phaser.Math.Between(-80, 80),
        angle: Phaser.Math.Between(-60, 60),
        alpha: 0,
        delay: i * 60,
        duration: 450,
        ease: 'Quad.easeOut',
        onComplete: () => g.destroy(),
      });
    });
  });
}

/** A long wavy paper streamer stuck to the wall, hanging down; fades after a while. */
function streamer(scene, x, y) {
  const g = scene.add.graphics().setDepth(1);
  const pts = [];
  for (let i = 0; i <= 12; i++) pts.push({ x: Math.sin(i * 0.9) * 14, y: i * 22 });
  const left = pts.map((p) => ({ x: p.x - 16, y: p.y }));
  const right = pts.map((p) => ({ x: p.x + 16, y: p.y })).reverse();
  const shape = [...left, ...right];
  g.fillStyle(PAPER);
  g.fillPoints(shape, true);
  g.lineStyle(3, OUTLINE);
  g.strokePoints(shape, true);
  g.setPosition(x, y).setScale(1, 0);
  scene.tweens.add({ targets: g, scaleY: 1, duration: 500, ease: 'Bounce.easeOut' });
  scene.tweens.add({ targets: g, angle: 3, duration: 600, yoyo: true, repeat: 3, ease: 'Sine.easeInOut' });
  scene.tweens.add({ targets: g, alpha: 0, delay: 3000, duration: 800, onComplete: () => g.destroy() });
}
