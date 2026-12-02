import { sfx } from '../fx/sound.js';

const OUTLINE = 0x2b2b35;

/**
 * A chunky rounded button. Returns the container; call .setLabel(text) to change its text.
 * opts: { color, fontSize, textColor, radius }
 */
export function makeButton(scene, x, y, w, h, text, onTap, opts = {}) {
  const { color = 0x4cc35a, fontSize = 40, textColor = '#ffffff', radius = Math.min(28, h / 2) } = opts;
  const c = scene.add.container(x, y);
  const bg = scene.add.graphics();
  bg.fillStyle(color);
  bg.fillRoundedRect(-w / 2, -h / 2, w, h, radius);
  bg.lineStyle(6, OUTLINE);
  bg.strokeRoundedRect(-w / 2, -h / 2, w, h, radius);
  const label = scene.add
    .text(0, 0, text, {
      fontFamily: 'Arial Black, Arial, sans-serif',
      fontSize: `${fontSize}px`,
      color: textColor,
      stroke: '#2b2b35',
      strokeThickness: textColor === '#ffffff' ? 7 : 0,
    })
    .setOrigin(0.5);
  c.add([bg, label]);
  c.setSize(w, h);
  c.setInteractive({ useHandCursor: true });
  c.setLabel = (t) => label.setText(t);
  c.on('pointerup', () => {
    sfx.click();
    scene.tweens.add({ targets: c, scale: 0.92, duration: 70, yoyo: true });
    onTap();
  });
  return c;
}
