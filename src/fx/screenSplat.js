import Phaser from 'phaser';
import { sfx } from './sound.js';

const OUTLINE = 0x2b2b35;
const WIPE_DISTANCE = 450; // how far you have to rub to clean it
const DEPTH = 25;

/**
 * Something thrown back at YOU: it lands on the screen and stays there until you swipe it away.
 * `obj` is the item (already big, in the middle of the screen); `color` adds a splat behind it.
 * Calls onClean() when it's gone.
 */
export function screenSplat(scene, obj, color, onClean) {
  const { width, height } = scene.scale;
  const layer = scene.add.container(0, 0).setDepth(DEPTH);
  const cx = width / 2;
  const cy = height * 0.45;

  if (color != null) {
    const g = scene.add.graphics();
    g.fillStyle(color, 1);
    g.lineStyle(10, OUTLINE, 0.6);
    const lumps = [[cx, cy, 480, 420]];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + Phaser.Math.FloatBetween(-0.2, 0.2);
      const r = Phaser.Math.Between(200, 260);
      lumps.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, Phaser.Math.Between(90, 160), Phaser.Math.Between(80, 140)]);
    }
    for (const [x, y, w, h] of lumps) g.strokeEllipse(x, y, w, h);
    for (const [x, y, w, h] of lumps) g.fillEllipse(x, y, w, h);
    // drips running down the glass
    for (const x of [cx - 160, cx - 40, cx + 90, cx + 190]) g.fillRoundedRect(x - 16, cy + 120, 32, Phaser.Math.Between(140, 280), 16);
    layer.add(g);
  } else {
    // No mess: it smacks into the glass and cracks it.
    const g = scene.add.graphics();
    g.lineStyle(5, 0xffffff, 0.9);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      let x = cx;
      let y = cy;
      for (let s = 0; s < 4; s++) {
        const nx = x + Math.cos(a + Phaser.Math.FloatBetween(-0.4, 0.4)) * 60;
        const ny = y + Math.sin(a + Phaser.Math.FloatBetween(-0.4, 0.4)) * 60;
        g.lineBetween(x, y, nx, ny);
        x = nx;
        y = ny;
      }
    }
    layer.add(g);
  }

  obj.setDepth(DEPTH);
  layer.add(obj);
  obj.setPosition(cx, cy);

  const hint = scene.add
    .text(cx, cy + 330, 'Swipe to clean!', {
      fontFamily: 'Arial Black, Arial, sans-serif', fontSize: '40px', color: '#ffffff', stroke: '#2b2b35', strokeThickness: 8,
    })
    .setOrigin(0.5);
  layer.add(hint);
  scene.tweens.add({ targets: hint, scale: 1.08, duration: 400, yoyo: true, repeat: -1 });

  // Rub it off: every bit of finger movement makes it fainter.
  let rubbed = 0;
  let last = null;
  let done = false;
  const move = (p) => {
    if (!p.isDown || done) return;
    if (last) {
      const d = Phaser.Math.Distance.Between(last.x, last.y, p.x, p.y);
      rubbed += d;
      layer.setAlpha(Math.max(0.15, 1 - rubbed / WIPE_DISTANCE));
      if (d > 4) layer.x += (p.x - last.x) * 0.3; // smears along with the finger
    }
    last = { x: p.x, y: p.y };
    if (rubbed >= WIPE_DISTANCE) clean(p.x - (p.prevPosition?.x ?? p.x));
  };
  const up = () => (last = null);
  scene.input.on('pointermove', move);
  scene.input.on('pointerup', up);
  const timeout = scene.time.delayedCall(9000, () => clean(1)); // gives up by itself eventually

  function clean(dir) {
    if (done) return;
    done = true;
    timeout.remove();
    scene.input.off('pointermove', move);
    scene.input.off('pointerup', up);
    sfx.squelch();
    scene.tweens.add({
      targets: layer,
      x: layer.x + (dir >= 0 ? 1 : -1) * width,
      alpha: 0,
      duration: 300,
      ease: 'Quad.easeIn',
      onComplete: () => {
        layer.destroy();
        onClean?.();
      },
    });
  }
  return layer;
}
