const OUTLINE = 0x2b2b35;
const W = 460;
const H = 34;

function colorFor(fraction) {
  if (fraction > 0.6) return 0x4cc35a; // green
  if (fraction > 0.3) return 0xffc93c; // yellow
  return 0xe94f37; // red
}

/** Health bar at the top: his name, a bar that drains on every hit, and a percentage. */
export class HealthBar {
  constructor(scene, x, y, name) {
    this.scene = scene;
    this.value = 1; // 0..1
    this.shown = 1; // what the fill currently shows (animates toward value)

    this.c = scene.add.container(x, y).setDepth(8);
    const label = scene.add
      .text(-W / 2, -H / 2 - 6, name, { fontFamily: 'Arial Black, Arial, sans-serif', fontSize: '26px', color: '#2b2b35', stroke: '#ffffff', strokeThickness: 6 })
      .setOrigin(0, 1);
    this.pct = scene.add
      .text(W / 2, -H / 2 - 6, '100%', { fontFamily: 'Arial Black, Arial, sans-serif', fontSize: '26px', color: '#2b2b35', stroke: '#ffffff', strokeThickness: 6 })
      .setOrigin(1, 1);
    this.bg = scene.add.graphics();
    this.bg.fillStyle(0xffffff, 0.8);
    this.bg.fillRoundedRect(-W / 2, -H / 2, W, H, 12);
    this.trail = scene.add.graphics(); // white "just lost" chunk that drains after the hit
    this.fill = scene.add.graphics();
    this.frame = scene.add.graphics();
    this.frame.lineStyle(5, OUTLINE);
    this.frame.strokeRoundedRect(-W / 2, -H / 2, W, H, 12);
    this.c.add([label, this.pct, this.bg, this.trail, this.fill, this.frame]);
    this.trailValue = 1;
    this.draw();
  }

  draw() {
    const inner = W - 8;
    this.trail.clear();
    if (this.trailValue > 0.001) {
      this.trail.fillStyle(0xffffff);
      this.trail.fillRoundedRect(-W / 2 + 4, -H / 2 + 4, inner * this.trailValue, H - 8, 8);
    }
    this.fill.clear();
    if (this.shown > 0.001) {
      this.fill.fillStyle(colorFor(this.shown));
      this.fill.fillRoundedRect(-W / 2 + 4, -H / 2 + 4, inner * this.shown, H - 8, 8);
    }
  }

  /** Set health (0..1): the bar snaps down, a white chunk drains after it, and the bar shakes. */
  set(value) {
    const t = this.scene.tweens;
    this.trailValue = this.shown;
    this.value = Math.max(0, value);
    this.shown = this.value;
    this.pct.setText(`${Math.round(this.value * 100)}%`);
    this.draw();

    t.killTweensOf(this);
    t.add({ targets: this, trailValue: this.value, delay: 250, duration: 350, onUpdate: () => this.draw() });
    t.killTweensOf(this.c);
    this.c.x = this.scene.scale.width / 2;
    t.add({ targets: this.c, x: this.c.x + 8, duration: 40, yoyo: true, repeat: 2 });
  }

  /** Back to full health: the bar grows back up smoothly. */
  refill() {
    const t = this.scene.tweens;
    t.killTweensOf(this);
    this.value = 1;
    this.trailValue = 0;
    t.add({
      targets: this,
      shown: 1,
      duration: 700,
      ease: 'Quad.easeOut',
      onUpdate: () => {
        this.pct.setText(`${Math.round(this.shown * 100)}%`);
        this.draw();
      },
    });
  }
}
