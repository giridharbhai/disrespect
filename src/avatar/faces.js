import { OUTLINE, LINE, curve, blob, box } from './draw.js';

const SWEAT = 0x8fd0ff;
const TONGUE = 0xe2626f;
const BROW_WIDTH = { thin: 7, normal: 14, bushy: 24, unibrow: 14 };

function sweatDrop(g, x, y) {
  g.fillStyle(SWEAT);
  g.fillTriangle(x, y - 26, x - 10, y, x + 10, y);
  g.fillCircle(x, y + 2, 10);
  g.fillStyle(0xffffff, 0.8);
  g.fillCircle(x - 3, y - 2, 3);
}

/**
 * Two brows, each [x0, y0, cx, cy, x1, y1] (left brow runs outer -> inner, right brow inner -> outer).
 * A unibrow joins the two inner ends.
 */
function brows(g, look, left, right) {
  g.lineStyle(BROW_WIDTH[look.brows] || 14, look.hair.color);
  curve(g, ...left);
  curve(g, ...right);
  if (look.brows === 'unibrow') {
    const [ix, iy] = [left[4], left[5]];
    const [jx, jy] = [right[0], right[1]];
    curve(g, ix, iy, 0, (iy + jy) / 2 + 10, jx, jy);
  }
}

/** The relaxed mouth for the smug face; the other faces have their own mouths. */
function smugMouth(g, style) {
  switch (style) {
    case 'grin': {
      const pts = [];
      for (let i = 0; i <= 16; i++) {
        const t = (i / 16) * Math.PI;
        pts.push({ x: Math.cos(t) * 78, y: 100 + Math.sin(t) * 50 });
      }
      g.fillStyle(0xffffff);
      g.fillPoints(pts, true);
      g.lineStyle(3, 0xcfcfd6);
      for (const x of [-40, -14, 14, 40]) g.lineBetween(x, 101, x, 128);
      g.lineStyle(LINE + 2, OUTLINE);
      g.strokePoints(pts, true);
      break;
    }
    case 'pout':
      blob(g, 0xd9707a, 0, 122, 46, 32);
      g.lineStyle(3, OUTLINE);
      g.lineBetween(-12, 122, 12, 122);
      break;
    case 'buck':
      box(g, 0xffffff, -24, 108, 22, 34, 5);
      box(g, 0xffffff, 2, 108, 22, 34, 5);
      g.lineStyle(8, OUTLINE);
      curve(g, -62, 104, 0, 116, 62, 104);
      break;
    default: // 'smirk' with one buck tooth
      box(g, 0xffffff, -10, 116, 22, 26, 4);
      g.lineStyle(8, OUTLINE);
      curve(g, -72, 110, 0, 135, 78, 88);
  }
}

/**
 * His expressions as they change with health. Each is brows + mouth (+ extras),
 * in head coordinates. Only one is shown at a time.
 *   smug    -> full health (heavy eyelids are a separate layer, shown only with smug)
 *   worried -> taking damage
 *   scared  -> nearly beaten
 *   ko      -> knocked out (X eyes; the pupils are hidden separately)
 */
export function drawExpressions(scene, look, eyes) {
  const faces = {};

  // Smug: one raised brow, and his chosen mouth.
  let g = scene.add.graphics();
  brows(g, look, [-122, -86, -72, -128, -20, -92], [22, -72, 66, -82, 112, -64]);
  smugMouth(g, look.mouth);
  faces.smug = g;

  // Worried: sad brows (inner ends up), wobbly mouth, a sweat drop.
  g = scene.add.graphics();
  brows(g, look, [-122, -80, -75, -92, -24, -112], [24, -104, 70, -90, 112, -70]);
  g.lineStyle(8, OUTLINE);
  const wobble = [];
  for (let x = -55; x <= 55; x += 5) wobble.push({ x, y: 122 + Math.sin(x / 9) * 5 });
  g.strokePoints(wobble);
  sweatDrop(g, 140, -70);
  faces.worried = g;

  // Scared: brows shot up, mouth wide open, two sweat drops.
  g = scene.add.graphics();
  brows(g, look, [-124, -104, -76, -150, -26, -118], [26, -112, 72, -146, 114, -98]);
  blob(g, OUTLINE, 0, 128, 92, 64);
  g.fillStyle(TONGUE);
  g.fillEllipse(0, 148, 50, 22);
  box(g, 0xffffff, -10, 97, 22, 22, 4);
  sweatDrop(g, 140, -70);
  sweatDrop(g, -142, -55);
  faces.scared = g;

  // KO: X eyes, droopy brows, slack mouth with the tongue hanging out.
  g = scene.add.graphics();
  g.lineStyle(9, OUTLINE);
  for (const e of eyes) {
    const d = e.r * 0.5;
    g.lineBetween(e.x - d, e.y - d, e.x + d, e.y + d);
    g.lineBetween(e.x + d, e.y - d, e.x - d, e.y + d);
  }
  brows(g, look, [-115, -82, -70, -84, -25, -90], [25, -85, 68, -82, 110, -78]);
  blob(g, TONGUE, 28, 146, 34, 48);
  g.lineStyle(3, OUTLINE);
  g.lineBetween(28, 130, 28, 158);
  g.lineStyle(8, OUTLINE);
  curve(g, -60, 115, 0, 140, 62, 112);
  faces.ko = g;

  for (const f of Object.values(faces)) f.setVisible(false);
  faces.smug.setVisible(true);
  return faces;
}

/** Which face goes with how many hits he has taken (out of 10). */
export function expressionFor(hits) {
  if (hits >= 10) return 'ko';
  if (hits >= 6) return 'scared';
  if (hits >= 3) return 'worried';
  return 'smug';
}
