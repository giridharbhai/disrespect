import { PATHS } from './paths.js';
import { beatenSet } from '../save/progress.js';
import { DEFAULT_LOOK, withStarterLook } from '../avatar/look.js';

/** Saved id of a person: "PATH/NAME". */
export const personId = (path, person) => `${path.name}/${person.name}`;

/**
 * Every person in play order, with their state:
 *   'beaten' (knocked out before: can be replayed), 'next' (the one to beat now), 'locked'.
 * Only one person is 'next': the first one not beaten yet. Everyone after them is locked.
 */
export function pathStates() {
  const beaten = beatenSet();
  let foundNext = false;
  return PATHS.map((path, p) =>
    path.people.map((person, i) => {
      const id = personId(path, person);
      let state = 'locked';
      if (beaten.has(id) && !foundNext) state = 'beaten';
      else if (!foundNext) {
        state = 'next';
        foundNext = true;
      }
      return { path, person, p, i, id, state, boss: i === path.people.length - 1 };
    }),
  );
}

/** The person to beat now, or null when every path is done. */
export function nextPerson() {
  for (const row of pathStates()) for (const s of row) if (s.state === 'next') return s;
  return null;
}

/** How a Paths person looks: their type's starter look plus the changes in paths.js. */
export function lookFor(path, person) {
  const base = withStarterLook({ ...DEFAULT_LOOK }, person.type, person.gender);
  const extra = person.look || {};
  return {
    ...base,
    ...extra,
    hair: { ...base.hair, ...(extra.hair || {}) },
    name: person.name,
    tag: person.tag ?? 'I AM YOUR',
    room: person.room || path.room,
  };
}
