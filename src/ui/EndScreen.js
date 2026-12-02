import { sfx } from '../fx/sound.js';

const OUTLINE = 0x2b2b35;

/** "K.O.!" banner and a PLAY AGAIN button, shown after he is knocked out. */
export class EndScreen {
  constructor(scene, onPlayAgain) {
    const { width, height } = scene.scale;
    const layer = scene.add.container(0, 0).setDepth(20);

    const dim = scene.add.rectangle(width / 2, height / 2, width, height, 0x1b1b24, 0).setInteractive(); // blocks taps
    const ko = scene.add
      .text(width / 2, height * 0.3, 'K.O.!', {
        fontFamily: 'Arial Black, Arial, sans-serif',
        fontSize: '150px',
        color: '#ffd34d',
        stroke: '#2b2b35',
        strokeThickness: 14,
      })
      .setOrigin(0.5)
      .setScale(0)
      .setAngle(-8);

    // PLAY AGAIN button
    const btn = scene.add.container(width / 2, height * 0.48).setScale(0);
    const bw = 380;
    const bh = 110;
    const bg = scene.add.graphics();
    bg.fillStyle(0x4cc35a);
    bg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 30);
    bg.lineStyle(7, OUTLINE);
    bg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 30);
    const label = scene.add
      .text(0, 0, 'PLAY AGAIN', { fontFamily: 'Arial Black, Arial, sans-serif', fontSize: '48px', color: '#ffffff', stroke: '#2b2b35', strokeThickness: 8 })
      .setOrigin(0.5);
    btn.add([bg, label]);
    btn.setSize(bw, bh);

    layer.add([dim, ko, btn]);

    scene.tweens.add({ targets: dim, fillAlpha: 0.45, duration: 400 });
    scene.tweens.add({ targets: ko, scale: 1, duration: 450, ease: 'Back.easeOut' });
    // The button appears a moment later, so a frantic last swipe can't hit it by accident.
    scene.tweens.add({
      targets: btn,
      scale: 1,
      delay: 900,
      duration: 300,
      ease: 'Back.easeOut',
      onComplete: () => {
        btn.setInteractive({ useHandCursor: true });
        if (import.meta.env.DEV) window.__playAgainReady = true; // lets automated tests know they can press it
        scene.tweens.add({ targets: btn, scale: 1.06, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        btn.once('pointerup', () => {
          sfx.click();
          onPlayAgain();
        });
      },
    });
  }
}
