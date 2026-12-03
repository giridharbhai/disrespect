import Phaser from 'phaser';
import { stopMusic } from '../fx/music.js';
import { Avatar } from '../avatar/Avatar.js';
import { Thrower } from '../throw/Thrower.js';
import { ItemPicker } from '../ui/ItemPicker.js';
import { FREE_PLAY, itemsFor } from '../items/index.js';
import { initSound, sfx } from '../fx/sound.js';
import { makeButton } from '../ui/Button.js';
import { EndScreen } from '../ui/EndScreen.js';
import { getBest, saveScore } from '../save/best.js';
import { drawRoom } from './rooms.js';
import { PATHS } from '../paths/paths.js';
import { lookFor } from '../paths/progress.js';
import { loadAvatars } from '../save/avatars.js';

const FONT = 'Arial Black, Arial, sans-serif';
const OUTLINE = 0x2b2b35;
const BEST_KEY = 'mayhem';

// ---------- MAYHEM tuning (GT: edit freely) ----------
const LIVES = 5; // escapes allowed
const POOL_SIZE = 6; // villains drawn in advance
/** How fast it goes at this score: time up (ms), time between pop-ups (ms), how many up at once. */
const pace = (score) => ({
  upTime: Math.max(850, 2100 - score * 45),
  spawnEvery: Math.max(450, 1500 - score * 35),
  maxUp: score < 6 ? 1 : score < 15 ? 2 : 3,
});

// The hiding spots: a back row behind cubicle walls and a front row behind a counter.
// coverTop: the line they hide under. upY / downY: where their feet are when up / hidden.
const BACK = { coverTop: 600, scale: 0.3, upY: 678, downY: 840, depth: 2 };
const FRONT = { coverTop: 930, scale: 0.42, upY: 1040, downY: 1272, depth: 4 };
const SPOTS = [
  ...[160, 360, 560].map((x) => ({ x, row: BACK })),
  ...[140, 360, 580].map((x) => ({ x, row: FRONT })),
];

// MAYHEM: villains (Story ones and your own) pop up and duck. Hit them before they hide.
// Each one that hides unhit has escaped; after LIVES escapes: THEY GOT AWAY! No fighting back (GT).
export class MayhemScene extends Phaser.Scene {
  constructor() {
    super('Mayhem');
  }

  create() {
    const { width } = this.scale;
    initSound(this);
    stopMusic();
    this.score = 0;
    this.lives = LIVES;
    this.over = false;
    this.up = []; // villains up right now
    this.floorY = 1150; // where dropped items land (items use scene.floorY)

    // Everyone who can pop up.
    this.looks = [
      ...PATHS.flatMap((path) => path.people.map((person) => lookFor(path, person))),
      ...loadAvatars().map((a) => a.look),
    ];

    drawRoom(this, 'office');
    this.drawCovers();
    this.drawHud();

    const items = itemsFor(FREE_PLAY);
    const start = Math.floor(items.length / 2);
    this.thrower = new Thrower(this, null, items[start]);
    this.thrower.pickTarget = (x, y) => this.targetAt(x, y);
    this.picker = new ItemPicker(this, items, 1228, (item) => this.thrower.setItem(item), start);
    this.thrower.ignoreBelow = this.picker.top;
    this.events.on('hit', () => this.onHit());
    this.events.once('shutdown', () => this.events.off('hit'));

    // A few villains drawn in advance (hidden): drawing one mid-game made phones stutter.
    this.pool = [];
    for (let i = 0; i < POOL_SIZE; i++) this.pool.push(this.makeVillain());
    this.banner('GO!');
    this.nextSpawn = this.time.now + 1200;
    if (import.meta.env.DEV) window.__mayhem = this; // for automated tests
  }

  // ---------- Drawing ----------

