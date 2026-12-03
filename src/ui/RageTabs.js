import { makeButton } from './Button.js';

// The picker's two tabs: STORY TARGETS (scene 'Villains') and CUSTOM TARGETS (scene 'Gallery'). Never say "villain" on screen (GT).
// Used by RAGE ROOM and TIME ATTACK (pickMode says which). The menu opens the tab used last.

/** The tab used last ('Villains' or 'Gallery'). */
export let rageTab = 'Villains';

/** Which mode the picker is for: 'rage' (RAGE ROOM) or 'time' (TIME ATTACK). */
export let pickMode = 'rage';

export function setPickMode(mode) {
  pickMode = mode;
}

/** The picker's title for the current mode. */
export const pickTitle = () => (pickMode === 'time' ? 'TIME ATTACK' : 'RAGE ROOM');

/** Draw the two tabs at height y. `active` is this scene's key. Fixed on screen (for scrolling scenes). */
export function drawRageTabs(scene, active, y) {
  rageTab = active;
  const tabs = [
    { key: 'Villains', label: 'STORY TARGETS', x: 190 },
    { key: 'Gallery', label: 'CUSTOM TARGETS', x: 530 },
  ];
  for (const t of tabs) {
    const on = t.key === active;
    const b = makeButton(scene, t.x, y, 320, 64, t.label, () => {
      if (!on) scene.scene.start(t.key);
    }, { color: on ? 0xffd34d : 0xffffff, textColor: on ? '#2b2b35' : '#8a8578', fontSize: 24 });
    b.setScrollFactor(0, 0, true).setDepth(32);
  }
}
