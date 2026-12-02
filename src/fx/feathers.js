import Phaser from 'phaser';

const OUTLINE = 0x2b2b35;

/** One feather, drawn pointing up, centred. */
export function makeFeather(scene, color = 0xffffff, size = 1) {
  const g = scene.add.graphics();
  g.fillStyle(color);
  g.lineStyle(3, OUTLINE);
  const pts = [{ x: 0, y: -26 }, { x: 9, y: -10 }, { x: 8, y: 12 }, { x: 0, y: 22 }, { x: -8, y: 12 }, { x: -9, y: -10 }];
  g.fillPoints(pts, true);
  g.strokePoints(pts, true);
  g.lineStyle(2, OUTLINE, 0.6);
  g.lineBetween(0, -20, 0, 30); // quill
  g.setScale(size);
  return g;
}

/** Feathers that burst out from (x, y), then drift down swaying until they reach the floor. */
export function featherBurst(scene, x, y, { count = 10, color = 0xffffff, spread = 160, depth = 7 } = {}) {
  for (let i = 0; i < count; i++) {
    const f = makeFeather(scene, color, Phaser.Math.FloatBetween(0.7, 1.1)).setDepth(depth);
    f.setPosition(x, y);
    f.setRotation(Phaser.Math.FloatBetween(-1.5, 1.5));
    const ox = x + Phaser.Math.Between(-spread, spread);
    const oy = y + Phaser.Math.Between(-spread * 0.7, spread * 0.3);
    scene.tweens.add({
      targets: f,
      x: ox,
      y: oy,
      duration: 260,
      ease: 'Quad.easeOut',
      onComplete: () => floatDown(scene, f),
    });
  }
}

/** Sway gently down to the floor, then fade. */
export function floatDown(scene, f) {
  const floor = (scene.floorY || 1000) + Phaser.Math.Between(10, 60);
  const fall = Math.max(200, floor - f.y);
  scene.tweens.add({ targets: f, y: floor, duration: fall * 7, ease: 'Linear' });
  scene.tweens.add({
    targets: f,
    x: f.x + Phaser.Math.Between(-30, 30),
    rotation: f.rotation + Phaser.Math.FloatBetween(-0.8, 0.8),
    duration: 600,
    yoyo: true,
    repeat: Math.ceil((fall * 7) / 1200),
    ease: 'Sine.easeInOut',
  });
  scene.tweens.add({ targets: f, alpha: 0, delay: fall * 7 + 400, duration: 600, onComplete: () => f.destroy() });
}
