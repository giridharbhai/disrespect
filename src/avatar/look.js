// Everything that describes how an avatar looks, and all the choices for each part.
// The creator screen edits an object like DEFAULT_LOOK; it is also what gets saved on the device.

export const DEFAULT_LOOK = {
  name: 'BOSS',
  gender: 'male', // picks the voice and words: 'male' | 'female'
  type: 'boss', // voice pack, see PACKS in lines.js
  skin: 0xf6d5b8, // light (white/caucasian) by default
  headSize: 1,
  room: 'auto', // where they stand ('auto' = the room that fits their type)
  bodyWidth: 200,
  hair: { style: 'combover', color: 0x4a4a4a },
  eyes: 'uneven',
  brows: 'normal',
  nose: 'bulb',
  mouth: 'smirk',
  glasses: 'none',
  moustache: 'none',
  hat: 'none',
  shirt: 0x9ec5e8,
  tie: 0xd33a2c, // null = no tie
  pants: 0x3b4a6b,
};

// ---- The choices. Each has a value (stored) and a label (shown in the creator). ----

export const CHOICES = {
  gender: [
    { value: 'male', label: 'Male' },
    { value: 'female', label: 'Female' },
  ],
  hairStyle: [
    { value: 'combover', label: 'Comb-over' },
    { value: 'bald', label: 'Bald' },
    { value: 'spiky', label: 'Spiky' },
    { value: 'mop', label: 'Mop' },
    { value: 'mohawk', label: 'Mohawk' },
    { value: 'bun', label: 'Bun' },
    { value: 'long', label: 'Long' },
    { value: 'curly', label: 'Curly' },
  ],
  eyes: [
    { value: 'uneven', label: 'Lopsided' },
    { value: 'big', label: 'Big' },
    { value: 'small', label: 'Beady' },
    { value: 'googly', label: 'Googly' },
  ],
  brows: [
    { value: 'normal', label: 'Normal' },
    { value: 'bushy', label: 'Bushy' },
    { value: 'thin', label: 'Thin' },
    { value: 'unibrow', label: 'Unibrow' },
  ],
  nose: [
    { value: 'bulb', label: 'Bulb' },
    { value: 'pointy', label: 'Pointy' },
    { value: 'pig', label: 'Piggy' },
    { value: 'tiny', label: 'Tiny' },
  ],
  mouth: [
    { value: 'smirk', label: 'Smirk' },
    { value: 'grin', label: 'Grin' },
    { value: 'pout', label: 'Pout' },
    { value: 'buck', label: 'Buck teeth' },
  ],
  glasses: [
    { value: 'none', label: 'None' },
    { value: 'round', label: 'Round' },
    { value: 'square', label: 'Square' },
    { value: 'shades', label: 'Shades' },
  ],
  moustache: [
    { value: 'none', label: 'None' },
    { value: 'pencil', label: 'Pencil' },
    { value: 'walrus', label: 'Walrus' },
    { value: 'handlebar', label: 'Handlebar' },
  ],
  hat: [
    { value: 'none', label: 'None' },
    { value: 'cap', label: 'Cap' },
    { value: 'tophat', label: 'Top hat' },
    { value: 'party', label: 'Party hat' },
    { value: 'hairnet', label: 'Hairnet' },
  ],
  headSize: [
    { value: 1, label: 'Big head' },
    { value: 1.15, label: 'Huge head' },
    { value: 0.88, label: 'Small head' },
  ],
  bodyWidth: [
    { value: 200, label: 'Normal' },
    { value: 250, label: 'Wide' },
    { value: 160, label: 'Skinny' },
  ],
  skin: [0xf6d5b8, 0xf1c27d, 0xd8a06a, 0xb07a4f, 0x7a4b2e, 0x8fd16a],
  hairColor: [0x4a4a4a, 0x2b2b35, 0x8b5a2b, 0xe8c15a, 0xd9592b, 0xf2f2f2, 0x8a5cf6],
  shirt: [0x9ec5e8, 0xffffff, 0xf2a7b8, 0x9ed89a, 0xffe08a, 0x555b6e, 0xd33a2c],
  tie: [0xd33a2c, 0x2f5fd0, 0x2b2b35, 0x3aa35b, 0xf2c94c, null],
  pants: [0x3b4a6b, 0x2b2b35, 0x7a5a3a, 0x6b6b6b, 0xc2a26b],
};

/** Fill in anything missing (e.g. avatars saved by an older version of the game). */
export function normalizeLook(look) {
  return {
    ...DEFAULT_LOOK,
    ...look,
    hair: { ...DEFAULT_LOOK.hair, ...(look && look.hair) },
  };
}

