import Phaser from 'phaser';
import { sfx } from '../fx/sound.js';
import { intoWall } from './common.js';

const OUTLINE = 0x2b2b35;
const COLORS = [0xffe08a, 0x9ed89a, 0xf2a7b8, 0x9ec5e8, 0xffb36b];
const WORDS = ['TODO', 'ASAP', 'URGENT', 'FYI', 'KPI', 'MEETING', 'DEADLINE', 'PER MY EMAIL', ':)'];

/**
 * Sticky notes: the pad bursts into notes that stick all over them.
 * Head/eye hit: 5 notes stuck on the face and hair ("TODO", "ASAP"...), they peel off and
 * flutter down one by one.
 * Body hit: notes stuck all over the shirt.
 * Miss: notes stuck on the wall, then flutter down.
 */
export const stickyNotes = {
  name: 'Sticky notes',
  color: COLORS[0],
  spin: true,

  /** A square pad: a stack of yellow notes. */
  create(scene) {
    const g = scene.add.graphics();
    g.lineStyle(4, OUTLINE);
    for (let i = 3; i >= 0; i--) {
      g.fillStyle(i ? 0xf0cf6a : COLORS[0]);
      g.fillRect(-34 + i * 3, -34 + i * 4, 68, 68);
      g.strokeRect(-34 + i * 3, -34 + i * 4, 68, 68);
    }
    g.lineStyle(3, 0xc9a43a);
    g.lineBetween(-24, -14, 24, -14);
    g.lineBetween(-24, 0, 14, 0);
    return g;
  },

  icon(scene) {
    return this.create(scene).setRotation(0.15);
  },

  onHit(scene, avatar, obj, hit, { power }) {
    sfx.rustle(0.4);
    sfx.poke();
    obj.destroy();
    if (hit.zone === 'body') {
      avatar.flinch();
      for (let i = 0; i < 5; i++) stick(scene, avatar.upper, Phaser.Math.Between(-80, 80), Phaser.Math.Between(-220, -20), i, 0.9);
      avatar.say('notesBody');
      return;
    }
    avatar.jolt(hit.local.x, Math.min(power, 1));
    avatar.squint(0, 700);
    avatar.squint(1, 700);
    const spots = [[-70, -40], [60, -70], [0, -150], [-110, 50], [90, 60]];
    spots.forEach(([x, y], i) => stick(scene, avatar.head, x + Phaser.Math.Between(-15, 15), y + Phaser.Math.Between(-15, 15), i, 1.2));
    avatar.say('notesHead');
  },

  onMiss(scene, obj, { dir }) {
    intoWall(scene, obj, dir, () => {
      sfx.rustle(0.3);
      const x = obj.x;
      const y = obj.y;
      obj.destroy();
      for (let i = 0; i < 5; i++) {
        const n = note(scene, i).setPosition(x + Phaser.Math.Between(-70, 70), y + Phaser.Math.Between(-50, 50)).setDepth(2);
        flutterOff(scene, n, 1200 + i * 350);
      }
    });
  },
};

/** One sticky note with a word on it. */
function note(scene, i, word = WORDS[Phaser.Math.Between(0, WORDS.length - 1)]) {
  const c = scene.add.container(0, 0);
  const g = scene.add.graphics();
  g.fillStyle(COLORS[i % COLORS.length]);
  g.lineStyle(3, OUTLINE);
  g.fillRect(-32, -32, 64, 64);
  g.strokeRect(-32, -32, 64, 64);
  g.fillStyle(0x000000, 0.08);
  g.fillRect(-32, -32, 64, 12); // the sticky strip
  const t = scene.add.text(0, 4, word, { fontFamily: 'Arial Black, Arial, sans-serif', fontSize: word.length > 6 ? '10px' : '15px', color: '#2b2b35', align: 'center', wordWrap: { width: 56 } }).setOrigin(0.5);
  c.add([g, t]);
  c.word = word;
  c.setAngle(Phaser.Math.Between(-20, 20));
  return c;
}

/** Stick a note into `parent` (head / upper body), then peel it off after a while. */
function stick(scene, parent, x, y, i, size) {
  const n = note(scene, i).setPosition(x, y).setScale(0);
  parent.add(n);
  scene.tweens.add({ targets: n, scale: size, duration: 140, delay: i * 50, ease: 'Back.easeOut' });
  scene.time.delayedCall(2600 + i * 450, () => {
    if (!n.scene) return;
    // Move it out of the avatar into the world, so it can float down on its own.
    const m = n.getWorldTransformMatrix();
    const free = note(scene, i, n.word).setPosition(m.tx, m.ty).setScale(m.scaleX).setAngle(n.angle).setDepth(8);
    n.destroy();
    flutterOff(scene, free, 0);
  });
}

/** A note peels off and flutters down to the floor, then fades. */
function flutterOff(scene, n, delay) {
  scene.tweens.add({ targets: n, y: scene.floorY + 40, duration: 1500, delay, ease: 'Sine.easeIn' });
  scene.tweens.add({ targets: n, x: n.x + Phaser.Math.Between(-40, 40), angle: n.angle + 40, duration: 375, delay, yoyo: true, repeat: 1, ease: 'Sine.easeInOut' });
  scene.tweens.add({ targets: n, alpha: 0, delay: delay + 2200, duration: 400, onComplete: () => n.destroy() });
}
