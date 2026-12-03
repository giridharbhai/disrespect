import Phaser from 'phaser';
import { startMusic } from '../fx/music.js';
import { Avatar } from '../avatar/Avatar.js';
import { initSound, sfx } from '../fx/sound.js';
import { makeButton } from '../ui/Button.js';
import { pathStates, lookFor } from '../paths/progress.js';

const OUTLINE = 0x2b2b35;
const FONT = 'Arial Black, Arial, sans-serif';
const HEADER = 130; // the fixed bar at the top (back button + title)
const STEP = 240; // road distance between two people
const GAP = 170; // extra room between paths, for the path's name sign
const SWAY = 170; // how far the road winds left and right
const FIGURE = 0.2; // size of the little people on the road
const TAP_SLOP = 14; // a finger moving more than this is scrolling, not tapping

// PATHS: one long scrolling map. A winding road climbs from HOME (bottom) to WORK (top);
// each person stands on it: beaten (X eyes, tick, tap to replay), next (glowing), locked (grey).
export class PathsScene extends Phaser.Scene {
  constructor() {
    super('Paths');
  }

  create() {
    const { width, height } = this.scale;
    initSound(this);
    startMusic(); // menu screens have music (Settings > Music)
    const rows = pathStates();
    const count = rows.reduce((n, r) => n + r.length, 0);
    this.worldH = count * STEP + rows.length * GAP + 420;
    this.cameras.main.setBounds(0, 0, width, this.worldH);

    // Where each stop is: k counts people from the bottom.
    this.stops = [];
    let k = 0;
    rows.forEach((row, p) =>
      row.forEach((s) => {
        s.x = width / 2 + SWAY * Math.sin((k * Math.PI) / 2);
        s.y = this.worldH - 330 - k * STEP - p * GAP;
        this.stops.push(s);
        k++;
      }),
    );

    this.drawBands(rows);
    this.drawRoad();
    rows.forEach((row) => this.drawSign(row));
    for (const s of this.stops) this.drawStop(s);

    // Start scrolled to the person to beat now (or the top when everything is done).
    const focus = this.stops.find((s) => s.state === 'next') || this.stops[this.stops.length - 1];
    this.cameras.main.centerOn(width / 2, focus.y - 60);

    this.drawHeader();
    this.setupScrollAndTap();
    if (import.meta.env.DEV) window.__paths = this; // for automated tests
  }

  // ---------- Drawing ----------

  /** A coloured band behind each path. */
  drawBands(rows) {
    const { width } = this.scale;
    const g = this.add.graphics();
    g.fillStyle(0xf2e6c9);
    g.fillRect(0, 0, width, this.worldH);
    rows.forEach((row) => {
      const bottom = row[0].y + 190;
      const top = row[row.length - 1].y - STEP / 2 - GAP / 2 + 40;
      g.fillStyle(row[0].path.color, 0.35);
      g.fillRect(0, top, width, bottom - top);
    });
  }

  /** The winding road through every stop. */
  drawRoad() {
    const pts = this.stops.map((s) => new Phaser.Math.Vector2(s.x, s.y + 40));
    const first = this.stops[0];
    pts.unshift(new Phaser.Math.Vector2(first.x, this.worldH)); // runs off the bottom of the map
    const curve = new Phaser.Curves.Spline(pts).getPoints(this.stops.length * 16);
    const g = this.add.graphics();
    g.lineStyle(84, OUTLINE);
    g.strokePoints(curve);
    g.lineStyle(70, 0xd9c49a);
    g.strokePoints(curve);
    // dashed middle line
    g.lineStyle(6, 0xffffff, 0.8);
    for (let i = 0; i + 3 < curve.length; i += 6) g.lineBetween(curve[i].x, curve[i].y, curve[i + 3].x, curve[i + 3].y);
  }

  /** The path's name sign, just below its first person. */
  drawSign(row) {
    const first = row[0];
    const locked = first.state === 'locked';
    const y = first.y + 150;
    const x = first.x < this.scale.width / 2 ? 520 : 200; // on the side away from the road
    const c = this.add.container(x, y);
    const t = this.add.text(0, 0, first.path.name, { fontFamily: FONT, fontSize: '36px', color: locked ? '#8a8578' : '#2b2b35' }).setOrigin(0.5);
    const w = t.width + 50;
    const g = this.add.graphics();
    g.fillStyle(0x7a5a3a);
    g.fillRect(-6, 20, 12, 50); // post
    g.fillStyle(locked ? 0xd8d2c2 : first.path.color);
    g.fillRoundedRect(-w / 2, -32, w, 64, 14);
    g.lineStyle(5, OUTLINE);
    g.strokeRoundedRect(-w / 2, -32, w, 64, 14);
    c.add([g, t]);
    if (locked) c.add(this.padlock(w / 2 + 6, -30, 0.6));
  }