/** Read a value by path, e.g. get(look, 'hair.style'). */
export function getPath(obj, path) {
  return path.split('.').reduce((o, k) => (o == null ? o : o[k]), obj);
}

/** Return a copy of look with the value at path changed. */
export function setPath(look, path, value) {
  const copy = structuredClone(look);
  const keys = path.split('.');
  let o = copy;
  for (const k of keys.slice(0, -1)) o = o[k];
  o[keys[keys.length - 1]] = value;
  return copy;
}

const pick = (list) => list[Math.floor(Math.random() * list.length)];
const pickValue = (list) => pick(list).value;

/** A random funny person (keeps the name, gender and type). */
export function randomLook({ name = 'BOSS', gender = 'male', type = 'boss', skin = DEFAULT_LOOK.skin } = {}) {
  return {
    ...DEFAULT_LOOK,
    name,
    gender,
    type,
    skin, // RANDOM keeps the skin colour (change it by tapping the face)
    headSize: pickValue(CHOICES.headSize),
    bodyWidth: pickValue(CHOICES.bodyWidth),
    hair: {
      style: gender === 'female' ? pick(['long', 'curly', 'bun', 'long', 'curly']) : pickValue(CHOICES.hairStyle),
      color: pick(CHOICES.hairColor),
    },
    eyes: pickValue(CHOICES.eyes),
    brows: pickValue(CHOICES.brows),
    nose: pickValue(CHOICES.nose),
    mouth: pickValue(CHOICES.mouth),
    glasses: Math.random() < 0.4 ? pickValue(CHOICES.glasses.slice(1)) : 'none',
    moustache: gender === 'male' && Math.random() < 0.4 ? pickValue(CHOICES.moustache.slice(1)) : 'none',
    hat: Math.random() < 0.3 ? pickValue(CHOICES.hat.slice(1)) : 'none',
    shirt: pick(CHOICES.shirt),
    tie: gender === 'female' && Math.random() < 0.7 ? null : pick(CHOICES.tie),
    pants: pick(CHOICES.pants),
  };
}

