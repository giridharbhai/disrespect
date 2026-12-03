// Small things people hold: their "busy" prop, signature-move props and blocking shields.
// Each function returns a new Graphics/Container centred on (0, 0).
import { blob, box, curve } from './draw.js';

const OUTLINE = 0x2b2b35;

function label(scene, c, x, y, text, size, color = '#2b2b35') {
  c.add(scene.add.text(x, y, text, { fontFamily: 'Arial Black, Arial, sans-serif', fontSize: `${size}px`, color }).setOrigin(0.5));
}

export function mug(scene, text = '', color = 0xffffff) {
  const c = scene.add.container(0, 0);
  const g = scene.add.graphics();
  g.lineStyle(8, OUTLINE);
  g.strokeCircle(30, 0, 16); // handle
  g.lineStyle(5, color);
  g.strokeCircle(30, 0, 16);
  box(g, color, -28, -34, 56, 68, 8);
  g.fillStyle(0x6b4226);
  g.fillEllipse(0, -30, 48, 10); // coffee
  c.add(g);
  if (text) label(scene, c, 0, 2, text, 14, '#d33a2c');
  return c;
}

export function phone(scene) {
  const g = scene.add.graphics();
  box(g, 0x2b2b35, -22, -40, 44, 80, 8);
  g.fillStyle(0x6fc3ff);
  g.fillRoundedRect(-17, -33, 34, 60, 4);
  g.fillStyle(0xffffff, 0.7);
  g.fillRect(-12, -26, 24, 5);
  g.fillRect(-12, -16, 16, 5);
  return g;
}

export function book(scene, text = 'MATH', color = 0xd33a2c) {
  const c = scene.add.container(0, 0);
  const g = scene.add.graphics();
  box(g, 0xffffff, -36, -44, 76, 92, 4);
  box(g, color, -40, -48, 76, 92, 4);
  c.add(g);
  label(scene, c, -2, -2, text, 14, '#ffffff');
  return c;
}

export function newspaper(scene) {
  const c = scene.add.container(0, 0);
  const g = scene.add.graphics();
  box(g, 0xe9e7df, -50, -60, 100, 120, 2);
  g.fillStyle(0x9a9a9a);
  for (let y = -20; y < 50; y += 12) g.fillRect(-42, y, y % 24 ? 84 : 60, 5);
  box(g, 0xb8b8b8, -42, -28, 36, 30, 0);
  c.add(g);
  label(scene, c, 0, -44, 'NEWS', 18);
  return c;
}

export function shoppingBag(scene, color = 0xf08a24) {
  const g = scene.add.graphics();
  g.lineStyle(6, OUTLINE);
  g.strokeEllipse(0, -40, 40, 40);
  box(g, color, -36, -36, 72, 80, 6);
  g.fillStyle(0xffffff, 0.8);
  g.fillCircle(0, 4, 14);
  return g;
}

export function hose(scene) {
  const g = scene.add.graphics();
  g.lineStyle(14, OUTLINE);
  g.strokeCircle(0, 30, 26);
  g.lineStyle(9, 0x3aa35b);
  g.strokeCircle(0, 30, 26);
  box(g, 0xf0c040, -8, -40, 18, 50, 4); // nozzle
  return g;
}

/** A hand with the index finger up (for wagging). */
export function fingerHand(scene, skin) {
  const g = scene.add.graphics();
  box(g, skin, -12, -70, 24, 70, 12); // finger
  blob(g, skin, 0, 10, 62, 56); // fist
  g.lineStyle(3, OUTLINE);
  g.lineBetween(-20, 4, 16, 4);
  return g;
}

export function fist(scene, skin) {
  const g = scene.add.graphics();
  blob(g, skin, 0, 0, 66, 58);
  g.lineStyle(3, OUTLINE);
  for (const x of [-12, 4, 18]) g.lineBetween(x, -26, x, -8);
  return g;
}

export function tongue(scene) {
  const g = scene.add.graphics();
  g.fillStyle(0xe8697a);
  g.lineStyle(5, OUTLINE);
  g.fillRoundedRect(-26, -6, 52, 64, { tl: 0, tr: 0, bl: 26, br: 26 });
  g.strokeRoundedRect(-26, -6, 52, 64, { tl: 0, tr: 0, bl: 26, br: 26 });
  g.lineStyle(3, 0xb84555);
  g.lineBetween(0, 4, 0, 36);
  return g;
}