  drawCovers() {
    const { width, height } = this.scale;
    // Back row: grey-blue cubicle walls with panel lines.
    const back = this.add.graphics().setDepth(BACK.depth + 0.5);
    back.fillStyle(0x8fa3b8);
    back.fillRect(0, BACK.coverTop, width, FRONT.coverTop - BACK.coverTop);
    back.lineStyle(6, OUTLINE);
    back.strokeRect(-10, BACK.coverTop, width + 20, FRONT.coverTop - BACK.coverTop);
    back.lineStyle(4, 0x6d8197);
    for (const x of [260, 460]) back.lineBetween(x, BACK.coverTop + 6, x, FRONT.coverTop);
    back.fillStyle(0xb7c6d6);
    back.fillRect(0, BACK.coverTop + 3, width, 16); // the top rail
    // Front row: a long wooden counter.
    const front = this.add.graphics().setDepth(FRONT.depth + 0.5);
    front.fillStyle(0xa8743f);
    front.fillRect(0, FRONT.coverTop, width, height - FRONT.coverTop);
    front.fillStyle(0xc68c52);
    front.fillRect(0, FRONT.coverTop, width, 34); // the counter top
    front.lineStyle(6, OUTLINE);
    front.strokeRect(-10, FRONT.coverTop, width + 20, height);
    front.lineBetween(0, FRONT.coverTop + 34, width, FRONT.coverTop + 34);
    front.lineStyle(4, 0x8a5a2e);
    for (const x of [240, 480]) front.lineBetween(x, FRONT.coverTop + 40, x, height);
  }

  drawHud() {
    const { width } = this.scale;
    const strip = this.add.graphics().setDepth(29);
    strip.fillStyle(0xf2e6c9, 0.92);
    strip.fillRect(0, 0, width, 160);
    this.scoreText = this.add.text(width / 2, 52, 'SCORE  0', { fontFamily: FONT, fontSize: '42px', color: '#2b2b35', stroke: '#ffffff', strokeThickness: 8 })
      .setOrigin(0.5).setDepth(30);
    this.hearts = this.add.text(width / 2, 118, '', { fontFamily: 'Arial, sans-serif', fontSize: '44px', color: '#d33a2c', stroke: '#2b2b35', strokeThickness: 4 })
      .setOrigin(0.5).setDepth(30);
    this.showHearts();
    this.add.text(660, 58, `BEST\n${getBest(BEST_KEY)}`, { fontFamily: FONT, fontSize: '24px', color: '#d33a2c', stroke: '#ffffff', strokeThickness: 6, align: 'center' })
      .setOrigin(0.5).setDepth(30);
    makeButton(this, 62, 58, 92, 76, '<', () => this.scene.start('Menu'), { color: 0xffffff, textColor: '#2b2b35', fontSize: 44 }).setDepth(31);
  }

  showHearts() {
    this.hearts.setText('♥'.repeat(this.lives) + '♡'.repeat(LIVES - this.lives));
  }

  banner(text, color = '#ffd34d') {
    const t = this.add.text(360, 380, text, { fontFamily: FONT, fontSize: '110px', color, stroke: '#2b2b35', strokeThickness: 14 })
      .setOrigin(0.5).setDepth(40).setScale(0);
    this.tweens.add({ targets: t, scale: 1, duration: 250, ease: 'Back.easeOut' });
    this.tweens.add({ targets: t, alpha: 0, delay: 700, duration: 300, onComplete: () => t.destroy() });
  }

  // ---------- Popping up and hiding ----------

  update(time) {
    if (this.over || time < this.nextSpawn) return;
    const p = pace(this.score);
    this.nextSpawn = time + p.spawnEvery * Phaser.Math.FloatBetween(0.8, 1.2);
    if (this.up.length >= p.maxUp) return;
    const free = SPOTS.filter((s) => !this.up.some((v) => v.spot === s));
    if (free.length) this.popUp(Phaser.Utils.Array.GetRandom(free), p.upTime);
  }

  /** A new hidden villain with a random look. */
  makeVillain() {
    const a = new Avatar(this, -500, 0, Phaser.Utils.Array.GetRandom(this.looks));
    a.shadow.setVisible(false);
    a.setVisible(false);
    return a;
  }

