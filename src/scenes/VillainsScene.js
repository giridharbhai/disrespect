import Phaser from 'phaser';
import { startMusic } from '../fx/music.js';
import { Avatar } from '../avatar/Avatar.js';
import { initSound, sfx } from '../fx/sound.js';
import { makeButton } from '../ui/Button.js';
import { drawRageTabs, pickMode, pickTitle } from '../ui/RageTabs.js';
import { getBest } from '../save/best.js';
import { PATHS } from '../paths/paths.js';
import { lookFor, personId } from '../paths/progress.js';

const FONT = 'Arial Black, Arial, sans-serif';
const OUTLINE = 0x2b2b35;
const HEADER = 200; // the fixed bar at the top (title + tabs)
const COLS = [190, 530]; // 2 cards per row (GT)
const CARD_W = 310;
const CARD_H = 320;
const ROW = 345;
const TAP_SLOP = 14; // a finger moving more than this is scrolling, not tapping

// RAGE ROOM > STORY VILLAINS: every Story person (all unlocked, GT), grouped by chapter.
// Tap one: throw at them with no timer and no K.O. (see StageScene, rage mode).
export class VillainsScene extends Phaser.Scene {
  constructor() {
    super('Villains');
  }

  create() {
    const { width, height } = this.scale;
    initSound(this);
    startMusic();
    this.add.rectangle(width / 2, 0, width, 100000, 0xf2e6c9).setOrigin(0.5, 0);

    // The list: chapter heading, then its people 3 per row.
    this.cards = [];
    let y = HEADER + 50;
    for (const path of PATHS) {
      this.add.text(width / 2, y, path.name, { fontFamily: FONT, fontSize: '34px', color: '#8a5a3b' }).setOrigin(0.5);
      y += 40 + CARD_H / 2;
      path.people.forEach((person, i) => {
        if (i && i % COLS.length === 0) y += ROW;
        this.makeCard(COLS[i % COLS.length], y, path, person);
      });
      y += CARD_H / 2 + 50;
    }
    this.worldH = Math.max(height, y + 20);
    this.cameras.main.setBounds(0, 0, width, this.worldH);

    this.drawHeader();
    this.setupScrollAndTap();
  }

  makeCard(x, y, path, person) {
    const g = this.add.graphics();
    g.fillStyle(0xfff8e6);
    g.fillRoundedRect(x - CARD_W / 2, y - CARD_H / 2, CARD_W, CARD_H, 22);
    g.lineStyle(5, OUTLINE);
    g.strokeRoundedRect(x - CARD_W / 2, y - CARD_H / 2, CARD_W, CARD_H, 22);
    const look = lookFor(path, person);
    const a = new Avatar(this, x, y + CARD_H / 2 - 14, look);
    a.setScale(0.28);
    a.shadow.setVisible(false);
    const t = this.add.text(x, y - CARD_H / 2 + 28, person.name, { fontFamily: FONT, fontSize: '28px', color: '#2b2b35' }).setOrigin(0.5);
    if (t.width > CARD_W - 20) t.setScale((CARD_W - 20) / t.width);
    const bestKey = `story:${personId(path, person)}`;
    if (pickMode === 'time' && getBest(bestKey)) { // TIME ATTACK: their best score
      this.add.text(x - CARD_W / 2 + 12, y + CARD_H / 2 - 20, `BEST ${getBest(bestKey)}`, { fontFamily: FONT, fontSize: '20px', color: '#d33a2c' }).setOrigin(0, 0.5);
    }
    this.cards.push({ x, y, look, bestKey });
  }

  /** Title and tabs, fixed while the list scrolls. */
  drawHeader() {
    const { width } = this.scale;
    const g = this.add.graphics().setScrollFactor(0).setDepth(30);
    g.fillStyle(0xf2e6c9);
    g.fillRect(0, 0, width, HEADER);
    g.lineStyle(5, OUTLINE, 0.3);
    g.lineBetween(0, HEADER, width, HEADER);
    this.add.text(width / 2, 60, pickTitle(), { fontFamily: FONT, fontSize: '56px', color: '#ffd34d', stroke: '#2b2b35', strokeThickness: 10 })
      .setOrigin(0.5).setScrollFactor(0).setDepth(31);
    makeButton(this, 62, 58, 92, 76, '<', () => this.scene.start('Menu'), { color: 0xffffff, textColor: '#2b2b35', fontSize: 44 })
      .setScrollFactor(0, 0, true).setDepth(32);
    drawRageTabs(this, 'Villains', 150);
  }

  setupScrollAndTap() {
    const cam = this.cameras.main;
    let start = null;
    this.input.on('pointerdown', (p) => {
      start = p.y > HEADER ? { y: p.y, scroll: cam.scrollY, moved: false } : null;
    });
    this.input.on('pointermove', (p) => {
      if (!start || !p.isDown) return;
      if (Math.abs(p.y - start.y) > TAP_SLOP) start.moved = true;
      if (start.moved) cam.setScroll(0, start.scroll - (p.y - start.y));
    });
    this.input.on('pointerup', (p) => {
      if (!start || start.moved) return (start = null);
      start = null;
      const wx = p.x + cam.scrollX;
      const wy = p.y + cam.scrollY;
      const c = this.cards.find((k) => Math.abs(wx - k.x) < CARD_W / 2 && Math.abs(wy - k.y) < CARD_H / 2);
      if (!c) return;
      sfx.click();
      this.scene.start('Stage', { look: c.look, from: 'Villains', timeAttack: pickMode === 'time', bestKey: c.bestKey });
    });
    this.input.on('wheel', (p, objs, dx, dy) => cam.setScroll(0, cam.scrollY + dy)); // desktop testing
  }
}