export function falseTeeth(scene) {
  const g = scene.add.graphics();
  g.fillStyle(0xe58a99);
  g.lineStyle(4, OUTLINE);
  g.fillRoundedRect(-50, -26, 100, 22, 10);
  g.strokeRoundedRect(-50, -26, 100, 22, 10);
  g.fillRoundedRect(-50, 4, 100, 22, 10);
  g.strokeRoundedRect(-50, 4, 100, 22, 10);
  g.fillStyle(0xffffff);
  for (let i = 0; i < 6; i++) {
    g.fillRect(-42 + i * 14, -8, 12, 12);
    g.strokeRect(-42 + i * 14, -8, 12, 12);
  }
  return g;
}

export function slip(scene, text) {
  const c = scene.add.container(0, 0);
  const g = scene.add.graphics();
  box(g, 0xffc8d6, -80, -50, 160, 100, 4);
  g.lineStyle(2, 0x9a9a9a);
  for (let y = 10; y < 45; y += 12) g.lineBetween(-66, y, 66, y);
  c.add(g);
  label(scene, c, 0, -22, text, 24, '#d33a2c');
  return c;
}

export function receipt(scene) {
  const c = scene.add.container(0, 0);
  const g = scene.add.graphics();
  const pts = [{ x: -26, y: -110 }, { x: 26, y: -110 }, { x: 26, y: 30 }];
  for (let i = 0; i <= 8; i++) pts.push({ x: 26 - i * 6.5, y: 30 + (i % 2 ? 6 : 0) });
  pts.push({ x: -26, y: 30 });
  g.fillStyle(0xffffff);
  g.lineStyle(3, OUTLINE);
  g.fillPoints(pts, true);
  g.strokePoints(pts, true);
  g.fillStyle(0x9a9a9a);
  for (let y = -96; y < 10; y += 12) g.fillRect(-18, y, y % 24 ? 36 : 24, 4);
  c.add(g);
  label(scene, c, 0, 18, '$$$', 14);
  return c;
}

export function heart(scene, color = 0xe8436a) {
  const g = scene.add.graphics();
  g.fillStyle(color);
  g.lineStyle(5, OUTLINE);
  const pts = [];
  for (let i = 0; i <= 40; i++) {
    const t = (i / 40) * Math.PI * 2;
    pts.push({ x: 16 * Math.sin(t) ** 3 * 2.4, y: -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 2.4 });
  }
  g.fillPoints(pts, true);
  g.strokePoints(pts, true);
  return g;
}

export function clockIcon(scene) {
  const g = scene.add.graphics();
  g.fillStyle(0xffffff);
  g.lineStyle(6, OUTLINE);
  g.fillCircle(0, 0, 40);
  g.strokeCircle(0, 0, 40);
  g.lineStyle(5, OUTLINE);
  g.lineBetween(0, 0, 0, -28);
  g.lineBetween(0, 0, 18, 8);
  return g;
}

/** A big shield-ish thing to block with: { color, text, w, h, round }. */
export function shield(scene, { color, text = '', w = 220, h = 160, round = false, textColor = '#ffffff' }) {
  const c = scene.add.container(0, 0);
  const g = scene.add.graphics();
  if (round) {
    blob(g, color, 0, 0, w, w);
    g.lineStyle(4, OUTLINE, 0.5);
    g.strokeCircle(0, 0, w * 0.32);
    box(g, 0x8a8f99, -24, -10, 48, 20, 8); // handle
  } else {
    box(g, color, -w / 2, -h / 2, w, h, 14);
    g.lineStyle(4, OUTLINE, 0.35);
    curve(g, -w / 2 + 20, -h / 2 + 18, 0, -h / 2 + 10, w / 2 - 20, -h / 2 + 18);
  }
  c.add(g);
  if (text) label(scene, c, 0, round ? 50 : 0, text, 30, textColor);
  return c;
}

