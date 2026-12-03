// Paths mode progress, kept on the device: which people have been beaten.
// Saved by "PATH/NAME" (e.g. "HOME/MOM"), so reordering the list in paths.js keeps progress.

const KEY = 'disrespect.progress.v1';

function load() {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) || '[]');
    return new Set(Array.isArray(list) ? list : []);
  } catch {
    return new Set(); // storage blocked or broken
  }
}

/** Has this person been knocked out at least once? */
export function isBeaten(id) {
  return load().has(id);
}

/** All beaten ids. */
export function beatenSet() {
  return load();
}

export function markBeaten(id) {
  const set = load();
  set.add(id);
  try {
    localStorage.setItem(KEY, JSON.stringify([...set]));
  } catch {
    // storage blocked: progress lasts until the page is closed... or not at all
  }
}

/** Start Paths mode over from the first person on the first path. */
export function resetProgress() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // storage blocked: nothing saved anyway
  }
}
