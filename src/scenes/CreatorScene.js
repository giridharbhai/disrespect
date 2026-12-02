import Phaser from 'phaser';
import { Avatar } from '../avatar/Avatar.js';
import { CHOICES, getPath, setPath, randomLook, normalizeLook, withStarterLook } from '../avatar/look.js';
import { TYPES, PACKS, titleFor } from '../avatar/lines.js';
import { saveAvatar, deleteAvatar } from '../save/avatars.js';
import { initSound, sfx } from '../fx/sound.js';
import { makeButton } from '../ui/Button.js';
import { askName } from '../ui/NameInput.js';

const OUTLINE = 0x2b2b35;
const FONT = 'Arial Black, Arial, sans-serif';
const AVATAR_SCALE = 0.8;
const FEET_Y = 875;
const NO_NAME = '???';

// What each tappable part changes. The first row is what a tap on the avatar cycles;
// the panel underneath shows all rows for that part. `list` rows have < > arrows,
// `colors` rows have colour dots.
const PARTS = {
  // The name tag: who they are (voice pack + starter look), voice, name.
  // One list with the voice built in (Dad = male voice, Mom = female voice), so they always match.
  name: [
    {
      label: 'Who',
      path: 'who',
      list: TYPES.flatMap((type) => {
        const [m, f] = PACKS[type].title;
        return m === f
          ? [{ value: `${type}:male`, label: `${m} (man)` }, { value: `${type}:female`, label: `${f} (woman)` }]
          : [{ value: `${type}:male`, label: m }, { value: `${type}:female`, label: f }];
      }),
    },
    { actions: true },
  ],
  hair: [
    { label: 'Hair', path: 'hair.style', list: CHOICES.hairStyle },
    { label: 'Colour', path: 'hair.color', colors: CHOICES.hairColor },
    { label: 'Hat', path: 'hat', list: CHOICES.hat },
  ],
  eyes: [
    { label: 'Eyes', path: 'eyes', list: CHOICES.eyes },
    { label: 'Glasses', path: 'glasses', list: CHOICES.glasses },
  ],
  brows: [{ label: 'Brows', path: 'brows', list: CHOICES.brows }],
  nose: [{ label: 'Nose', path: 'nose', list: CHOICES.nose }],
  mouth: [
    { label: 'Mouth', path: 'mouth', list: CHOICES.mouth },
    { label: 'Tache', path: 'moustache', list: CHOICES.moustache },
  ],
  face: [
    { label: 'Skin', path: 'skin', colors: CHOICES.skin },
    { label: 'Head', path: 'headSize', list: CHOICES.headSize },
  ],
  shirt: [
    { label: 'Shirt', path: 'shirt', colors: CHOICES.shirt },
    { label: 'Body', path: 'bodyWidth', list: CHOICES.bodyWidth },
  ],
  tie: [{ label: 'Tie', path: 'tie', colors: CHOICES.tie }],
  pants: [{ label: 'Pants', path: 'pants', colors: CHOICES.pants }],
};

// Build or edit a person by tapping the part you want to change.
export class CreatorScene extends Phaser.Scene {
  constructor() {
    super('Creator');
  }

  create(data = {}) {
    const { width, height } = this.scale;
    initSound(this);
    this.id = data.id || null;
    // A new person starts random, and with the "who are they?" panel open.
    this.look = normalizeLook(data.look || withStarterLook(randomLook({ name: NO_NAME }), 'boss', 'male'));
    this.part = data.look ? null : 'name';

    this.add.rectangle(width / 2, height / 2, width, height, 0xf2e6c9);
    this.add.rectangle(width / 2, (FEET_Y - 20 + height) / 2, width, height - FEET_Y + 20, 0xe2d2ad);

    makeButton(this, 62, 58, 92, 76, '<', () => this.scene.start('Gallery'), { color: 0xffffff, textColor: '#2b2b35', fontSize: 44 });
    this.add.text(width / 2, 58, this.id ? 'EDIT' : 'NEW', { fontFamily: FONT, fontSize: '44px', color: '#2b2b35' }).setOrigin(0.5);
    if (this.id) {
      let sure = false;
      const del = makeButton(this, 620, 58, 170, 70, 'DELETE', () => {
        if (!sure) {
          sure = true;
          del.setLabel('SURE?');
          return;
        }
        deleteAvatar(this.id);
        this.scene.start('Gallery');
      }, { color: 0xd33a2c, fontSize: 28 });
    }

    makeButton(this, 190, 1215, 320, 100, 'RANDOM', () => this.setLook(randomLook(this.look)), { color: 0xffd34d, textColor: '#2b2b35', fontSize: 38 });
    makeButton(this, 530, 1215, 320, 100, 'SAVE', () => this.save(), { fontSize: 44 });

    this.drawAvatar();
    this.showPanel();

    // Tapping the avatar (not a button): change the part that was tapped.
    this.input.on('pointerup', (p, over) => {
      if (over.length || p.getDistance() > 25) return; // a button, or a drag
      const part = this.avatar.partAt(p.x, p.y);
      if (!part) return;
      if (!PARTS[part]) return;
      if (part === 'name') {
        // The name tag just opens its panel (changing who they are resets their look).
        sfx.click();
        this.part = part;
        return this.showPanel();
      }
      const first = this.part !== part; // first tap just picks the part... but also changes it, so taps feel alive
      this.part = part;
      this.step(PARTS[part][0], 1);
      if (first) this.showPanel();
    });

    if (import.meta.env.DEV) window.__creator = this; // for automated tests
  }

