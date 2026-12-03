import Phaser from 'phaser';
import { sfx } from '../fx/sound.js';

const OUTLINE = 0x2b2b35;
const FONT = 'Arial Black, Arial, sans-serif';

/**
 * A big banner ("K.O.!", "TIME'S UP!", "PATH COMPLETE!") with buttons under it.
 * opts: {
 *   title, titleColor, subtitle,
 *   buttons: [{ label, color, onTap }]   (the first one is the big main one)
 *   confetti: true for a celebration
 *   buttonsAt: how far down the screen the buttons start (0..1, default 0.5)
 * }
 * Free play: new EndScreen(scene, { buttons: [{ label: 'PLAY AGAIN', onTap }] }).
 */
export class EndScreen {
  constructor(scene, opts) {
    const { width, height } = scene.scale;
    const { title = 'K.O.!', titleColor = '#ffd34d', subtitle = null, buttons = [], confetti = false, buttonsAt = 0.5 } = opts;
    const layer = scene.add.container(0, 0).setDepth(20);

    const dim = scene.add.rectangle(width / 2, height / 2, width, height, 0x1b1b24, 0).setInteractive(); // blocks taps
    const big = scene.add
      .text(width / 2, height * 0.3, title, {
        fontFamily: FONT,
        fontSize: title.length > 8 ? '96px' : '150px',
        color: titleColor,
        stroke: '#2b2b35',
        strokeThickness: 14,
        align: 'center',
      })
      .setOrigin(0.5)
      .setScale(0)
      .setAngle(-8);
    if (big.width > width - 40) big.setData('fit', (width - 40) / big.width);
    layer.add([dim, big]);
    if (subtitle) {
      const sub = scene.add
        .text(width / 2, height * 0.3 + big.height / 2 + 36, subtitle, { fontFamily: FONT, fontSize: '40px', color: '#ffffff', stroke: '#2b2b35', strokeThickness: 8 })
        .setOrigin(0.5)
        .setAlpha(0);
      layer.add(sub);
      scene.tweens.add({ targets: sub, alpha: 1, delay: 400, duration: 300 });
    }

    // Buttons: the first big, the others smaller below it.
    const made = buttons.map((b, i) => {
      const main = i === 0;
      const bw = main ? 400 : 300;
      const bh = main ? 116 : 88;
      const y = height * buttonsAt + (main ? 0 : 60 + i * 110);
      const btn = scene.add.container(width / 2, y).setScale(0);
      const bg = scene.add.graphics();
      bg.fillStyle(b.color ?? (main ? 0x4cc35a : 0xffffff));
      bg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 30);
      bg.lineStyle(7, OUTLINE);
      bg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 30);
      const light = b.color === 0xffffff || (!main && b.color == null);
      const label = scene.add
        .text(0, 0, b.label, {
          fontFamily: FONT,
          fontSize: main ? '48px' : '38px',
          color: light ? '#2b2b35' : '#ffffff',
          stroke: '#2b2b35',
          strokeThickness: light ? 0 : 8,
        })
        .setOrigin(0.5);
      if (label.width > bw - 30) label.setScale((bw - 30) / label.width);
      btn.add([bg, label]);
      btn.setSize(bw, bh);
      layer.add(btn);
      return { btn, b, main };
    });

    scene.tweens.add({ targets: dim, fillAlpha: 0.45, duration: 400 });
    scene.tweens.add({ targets: big, scale: big.getData('fit') || 1, duration: 450, ease: 'Back.easeOut' });
    if (confetti) this.confetti(scene, layer);

    // The buttons appear a moment later, so a frantic last swipe can't hit one by accident.
    let ready = 0;
    for (const { btn, b, main } of made) {
      scene.tweens.add({
        targets: btn,
        scale: 1,
        delay: 900,
        duration: 300,
        ease: 'Back.easeOut',
        onComplete: () => {
          btn.setInteractive({ useHandCursor: true });
          if (import.meta.env.DEV && ++ready === made.length) window.__playAgainReady = true; // lets automated tests know they can press
          if (main) scene.tweens.add({ targets: btn, scale: 1.06, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
          btn.once('pointerup', () => {
            sfx.click();
            b.onTap();
          });
        },
      });
    }
  }

  /** Colourful paper bits raining down. */
  confetti(scene, layer) {
    const { width, height } = scene.scale;
    const colors = [0xffd34d, 0x4cc35a, 0x3d8fe0, 0xd33a2c, 0xf2a7b8, 0xb9a7f2];
    for (let i = 0; i < 70; i++) {
      const bit = scene.add.rectangle(Phaser.Math.Between(0, width), -40 - Phaser.Math.Between(0, 500), 18, 10, Phaser.Utils.Array.GetRandom(colors));
      bit.setAngle(Phaser.Math.Between(0, 360));
      layer.addAt(bit, 1);
      scene.tweens.add({
        targets: bit,
        y: height + 60,
        x: bit.x + Phaser.Math.Between(-120, 120),
        angle: bit.angle + Phaser.Math.Between(360, 900),
        duration: Phaser.Math.Between(1800, 3200),
        delay: Phaser.Math.Between(0, 1200),
        onComplete: () => bit.destroy(),
      });
    }
  }
}
