import { sfx } from '../fx/sound.js';

/**
 * "Tap to start" over the stage. The tap also unlocks sound and speech:
 * phone Chrome only allows speech after one audible line spoken directly
 * inside a tap, so the greeting is said right inside the tap's click event.
 *
 * Built as a plain HTML layer, NOT inside the Phaser canvas: Phaser blocks the
 * browser's click event on its canvas for touches, so on phones a canvas "click"
 * never arrives. A normal page element gets real clicks (proven by the voice debug label).
 */
/** True once the player has tapped "Tap to start" (sound and speech are unlocked). */
export let started = false;

/** Speech was unlocked some other way (e.g. turning Speech on in the settings). */
export function markStarted() {
  started = true;
}

/**
 * An invisible page layer over the whole game for the start menu's first tap.
 * Same reason as StartScreen (a real page click is needed to unlock speech), but the
 * menu stays visible and the tap is handed on: onTap(x, y) gets the tap in game
 * coordinates, so the menu can press the button that was under the finger.
 * onTap runs INSIDE the real tap: it must speak an audible line right away.
 */
export class FirstTapLayer {
  constructor(scene, onTap) {
    const el = document.createElement('div');
    el.style.cssText = 'position:fixed;inset:0;z-index:20;cursor:pointer;-webkit-tap-highlight-color:transparent';
    document.body.appendChild(el);
    // Phones: the game reacts to the finger lifting, before the page "click" arrives, so
    // a button would be pressed twice (or a panel it opens would catch the click and close).
    // The game ignores taps while this layer is up; only the layer's click counts.
    scene.input.enabled = false;
    // Leaving the scene some other way (dev shortcut): take the layer away too.
    scene.events.once('shutdown', () => el.remove());

    el.addEventListener('click', (e) => {
      el.remove();
      scene.input.enabled = true; // (the game has already seen this tap's finger-lift and ignored it)
      sfx.click();
      const r = scene.game.canvas.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * scene.scale.width;
      const y = ((e.clientY - r.top) / r.height) * scene.scale.height;
      // onTap returns false when it spoke nothing (the gear): speech isn't unlocked yet.
      if (onTap(x, y) !== false) started = true;
    });
  }
}

export class StartScreen {
  /**
   * onTap runs INSIDE the real tap: it must speak an audible line right away.
   * background: the layer's colour; the menu uses 'transparent' so the menu shows through (GT).
   */
  constructor(onTap, { background = 'rgba(27,27,36,.55)', bottom = false } = {}) {
    const el = document.createElement('div');
    el.style.cssText = [
      'position:fixed', 'inset:0', 'z-index:20', 'cursor:pointer',
      'display:flex', 'flex-direction:column', 'align-items:center', `justify-content:${bottom ? 'flex-end' : 'center'}`,
      bottom ? 'padding-bottom:2vh' : '', 'box-sizing:border-box',
      `background:${background}`, 'color:#fff', 'user-select:none', '-webkit-user-select:none',
      '-webkit-tap-highlight-color:transparent', 'font-family:"Arial Black",Arial,sans-serif',
    ].join(';');
    el.innerHTML = `
      <style>@keyframes ds-pulse { 50% { transform: scale(1.08); } }</style>
      ${bottom ? '' : '<div style="height:0"></div>'}
      <div style="font-size:${bottom ? 'min(6.5vw,3.6vh)' : 'min(11vw,6vh)'};color:${bottom ? '#ffd34d' : '#fff'};-webkit-text-stroke:${bottom ? '3px' : '2px'} #2b2b35;paint-order:stroke fill;animation:ds-pulse 1.2s ease-in-out infinite">TAP TO START</div>
      <div style="font:bold ${bottom ? 'min(3.6vw,2vh)' : 'min(5vw,2.8vh)'} Arial,sans-serif;margin-top:${bottom ? '0' : '2vh'};color:${bottom ? '#8a5a3b' : '#fff'}">Turn your sound on</div>`;
    document.body.appendChild(el);

    el.addEventListener('click', () => {
      el.remove();
      started = true;
      sfx.click();
      onTap(); // spoken inside the real tap: unlocks speech on phones
    });
  }
}
