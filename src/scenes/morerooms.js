// The Paths mode rooms (one or two per person; see BY_TYPE in rooms.js).
// Same rules as rooms.js: 720 wide, floor at FLOOR_Y (998), decorations near the sides and
// below y=240 (the health and timer bars), the middle kept clear for the person.

const OUTLINE = 0x2b2b35;
const W = 720;
const FLOOR_Y = 1280 * 0.78; // same as rooms.js

/** Frame with something inside (a poster, a picture). */
function frame(rect, x, y, w, h, color = 0xffffff, border = 0xd9a45b) {
  rect(border, x, y, w, h, 4);
  rect(color, x + 10, y + 10, w - 20, h - 20, 0, 0);
}

export const MORE_ROOMS = {
  // Sister: pink walls, posters, a bed, fairy lights.
  bedroom({ g, wall, floor, rect, text }) {
    wall(0xf7c6d9);
    floor(0xc9a27a, 0x8a6a4b);
    g.fillStyle(0xe8a9c1);
    for (let x = -300; x < W + 300; x += 70) for (let y = 260; y < FLOOR_Y; y += 70) g.fillCircle(x + ((y / 70) % 2) * 35, y, 6); // polka dots
    // fairy lights along the top
    g.lineStyle(3, OUTLINE);
    g.lineBetween(-20, 270, W + 20, 270);
    [0xffd34d, 0x6fc3ff, 0xff7aa8, 0x9ed89a].forEach((c, i) => {
      for (let x = 20 + i * 45; x < W; x += 180) {
        g.fillStyle(c);
        g.fillCircle(x, 285, 9);
      }
    });
    frame(rect, 30, 340, 140, 170, 0x9b59b6);
    text(100, 400, 'BFF', 36, '#ffffff');
    text(100, 450, '4 EVER', 20, '#ffd34d');
    // mirror
    rect(0xd9a45b, 570, 330, 120, 200, 50);
    rect(0xcfe9f7, 582, 342, 96, 176, 44, 0);
    // bed on the left, low
    rect(0xffffff, -40, 820, 200, 60, 20); // pillow
    rect(0x9b59b6, -60, 860, 240, 140, 16); // duvet
    rect(0xff7aa8, -60, 900, 240, 20, 0, 0);
    // fluffy rug
    g.fillStyle(0xffffff);
    g.fillEllipse(360, FLOOR_Y + 60, 460, 80);
  },

  // Mom: kitchen with cupboards, a stove and a fridge covered in magnets.
  kitchen({ g, wall, floor, rect, text, clock }) {
    wall(0xfff4d6);
    floor(0xe9e2d0, 0xbfb6a0);
    g.lineStyle(2, 0xd7cdb4); // checkered floor lines
    for (let x = -300; x < W + 300; x += 80) g.lineBetween(x, FLOOR_Y, x - 50, 1400);
    // wall tiles strip
    g.fillStyle(0xd6ecf2);
    g.fillRect(-300, 640, W + 600, 160);
    g.lineStyle(2, 0xb7d6df);
    for (let x = -300; x < W + 300; x += 40) g.lineBetween(x, 640, x, 800);
    // cupboards up high
    for (const x of [20, 560]) rect(0xb07a4f, x, 320, 140, 130, 6);
    clock(360, 300);
    // stove + pot on the left
    rect(0xe8edf2, 0, 800, 170, 200, 6);
    rect(0x2b2b35, 20, 790, 130, 14, 4, 0);
    rect(0x8a8f99, 40, 730, 90, 60, 10); // pot
    g.fillStyle(0xffffff, 0.7);
    for (const [x, y] of [[70, 700], [95, 680], [80, 655]]) g.fillCircle(x, y, 12); // steam
    // fridge on the right with magnets and a note
    rect(0xf4f4ee, 560, 560, 160, 440, 12);
    rect(0xc4ccd6, 570, 700, 140, 6, 0, 0);
    rect(0xffe08a, 585, 600, 60, 60, 2, 3);
    text(615, 630, 'EAT!', 16, '#d33a2c');
    for (const [x, y, c] of [[670, 600, 0xd33a2c], [600, 760, 0x3d8fe0], [680, 800, 0x3aa35b]]) {
      g.fillStyle(c);
      g.fillCircle(x, y, 10);
    }
  },

  // Dad: garage with a pegboard of tools, a workbench, a tyre.
  garage({ g, wall, floor, rect, text }) {
    wall(0xc9cdd2);
    floor(0x8a8f99, 0x5f646b);
    g.fillStyle(0x7d8188, 0.6); // oil stain
    g.fillEllipse(520, FLOOR_Y + 70, 160, 40);
    // pegboard with tools
    rect(0xd9b98a, 20, 300, 220, 220, 4);
    g.fillStyle(0xb8956a);
    for (let x = 35; x < 240; x += 22) for (let y = 315; y < 520; y += 22) g.fillCircle(x, y, 2);
    rect(0xd33a2c, 50, 330, 20, 90, 4, 3); // screwdriver handle
    rect(0x9aa3ad, 56, 420, 8, 60, 0, 2);
    g.lineStyle(10, 0x9aa3ad);
    g.lineBetween(110, 340, 110, 460); // wrench
    g.lineStyle(4, OUTLINE);
    g.strokeCircle(110, 335, 14);
    rect(0x7a4b2b, 160, 330, 26, 70, 4, 3); // hammer
    rect(0x55555f, 140, 320, 66, 22, 4, 3);
    // workbench right
    rect(0x9a6b3f, 540, 780, 200, 30, 4);
    rect(0x7a5230, 555, 810, 20, 190, 0, 3);
    rect(0x7a5230, 700, 810, 20, 190, 0, 3);
    rect(0xd33a2c, 580, 730, 90, 50, 8); // toolbox
    // a tyre on the floor left
    g.fillStyle(0x2b2b35);
    g.fillCircle(80, 930, 66);
    g.fillStyle(0x8a8f99);
    g.fillCircle(80, 930, 30);
    text(620, 330, 'DAD\'S', 30, '#2b2b35');
    text(620, 370, 'GARAGE', 30, '#d33a2c');
    text(620, 405, 'keep out', 18, '#55555f');
  },

  // Grandpa: front porch with a rocking chair, flowers, a lamp.
  porch({ g, wall, floor, rect, text, window }) {
    wall(0xa7c7a1); // wooden siding
    g.lineStyle(3, 0x86a882);
    for (let y = 260; y < FLOOR_Y; y += 36) g.lineBetween(-300, y, W + 300, y);
    floor(0xb58a5a, 0x7a5a3a);
    g.lineStyle(2, 0x93703f);
    for (let y = FLOOR_Y + 30; y < 1300; y += 30) g.lineBetween(-300, y, W + 300, y);
    window(30, 330, 150, 180);
    // porch lamp
    rect(0x2b2b35, 610, 330, 14, 30, 0, 0);
    rect(0xffe08a, 590, 360, 54, 70, 10);
    // rocking chair right
    rect(0x7a4b2b, 560, 720, 24, 200, 4, 3);
    rect(0x7a4b2b, 680, 720, 24, 200, 4, 3);
    rect(0x9a6b3f, 560, 840, 144, 22, 4, 3);
    g.lineStyle(8, OUTLINE);
    g.beginPath();
    g.arc(632, 860, 120, 0.5, Math.PI - 0.5);
    g.strokePath();
    // flower pots left
    for (const [x, c] of [[40, 0xd33a2c], [120, 0xffd34d]]) {
      rect(0xc0603a, x, 920, 60, 80, 6);
      g.fillStyle(0x3aa35b);
      g.fillCircle(x + 30, 905, 26);
      g.fillStyle(c);
      for (const [dx, dy] of [[-12, -10], [12, -6], [0, 8]]) g.fillCircle(x + 30 + dx, 905 + dy, 8);
    }
  },

  // Delivery guy: your front door, a doormat, a pile of parcels.
  doorstep({ g, wall, floor, rect, text }) {
    wall(0xe8b98a); // house front
    g.lineStyle(3, 0xd4a274);
    for (let y = 260; y < FLOOR_Y; y += 40) g.lineBetween(-300, y, W + 300, y);
    floor(0x9aa3ad, 0x6b737d); // concrete step
    // the front door on the left
    rect(0x2f5fd0, 20, 380, 190, 620, 6);
    rect(0x2b4fb0, 40, 410, 150, 220, 4, 3);
    rect(0x2b4fb0, 40, 660, 150, 260, 4, 3);
    g.fillStyle(0xffd34d);
    g.fillCircle(180, 700, 10); // handle
    text(115, 350, '42', 34, '#2b2b35');
    // doorbell
    rect(0xffffff, 240, 640, 30, 40, 6);
    g.fillStyle(0xd33a2c);
    g.fillCircle(255, 660, 8);
    // parcels piled on the right
    for (const [x, y, w, h] of [[560, 880, 150, 120], [590, 780, 110, 100], [600, 710, 80, 70]]) {
      rect(0xc9965a, x, y, w, h, 4);
      g.lineStyle(6, 0xe8d3a8);
      g.lineBetween(x + w / 2, y, x + w / 2, y + h);
    }
    text(635, 940, 'FRAGILE', 20, '#d33a2c');
    // doormat
    rect(0x8a5a3b, 230, 1010, 260, 40, 6);
    text(360, 1030, 'GO AWAY', 20, '#f2e6c9');
  },

  // Landlord: apartment hallway, numbered doors, a flickering light, notices.
  hallway({ g, wall, floor, rect, text }) {
    wall(0xd8d2b8);
    floor(0x6b5a4a, 0x4a3d31);
    g.fillStyle(0x7d6a57); // carpet stripe
    g.fillRect(-300, FLOOR_Y + 40, W + 600, 60);
    for (const [x, n] of [[20, '3A'], [560, '3B']]) {
      rect(0x8a5a3b, x, 420, 150, 580, 4);
      rect(0xffd34d, x + 50, 450, 50, 30, 4, 3);
      text(x + 75, 465, n, 20);
      g.fillStyle(0xffd34d);
      g.fillCircle(x + 130, 720, 9);
    }
    // ceiling light
    rect(0xffffff, 300, 250, 120, 24, 10);
    g.fillStyle(0xfff6b0, 0.4);
    g.fillTriangle(300, 274, 420, 274, 470, 420);
    g.fillTriangle(300, 274, 250, 420, 470, 420);
    // notice board
    frame(rect, 200, 300, 120, 120, 0xffffff, 0x8a5a3b);
    text(260, 340, 'NO', 20, '#d33a2c');
    text(260, 370, 'PETS', 20, '#d33a2c');
    frame(rect, 400, 300, 120, 120, 0xffe08a, 0x8a5a3b);
    text(460, 340, 'RENT', 20, '#2b2b35');
    text(460, 370, 'DUE!', 20, '#d33a2c');
  },

  // HOA Karen: the street, a perfect hedge, a mailbox and the HOA rules sign.
  street({ g, wall, floor, rect, text }) {
    wall(0xa9d8f5);
    g.fillStyle(0xffffff);
    for (const [x, y] of [[520, 320], [570, 300], [620, 325]]) g.fillCircle(x, y, 32);
    // houses far away
    for (const [x, c] of [[-40, 0xf2a7b8], [180, 0xffe08a], [420, 0x9ec5e8], [640, 0xb9a7f2]]) {
      rect(c, x, 600, 200, 260, 0);
      g.fillStyle(0x8a5a3b);
      g.lineStyle(4, OUTLINE);
      g.fillTriangle(x - 10, 600, x + 210, 600, x + 100, 520);
      g.strokeTriangle(x - 10, 600, x + 210, 600, x + 100, 520);
    }
    // a perfectly trimmed hedge
    rect(0x3aa35b, -40, 800, W + 80, 120, 30);
    floor(0x9aa3ad, 0x6b737d); // sidewalk
    g.lineStyle(3, 0x7d858f);
    for (let x = -300; x < W + 300; x += 120) g.lineBetween(x, FLOOR_Y, x, 1300);
    // HOA sign on a post (left)
    rect(0x7a5a3a, 85, 600, 14, 400, 0, 3);
    rect(0xffffff, 20, 420, 150, 190, 8);
    text(95, 450, 'HOA', 30, '#2b4fb0');
    text(95, 490, 'RULES', 20, '#2b2b35');
    text(95, 525, 'NO FUN', 18, '#d33a2c');
    text(95, 555, 'NO JOY', 18, '#d33a2c');
    text(95, 585, 'NO PINK', 18, '#d33a2c');
    // mailbox right
    rect(0x7a5a3a, 625, 780, 14, 220, 0, 3);
    rect(0x2f5fd0, 580, 720, 110, 70, 30);
    rect(0xd33a2c, 680, 690, 10, 40, 0, 3);
  },

  // Lunch lady: cafeteria with a serving counter, trays and the menu.
  cafeteria({ g, wall, floor, rect, text }) {
    wall(0xd6ecf2);
    floor(0xc7c2b4, 0x9a9585);
    g.lineStyle(2, 0xb3ae9f);
    for (let x = -300; x < W + 300; x += 90) g.lineBetween(x, FLOOR_Y, x - 60, 1400);
    // menu board high up
    rect(0x2b2b35, 190, 260, 340, 130, 8);
    text(360, 290, "TODAY'S LUNCH", 26, '#ffd34d');
    text(360, 335, 'MYSTERY MEAT', 30, '#f4f4ee');
    text(360, 370, '(again)', 18, '#f4f4ee');
    // serving counter on both sides with steaming trays
    for (const x0 of [-60, 540]) {
      rect(0xa7b1bd, x0, 790, 240, 210, 6);
      rect(0x8a8f99, x0, 770, 240, 24, 4);
      for (let i = 0; i < 2; i++) {
        const x = x0 + 30 + i * 100;
        rect(0xc4ccd6, x, 740, 80, 34, 4, 3);
        g.fillStyle([0x8a7a6a, 0x9ed89a][i]);
        g.fillEllipse(x + 40, 748, 60, 16);
      }
    }
    g.fillStyle(0xffffff, 0.6);
    for (const [x, y] of [[50, 700], [70, 670], [620, 700], [650, 675]]) g.fillCircle(x, y, 12);
    // a stack of trays
    for (let i = 0; i < 5; i++) rect(0xf08a24, 600, 740 - i * 12, 110, 12, 3, 2);
  },

  // Principal: office with a big desk, a flag, trophies and a diploma.
  principal({ g, wall, floor, rect, text }) {
    wall(0xcfd8c4);
    g.fillStyle(0xb7c4a8); // wood panelling
    g.fillRect(-300, 700, W + 600, FLOOR_Y - 700);
    floor(0x6b4a2b, 0x4a321d);
    // diploma and portrait
    frame(rect, 40, 320, 150, 110, 0xfff8e6);
    text(115, 360, 'DIPLOMA', 18, '#8a5a3b');
    text(115, 390, '(real)', 14, '#8a5a3b');
    // flag on a pole right
    rect(0xd9a45b, 640, 300, 10, 700, 0, 3);
    rect(0x3d8fe0, 560, 310, 80, 110, 0, 3);
    rect(0xffffff, 560, 345, 80, 16, 0, 0);
    // trophy shelf
    rect(0x7a4b2b, 470, 520, 150, 14, 0, 3);
    for (const x of [490, 545]) {
      g.fillStyle(0xffd34d);
      g.lineStyle(3, OUTLINE);
      g.fillRect(x, 470, 34, 40);
      g.strokeRect(x, 470, 34, 40);
      g.fillRect(x + 10, 510, 14, 10);
    }
    // big desk front (left), with a nameplate
    rect(0x7a4b2b, -40, 800, 250, 200, 8);
    rect(0xffd34d, 20, 770, 150, 34, 4);
    text(95, 787, 'PRINCIPAL', 18, '#2b2b35');
  },

  // Bully: playground with lockers on one side, a basketball hoop on the other.
  playground({ g, wall, floor, rect, text }) {
    wall(0xa9d8f5);
    // school building behind
    rect(0xc0603a, -40, 450, W + 80, 420, 0);
    g.lineStyle(3, 0xa04a2a);
    for (let y = 470; y < 870; y += 34) g.lineBetween(-40, y, W + 40, y);
    // lockers left
    for (let i = 0; i < 3; i++) {
      rect(0x3d8fe0, -10 + i * 70, 560, 64, 440, 4);
      g.lineStyle(3, OUTLINE);
      for (const y of [600, 615, 630]) g.lineBetween(10 + i * 70, y, 40 + i * 70, y);
    }
    text(95, 530, 'NO BULLYING', 18, '#ffffff');
    // basketball hoop right
    rect(0x8a8f99, 640, 380, 14, 620, 0, 3);
    rect(0xffffff, 560, 380, 150, 100, 4);
    rect(0xd33a2c, 600, 420, 60, 46, 0, 3);
    g.lineStyle(5, 0xf08a24);
    g.strokeEllipse(610, 490, 70, 18);
    floor(0x7d858f, 0x5f646b); // asphalt
    g.lineStyle(5, 0xffd34d);
    g.strokeEllipse(360, FLOOR_Y + 120, 600, 160); // court line
  },

  // Roommate: a messy dorm: bunk bed, pizza boxes, socks, a poster.
  dorm({ g, wall, floor, rect, text }) {
    wall(0xc8d6b9);
    floor(0x8a6a4b, 0x5a4330);
    // poster
    frame(rect, 40, 300, 150, 190, 0x2b2b35, 0xffffff);
    text(115, 360, 'NAP', 34, '#ffd34d');
    text(115, 405, 'QUEEN', 26, '#ffd34d');
    text(115, 450, '/ KING', 20, '#ffd34d');
    // bunk bed right
    rect(0x7a4b2b, 540, 400, 20, 600, 0, 3);
    rect(0x7a4b2b, 700, 400, 20, 600, 0, 3);
    rect(0x3d8fe0, 540, 540, 200, 60, 10);
    rect(0xd33a2c, 540, 820, 200, 70, 10);
    // pizza boxes pile left + socks
    for (let i = 0; i < 4; i++) rect(0xe8d3a8, 10 + (i % 2) * 10, 950 - i * 22, 170, 22, 3, 3);
    text(95, 875, 'PIZZA', 18, '#d33a2c');
    g.fillStyle(0xffffff);
    g.lineStyle(3, OUTLINE);
    g.fillRoundedRect(250, 1020, 60, 20, 8); // a sock on the floor
    g.strokeRoundedRect(250, 1020, 60, 20, 8);
  },

  // Crush: campus lawn, trees, the old university building.
  quad({ g, wall, floor, rect, text }) {
    wall(0xbfe3ff);
    // university building with columns
    rect(0xe9e2d0, 150, 440, 420, 420, 0);
    g.fillStyle(0xd6cdb4);
    g.lineStyle(4, OUTLINE);
    g.fillTriangle(130, 440, 590, 440, 360, 340);
    g.strokeTriangle(130, 440, 590, 440, 360, 340);
    for (let x = 175; x < 560; x += 70) rect(0xf4efe2, x, 470, 34, 390, 0, 3);
    text(360, 410, 'UNIVERSITAS', 20, '#8a5a3b');
    // trees on both sides
    for (const x of [40, 640]) {
      rect(0x7a4b2b, x - 14, 640, 28, 360, 0, 3);
      g.fillStyle(0x3aa35b);
      for (const [dx, dy, r] of [[0, 560, 90], [-60, 620, 60], [60, 620, 60]]) g.fillCircle(x + dx, dy, r);
    }
    floor(0x6dbb4f, 0x4d8f36);
    // a bench
    rect(0x9a6b3f, 520, 920, 170, 20, 4);
    rect(0x55555f, 535, 940, 12, 60, 0, 3);
    rect(0x55555f, 665, 940, 12, 60, 0, 3);
  },

  // Librarian: tall bookshelves, a QUIET sign, a reading lamp.
  library({ g, wall, floor, rect, text }) {
    wall(0xe9dcc0);
    floor(0x7a4b2b, 0x4a2f1a);
    g.fillStyle(0x8a3a2a, 0.6); // red carpet
    g.fillRect(150, FLOOR_Y, 420, 400);
    const COLORS = [0xd33a2c, 0x3d8fe0, 0x3aa35b, 0xf08a24, 0x9b59b6, 0x8a5a3b, 0x2b2b35];
    for (const x0 of [-30, 560]) {
      rect(0x7a4b2b, x0, 280, 190, 720, 4);
      for (let s = 0; s < 5; s++) {
        const y = 300 + s * 140;
        rect(0x5a3a26, x0, y + 120, 190, 12, 0, 2);
        for (let i = 0; i < 7; i++) rect(COLORS[(i * 3 + s) % COLORS.length], x0 + 10 + i * 25, y + 40 + (i % 3) * 8, 22, 80 - (i % 3) * 8, 2, 2);
      }
    }
    // QUIET sign over the middle, high up
    rect(0xffffff, 270, 270, 180, 70, 8);
    text(360, 305, 'QUIET!', 34, '#d33a2c');
  },

  // Professor: lecture hall with a huge board and rows of seats.
  lecture({ g, wall, floor, rect, text }) {
    wall(0xd8d2c4);
    floor(0x6b4a2b, 0x4a321d);
    // giant green board
    rect(0x55555f, 20, 260, 680, 360, 6);
    rect(0x2f5d46, 34, 274, 652, 332, 0, 0);
    const chalk = (x, y, t, size) => text(x, y, t, size, '#f4f4ee', 'Comic Sans MS, cursive');
    chalk(150, 310, 'E = mc²', 34);
    chalk(170, 370, '∫ x dx', 30);
    chalk(570, 310, 'PAGE 394', 28);
    chalk(570, 360, 'ON EXAM!', 28);
    chalk(570, 570, 'NO PHONES', 24);
    // rows of seats at the bottom corners
    for (const x0 of [-60, 520]) for (let r = 0; r < 2; r++) {
      rect(0x9a6b3f, x0, 860 + r * 70, 260, 30, 6);
      rect(0x7a4b2b, x0, 890 + r * 70, 260, 20, 0, 3);
    }
    // lectern
    rect(0x7a4b2b, 600, 720, 110, 140, 6);
  },

  // Manager: meeting room with a whiteboard chart going down and a long table.
  meeting({ g, wall, floor, rect, text, clock }) {
    wall(0xe3e8ef);
    floor(0x7b8794, 0x55606b);
    // whiteboard with a falling chart
    rect(0xffffff, 30, 290, 200, 170, 6);
    g.lineStyle(5, 0xd33a2c);
    g.beginPath();
    g.moveTo(50, 320);
    g.lineTo(100, 340);
    g.lineTo(140, 330);
    g.lineTo(200, 440);
    g.strokePath();
    text(130, 300, 'Q3', 18, '#2b2b35');
    // sticky notes
    for (const [x, y, c] of [[560, 300, 0xffe08a], [630, 320, 0x9ed89a], [580, 380, 0xf2a7b8], [650, 400, 0x9ec5e8]]) rect(c, x, y, 54, 54, 2, 2);
    text(587, 327, 'ASAP', 13);
    text(657, 347, 'KPI', 13);
    text(607, 407, 'SYNERGY', 10);
    clock(620, 520);
    // long table edges at the bottom
    rect(0xa77b4f, -60, 860, 230, 40, 6);
    rect(0xa77b4f, 550, 860, 230, 40, 6);
    for (const x of [30, 640]) rect(0x2b2b35, x, 780, 60, 80, 10); // chairs
    rect(0xffffff, 40, 820, 40, 34, 4, 3); // a mug
  },

  // CEO: corner office, giant windows over the city, a golf putting mat.
  ceo({ g, wall, floor, rect, text }) {
    wall(0x2b2b35);
    // huge window with skyline
    rect(0x9fd0f2, -20, 260, W + 40, 620, 0, 6);
    g.fillStyle(0x6b7d99);
    for (const [x, h] of [[-10, 220], [60, 330], [130, 260], [200, 400], [280, 300], [370, 360], [450, 250], [520, 420], [600, 280], [670, 340]]) g.fillRect(x, 880 - h, 62, h);
    g.lineStyle(8, OUTLINE);
    for (const x of [180, 540]) g.lineBetween(x, 260, x, 880);
    floor(0x2b2b35, 0x111118);
    g.fillStyle(0x3aa35b);
    g.fillRect(-40, FLOOR_Y + 30, 260, 70); // putting mat
    g.fillStyle(0xffffff);
    g.fillCircle(170, FLOOR_Y + 65, 10);
    // gold nameplate
    rect(0xffd34d, 520, 880, 180, 40, 6);
    text(610, 900, 'C.E.O.', 22, '#2b2b35');
    // plant
    rect(0x8a5a3b, 600, 780, 70, 100, 6);
    g.fillStyle(0x3aa35b);
    for (const [dx, dy] of [[-20, -10], [10, -40], [30, -5], [0, 0]]) g.fillCircle(635 + dx, 760 + dy, 26);
  },

  // YOU: your own bedroom at 3 a.m. Moon, a messy bed, the alarm clock, a mirror.
  night({ g, wall, floor, rect, text }) {
    wall(0x2c2f5a);
    floor(0x4a3f6b, 0x332b4d);
    // window with the moon and stars
    rect(0x141633, 30, 300, 170, 200, 0, 6);
    g.fillStyle(0xfff6b0);
    g.fillCircle(150, 350, 30);
    g.fillStyle(0x141633);
    g.fillCircle(138, 342, 26); // crescent
    g.fillStyle(0xffffff);
    for (const [x, y] of [[60, 330], [90, 440], [170, 460], [70, 400]]) g.fillCircle(x, y, 3);
    g.lineStyle(6, 0x2b2b35);
    g.lineBetween(115, 300, 115, 500);
    // mirror on the right
    rect(0xd9a45b, 560, 300, 130, 230, 60);
    rect(0x8fa6c9, 572, 312, 106, 206, 52, 0);
    g.fillStyle(0xffffff, 0.35);
    g.fillRect(590, 340, 14, 120);
    // messy bed on the left
    rect(0xffffff, -40, 820, 190, 56, 20);
    rect(0x6a8fc7, -60, 860, 250, 140, 16);
    g.fillStyle(0x5577aa);
    g.fillTriangle(60, 860, 190, 860, 170, 940); // kicked-off duvet
    // glowing phone on the bed
    g.fillStyle(0x6fc3ff, 0.35);
    g.fillCircle(110, 870, 40);
    rect(0x2b2b35, 95, 852, 30, 44, 6, 3);
    // nightstand + alarm clock showing 3:00
    rect(0x7a4b2b, 560, 820, 150, 180, 6);
    rect(0x2b2b35, 580, 760, 110, 60, 12);
    text(635, 790, '3:00', 30, '#ff4d4d');
    // a pile of laundry
    g.fillStyle(0xd33a2c);
    g.fillEllipse(420, FLOOR_Y + 40, 120, 40);
    g.fillStyle(0x3aa35b);
    g.fillEllipse(460, FLOOR_Y + 30, 80, 30);
  },

  // Grandma: flowery wallpaper, a cuckoo clock, family photos, an armchair with a doily.
  parlor({ g, wall, floor, rect, text }) {
    wall(0xf6e3d0);
    floor(0x9a6b45, 0x6e4a2e);
    g.fillStyle(0xe8b7c8);
    for (let x = -300; x < W + 300; x += 80) for (let y = 270; y < FLOOR_Y; y += 80) {
      const cx = x + ((y / 80) % 2) * 40;
      for (let k = 0; k < 5; k++) g.fillCircle(cx + Math.cos(k * 1.26) * 9, y + Math.sin(k * 1.26) * 9, 6); // little flowers
    }
    // cuckoo clock
    g.fillStyle(0x7a4b2b);
    g.fillTriangle(600, 280, 690, 340, 510, 340);
    rect(0x9a6b45, 530, 340, 140, 130, 6);
    g.fillStyle(0xffffff);
    g.fillCircle(600, 400, 40);
    g.lineStyle(4, OUTLINE);
    g.strokeCircle(600, 400, 40);
    g.lineBetween(600, 400, 600, 372);
    g.lineBetween(600, 400, 620, 410);
    // family photos
    frame(rect, 30, 330, 110, 130, 0xcfe9f7);
    frame(rect, 40, 490, 90, 100, 0xf2a7b8);
    // armchair on the left with a doily
    rect(0xb05a87, -40, 760, 210, 240, 30);
    rect(0xd98cb3, -20, 840, 170, 70, 16);
    g.fillStyle(0xffffff);
    g.fillCircle(60, 780, 34);
    // round rug
    g.fillStyle(0xd98cb3);
    g.fillEllipse(360, FLOOR_Y + 60, 440, 80);
  },

  // PE Coach: school gym with a basketball hoop, climbing bars and a scoreboard.
  gym({ g, wall, floor, rect, text }) {
    wall(0xdfe6ee);
    floor(0xd9a45b, 0xb07a4f);
    g.lineStyle(3, 0xb07a4f);
    for (let x = -300; x < W + 300; x += 60) g.lineBetween(x, FLOOR_Y, x - 40, 1400); // floor boards
    g.lineStyle(5, 0xd33a2c);
    g.strokeEllipse(360, FLOOR_Y + 120, 600, 120); // court line
    // scoreboard
    rect(0x2b2b35, 250, 270, 220, 90, 8);
    text(310, 315, 'HOME', 18, '#ffffff');
    text(410, 315, '0 : 99', 22, '#ff4d4d');
    // climbing bars on the left
    for (const x of [20, 70, 120]) rect(0xb07a4f, x, 380, 16, 620, 4, 3);
    for (let y = 420; y < 980; y += 60) rect(0xb07a4f, 10, y, 140, 10, 3, 2);
    // basketball hoop on the right
    rect(0xffffff, 560, 380, 140, 100, 6);
    g.lineStyle(5, 0xf08a24);
    g.strokeEllipse(630, 500, 90, 20);
    g.lineStyle(2, 0xffffff);
    for (let i = -3; i <= 3; i++) g.lineBetween(630 + i * 13, 505, 630 + i * 8, 560);
  },

  // Campus security: a parking lot with a barrier and a little booth.
  parking({ g, wall, floor, rect, text }) {
    wall(0xbfe3f5); // sky
    floor(0x5b5f66, 0x45484e);
    g.fillStyle(0x8fd16a);
    g.fillRect(-300, 820, W + 600, FLOOR_Y - 820); // grass strip behind
    g.lineStyle(6, 0xffffff);
    for (let x = -200; x < W + 200; x += 160) g.lineBetween(x, FLOOR_Y + 20, x - 60, 1400); // parking lines
    // booth on the right
    rect(0xe9e7df, 560, 560, 150, 440, 6);
    rect(0xcfe9f7, 580, 600, 110, 120, 4);
    rect(0xd33a2c, 545, 530, 180, 40, 6);
    text(635, 551, 'SECURITY', 20, '#ffffff');
    // barrier arm on the left
    rect(0x2b2b35, 40, 820, 30, 180, 4);
    for (let i = 0; i < 4; i++) rect(i % 2 ? 0xffffff : 0xd33a2c, 70 + i * 45, 830, 45, 22, 0, 3);
    // sign
    rect(0x3d8fe0, 40, 380, 150, 150, 10);
    text(115, 455, 'P', 90, '#ffffff');
    text(115, 560, 'NO PARKING', 18);
  },

  // IT guy: server racks with blinking lights and cables everywhere.
  server({ g, wall, floor, rect, text }) {
    wall(0x2f3b4a);
    floor(0x9aa3ad, 0x6e7680);
    g.lineStyle(2, 0x7f8790);
    for (let x = -300; x < W + 300; x += 70) g.lineBetween(x, FLOOR_Y, x, 1400); // floor tiles
    for (const x of [10, 560]) {
      rect(0x1c2430, x, 320, 150, 680, 6);
      for (let y = 340; y < 980; y += 40) {
        rect(0x3a4656, x + 12, y, 126, 28, 3, 2);
        g.fillStyle([0x3aa35b, 0xffd34d, 0x6fc3ff, 0xd33a2c][(y / 40 + x) % 4 | 0]);
        g.fillCircle(x + 120, y + 14, 5);
        g.fillCircle(x + 104, y + 14, 5);
      }
    }
    // tangled cables across the floor
    g.lineStyle(6, 0xd33a2c);
    g.beginPath();
    g.moveTo(160, FLOOR_Y + 30);
    g.lineTo(300, FLOOR_Y + 80);
    g.lineTo(450, FLOOR_Y + 40);
    g.lineTo(560, FLOOR_Y + 70);
    g.strokePath();
    g.lineStyle(6, 0x3d8fe0);
    g.beginPath();
    g.moveTo(160, FLOOR_Y + 70);
    g.lineTo(330, FLOOR_Y + 30);
    g.lineTo(560, FLOOR_Y + 100);
    g.strokePath();
    text(360, 300, 'DO NOT TOUCH', 26, '#ffd34d');
  },
};
