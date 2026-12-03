import Phaser from 'phaser';
import { startMusic } from '../fx/music.js';
import { Avatar } from '../avatar/Avatar.js';
import { loadAvatars, MAX_AVATARS } from '../save/avatars.js';
import { initSound, sfx } from '../fx/sound.js';
import { speak } from '../fx/voice.js';
import { StartScreen, started } from '../ui/StartScreen.js';
import { makeButton } from '../ui/Button.js';

const OUTLINE = 0x2b2b35;
const CARD_W = 310;
const CARD_H = 340;
// Card centres: 2 columns x 3 rows.
const SLOTS = [0, 1, 2, 3, 4, 5].map((i) => ({ x: 360 + (i % 2 ? 170 : -170), y: 360 + Math.floor(i / 2) * 370 }));

// FREE PLAY: your saved people as cards. Tap one to throw at them, EDIT to change them,
// or "+ NEW" to make someone.
export class GalleryScene extends Phaser.Scene {
  constructor() {
    super('Gallery');
  }

  create() {
    const { width, height } = this.scale;
    initSound(this);
    startMusic(); // menu screens have music (Settings > Music)

    this.add.rectangle(width / 2, height / 2, width, height, 0xf2e6c9);
    this.add
      .text(width / 2, 70, 'DISRESPECT', { fontFamily: 'Arial Black, Arial, sans-serif', fontSize: '56px', color: '#2b2b35' })
      .setOrigin(0.5);
    this.add
      .text(width / 2, 135, 'Who annoys you today?', { fontFamily: 'Arial Black, Arial, sans-serif', fontSize: '32px', color: '#8a5a3b' })
      .setOrigin(0.5);

    const list = loadAvatars();
    list.forEach((a, i) => this.makeCard(SLOTS[i], a));
    if (list.length < MAX_AVATARS) this.makeNewCard(SLOTS[list.length]);
    else
      this.add
        .text(width / 2, 1245, 'Gallery full: edit someone to delete them', { fontFamily: 'Arial, sans-serif', fontSize: '24px', fontStyle: 'bold', color: '#8a5a3b' })
        .setOrigin(0.5);

    // Back to the start menu.
    makeButton(this, 62, 58, 92, 76, '<', () => this.scene.start('Menu'), { color: 0xffffff, textColor: '#2b2b35', fontSize: 44 }).setDepth(10);

    if (!started) new StartScreen(() => speak('Who annoys you today?')); // (only if opened without the menu)
  }

  cardBox(slot, fill, dashed = false) {
    const g = this.add.graphics();
    g.fillStyle(fill);
    g.fillRoundedRect(slot.x - CARD_W / 2, slot.y - CARD_H / 2, CARD_W, CARD_H, 26);
    g.lineStyle(6, OUTLINE, dashed ? 0.35 : 1);
    g.strokeRoundedRect(slot.x - CARD_W / 2, slot.y - CARD_H / 2, CARD_W, CARD_H, 26);
    return g;
  }

  makeCard(slot, { id, look }) {
    this.cardBox(slot, 0xfff8e6);
    // A little live version of them (they still blink and sway).
    const mini = new Avatar(this, slot.x, slot.y + CARD_H / 2 - 16, look);
    mini.setScale(0.29); // small enough that even a top hat fits under the CUSTOMIZE button
    mini.shadow.setVisible(false);

    // Tap the card: throw things at them.
    const hit = this.add.zone(slot.x, slot.y, CARD_W, CARD_H).setInteractive({ useHandCursor: true });
    hit.on('pointerup', () => {
      sfx.click();
      this.scene.start('Stage', { look, id });
    });

    // CUSTOMIZE button on the card (on top of it, so only the button gets this tap).
    makeButton(this, slot.x + CARD_W / 2 - 104, slot.y - CARD_H / 2 + 30, 192, 42, 'CUSTOMIZE', () => this.scene.start('Creator', { id, look }), {
      color: 0xffd34d, textColor: '#2b2b35', fontSize: 20,
    }).setDepth(5);
  }

  makeNewCard(slot) {
    this.cardBox(slot, 0xe9dcbc, true);
    this.add.text(slot.x, slot.y - 30, '+', { fontFamily: 'Arial Black, Arial, sans-serif', fontSize: '130px', color: '#8a5a3b' }).setOrigin(0.5);
    this.add.text(slot.x, slot.y + 70, 'NEW', { fontFamily: 'Arial Black, Arial, sans-serif', fontSize: '44px', color: '#8a5a3b' }).setOrigin(0.5);
    const hit = this.add.zone(slot.x, slot.y, CARD_W, CARD_H).setInteractive({ useHandCursor: true });
    hit.on('pointerup', () => {
      sfx.click();
      this.scene.start('Creator', { id: null });
    });
  }
}