/** A boombox: two big speakers and a handle (the noisy neighbour's prop). */
export function boombox(scene) {
  const g = scene.add.graphics();
  g.lineStyle(6, OUTLINE);
  g.strokeRoundedRect(-34, -58, 68, 26, 10); // handle
  box(g, 0x3b3f4a, -62, -40, 124, 72, 12);
  for (const x of [-34, 34]) {
    g.fillStyle(0x8a8f99);
    g.fillCircle(x, -4, 22);
    g.lineStyle(4, OUTLINE);
    g.strokeCircle(x, -4, 22);
    g.fillStyle(OUTLINE);
    g.fillCircle(x, -4, 9);
  }
  g.fillStyle(0x5aa9e6);
  g.fillRect(-12, -30, 24, 12); // little display
  g.fillStyle(0xe0362c);
  g.fillCircle(0, 14, 5);
  return g;
}

/** A music note (for loud music). */
export function musicNote(scene, color = 0x2b2b35) {
  const g = scene.add.graphics();
  g.fillStyle(color);
  g.fillEllipse(-8, 14, 22, 16);
  g.fillRect(1, -22, 6, 36);
  g.fillTriangle(7, -22, 24, -12, 7, -8);
  return g;
}

// ---------- Paths mode people ----------

/** Mom's wooden spoon. */
export function woodenSpoon(scene) {
  const g = scene.add.graphics();
  box(g, 0xd9a45b, -6, -20, 12, 90, 6);
  blob(g, 0xd9a45b, 0, -40, 36, 48);
  return g;
}

/** Dad's big wrench. */
export function wrench(scene) {
  const g = scene.add.graphics();
  box(g, 0x9aa3ad, -7, -40, 14, 90, 5);
  blob(g, 0x9aa3ad, 0, -50, 40, 34);
  g.fillStyle(0x2b2b35);
  g.fillRect(-7, -66, 14, 18);
  return g;
}

/** A cardboard parcel with tape and a FRAGILE sticker. */
export function parcel(scene, w = 90, h = 70) {
  const c = scene.add.container(0, 0);
  const g = scene.add.graphics();
  box(g, 0xc9965a, -w / 2, -h / 2, w, h, 4);
  g.fillStyle(0xe8d3a8);
  g.fillRect(-6, -h / 2, 12, h);
  c.add(g);
  label(scene, c, 0, h / 4, 'FRAGILE', Math.round(w / 7), '#d33a2c');
  return c;
}

/** A big ring of jangling keys. */
export function keyRing(scene) {
  const g = scene.add.graphics();
  g.lineStyle(6, OUTLINE);
  g.strokeCircle(0, -10, 20);
  g.lineStyle(4, 0xffd34d);
  g.strokeCircle(0, -10, 20);
  for (const [a, c] of [[0.6, 0xffd34d], [1.6, 0x9aa3ad], [2.5, 0xd9a45b]]) {
    const x = Math.cos(a) * 22;
    const y = -10 + Math.sin(a) * 22;
    box(g, c, x - 5, y, 10, 34, 3);
    blob(g, c, x, y, 18, 18);
  }
  return g;
}

/** A clipboard with a form. */
export function clipboard(scene, text = '') {
  const c = scene.add.container(0, 0);
  const g = scene.add.graphics();
  box(g, 0xb07a4f, -34, -44, 68, 88, 6);
  box(g, 0xffffff, -28, -34, 56, 72, 2);
  box(g, 0x9aa3ad, -14, -50, 28, 14, 4);
  g.lineStyle(2, 0x9a9a9a);
  for (let y = -16; y < 34; y += 10) g.lineBetween(-22, y, 22, y);
  c.add(g);
  if (text) label(scene, c, 0, -24, text, 11, '#d33a2c');
  return c;
}

/** The lunch lady's ladle. */
export function ladle(scene) {
  const g = scene.add.graphics();
  box(g, 0x9aa3ad, -5, -70, 10, 80, 4);
  blob(g, 0x9aa3ad, 0, 16, 46, 30);
  g.fillStyle(0x8a7a6a);
  g.fillEllipse(0, 12, 30, 12); // some mystery meat in it
  return g;
}

/** A lunch tray with a grey blob of mystery meat. */
export function lunchTray(scene) {
  const g = scene.add.graphics();
  box(g, 0xf08a24, -70, -22, 140, 44, 8);
  g.fillStyle(0xd97716);
  g.fillRoundedRect(-60, -14, 50, 28, 6);
  g.fillRoundedRect(0, -14, 60, 28, 6);
  return g;
}

