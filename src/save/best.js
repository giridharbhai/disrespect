// TIME ATTACK best scores, one per villain, kept on the device.
// Keys: "story:HOME/MOM" for Story villains, "mine:<id>" for your own.

const KEY = 'disrespect.best.v1';

function load() {
  try {
    const all = JSON.parse(localStorage.getItem(KEY) || '{}');
    return all && typeof all === 'object' ? all : {};
  } catch {
    return {}; // storage blocked or broken
  }
}

/** Best hits for this villain (0 if never played). */
export function getBest(key) {
  return Number(load()[key]) || 0;
}

/** Save a score; returns true if it is a new best. */
export function saveScore(key, hits) {
  const all = load();
  if (hits <= (Number(all[key]) || 0)) return false;
  all[key] = hits;
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    // storage blocked: the best just isn't kept
  }
  return true;
}