  drawAvatar(pop = false) {
    if (this.avatar) this.avatar.destroy();
    this.avatar = new Avatar(this, 360, FEET_Y, this.look);
    this.avatar.setScale(AVATAR_SCALE);
    if (pop) this.tweens.add({ targets: this.avatar, scale: AVATAR_SCALE * 1.04, duration: 80, yoyo: true });
  }

  setLook(look) {
    this.look = look;
    this.drawAvatar(true);
    this.showPanel();
  }

  /** Move a row's value one step forward or back through its choices. */
  step(row, dir) {
    const values = row.list ? row.list.map((c) => c.value) : row.colors;
    const i = values.indexOf(this.valueOf(row));
    const next = values[(i + dir + values.length) % values.length];
    sfx.click();
    if (row.path === 'who') {
      const [type, gender] = next.split(':');
      return this.setWho({ type, gender });
    }
    this.setLook(setPath(this.look, row.path, next));
  }

  /** New type or gender: starter look, a matching default name, and a sample of the voice. */
  setWho(changed) {
    const oldTitle = titleFor(this.look.type, this.look.gender).toUpperCase();
    const look = withStarterLook(this.look, changed.type, changed.gender);
    if (this.look.name === NO_NAME || this.look.name === oldTitle) look.name = titleFor(look.type, look.gender).toUpperCase();
    this.setLook(look);
    this.hear();
  }

  hear() {
    this.avatar.say('greet');
  }

  showPanel() {
    if (this.panel) this.panel.destroy(true);
    this.panel = this.add.container(0, 0).setDepth(10);
    const rows = this.part ? PARTS[this.part] : null;
    if (!rows) {
      this.panel.add(
        this.add
          .text(360, 1020, ['Tap any part of them to change it:', 'hair, eyes, brows, nose, mouth,', 'face, shirt, tie, pants...', 'Name tag: who they are + voice'], {
            fontFamily: 'Arial, sans-serif', fontSize: '30px', fontStyle: 'bold', color: '#5e3b25', align: 'center', lineSpacing: 6,
          })
          .setOrigin(0.5),
      );
      return;
    }
    rows.forEach((row, i) => {
      const y = 940 + i * 88 + (3 - rows.length) * 44; // centre fewer rows in the panel
      if (row.actions) this.actionsRow(y);
      else if (row.list) this.arrowRow(row, y);
      else this.colorRow(row, y);
    });
  }

  /** A row's current value ("who" is type + gender together). */
  valueOf(row) {
    return row.path === 'who' ? `${this.look.type}:${this.look.gender}` : getPath(this.look, row.path);
  }

  arrowRow(row, y) {
    const value = this.valueOf(row);
    const choice = row.list.find((c) => c.value === value) || row.list[0];
    const text = choice.label;
    const opts = { color: 0xffffff, textColor: '#2b2b35', fontSize: 40 };
    this.panel.add([
      makeButton(this, 90, y, 100, 74, '<', () => this.step(row, -1), opts),
      this.fitText(this.add.text(360, y, `${row.label}: ${text}`, { fontFamily: FONT, fontSize: '34px', color: '#2b2b35' }).setOrigin(0.5), 420),
      makeButton(this, 630, y, 100, 74, '>', () => this.step(row, 1), opts),
    ]);
  }

  /** Shrink a text that is wider than maxWidth. */
  fitText(t, maxWidth) {
    if (t.width > maxWidth) t.setScale(maxWidth / t.width);
    return t;
  }

  actionsRow(y) {
    const opts = { color: 0xffffff, textColor: '#2b2b35', fontSize: 30 };
    this.panel.add([
      makeButton(this, 220, y, 280, 74, 'RENAME', () => this.rename(), opts),
      makeButton(this, 500, y, 220, 74, 'HEAR', () => this.hear(), opts),
    ]);
  }

  colorRow(row, y) {
    const current = getPath(this.look, row.path);
    this.panel.add(this.add.text(40, y, row.label, { fontFamily: FONT, fontSize: '30px', color: '#2b2b35' }).setOrigin(0, 0.5));
    const startX = 220;
    const gap = Math.min(72, 470 / (row.colors.length - 1 || 1));
    row.colors.forEach((color, i) => {
      const x = startX + i * gap;
      const on = color === current;
      const g = this.add.graphics();
      g.fillStyle(color ?? 0xffffff);
      g.fillCircle(x, y, on ? 32 : 26);
      g.lineStyle(on ? 8 : 4, OUTLINE);
      g.strokeCircle(x, y, on ? 32 : 26);
      if (color == null) {
        // "none": a red slash
        g.lineStyle(6, 0xd33a2c);
        g.lineBetween(x - 17, y + 17, x + 17, y - 17);
      }
      const hit = this.add.zone(x, y, 64, 74).setInteractive({ useHandCursor: true });
      hit.on('pointerup', () => {
        sfx.click();
        this.setLook(setPath(this.look, row.path, color));
      });
      this.panel.add([g, hit]);
    });
  }

  rename() {
    askName(this.look.name === NO_NAME ? '' : this.look.name, (name) => this.setLook({ ...this.look, name }));
  }

  save() {
    if (this.look.name === NO_NAME) {
      // They need a name first; save straight after.
      askName('', (name) => {
        this.look = { ...this.look, name };
        this.save();
      });
      return;
    }
    saveAvatar(this.id, this.look);
    this.scene.start('Gallery');
  }
}