/** A grey wobbly blob (mystery meat). */
export function mysteryMeat(scene) {
  const g = scene.add.graphics();
  blob(g, 0x8a7a6a, 0, 0, 56, 36);
  g.fillStyle(0x6b5d50);
  for (const [x, y] of [[-12, 2], [8, -4], [14, 8]]) g.fillCircle(x, y, 4);
  return g;
}

/** The English teacher's red pen. */
export function redPen(scene) {
  const g = scene.add.graphics();
  box(g, 0xd33a2c, -6, -46, 12, 76, 4);
  g.fillStyle(0x2b2b35);
  g.fillTriangle(-6, 30, 6, 30, 0, 44);
  g.fillStyle(0xffffff);
  g.fillRect(-6, -34, 12, 6);
  return g;
}

/** An essay with a giant red F. */
export function essayF(scene) {
  const c = scene.add.container(0, 0);
  const g = scene.add.graphics();
  box(g, 0xffffff, -70, -90, 140, 180, 4);
  g.lineStyle(2, 0x9ec5e8);
  for (let y = -60; y < 80; y += 14) g.lineBetween(-58, y, 58, y);
  c.add(g);
  label(scene, c, 0, -70, 'MY ESSAY', 14, '#2b2b35');
  label(scene, c, 6, 10, 'F', 110, '#d33a2c');
  return c;
}

/** The math teacher's calculator. */
export function calculator(scene) {
  const g = scene.add.graphics();
  box(g, 0x3b3f4a, -30, -44, 60, 88, 8);
  g.fillStyle(0x9ed89a);
  g.fillRect(-22, -36, 44, 18);
  g.fillStyle(0xcfd3da);
  for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) g.fillRect(-20 + k * 15, -10 + r * 13, 10, 9);
  return g;
}

/** The bully's basketball. */
export function basketball(scene) {
  const g = scene.add.graphics();
  blob(g, 0xf08a24, 0, 0, 64, 64);
  g.lineStyle(3, OUTLINE);
  g.lineBetween(-32, 0, 32, 0);
  g.lineBetween(0, -32, 0, 32);
  g.beginPath();
  g.arc(-34, 0, 26, -1, 1);
  g.strokePath();
  g.beginPath();
  g.arc(34, 0, 26, Math.PI - 1, Math.PI + 1);
  g.strokePath();
  return g;
}

/** A cup of instant noodles with a fork. */
export function noodleCup(scene) {
  const g = scene.add.graphics();
  g.lineStyle(4, OUTLINE);
  g.fillStyle(0xffffff);
  g.fillPoints([{ x: -30, y: -30 }, { x: 30, y: -30 }, { x: 22, y: 34 }, { x: -22, y: 34 }], true);
  g.strokePoints([{ x: -30, y: -30 }, { x: 30, y: -30 }, { x: 22, y: 34 }, { x: -22, y: 34 }], true);
  g.fillStyle(0xd33a2c);
  g.fillRect(-26, -6, 52, 14);
  g.lineStyle(4, 0xf2d27a);
  for (const x of [-14, -2, 10]) g.lineBetween(x, -30, x + 6, -54);
  return g;
}

/** A takeaway coffee cup. */
export function coffeeCup(scene) {
  const g = scene.add.graphics();
  g.lineStyle(4, OUTLINE);
  g.fillStyle(0xffffff);
  g.fillPoints([{ x: -24, y: -30 }, { x: 24, y: -30 }, { x: 18, y: 36 }, { x: -18, y: 36 }], true);
  g.strokePoints([{ x: -24, y: -30 }, { x: 24, y: -30 }, { x: 18, y: 36 }, { x: -18, y: 36 }], true);
  box(g, 0x2b2b35, -28, -40, 56, 12, 4);
  g.fillStyle(0x8a5a3b);
  g.fillRect(-22, -4, 44, 16);
  return g;
}

/** The professor's long pointer stick. */
export function pointer(scene) {
  const g = scene.add.graphics();
  g.lineStyle(10, OUTLINE);
  g.lineBetween(0, 30, 0, -110);
  g.lineStyle(6, 0xb07a4f);
  g.lineBetween(0, 30, 0, -110);
  g.fillStyle(0xd33a2c);
  g.fillCircle(0, -112, 7);
  return g;
}

