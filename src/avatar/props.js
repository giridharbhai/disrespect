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

export function book(scene, text = 'MATHS', color = 0xd33a2c) {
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
