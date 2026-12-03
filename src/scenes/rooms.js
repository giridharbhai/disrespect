// The rooms they stand in. Drawn in stage coordinates (720 wide, floor at FLOOR_Y),
// with wall and floor running past the edges so a scaled-down copy (creator) still fills the screen.
// Decorations stay near the sides and up high, so the person in the middle stays clear.

import { MORE_ROOMS } from './morerooms.js';

const OUTLINE = 0x2b2b35;
const W = 720;
export const FLOOR_Y = 1280 * 0.78;

export const ROOMS = [
  { value: 'auto', label: 'Auto' },
  { value: 'office', label: 'Office' },
  { value: 'classroom', label: 'Classroom' },
  { value: 'home', label: 'Living room' },
  { value: 'yard', label: 'Front yard' },
  { value: 'cafe', label: 'Cafe' },
  { value: 'shop', label: 'Shop' },
  { value: 'bedroom', label: 'Bedroom' },
  { value: 'kitchen', label: 'Kitchen' },
  { value: 'garage', label: 'Garage' },
  { value: 'porch', label: 'Porch' },
  { value: 'doorstep', label: 'Front door' },
  { value: 'hallway', label: 'Hallway' },
  { value: 'street', label: 'Street' },
  { value: 'cafeteria', label: 'Cafeteria' },
  { value: 'englishClass', label: 'English class' },
  { value: 'mathClass', label: 'Math class' },
  { value: 'principal', label: "Principal's office" },
  { value: 'playground', label: 'Playground' },
  { value: 'dorm', label: 'Dorm room' },
  { value: 'quad', label: 'Campus lawn' },
  { value: 'library', label: 'Library' },
  { value: 'lecture', label: 'Lecture hall' },
  { value: 'meeting', label: 'Meeting room' },
  { value: 'ceo', label: "CEO's office" },
  { value: 'night', label: 'Bedroom at 3 a.m.' },
  { value: 'parlor', label: "Grandma's room" },
  { value: 'gym', label: 'School gym' },
  { value: 'parking', label: 'Parking lot' },
  { value: 'server', label: 'Server room' },
];

/** The room that fits each type, used when the room is "Auto". */
const BY_TYPE = {
  boss: 'office', colleague: 'office', teacher: 'classroom', parent: 'home', sibling: 'home',
  grandparent: 'porch', neighbor: 'yard', noisy: 'yard',
  // Paths mode people
  sister: 'bedroom', mom: 'kitchen', dad: 'garage', delivery: 'doorstep', landlord: 'hallway', hoa: 'street',
  lunchLady: 'cafeteria', english: 'englishClass', math: 'mathClass', principal: 'principal', bully: 'playground',
  roommate: 'dorm', crush: 'quad', bff: 'cafe', librarian: 'library', professor: 'lecture', manager: 'meeting', hr: 'office', you: 'night', friend: 'cafe', ex: 'cafe', customer: 'shop', karen: 'shop',
  grandma: 'parlor', mailman: 'street', coach: 'gym', security: 'parking', it: 'server',
};

export function roomFor(look) {
  return look.room && look.room !== 'auto' ? look.room : BY_TYPE[look.type] || 'office';
}

/** Draw the room into a new container (stage coordinates) and return it. */
export function drawRoom(scene, key) {
  const c = scene.add.container(0, 0);
  const g = scene.add.graphics();
  c.add(g);
  const text = (x, y, s, size, color = '#2b2b35', font = 'Arial Black, Arial, sans-serif') => {
    const t = scene.add.text(x, y, s, { fontFamily: font, fontSize: `${size}px`, color }).setOrigin(0.5);
    c.add(t);
    return t;
  };
  const rect = (color, x, y, w, h, r = 0, line = 4) => {
    g.fillStyle(color);
    if (r) g.fillRoundedRect(x, y, w, h, r);
    else g.fillRect(x, y, w, h);
    if (line) {
      g.lineStyle(line, OUTLINE);
      if (r) g.strokeRoundedRect(x, y, w, h, r);
      else g.strokeRect(x, y, w, h);
    }
  };
  const wall = (color) => rect(color, -300, -300, W + 600, FLOOR_Y + 300, 0, 0);
  const floor = (color, edge) => {
    rect(color, -300, FLOOR_Y, W + 600, 1000, 0, 0);
    rect(edge, -300, FLOOR_Y - 4, W + 600, 8, 0, 0);
  };
  const clock = (x, y) => {
    g.fillStyle(0xffffff);
    g.fillCircle(x, y, 34);
    g.lineStyle(5, OUTLINE);
    g.strokeCircle(x, y, 34);
    g.lineStyle(4, OUTLINE);
    g.lineBetween(x, y, x, y - 22);
    g.lineBetween(x, y, x + 16, y + 6);
  };
  const window = (x, y, w, h, sky = 0xa9d8f5) => {
    rect(sky, x, y, w, h, 0, 6);
    g.lineStyle(6, OUTLINE);
    g.lineBetween(x + w / 2, y, x + w / 2, y + h);
    g.lineBetween(x, y + h / 2, x + w, y + h / 2);
  };

  ROOM_DRAW[key]?.({ g, wall, floor, rect, text, clock, window });

  return c;
}

