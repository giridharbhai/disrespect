import { DEFAULT_LOOK, normalizeLook } from '../avatar/look.js';

// The saved avatars, kept on the device (browser localStorage, which also works inside
// the Capacitor app). No server, no accounts.

const KEY = 'disrespect.avatars.v1';
export const MAX_AVATARS = 6;

/** All saved avatars: [{ id, look }]. The first launch starts with the default BOSS. */
export function loadAvatars() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw == null) {
      const first = [{ id: newId(), look: { ...DEFAULT_LOOK } }];
      writeAll(first);
      return first;
    }
    const list = JSON.parse(raw);
    return Array.isArray(list) ? list.map((a) => ({ id: a.id, look: normalizeLook(a.look) })) : [];
  } catch {
    return [{ id: 'default', look: { ...DEFAULT_LOOK } }]; // storage blocked or broken: still playable
  }
}

/** Add a new avatar (id null) or update an existing one. Returns its id. */
export function saveAvatar(id, look) {
  const list = loadAvatars();
  const i = list.findIndex((a) => a.id === id);
  if (i >= 0) list[i] = { id, look };
  else {
    if (list.length >= MAX_AVATARS) return null;
    id = newId();
    list.push({ id, look });
  }
  writeAll(list);
  return id;
}

export function deleteAvatar(id) {
  writeAll(loadAvatars().filter((a) => a.id !== id));
}

function writeAll(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // storage full or blocked: nothing we can do
  }
}

function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}
