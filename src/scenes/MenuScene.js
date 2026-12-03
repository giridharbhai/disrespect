import Phaser from 'phaser';
import { startMusic } from '../fx/music.js';
import { Avatar } from '../avatar/Avatar.js';
import { DEFAULT_LOOK } from '../avatar/look.js';
import { loadAvatars } from '../save/avatars.js';
import { initSound } from '../fx/sound.js';
import { speak } from '../fx/voice.js';
import { makeButton } from '../ui/Button.js';
import { started, FirstTapLayer } from '../ui/StartScreen.js';
import { SettingsPanel } from '../ui/SettingsPanel.js';
import { rageTab, setPickMode } from '../ui/RageTabs.js';

const FONT = 'Arial Black, Arial, sans-serif';

// The very first screen: title, a battered face, and the two modes.
// PATHS = beat 5 people on each path (Home, Neighborhood, School, University, Work).
// RAGE ROOM (was FREE PLAY) = Story villains or your own, no timer, no K.O.
export class MenuScene extends Phaser.Scene {
  constructor() {
    super('Menu');
  }

  create() {
    const { width, height } = this.scale;
    initSound(this);
    startMusic(); // menu screens have music (Settings > Music)

    // Dev test shortcuts that go straight to throwing.
    if (import.meta.env.DEV && /autothrow|random/.test(location.search)) {
      this.scene.start('Stage', { look: loadAvatars()[0]?.look });
      return;
    }

    this.add.rectangle(width / 2, height / 2, width, height, 0xf2e6c9);
    // A soft spotlight behind him.
    this.add.circle(width / 2, 345, 175, 0xffffff, 0.35);

    this.add
      .text(width / 2, 110, 'DISRESPECT', { fontFamily: FONT, fontSize: '80px', color: '#ffd34d', stroke: '#2b2b35', strokeThickness: 12 })
      .setOrigin(0.5)
      .setAngle(-3);

    // The battered face: the default boss, already well beaten up and scared.
    const face = new Avatar(this, width / 2, 500, { ...DEFAULT_LOOK });
    face.setBaseScale(0.42);
    face.setDamage(8);

    // The four modes, all full width (GT).
    this.buttons = [
      (this.pathsButton = this.modeButton(width / 2, 590, 'STORY MODE', 'get even with everyone', 0x4cc35a, 'Revenge time!', () => this.scene.start('Paths'))),
      this.modeButton(width / 2, 740, 'RAGE ROOM', 'pick your target or make your own', 0x3d8fe0, 'Revenge time!', () => this.pick('rage')),
      this.modeButton(width / 2, 890, 'TIME ATTACK', 'most hits in 60 seconds', 0xf08a2c, 'Revenge time!', () => this.pick('time')),
      this.modeButton(width / 2, 1040, 'MAYHEM', 'hit them all before they hide', 0x9a5bd6, 'Revenge time!', () => this.scene.start('Mayhem')),
      this.gearButton(652, 1212),
    ];

    // No TAP TO START (GT): an invisible page layer catches the first tap, speaks inside it (phones only
    // unlock speech that way), starts sound + music, then presses the button that was under the finger.
    this.firstTap();
    // The gear says nothing, so after its panel the next tap still has to unlock speech.
    this.events.on('settingsClosed', () => this.firstTap());
    this.events.once('shutdown', () => this.events.off('settingsClosed'));
  }

  /** Until speech is unlocked: catch the next tap on an invisible page layer (see StartScreen.js). */
  firstTap() {
    if (started) return;
    new FirstTapLayer(this, (x, y) => {
      // The button's own tap size (getBounds would measure its drawing, which can be just a point).
      const b = this.buttons.find((btn) => Math.abs(x - btn.x) <= btn.width / 2 && Math.abs(y - btn.y) <= btn.height / 2);
      const line = b ? b.greeting : 'Revenge time!';
      if (line) speak(line); // audible line inside the tap
      if (b) b.emit('pointerup');
      return !!line; // silent (the gear): speech still locked
    });
  }

  /** A big mode button with a small second line. `greeting` is spoken if it is the very first tap. */
  modeButton(x, y, title, sub, color, greeting, onTap) {
    const b = makeButton(this, x, y, 540, 130, '', onTap, { color });
    b.add(this.add.text(0, -18, title, { fontFamily: FONT, fontSize: '54px', color: '#ffffff', stroke: '#2b2b35', strokeThickness: 9 }).setOrigin(0.5));
    b.sub = this.add.text(0, 38, sub, { fontFamily: FONT, fontSize: '26px', color: '#2b2b35' }).setOrigin(0.5);
    b.add(b.sub);
    b.greeting = greeting;
    return b;
  }

  /** RAGE ROOM and TIME ATTACK share the villain picker. */
  pick(mode) {
    setPickMode(mode);
    this.scene.start(rageTab);
  }

  /** The small settings button (Speech, Sound effects, Reset progress). */
  gearButton(x, y) {
    const b = makeButton(this, x, y, 92, 92, '', () => new SettingsPanel(this), { color: 0xffffff, radius: 24 });
    const g = this.add.graphics();
    g.fillStyle(0x2b2b35);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const at = (r, d) => ({ x: Math.cos(a + d) * r, y: Math.sin(a + d) * r });
      g.fillPoints([at(22, -0.24), at(35, -0.15), at(35, 0.15), at(22, 0.24)], true); // one tooth
    }
    g.fillCircle(0, 0, 25);
    g.fillStyle(0xffffff);
    g.fillCircle(0, 0, 10);
    b.add(g);
    b.greeting = null; // says nothing (GT)
    return b;
  }
}
