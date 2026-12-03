const OUTLINE = 0x2b2b35;
const W = 460;
const H = 22;

/** Time left this round: a thin bar under the health bar plus the seconds left. */
export class TimerBar {
  constructor(scene, x, y) {
    this.scene = scene;
    this.c = scene.add.container(x, y).setDepth(8);
    this.bg = scene.add.graphics();
    this.bg.fillStyle(0xffffff, 0.8);
    this.bg.fillRoundedRect(-W / 2, -H / 2, W, H, 8);
    this.fill = scene.add.graphics();
    this.frame = scene.add.graphics();
    this.frame.lineStyle(4, OUTLINE);
    this.frame.strokeRoundedRect(-W / 2, -H / 2, W, H, 8);
    this.text = scene.add
      .text(W / 2 + 12, 0, '', { fontFamily: 'Arial Black, Arial, sans-serif', fontSize: '26px', color: '#2b2b35', stroke: '#ffffff', strokeThickness: 6 })
      .setOrigin(0, 0.5);
    this.c.add([this.bg, this.fill, this.frame, this.text]);
    this.c.x -= 30; // room for the seconds on the right
  }

  /** fraction 0..1 of the round left, seconds left (shown rounded up). */
  show(fraction, seconds) {
    this.fill.clear();
    if (fraction > 0.001) {
      this.fill.fillStyle(fraction > 0.3 ? 0x3d8fe0 : 0xe94f37);
      this.fill.fillRoundedRect(-W / 2 + 3, -H / 2 + 3, (W - 6) * fraction, H - 6, 6);
    }
    this.text.setText(`${Math.ceil(seconds)}s`);
    this.text.setColor(fraction > 0.3 ? '#2b2b35' : '#d33a2c');
  }
}
