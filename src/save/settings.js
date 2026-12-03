// Player settings, kept on the device: Speech (spoken lines), Sound effects and Music (menu screens).

const KEY = 'disrespect.settings.v1';
const DEFAULTS = { speech: true, sound: true, music: true };

function load() {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
  } catch {
    return { ...DEFAULTS }; // storage blocked or broken
  }
}

/** Current settings. Read them live (e.g. settings.speech); change them with setSetting. */
export const settings = load();

export function setSetting(name, value) {
  settings[name] = value;
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    // storage blocked: the setting still works until the page is closed
  }
}