// ---- Starter looks: picking a type in the creator gives them this look (all still changeable). ----
// [male, female]. Anything not listed keeps what they had (skin, head size, eyes, nose...).
const GREY = 0x4a4a4a, BLACK = 0x2b2b35, BROWN = 0x8b5a2b, BLONDE = 0xe8c15a, GINGER = 0xd9592b, WHITE = 0xf2f2f2;
const hair = (style, color) => ({ hair: { style, color } });
const STARTERS = {
  boss: [
    { ...hair('combover', GREY), shirt: 0x9ec5e8, tie: 0xd33a2c, mouth: 'smirk' },
    { ...hair('bun', BLACK), shirt: 0x555b6e, tie: null, glasses: 'square', mouth: 'smirk' },
  ],
  parent: [
    { ...hair('combover', BROWN), moustache: 'pencil', shirt: 0x9ed89a, tie: null },
    { ...hair('long', BROWN), shirt: 0xf2a7b8, tie: null, mouth: 'pout' },
  ],
  sibling: [
    { ...hair('spiky', GINGER), hat: 'cap', shirt: 0xd33a2c, tie: null, mouth: 'grin' },
    { ...hair('long', 0x8a5cf6), shirt: 0xffe08a, tie: null, mouth: 'grin' },
  ],
  grandparent: [
    { ...hair('combover', WHITE), moustache: 'walrus', glasses: 'round', brows: 'bushy', shirt: 0x9ec5e8, tie: null },
    { ...hair('bun', WHITE), glasses: 'round', shirt: 0xf2a7b8, tie: null, mouth: 'pout' },
  ],
  teacher: [
    { ...hair('combover', GREY), glasses: 'square', moustache: 'walrus', brows: 'bushy', shirt: 0xffffff, tie: 0x3aa35b },
    { ...hair('bun', BROWN), glasses: 'round', brows: 'thin', shirt: 0x9ed89a, tie: null, mouth: 'pout' },
  ],
  colleague: [
    { ...hair('mop', BLACK), glasses: 'square', shirt: 0xffffff, tie: 0x2f5fd0 },
    { ...hair('mop', BLONDE), glasses: 'square', shirt: 0xffffff, tie: null },
  ],
  customer: [
    { ...hair('bald', GREY), hat: 'cap', glasses: 'shades', shirt: 0xffe08a, tie: null },
    { ...hair('curly', GINGER), glasses: 'shades', shirt: 0x9ed89a, tie: null },
  ],
  friend: [
    { ...hair('spiky', BROWN), shirt: 0x9ed89a, tie: null, mouth: 'grin' },
    { ...hair('curly', BLACK), shirt: 0x9ed89a, tie: null, mouth: 'grin' },
  ],
  neighbor: [
    { ...hair('combover', GREY), moustache: 'handlebar', hat: 'cap', brows: 'unibrow', shirt: 0x555b6e, tie: null },
    { ...hair('bun', GREY), glasses: 'round', brows: 'unibrow', shirt: 0xffe08a, tie: null },
  ],
  // Paths mode people [male, female]
  sister: [
    { ...hair('spiky', BROWN), shirt: 0xff7aa8, tie: null, mouth: 'pout' },
    { ...hair('long', BLONDE), shirt: 0xff7aa8, tie: null, mouth: 'pout', eyes: 'big' },
  ],
  mom: [
    { ...hair('combover', BROWN), shirt: 0xf2a7b8, tie: null },
    { ...hair('curly', BROWN), shirt: 0xf2a7b8, tie: null, brows: 'thin', mouth: 'pout' },
  ],
  dad: [
    { ...hair('combover', BROWN), moustache: 'pencil', glasses: 'square', shirt: 0x6a8fc7, tie: null, mouth: 'grin' },
    { ...hair('bun', BROWN), glasses: 'square', shirt: 0x6a8fc7, tie: null, mouth: 'grin' },
  ],
  delivery: [
    { ...hair('mop', BLACK), hat: 'cap', shirt: 0x7a5a3a, tie: null, mouth: 'smirk' },
    { ...hair('long', BLACK), hat: 'cap', shirt: 0x7a5a3a, tie: null, mouth: 'smirk' },
  ],
  landlord: [
    { ...hair('bald', GREY), moustache: 'handlebar', shirt: 0xffffff, tie: 0x8a5a3b, mouth: 'smirk', eyes: 'small' },
    { ...hair('bun', GREY), glasses: 'square', shirt: 0xffffff, tie: null, mouth: 'smirk', eyes: 'small' },
  ],
  hoa: [
    { ...hair('combover', BLONDE), glasses: 'square', shirt: 0x9ec5e8, tie: 0x2f5fd0, mouth: 'pout' },
    { ...hair('bun', BLONDE), glasses: 'shades', shirt: 0x9ec5e8, tie: null, brows: 'thin', mouth: 'pout' },
  ],
  lunchLady: [
    { ...hair('bald', GREY), hat: 'hairnet', moustache: 'walrus', shirt: 0xffffff, tie: null, brows: 'unibrow' },
    { ...hair('curly', GREY), hat: 'hairnet', shirt: 0xffffff, tie: null, brows: 'unibrow', mouth: 'smirk', nose: 'bulb' },
  ],
  english: [
    { ...hair('mop', BROWN), glasses: 'round', shirt: 0xb07a4f, tie: 0x8a3a2a, brows: 'thin' },
    { ...hair('bun', GINGER), glasses: 'round', shirt: 0xb9a7f2, tie: null, brows: 'thin', mouth: 'pout' },
  ],
  math: [
    { ...hair('combover', GREY), glasses: 'square', moustache: 'walrus', brows: 'bushy', shirt: 0xffffff, tie: 0x3aa35b },
    { ...hair('bun', BLACK), glasses: 'square', shirt: 0xffffff, tie: 0x3aa35b, brows: 'thin' },
  ],
  principal: [
    { ...hair('bald', GREY), glasses: 'square', moustache: 'walrus', brows: 'bushy', shirt: 0x555b6e, tie: 0xd33a2c },
    { ...hair('bun', GREY), glasses: 'square', shirt: 0x555b6e, tie: 0xd33a2c, brows: 'bushy', mouth: 'pout' },
  ],
  bully: [
    { ...hair('spiky', BLACK), hat: 'cap', shirt: 0xd33a2c, tie: null, brows: 'unibrow', mouth: 'smirk', bodyWidth: 250 },
    { ...hair('mohawk', BLACK), shirt: 0xd33a2c, tie: null, brows: 'unibrow', mouth: 'smirk', bodyWidth: 250 },
  ],
  roommate: [
    { ...hair('mop', BLACK), hat: 'cap', shirt: 0x9aa3ad, tie: null, eyes: 'uneven', mouth: 'grin' },
    { ...hair('curly', BLACK), shirt: 0x9aa3ad, tie: null, eyes: 'uneven', mouth: 'grin' },
  ],
  crush: [
    { ...hair('spiky', BLONDE), glasses: 'shades', shirt: 0xffffff, tie: null, mouth: 'smirk' },
    { ...hair('long', BLONDE), shirt: 0xf2a7b8, tie: null, mouth: 'smirk', eyes: 'big' },
  ],
  bff: [
    { ...hair('mop', GINGER), shirt: 0x9b59b6, tie: null, mouth: 'smirk' },
    { ...hair('curly', GINGER), shirt: 0x9b59b6, tie: null, mouth: 'smirk', brows: 'thin' },
  ],
  grandma: [
    { ...hair('curly', WHITE), glasses: 'round', shirt: 0xd98cb3, tie: null, mouth: 'grin', brows: 'thin' },
    { ...hair('curly', WHITE), glasses: 'round', shirt: 0xd98cb3, tie: null, mouth: 'grin', brows: 'thin' },
  ],
  mailman: [
    { ...hair('mop', BROWN), hat: 'cap', shirt: 0x6fa0d8, tie: null, moustache: 'pencil', mouth: 'smirk' },
    { ...hair('bun', BROWN), hat: 'cap', shirt: 0x6fa0d8, tie: null, mouth: 'smirk' },
  ],
  coach: [
    { ...hair('bald', BROWN), moustache: 'handlebar', shirt: 0xd33a2c, tie: null, brows: 'bushy', mouth: 'grin', bodyWidth: 250 },
    { ...hair('bun', BROWN), shirt: 0xd33a2c, tie: null, brows: 'bushy', mouth: 'grin', bodyWidth: 250 },
  ],
  security: [
    { ...hair('combover', BLACK), hat: 'cap', glasses: 'shades', moustache: 'walrus', shirt: 0x2b2b35, tie: null, bodyWidth: 250 },
    { ...hair('bun', BLACK), hat: 'cap', glasses: 'shades', shirt: 0x2b2b35, tie: null, bodyWidth: 250 },
  ],
  it: [
    { ...hair('mop', BLACK), glasses: 'square', shirt: 0x3aa35b, tie: null, eyes: 'uneven', mouth: 'smirk', bodyWidth: 160 },
    { ...hair('long', BLACK), glasses: 'square', shirt: 0x3aa35b, tie: null, eyes: 'uneven', mouth: 'smirk', bodyWidth: 160 },
  ],
  librarian: [
    { ...hair('combover', WHITE), glasses: 'round', shirt: 0x3aa35b, tie: null, mouth: 'pout' },
    { ...hair('bun', WHITE), glasses: 'round', shirt: 0x3aa35b, tie: null, brows: 'thin', mouth: 'pout' },
  ],
  professor: [
    { ...hair('bald', WHITE), glasses: 'round', moustache: 'walrus', brows: 'bushy', shirt: 0xb07a4f, tie: 0x2b2b35 },
    { ...hair('bun', WHITE), glasses: 'round', brows: 'bushy', shirt: 0xb07a4f, tie: null },
  ],
  manager: [
    { ...hair('combover', BLACK), shirt: 0xffffff, tie: 0x2f5fd0, mouth: 'grin' },
    { ...hair('bun', BLACK), glasses: 'square', shirt: 0x555b6e, tie: null, mouth: 'grin' },
  ],
  you: [
    // Neutral on purpose (GT): anyone should see themselves. Messy curly hair, pyjamas, no tie/moustache.
    { ...hair('curly', BROWN), shirt: 0x9ec5e8, tie: null, eyes: 'uneven', brows: 'normal', mouth: 'smirk', nose: 'bulb' },
    { ...hair('curly', BROWN), shirt: 0x9ec5e8, tie: null, eyes: 'uneven', brows: 'normal', mouth: 'smirk', nose: 'bulb' },
  ],
  hr: [
    { ...hair('mop', BLONDE), glasses: 'square', shirt: 0xffffff, tie: 0xd33a2c, mouth: 'smirk' },
    { ...hair('long', BLONDE), glasses: 'square', shirt: 0xffffff, tie: null, mouth: 'smirk' },
  ],
  noisy: [
    { ...hair('mohawk', GINGER), glasses: 'shades', shirt: 0xd33a2c, tie: null, mouth: 'grin' },
    { ...hair('curly', 0x8a5cf6), glasses: 'shades', shirt: 0xffe08a, tie: null, mouth: 'grin' },
  ],
  ex: [
    { ...hair('mohawk', BLACK), glasses: 'shades', shirt: 0x555b6e, tie: null },
    { ...hair('long', BLACK), glasses: 'shades', shirt: 0xd33a2c, tie: null, mouth: 'pout' },
  ],
  karen: [
    { ...hair('spiky', BLONDE), glasses: 'shades', moustache: 'pencil', shirt: 0x9ec5e8, tie: null },
    { ...hair('mop', BLONDE), brows: 'thin', shirt: 0xf2a7b8, tie: null, mouth: 'pout' },
  ],
};

/** look changed to the starter look for a type and gender. */
export function withStarterLook(look, type, gender) {
  const starter = (STARTERS[type] || STARTERS.boss)[gender === 'female' ? 1 : 0];
  return { ...look, type, gender, hat: 'none', glasses: 'none', moustache: 'none', ...structuredClone(starter) };
}
