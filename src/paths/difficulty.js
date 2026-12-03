// PATHS MODE DIFFICULTY. EDIT FREELY.
// The very first person (Home's 1st) gets EASIEST, the very last one (Work's boss) gets HARDEST;
// everyone in between is blended evenly along the whole road, so it keeps getting harder
// from person to person and from path to path.

export const EASIEST = {
  hits: 6, // hits to knock them out
  seconds: 30, // time to do it
  walkSpeed: 0.1, // how fast they walk (pixels per ms)
  walkEvery: 6000, // ms between walks (they start a walk every this many ms, give or take)
  stillAfterHit: 3500, // ms they stand still after being hit
  fightChance: 0.05, // chance per throw that they dodge, block or catch (0..1)
};

export const HARDEST = {
  hits: 12,
  seconds: 20,
  walkSpeed: 0.3,
  walkEvery: 1400,
  stillAfterHit: 1200,
  fightChance: 0.35,
};

// The 5th person of each path is a BOSS: a bit bigger, and at half health they get ANGRY.
export const BOSS = {
  size: 1.12, // bigger than the others
  angryWalkSpeed: 1.4, // walk speed x this once angry
  angryWalkEvery: 0.6, // time between walks x this once angry
  angryFightChance: 0.15, // added to their fight-back chance once angry
};

/** The numbers for person number `index` out of `count` along the whole road (0 = first). */
export function difficultyAt(index, count) {
  const t = count > 1 ? index / (count - 1) : 0;
  const mix = (key) => EASIEST[key] + (HARDEST[key] - EASIEST[key]) * t;
  return {
    hits: Math.round(mix('hits')),
    seconds: Math.round(mix('seconds')),
    walkSpeed: mix('walkSpeed'),
    walkEvery: mix('walkEvery'),
    stillAfterHit: mix('stillAfterHit'),
    fightChance: mix('fightChance'),
  };
}
