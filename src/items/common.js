// Small moves several items share.
import Phaser from 'phaser';

/** A miss: the item flies on a bit further into the wall (getting smaller), then calls done(). */
export function intoWall(scene, obj, dir, done) {
  scene.tweens.add({
    targets: obj,
    x: obj.x + dir.x * 120,
    y: obj.y + dir.y * 120,
    scale: obj.scale * 0.8,
    duration: 120,
    onComplete: done,
  });
}

/** Falls to the floor, lies there a moment, fades. onLand(x, y) runs when it touches down. */
export function dropToFloor(scene, obj, { spin = 3, lie = 1800, onLand } = {}) {
  scene.tweens.add({
    targets: obj,
    y: scene.floorY + 50,
    x: obj.x + Phaser.Math.Between(-60, 60),
    rotation: obj.rotation + Phaser.Math.FloatBetween(-spin, spin),
    duration: 500,
    ease: 'Quad.easeIn',
    onComplete: () => {
      onLand?.(obj.x, obj.y);
      if (obj.scene) scene.tweens.add({ targets: obj, alpha: 0, delay: lie, duration: 400, onComplete: () => obj.destroy() });
    },
  });
}

/** A thing stuck in `parent` (head / upper body): pops in, stays ms, then slides down and fades. */
export function stickOn(scene, parent, g, x, y, ms, { size = 1, slide = 40 } = {}) {
  g.setPosition(x, y).setScale(0.3 * size);
  parent.add(g);
  scene.tweens.add({ targets: g, scale: size, duration: 130, ease: 'Back.easeOut' });
  scene.tweens.add({ targets: g, y: y + slide, delay: ms * 0.4, duration: ms * 0.6, ease: 'Sine.easeIn' });
  scene.tweens.add({ targets: g, alpha: 0, delay: ms, duration: 600, onComplete: () => g.destroy() });
  return g;
}

/** Where on the head a hit should leave its mark (kept on the face). */
export function onFace(local) {
  return { x: Phaser.Math.Clamp(local.x, -90, 90), y: Phaser.Math.Clamp(local.y, -100, 70) };
}

/** Where on the upper body (shirt) a body hit should leave its mark. */
export function onShirt(local) {
  const inUpper = local.y < 10 && Math.abs(local.x) < 200;
  return inUpper ? { x: local.x, y: local.y } : { x: 0, y: -80 };
}