  popUp(spot, upTime) {
    const { row } = spot;
    // Take a ready-made one at random (or draw one if the pool is empty).
    const a = this.pool.length ? this.pool.splice(Phaser.Math.Between(0, this.pool.length - 1), 1)[0] : this.makeVillain();
    a.setPosition(spot.x, row.downY);
    a.setBaseScale(row.scale);
    a.setDepth(row.depth);
    a.setVisible(true);
    const v = { avatar: a, spot, state: 'rising' };
    this.up.push(v);
    this.tweens.add({
      targets: a, y: row.upY, duration: 220, ease: 'Back.easeOut',
      onComplete: () => {
        if (v.state !== 'rising') return;
        v.state = 'up';
        a.baseY = a.y;
        if (Math.random() < 0.3) a.say('taunt');
      },
    });
    v.timer = this.time.delayedCall(220 + upTime, () => this.hide(v, true));
  }

  /** Duck back down. escaped: they weren't hit (you lose a heart). */
  hide(v, escaped) {
    if (v.state === 'down' || this.over) return;
    v.state = 'down';
    v.timer?.remove();
    this.tweens.killTweensOf(v.avatar);
    this.tweens.add({
      targets: v.avatar, y: v.spot.row.downY, duration: 200, ease: 'Quad.easeIn',
      onComplete: () => {
        Phaser.Utils.Array.Remove(this.up, v);
        v.avatar.setVisible(false);
        if (escaped) return this.pool.push(v.avatar); // untouched: use again
        // Hit: effects may still be running on them (e.g. toilet paper tears off later), so remove them
        // afterwards, and draw a fresh one for the pool.
        this.time.delayedCall(3000, () => {
          v.avatar.destroy();
          if (!this.over) this.pool.push(this.makeVillain());
        });
      },
    });
    if (!escaped) return;
    this.lives--;
    this.showHearts();
    this.tweens.add({ targets: this.hearts, scale: 1.3, duration: 100, yoyo: true });
    sfx.click();
    const t = this.add.text(v.spot.x, v.spot.row.coverTop - 30, 'ESCAPED!', { fontFamily: FONT, fontSize: '34px', color: '#d33a2c', stroke: '#ffffff', strokeThickness: 7 })
      .setOrigin(0.5).setDepth(20);
    this.tweens.add({ targets: t, y: t.y - 60, alpha: 0, duration: 900, onComplete: () => t.destroy() });
    if (this.lives <= 0) this.gameOver();
  }

  /** The thrower asks: who is at this point? Only someone up, and only the part above their cover. */
  targetAt(x, y) {
    for (const v of [...this.up].reverse()) { // front row first
      if (v.state === 'down' || v.state === 'hit' || y > v.spot.row.coverTop) continue;
      if (v.avatar.hitTest(x, y)) {
        this.lastTarget = v;
        return v.avatar;
      }
    }
    return null;
  }

  onHit() {
    const v = this.lastTarget;
    if (!v || v.state === 'hit' || v.state === 'down' || this.over) return;
    v.state = 'hit';
    v.timer?.remove();
    this.score++;
    this.scoreText.setText(`SCORE  ${this.score}`);
    this.tweens.add({ targets: this.scoreText, scale: 1.25, duration: 90, yoyo: true });
    v.avatar.setDamage(6); // a quick battered look before ducking
    this.time.delayedCall(650, () => {
      v.state = 'hitDone';
      this.hide(v, false);
    });
  }

  gameOver() {
    this.over = true;
    this.thrower.setActive(false);
    this.picker.setVisible(false);
    const before = getBest(BEST_KEY);
    const newBest = saveScore(BEST_KEY, this.score);
    this.time.delayedCall(600, () => new EndScreen(this, {
      title: 'THEY GOT\nAWAY!',
      subtitle: newBest ? `SCORE ${this.score}  NEW BEST!` : `SCORE ${this.score}   BEST ${before}`,
      confetti: newBest && this.score > 0,
      buttons: [{ label: 'PLAY AGAIN', onTap: () => this.scene.restart() }, { label: 'MENU', onTap: () => this.scene.start('Menu') }],
    }));
  }
}