const ROOM_DRAW = {
  englishClass: (a) => ROOM_DRAW.classroom(a, 'english'),
  mathClass: (a) => ROOM_DRAW.classroom(a, 'math'),

  office({ g, wall, floor, rect, text, clock, window }) {
    wall(0xdfe6ee);
    floor(0x7b8794, 0x55606b);
    // window with a city skyline
    window(30, 300, 150, 190);
    g.fillStyle(0x7a8aa0);
    for (const [x, h] of [[38, 60], [62, 90], [90, 50], [120, 110], [150, 70]]) g.fillRect(x, 490 - h, 26, h);
    clock(620, 280);
    // filing cabinet
    rect(0xa7b1bd, 590, 720, 110, 280, 6);
    for (const y of [745, 835, 925]) rect(0xc4ccd6, 600, y, 90, 70, 4, 3);
    // motivational poster
    rect(0xffffff, 560, 380, 130, 160, 4);
    text(625, 430, 'TEAM', 24, '#d33a2c');
    text(625, 470, 'WORK', 24, '#d33a2c');
    text(625, 510, '(no)', 16);
    // water cooler
    rect(0xbfe3ff, 40, 640, 70, 90, 30);
    rect(0xe8edf2, 30, 730, 90, 270, 8);
  },

  classroom(a, board = 'plain') {
    const { g, wall, floor, rect, text, clock } = a;
    wall(0xf4e7c8);
    floor(0xb07a4a, 0x7d5230);
    // chalkboard behind the head
    rect(0x7a5230, 60, 260, 600, 330, 10);
    rect(0x2f5d46, 76, 276, 568, 298, 4, 0);
    const chalk = (x, y, t, size) => text(x, y, t, size, '#f4f4ee', 'Comic Sans MS, cursive');
    if (board === 'english') {
      chalk(190, 320, 'SHAKESPEARE', 32);
      chalk(170, 380, 'to be or', 26);
      chalk(170, 415, 'not to be?', 26);
      chalk(560, 330, 'their / there', 24);
      chalk(560, 365, "/ they're", 24);
      chalk(560, 530, 'NO TXT SPK!', 28);
    } else if (board === 'math') {
      chalk(180, 320, 'x² + y² = ?', 34);
      chalk(170, 390, 'π = 3.14...', 28);
      chalk(560, 320, '7 × 8 = 56', 30);
      chalk(560, 530, 'POP QUIZ!', 30);
    } else {
      chalk(170, 330, '2+2=5', 38);
      chalk(560, 330, 'A B C', 34);
      chalk(560, 530, 'NO GUM!', 30);
    }
    clock(640, 640);
    // a student desk at each side
    for (const x of [-10, 600]) {
      rect(0xd9a45b, x, 860, 130, 26, 4);
      rect(0x8a8f99, x + 14, 886, 12, 112, 0, 3);
      rect(0x8a8f99, x + 104, 886, 12, 112, 0, 3);
    }
    // an apple on the left desk
    g.fillStyle(0xd33a2c);
    g.fillCircle(55, 838, 20);
    g.lineStyle(3, OUTLINE);
    g.strokeCircle(55, 838, 20);
  },

  home({ g, wall, floor, rect, text, window }) {
    wall(0xf6d9c6);
    // wallpaper stripes
    g.fillStyle(0xeec7b0);
    for (let x = -300; x < W + 300; x += 60) g.fillRect(x, -300, 24, FLOOR_Y + 300);
    floor(0xa86b44, 0x6e4228);
    // rug
    g.fillStyle(0xc05d5d);
    g.fillEllipse(360, FLOOR_Y + 60, 520, 90);
    window(20, 330, 150, 170);
    // family photo
    rect(0xd9a45b, 560, 330, 120, 100, 4);
    rect(0xffffff, 572, 342, 96, 76, 0, 0);
    text(620, 380, ':)  :|  :(', 18);
    // couch on the right
    rect(0x6a8fc7, 560, 760, 220, 120, 26);
    rect(0x5577aa, 540, 860, 240, 90, 20);
    rect(0x5a3a26, 560, 950, 18, 48, 0, 3);
    // lamp on the left
    g.fillStyle(0xffe08a);
    g.lineStyle(4, OUTLINE);
    g.fillTriangle(40, 660, 120, 660, 100, 600);
    g.fillTriangle(40, 660, 60, 600, 100, 600);
    g.strokeTriangle(40, 660, 120, 660, 80, 600);
    rect(0x55555f, 75, 660, 10, 330, 0, 3);
    rect(0x55555f, 45, 985, 70, 14, 4, 3);
  },

  yard({ g, wall, floor, rect, text }) {
    wall(0xa9d8f5); // sky
    // sun and clouds
    g.fillStyle(0xffd34d);
    g.fillCircle(620, 310, 50);
    g.fillStyle(0xffffff);
    for (const [x, y] of [[90, 320], [140, 300], [190, 325]]) g.fillCircle(x, y, 34);
    // house on the right
    rect(0xe8b98a, 520, 560, 260, 440, 0);
    g.fillStyle(0xb5442e);
    g.lineStyle(4, OUTLINE);
    g.fillTriangle(500, 560, 800, 560, 650, 430);
    g.strokeTriangle(500, 560, 800, 560, 650, 430);
    rect(0x7a4b2b, 600, 820, 90, 180, 4); // door
    rect(0xa9d8f5, 540, 620, 60, 60, 0); // window
    floor(0x6dbb4f, 0x4d8f36); // grass
    // picket fence
    for (let x = -20; x < 500; x += 40) {
      g.fillStyle(0xffffff);
      g.lineStyle(3, OUTLINE);
      g.fillRect(x, 830, 26, 170);
      g.strokeRect(x, 830, 26, 170);
      g.fillTriangle(x, 830, x + 26, 830, x + 13, 810);
      g.strokeTriangle(x, 830, x + 26, 830, x + 13, 810);
    }
    rect(0xffffff, -20, 870, 520, 16, 0, 3);
    rect(0xffffff, -20, 950, 520, 16, 0, 3);
    // garden gnome
    rect(0x3d8fe0, 70, 965, 40, 35, 8, 3);
    g.fillStyle(0xf6d5b8);
    g.fillCircle(90, 955, 14);
    g.fillStyle(0xffffff);
    g.fillTriangle(78, 958, 102, 958, 90, 985); // beard
    g.fillStyle(0xd33a2c);
    g.lineStyle(3, OUTLINE);
    g.fillTriangle(72, 950, 108, 950, 90, 905);
    g.strokeTriangle(72, 950, 108, 950, 90, 905);
  },

  cafe({ g, wall, floor, rect, text }) {
    wall(0xb8664a);
    // bricks
    g.lineStyle(3, 0x8e4a33);
    for (let y = 0; y < FLOOR_Y; y += 40) {
      g.lineBetween(-300, y, W + 300, y);
      for (let x = (y / 40) % 2 ? -300 : -260; x < W + 300; x += 80) g.lineBetween(x, y, x, y + 40);
    }
    floor(0x3e2c22, 0x24170f);
    // menu board
    rect(0x2b2b35, 30, 400, 180, 230, 8);
    text(120, 435, 'MENU', 28, '#ffd34d');
    for (const [i, s] of ['Latte  $9', 'Tea    $8', 'Gossip FREE'].entries()) text(120, 485 + i * 44, s, 20, '#f4f4ee', 'Arial, sans-serif');
    // hanging lamps
    for (const x of [470, 620]) {
      g.lineStyle(3, OUTLINE);
      g.lineBetween(x, -300, x, 280);
      g.fillStyle(0xffd34d);
      g.fillTriangle(x - 40, 320, x + 40, 320, x, 275);
      g.strokeTriangle(x - 40, 320, x + 40, 320, x, 275);
    }
    // counter with a coffee machine
    rect(0x8a5a3b, 560, 800, 220, 200, 6);
    rect(0x9aa3ad, 590, 720, 90, 80, 6);
    rect(0xffffff, 615, 770, 30, 30, 4, 3); // cup
    // small table and chair on the left
    rect(0xffffff, 0, 830, 140, 20, 6);
    rect(0x2b2b35, 64, 850, 12, 150, 0, 0);
  },

  shop({ g, wall, floor, rect, text }) {
    wall(0xf4f4ee);
    floor(0xd0d4da, 0xa7adb5);
    // floor tiles
    g.lineStyle(2, 0xb8bdc4);
    for (let x = -300; x < W + 300; x += 90) g.lineBetween(x, FLOOR_Y, x - 60, 1400);
    // shelves on both sides with colourful products
    const COLORS = [0xd33a2c, 0x3d8fe0, 0xffd34d, 0x3aa35b, 0xf08a24, 0x9b59b6];
    for (const x0 of [-20, 570]) {
      rect(0xc9a27a, x0, 380, 170, 620, 4);
      for (let s = 0; s < 4; s++) {
        const y = 470 + s * 140;
        rect(0x8a5a3b, x0, y, 170, 12, 0, 3);
        for (let i = 0; i < 5; i++) rect(COLORS[(i + s + (x0 > 0 ? 2 : 0)) % COLORS.length], x0 + 10 + i * 32, y - 60, 26, 60, 3, 3);
      }
    }
    // big SALE sign
    rect(0xd33a2c, 250, 245, 220, 80, 10);
    text(360, 285, 'SALE!', 44, '#ffffff');
    text(360, 350, 'NO REFUNDS', 22, '#d33a2c');
  },
};

Object.assign(ROOM_DRAW, MORE_ROOMS); // the Paths mode rooms
