import { settings, setSetting } from '../save/settings.js';
import { resetProgress } from '../save/progress.js';
import { sfx } from '../fx/sound.js';
import { musicSettingChanged } from '../fx/music.js';

/**
 * The settings panel (opened by the gear on the start menu): Speech on/off,
 * Sound effects on/off, Reset progress.
 *
 * A plain HTML layer, NOT part of the Phaser canvas, so its taps are real page clicks:
 * the menu's first-tap layer comes back after it closes (speech is unlocked by a greeting there).
 */
export class SettingsPanel {
  constructor(scene) {
    this.scene = scene;
    scene.input.enabled = false; // the game under the panel must not react to these taps

    const el = document.createElement('div');
    el.style.cssText = [
      'position:fixed', 'inset:0', 'z-index:20', 'display:flex', 'align-items:center', 'justify-content:center',
      'background:rgba(27,27,36,.6)', 'user-select:none', '-webkit-user-select:none',
      '-webkit-tap-highlight-color:transparent', 'font-family:"Arial Black",Arial,sans-serif',
    ].join(';');
    el.innerHTML = `
      <style>
        .ds-card { background:#f2e6c9; border:5px solid #2b2b35; border-radius:28px; padding:3vh 5vw;
                   width:min(78vw,44vh); box-sizing:border-box; text-align:center; color:#2b2b35; }
        .ds-title { font-size:min(8vw,4.4vh); margin-bottom:2.4vh; }
        .ds-row { display:flex; align-items:center; justify-content:space-between; margin:1.6vh 0;
                  font-size:min(5.4vw,3vh); }
        .ds-btn { border:4px solid #2b2b35; border-radius:999px; font:inherit; cursor:pointer; color:#2b2b35;
                  padding:0.8vh 0; min-width:min(24vw,13vh); font-size:min(5vw,2.8vh); }
        .ds-on { background:#4cc35a; color:#fff; -webkit-text-stroke:1px #2b2b35; }
        .ds-off { background:#c9c2b0; }
        .ds-wide { display:block; width:100%; margin-top:2vh; padding:1.4vh 0; border-radius:20px; }
        .ds-red { background:#d33a2c; color:#fff; -webkit-text-stroke:1px #2b2b35; }
        .ds-yellow { background:#ffd34d; }
        .ds-note { font:bold min(4.4vw,2.4vh) Arial,sans-serif; color:#8a5a3b; margin:1vh 0; }
      </style>
      <div class="ds-card"></div>`;
    document.body.appendChild(el);
    this.el = el;
    this.card = el.querySelector('.ds-card');
    // Leaving the scene while open (shouldn't happen, but be safe): take the panel away too.
    this.onShutdown = () => this.close();
    scene.events.once('shutdown', this.onShutdown);

    // Phones: the tap on the gear opens this panel when the finger lifts, and the page's
    // "click" for that same tap arrives a moment later, landing on the panel. Ignore it.
    const openedAt = performance.now();
    el.addEventListener('click', (e) => {
      if (performance.now() - openedAt < 400) e.stopPropagation();
    }, true);

    // Tap the dark area around the card to close.
    el.addEventListener('click', (e) => {
      if (e.target === el) this.close();
    });
    this.showMain();
  }

  showMain() {
    this.card.innerHTML = `
      <div class="ds-title">SETTINGS</div>
      <div class="ds-row"><span>Speech</span><button class="ds-btn" data-set="speech"></button></div>
      <div class="ds-row"><span>Sound effects</span><button class="ds-btn" data-set="sound"></button></div>
      <div class="ds-row"><span>Music</span><button class="ds-btn" data-set="music"></button></div>
      <button class="ds-btn ds-wide ds-red" data-act="reset">RESET STORY PROGRESS</button>
      <button class="ds-btn ds-wide ds-yellow" data-act="done">DONE</button>`;
    for (const b of this.card.querySelectorAll('[data-set]')) {
      this.paint(b);
      b.addEventListener('click', () => {
        const name = b.dataset.set;
        setSetting(name, !settings[name]);
        this.paint(b);
        sfx.click(); // silent if Sound effects was just turned off
        if (name === 'music') musicSettingChanged();
        // Silent (GT): speech is unlocked by the greeting on the next STORY / FREE PLAY tap instead.
      });
    }
    this.card.querySelector('[data-act="reset"]').addEventListener('click', () => {
      sfx.click();
      this.showConfirm();
    });
    this.card.querySelector('[data-act="done"]').addEventListener('click', () => {
      sfx.click();
      this.close();
    });
  }

  showConfirm() {
    this.card.innerHTML = `
      <div class="ds-title">ARE YOU SURE?</div>
      <div class="ds-note">The story starts over from Home.<br>Your Free play people are kept.</div>
      <button class="ds-btn ds-wide ds-red" data-act="yes">YES, RESET</button>
      <button class="ds-btn ds-wide ds-yellow" data-act="no">NO</button>`;
    this.card.querySelector('[data-act="yes"]').addEventListener('click', () => {
      resetProgress();
      this.scene.events.emit('progressReset'); // (nothing on the menu shows progress now; kept for later)
      sfx.click();
      this.card.innerHTML = `
        <div class="ds-title">DONE!</div>
        <div class="ds-note">The story starts over from Home.</div>
        <button class="ds-btn ds-wide ds-yellow" data-act="ok">OK</button>`;
      this.card.querySelector('[data-act="ok"]').addEventListener('click', () => {
        sfx.click();
        this.close();
      });
    });
    this.card.querySelector('[data-act="no"]').addEventListener('click', () => {
      sfx.click();
      this.showMain();
    });
  }

  paint(b) {
    const on = settings[b.dataset.set];
    b.textContent = on ? 'ON' : 'OFF';
    b.className = `ds-btn ${on ? 'ds-on' : 'ds-off'}`;
  }

  close() {
    if (!this.el) return;
    this.el.remove();
    this.el = null;
    this.scene.events.off('shutdown', this.onShutdown);
    // Turn the game back on a moment later, so this tap isn't also read by the button under it.
    setTimeout(() => {
      if (!this.scene.sys.isActive()) return;
      this.scene.input.enabled = true;
      this.scene.events.emit('settingsClosed');
    }, 100);
  }
}