  drawStop(s) {
    // A round pad on the road.
    const pad = this.add.graphics();
    pad.fillStyle(0x000000, 0.18);
    pad.fillEllipse(s.x, s.y + 50, 150, 40);

    if (s.state === 'locked') {
      const g = this.add.graphics();
      g.fillStyle(0xc9c2b0);
      g.fillCircle(s.x, s.y - 20, 62);
      g.lineStyle(5, OUTLINE, 0.5);
      g.strokeCircle(s.x, s.y - 20, 62);
      this.padlock(s.x, s.y - 20, 1);
    } else {
      if (s.state === 'next') {
        // A soft pulsing glow behind the one to beat now.
        const glow = this.add.circle(s.x, s.y - 40, 105, 0xffd34d, 0.55);
        this.tweens.add({ targets: glow, scale: 1.18, alpha: 0.25, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      }
      const a = new Avatar(this, s.x, s.y + 50, lookFor(s.path, s.person));
      a.setBaseScale(FIGURE);
      a.shadow.setVisible(false);
      if (s.state === 'beaten') {
        a.setDamage(10); // X eyes, bruises, bandage
        this.tick(s.x + 70, s.y - 110);
      } else {
        this.tweens.add({ targets: a, y: a.y - 14, duration: 450, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        this.bubble(s.x, s.y - 190, 'TAP!');
      }
    }

    // Name under them (BOSS gets a red label).
    const label = this.add
      .text(s.x, s.y + 92, s.person.name, { fontFamily: FONT, fontSize: '26px', color: s.state === 'locked' ? '#8a8578' : '#2b2b35', stroke: '#ffffff', strokeThickness: 6 })
      .setOrigin(0.5);
    if (label.width > 300) label.setScale(300 / label.width);
    if (s.boss && !s.person.final) { // no BOSS tag under YOU: the sign already says FINAL BOSS
      const b = this.add.container(s.x, s.y + 128);
      const g = this.add.graphics();
      g.fillStyle(s.state === 'locked' ? 0x8a8578 : 0xd33a2c);
      g.fillRoundedRect(-48, -17, 96, 34, 10);
      g.lineStyle(4, OUTLINE);
      g.strokeRoundedRect(-48, -17, 96, 34, 10);
      b.add([g, this.add.text(0, 0, 'BOSS', { fontFamily: FONT, fontSize: '22px', color: '#ffffff' }).setOrigin(0.5)]);
    }
  }

  padlock(x, y, s) {
    const g = this.add.graphics();
    g.setPosition(x, y).setScale(s);
    g.lineStyle(9, OUTLINE);
    g.beginPath();
    g.arc(0, -8, 17, Math.PI, 0);
    g.strokePath();
    g.fillStyle(0xffd34d);
    g.fillRoundedRect(-27, -8, 54, 42, 8);
    g.lineStyle(5, OUTLINE);
    g.strokeRoundedRect(-27, -8, 54, 42, 8);
    g.fillStyle(OUTLINE);
    g.fillCircle(0, 10, 6);
    return g;
  }

  tick(x, y) {
    const g = this.add.graphics();
    g.fillStyle(0x4cc35a);
    g.fillCircle(x, y, 26);
    g.lineStyle(5, OUTLINE);
    g.strokeCircle(x, y, 26);
    g.lineStyle(8, 0xffffff);
    g.beginPath();
    g.moveTo(x - 12, y);
    g.lineTo(x - 3, y + 10);
    g.lineTo(x + 13, y - 10);
    g.strokePath();
  }

  bubble(x, y, text) {
    const c = this.add.container(x, y);
    const g = this.add.graphics();
    g.fillStyle(0xffffff);
    g.fillRoundedRect(-52, -24, 104, 48, 16);
    g.fillTriangle(-10, 22, 10, 22, 0, 38);
    g.lineStyle(4, OUTLINE);
    g.strokeRoundedRect(-52, -24, 104, 48, 16);
    c.add([g, this.add.text(0, 0, text, { fontFamily: FONT, fontSize: '26px', color: '#d33a2c' }).setOrigin(0.5)]);
    this.tweens.add({ targets: c, scale: 1.12, duration: 450, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  /** The bar at the top that stays put while the map scrolls. */
  drawHeader() {
    const { width } = this.scale;
    const g = this.add.graphics().setScrollFactor(0).setDepth(30);
    g.fillStyle(0xf2e6c9);
    g.fillRect(0, 0, width, HEADER);
    g.lineStyle(5, OUTLINE);
    g.lineBetween(0, HEADER, width, HEADER);
    this.add.text(width / 2, 64, 'STORY', { fontFamily: FONT, fontSize: '56px', color: '#ffd34d', stroke: '#2b2b35', strokeThickness: 10 })
      .setOrigin(0.5).setScrollFactor(0).setDepth(31);
    const back = makeButton(this, 62, 64, 92, 76, '<', () => this.scene.start('Menu'), { color: 0xffffff, textColor: '#2b2b35', fontSize: 44 });
    back.setScrollFactor(0, 0, true).setDepth(32);
  }

  // ---------- Scrolling and tapping ----------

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
      const s = this.stops.find((st) => (st.state !== 'locked' || import.meta.env.DEV) && Math.abs(wx - st.x) < 90 && wy > st.y - 170 && wy < st.y + 110);
      if (s) this.play(s);
      else if (this.stops.some((st) => Math.abs(wx - st.x) < 80 && Math.abs(wy - st.y + 20) < 80)) sfx.click(); // locked: just a click
    });
    // Mouse wheel scrolls too (desktop testing).
    this.input.on('wheel', (p, objs, dx, dy) => cam.setScroll(0, cam.scrollY + dy));
  }

  play(s) {
    sfx.click();
    this.scene.start('Stage', { look: lookFor(s.path, s.person), paths: { id: s.id } });
  }
}
