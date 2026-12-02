import Phaser from 'phaser';
import { sfx } from '../fx/sound.js';

const OUTLINE = 0x2b2b35;
const RADIUS = 46;
const GAP = 128; // centre to centre
const TAP_SLOP = 14; // a finger moving less than this is a tap, more is a slide
const BIG = 1.3; // size of the centre (chosen) item
const SMALL = 0.8; // size of items far from the centre

/**
 * A carousel of round buttons at the bottom, one per throwable.
 * The item in the centre is the chosen one (bigger, yellow).
 * Slide left/right and it snaps to the nearest item; tap an item to bring it to the centre.
 * Touches that START in this strip never turn into throws (see `top`).
 */
export class ItemPicker {
  constructor(scene, items, y, onPick, start = 0) {
    this.scene = scene;
    this.items = items;
    this.onPick = onPick;
    this.y = y;
    this.top = y - RADIUS - 24; // the Thrower ignores touches starting below this
    this.cx = scene.scale.width / 2;
    this.index = -1;

    this.row = scene.add.container(this.cx, y).setDepth(8);
    this.buttons = items.map((item, i) => {
      const c = scene.add.container(i * GAP, 0);
      const bg = scene.add.graphics();
      const icon = item.icon(scene);
      icon.setScale(icon.scaleX * 0.62, icon.scaleY * 0.62);
      c.add([bg, icon]);
      this.row.add(c);
      return { item, c, bg, on: null };
    });

    // Our own tap/slide handling (buttons have no hit areas of their own).
    scene.input.on('pointerdown', (p) => {
      if (!this.row.visible || p.y < this.top) return;
      if (this.snap) this.snap.remove();
      this.drag = { x0: p.x, rowX0: this.row.x, moved: 0 };
    });
    scene.input.on('pointermove', (p) => {
      if (!this.drag || !p.isDown) return;
      const dx = p.x - this.drag.x0;
      this.drag.moved = Math.max(this.drag.moved, Math.abs(dx));
      this.setRowX(this.drag.rowX0 + dx);
    });
    scene.input.on('pointerup', (p) => {
      const drag = this.drag;
      this.drag = null;
      if (!drag) return;
      if (drag.moved > TAP_SLOP) return this.slideTo(this.nearest()); // a slide: snap to the nearest
      // A tap: which button is under the finger?
      const i = this.buttons.findIndex((b) => Math.hypot(this.row.x + b.c.x - p.x, this.y - p.y) < RADIUS * b.c.scale + 12);
      if (i >= 0) this.slideTo(i);
    });

    this.select(start);
  }

  /** Index of the item closest to the centre right now. */
  nearest() {
    return Phaser.Math.Clamp(Math.round((this.cx - this.row.x) / GAP), 0, this.items.length - 1);
  }

  /** Move the row (a little past the ends is allowed while dragging) and resize items by distance from the centre. */
  setRowX(x) {
    const min = this.cx - (this.items.length - 1) * GAP - GAP * 0.4;
    const max = this.cx + GAP * 0.4;
    this.row.x = Phaser.Math.Clamp(x, min, max);
    const centre = this.nearest();
    this.buttons.forEach((b, i) => {
      const d = Math.min(1, Math.abs(this.row.x + b.c.x - this.cx) / (GAP * 2));
      b.c.setScale(Phaser.Math.Linear(BIG, SMALL, d));
      b.c.setAlpha(Phaser.Math.Linear(1, 0.75, d));
      this.paint(b, i === centre);
    });
  }

  paint(b, on) {
    if (b.on === on) return;
    b.on = on;
    b.bg.clear();
    b.bg.fillStyle(on ? 0xffd34d : 0xffffff, on ? 1 : 0.85);
    b.bg.fillCircle(0, 0, RADIUS);
    b.bg.lineStyle(on ? 6 : 4, OUTLINE);
    b.bg.strokeCircle(0, 0, RADIUS);
  }

  /** Glide item i into the centre and choose it. */
  slideTo(i) {
    if (this.snap) this.snap.remove();
    this.snap = this.scene.tweens.addCounter({
      from: this.row.x,
      to: this.cx - i * GAP,
      duration: 220,
      ease: 'Quad.easeOut',
      onUpdate: (tw) => this.setRowX(tw.getValue()),
    });
    if (i !== this.index) {
      this.index = i;
      sfx.click();
      this.onPick(this.items[i]);
    }
  }

  setVisible(on) {
    this.row.setVisible(on);
  }

  /** Choose item i straight away (no animation, no callback). */
  select(index) {
    this.index = index;
    this.setRowX(this.cx - index * GAP);
  }
}
