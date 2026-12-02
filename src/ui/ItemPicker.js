import { sfx } from '../fx/sound.js';

const OUTLINE = 0x2b2b35;
const RADIUS = 46;

/** A row of round buttons at the bottom, one per throwable. Tap to choose. */
export class ItemPicker {
  constructor(scene, items, y, onPick) {
    this.buttons = items.map((item, i) => {
      const x = scene.scale.width / 2 + (i - (items.length - 1) / 2) * 160;
      const c = scene.add.container(x, y).setDepth(8);
      const bg = scene.add.graphics();
      const icon = item.icon(scene);
      icon.setScale(icon.scaleX * 0.62, icon.scaleY * 0.62);
      c.add([bg, icon]);
      c.setSize(RADIUS * 2, RADIUS * 2);
      c.setInteractive({ useHandCursor: true });
      c.on('pointerdown', () => {
        this.select(i);
        sfx.click();
        onPick(item);
      });
      return { item, c, bg };
    });
    this.select(0);
  }

  setVisible(on) {
    for (const b of this.buttons) b.c.setVisible(on);
  }

  select(index) {
    this.buttons.forEach((b, i) => {
      const on = i === index;
      b.bg.clear();
      b.bg.fillStyle(on ? 0xffd34d : 0xffffff, on ? 1 : 0.75);
      b.bg.fillCircle(0, 0, RADIUS);
      b.bg.lineStyle(on ? 6 : 4, OUTLINE);
      b.bg.strokeCircle(0, 0, RADIUS);
      b.c.setScale(on ? 1.1 : 1);
    });
  }
}
