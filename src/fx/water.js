import Phaser from 'phaser';

export const WATER = 0x5aa9e6;

/** A burst of droplets flying out from (x, y). */
export function splash(scene, x, y, { color = WATER, count = 14, size = 11, spread = 170 } = {}) {
  const ring = scene.add.circle(x, y, 22).setStrokeStyle(6, color).setDepth(7);
  scene.tweens.add({ targets: ring, scale: 3, alpha: 0, duration: 250, onComplete: () => ring.destroy() });

  for (let i = 0; i < count; i++) {
    const a = Phaser.Math.FloatBetween(0, Math.PI * 2);
    const dist = Phaser.Math.Between(spread * 0.4, spread);
    const d = scene.add.circle(x, y, Phaser.Math.Between(size * 0.5, size), color).setDepth(7);
    scene.tweens.add({
      targets: d,
      x: x + Math.cos(a) * dist,
      y: y + Math.sin(a) * dist * 0.7 + 40, // a bit of gravity
      scale: 0.3,
      alpha: 0,
      duration: Phaser.Math.Between(380, 600),
      ease: 'Quad.easeOut',
      onComplete: () => d.destroy(),
    });
  }
}

/** One drop falling from (x, y) to the floor, where it goes splat. */
export function drip(scene, x, y, color = WATER) {
  const floor = scene.floorY + Phaser.Math.Between(15, 45);
  const d = scene.add.ellipse(x, y, 9, 13, color).setDepth(6);
  scene.tweens.add({
    targets: d,
    y: floor,
    duration: 250 + Math.max(0, floor - y) * 0.6,
    ease: 'Quad.easeIn',
    onComplete: () => {
      d.setScale(1.8, 0.4);
      scene.tweens.add({ targets: d, alpha: 0, duration: 300, onComplete: () => d.destroy() });
    },
  });
}

/** A wet stain on the wall that slowly dries. */
export function stain(scene, x, y, color = WATER) {
  const s = scene.add.ellipse(x, y, 120, 90, color, 0.35).setDepth(1);
  scene.tweens.add({ targets: s, alpha: 0, delay: 1500, duration: 1500, onComplete: () => s.destroy() });
}
