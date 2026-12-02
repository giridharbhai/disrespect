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

export class StartScreen {
  /** onTap runs INSIDE the real tap: it must speak an audible line right away. */
  constructor(onTap) {
    const el = document.createElement('div');
    el.style.cssText = [
      'position:fixed', 'inset:0', 'z-index:20', 'cursor:pointer',
      'display:flex', 'flex-direction:column', 'align-items:center', 'justify-content:center',
      'background:rgba(27,27,36,.55)', 'color:#fff', 'user-select:none', '-webkit-user-select:none',
      '-webkit-tap-highlight-color:transparent', 'font-family:"Arial Black",Arial,sans-serif',
    ].join(';');
    el.innerHTML = `
      <style>@keyframes ds-pulse { 50% { transform: scale(1.08); } }</style>
      <div style="font-size:min(11vw,6vh);-webkit-text-stroke:2px #2b2b35;animation:ds-pulse 1.2s ease-in-out infinite">TAP TO START</div>
      <div style="font:bold min(5vw,2.8vh) Arial,sans-serif;margin-top:2vh">Turn your sound on</div>`;
    document.body.appendChild(el);

    el.addEventListener('click', () => {
      el.remove();
      started = true;
      sfx.click();
      onTap(); // spoken inside the real tap: unlocks speech on phones
    });
  }
}