/** A tablet showing a chart. */
export function tablet(scene) {
  const g = scene.add.graphics();
  box(g, 0x2b2b35, -40, -30, 80, 60, 8);
  g.fillStyle(0xffffff);
  g.fillRect(-32, -22, 64, 44);
  g.lineStyle(3, 0x3aa35b);
  g.beginPath();
  g.moveTo(-26, 14);
  g.lineTo(-8, 0);
  g.lineTo(6, 6);
  g.lineTo(26, -16);
  g.strokePath();
  return g;
}

/** A word in a burst (OMG, SHHH!, SYNERGY...). */
export function wordBurst(scene, text, color = 0xffffff, textColor = '#d33a2c') {
  const c = scene.add.container(0, 0);
  const t = scene.add.text(0, 0, text, { fontFamily: 'Arial Black, Arial, sans-serif', fontSize: '30px', color: textColor }).setOrigin(0.5);
  const w = t.width + 36;
  const g = scene.add.graphics();
  g.fillStyle(color);
  g.lineStyle(4, OUTLINE);
  g.fillRoundedRect(-w / 2, -28, w, 56, 26);
  g.strokeRoundedRect(-w / 2, -28, w, 56, 26);
  c.add([g, t]);
  return c;
}

/** A phone notification card (YOU's doomscroll). */
export function notification(scene, text) {
  const c = scene.add.container(0, 0);
  const g = scene.add.graphics();
  box(g, 0xffffff, -110, -32, 220, 64, 16);
  g.fillStyle(0x3d8fe0);
  g.fillRoundedRect(-98, -20, 40, 40, 10);
  g.fillStyle(0xffffff);
  g.fillCircle(-78, 0, 8);
  c.add(g);
  label(scene, c, 22, 0, text, 20, '#2b2b35');
  return c;
}

/** Grandma's knitting: two needles and a ball of yarn. */
export function knitting(scene) {
  const g = scene.add.graphics();
  g.lineStyle(5, 0xb07a4f);
  g.lineBetween(-40, -40, 30, 30);
  g.lineBetween(40, -40, -30, 30);
  g.fillStyle(0xd98cb3);
  g.fillCircle(0, 20, 28);
  g.lineStyle(3, OUTLINE);
  g.strokeCircle(0, 20, 28);
  g.lineStyle(2, 0xb05a87);
  g.beginPath();
  g.arc(0, 20, 18, 0.3, 2.6);
  g.strokePath();
  return g;
}

/** A plate piled with food (Grandma's "EAT!"). */
export function foodPlate(scene) {
  const c = scene.add.container(0, 0);
  const g = scene.add.graphics();
  g.fillStyle(0xffffff);
  g.fillEllipse(0, 20, 170, 60);
  g.lineStyle(4, OUTLINE);
  g.strokeEllipse(0, 20, 170, 60);
  g.fillStyle(0xf0c040); // spaghetti
  g.fillEllipse(0, 2, 120, 56);
  g.fillStyle(0xd33a2c); // sauce
  g.fillEllipse(0, -6, 70, 30);
  g.fillStyle(0x8b5a2b); // meatballs
  for (const [x, y] of [[-30, -8], [0, -20], [28, -6]]) g.fillCircle(x, y, 14);
  c.add(g);
  return c;
}

/** A letter in an envelope. */
export function envelope(scene) {
  const g = scene.add.graphics();
  box(g, 0xffffff, -40, -26, 80, 52, 4);
  g.lineStyle(3, OUTLINE);
  g.lineBetween(-40, -26, 0, 4);
  g.lineBetween(40, -26, 0, 4);
  g.fillStyle(0xd33a2c);
  g.fillRect(22, -20, 12, 14); // stamp
  return g;
}

/** A coach's whistle on a cord. */
export function whistle(scene) {
  const g = scene.add.graphics();
  box(g, 0xc0c4cc, -26, -14, 44, 28, 12);
  box(g, 0xc0c4cc, 10, -14, 26, 14, 3);
  g.fillStyle(OUTLINE);
  g.fillCircle(-6, 0, 6);
  return g;
}

/** A big torch / flashlight. */
export function flashlight(scene) {
  const g = scene.add.graphics();
  box(g, 0x2b2b35, -14, -10, 28, 70, 6);
  box(g, 0xffd34d, -22, -34, 44, 28, 6);
  g.fillStyle(0xfff6b0);
  g.fillEllipse(0, -34, 36, 10);
  return g;
}
