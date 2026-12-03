import { OUTLINE, LINE, shade, curve, blob, box, poly } from './draw.js';
import { WATER } from '../fx/water.js';

// Drawings for the swappable parts of the face and head, in head coordinates
// (head centre = 0,0; the head is 330 wide and 370 tall).

/** Eye positions and sizes for each eye style. px/py/pr = pupil. */
export function eyeGeometry(style) {
  switch (style) {
    case 'big':
      return [
        { x: -68, y: -20, r: 52, px: -56, py: -8, pr: 16 },
        { x: 68, y: -20, r: 52, px: 56, py: -8, pr: 16 },
      ];
    case 'small':
      return [
        { x: -60, y: -15, r: 28, px: -54, py: -10, pr: 11 },
        { x: 60, y: -15, r: 28, px: 54, py: -10, pr: 11 },
      ];
    case 'googly': // pupils looking in different directions
      return [
        { x: -66, y: -20, r: 48, px: -84, py: -38, pr: 17 },
        { x: 66, y: -20, r: 48, px: 82, py: 0, pr: 17 },
      ];
    default: // 'uneven': one big, one small
      return [
        { x: -65, y: -20, r: 48, px: -52, py: -8, pr: 15 },
        { x: 65, y: -15, r: 38, px: 52, py: -5, pr: 12 },
      ];
  }
}

export function drawNose(g, style, skin) {
  const dark = shade(skin, 0.85);
  const nostril = shade(skin, 0.55);
  switch (style) {
    case 'pointy':
      poly(g, dark, [{ x: -14, y: 0 }, { x: 12, y: 0 }, { x: 62, y: 82 }, { x: -2, y: 80 }], LINE);
      break;
    case 'pig':
      blob(g, shade(skin, 0.9), 0, 52, 96, 72);
      g.fillStyle(nostril);
      g.fillEllipse(-18, 52, 18, 28);
      g.fillEllipse(18, 52, 18, 28);
      break;
    case 'tiny':
      blob(g, dark, 0, 48, 40, 32);
      break;
    default: // 'bulb'
      blob(g, dark, 0, 48, 112, 92);
      g.fillStyle(nostril);
      g.fillEllipse(-20, 72, 16, 10);
      g.fillEllipse(20, 72, 16, 10);
  }
}

export function drawMoustache(g, style, color) {
  if (style === 'none') return;
  g.fillStyle(color);
  g.lineStyle(LINE - 1, OUTLINE);
  if (style === 'pencil') {
    g.lineStyle(7, color);
    curve(g, -50, 102, 0, 92, 50, 102);
  } else if (style === 'walrus') {
    const pts = [
      { x: -78, y: 118 }, { x: -60, y: 90 }, { x: -20, y: 84 }, { x: 0, y: 92 }, { x: 20, y: 84 },
      { x: 60, y: 90 }, { x: 78, y: 118 }, { x: 50, y: 112 }, { x: 30, y: 122 }, { x: 10, y: 112 },
      { x: -10, y: 122 }, { x: -30, y: 112 }, { x: -50, y: 122 },
    ];
    poly(g, color, pts);
  } else if (style === 'handlebar') {
    g.lineStyle(14, color);
    curve(g, 0, 96, -50, 84, -72, 100);
    curve(g, 0, 96, 50, 84, 72, 100);
    g.lineStyle(9, color);
    curve(g, -72, 100, -92, 110, -88, 84);
    curve(g, 72, 100, 92, 110, 88, 84);
  }
}

export function drawGlasses(g, style, eyes) {
  if (style === 'none') return;
  const [l, r] = eyes;
  if (style === 'shades') {
    for (const e of eyes) poly(g, 0x1b1b24, [
      { x: e.x - e.r - 14, y: e.y - e.r * 0.7 }, { x: e.x + e.r + 14, y: e.y - e.r * 0.7 },
      { x: e.x + e.r + 6, y: e.y + e.r * 0.8 }, { x: e.x - e.r - 6, y: e.y + e.r * 0.8 },
    ], LINE);
    g.fillStyle(0xffffff, 0.35);
    for (const e of eyes) g.fillRect(e.x - e.r + 4, e.y - e.r * 0.45, 14, 10);
  } else {
    g.lineStyle(7, OUTLINE);
    for (const e of eyes) {
      if (style === 'round') g.strokeCircle(e.x, e.y, e.r + 10);
      else g.strokeRoundedRect(e.x - e.r - 12, e.y - e.r - 8, (e.r + 12) * 2, (e.r + 8) * 2, 10);
    }
  }
  g.lineStyle(7, OUTLINE);
  g.lineBetween(l.x + l.r + 8, l.y - 6, r.x - r.r - 8, r.y - 6); // bridge
  g.lineBetween(l.x - l.r - 10, l.y - 8, -168, -10); // arms to the ears
  g.lineBetween(r.x + r.r + 10, r.y - 8, 168, -10);
}

export function drawHat(g, style) {
  switch (style) {
    case 'cap':
      blob(g, 0xd33a2c, 0, -160, 280, 120);
      g.fillStyle(0xf2f2f2);
      g.fillCircle(0, -214, 10);
      poly(g, 0xb02a20, [{ x: 40, y: -130 }, { x: 210, y: -138 }, { x: 205, y: -112 }, { x: 40, y: -110 }], LINE);
      break;
    case 'tophat':
      box(g, 0x2b2b35, -180, -192, 360, 30, 12);
      box(g, 0x2b2b35, -100, -330, 200, 150, 10);
      g.fillStyle(0xd33a2c);
      g.fillRect(-98, -215, 196, 24);
      break;
    case 'party':
      poly(g, 0x8a5cf6, [{ x: -80, y: -170 }, { x: 0, y: -340 }, { x: 80, y: -170 }], LINE);
      g.lineStyle(10, 0xffd34d);
      g.lineBetween(-52, -228, 26, -196);
      g.lineBetween(-22, -290, 50, -250);
      blob(g, 0xffd34d, 0, -342, 36, 36);
      break;
    case 'hairnet': {
      // a see-through net over the top of the head
      g.fillStyle(0xffffff, 0.35);
      g.fillEllipse(0, -150, 300, 150);
      g.lineStyle(3, 0x9a9a9a, 0.9);
      for (let x = -130; x <= 130; x += 26) g.lineBetween(x, -215, x + 30, -85);
      for (let x = -130; x <= 130; x += 26) g.lineBetween(x + 30, -215, x, -85);
      g.lineStyle(6, 0xffffff);
      g.strokeEllipse(0, -150, 300, 150);
      break;
    }
    default:
  }
}

/** Puffs drawn outlines-first, then fills, so overlapping circles merge into one fluffy shape. */
function puffs(g, color, list) {
  g.lineStyle(LINE * 2, OUTLINE);
  for (const p of list) g.strokeCircle(p.x, p.y, p.r);
  g.fillStyle(color);
  for (const p of list) g.fillCircle(p.x, p.y, p.r);
}

/** Hair that sits BEHIND the head (long and curly styles). Drawn before the face. */
export function drawHairBack(g, style, color) {
  if (style === 'long') {
    const pts = [];
    for (let i = 0; i <= 16; i++) {
      const a = Math.PI + (i / 16) * Math.PI;
      pts.push({ x: Math.cos(a) * 212, y: Math.sin(a) * 228 + 5 });
    }
    // Long: hangs down behind the shoulders.
    pts.push(
      { x: 216, y: 120 }, { x: 222, y: 270 }, { x: 170, y: 292 }, { x: 110, y: 274 },
      { x: 40, y: 290 }, { x: -40, y: 274 }, { x: -110, y: 292 }, { x: -170, y: 274 }, { x: -222, y: 290 }, { x: -216, y: 120 },
    );
    poly(g, color, pts, LINE);
  } else if (style === 'curly') {
    // A big cloud of curls around the head, down to the jaw.
    const list = [];
    for (let i = 0; i <= 14; i++) {
      const a = Math.PI - 0.55 + (i / 14) * (Math.PI + 1.1);
      list.push({ x: Math.cos(a) * 200, y: Math.sin(a) * 210 - 5, r: 52 });
    }
    puffs(g, color, list);
  }
}

export function drawHairDry(g, style, color) {
  switch (style) {
    case 'long': {
      // Dome with a side-swept fringe, and locks falling over the ears onto the shoulders.
      const a0 = Math.PI + 0.15;
      const a1 = 2 * Math.PI - 0.15;
      const pts = [];
      for (let i = 0; i <= 16; i++) {
        const a = a0 + (i / 16) * (a1 - a0);
        pts.push({ x: Math.cos(a) * 192, y: Math.sin(a) * 212 + 8 });
      }
      pts.push(
        { x: 160, y: -40 }, { x: 130, y: -100 }, { x: 60, y: -140 }, { x: -20, y: -150 },
        { x: -90, y: -130 }, { x: -140, y: -90 }, { x: -170, y: -40 },
      );
      poly(g, color, pts, LINE);
      for (const s of [-1, 1]) {
        // A soft lock over each ear, curling out at the end.
        poly(g, color, [
          { x: s * 150, y: -40 }, { x: s * 190, y: -40 }, { x: s * 200, y: 60 }, { x: s * 196, y: 150 },
          { x: s * 214, y: 196 }, { x: s * 176, y: 192 }, { x: s * 156, y: 140 }, { x: s * 154, y: 50 },
        ], LINE);
      }
      g.lineStyle(4, shade(color, 0.75));
      curve(g, -60, -142, -10, -100, 60, -120);
      break;
    }
    case 'curly': {
      // A row of curls along the hairline (the rest is behind the head).
      const list = [];
      for (let i = 0; i <= 6; i++) {
        const x = -138 + i * 46;
        list.push({ x, y: -150 + Math.abs(x) * 0.25 - 10, r: 34 });
      }
      puffs(g, color, list);
      break;
    }
    case 'combover': {
      // Fluffy side tufts (outlines first, then fills, so the puffs merge) and a few sad strands.
      const puffs = [];
      for (const s of [-1, 1]) {
        puffs.push({ x: s * 150, y: -78, r: 20 }, { x: s * 160, y: -50, r: 22 }, { x: s * 164, y: -22, r: 20 });
      }
      g.lineStyle(LINE * 2, OUTLINE);
      for (const p of puffs) g.strokeCircle(p.x, p.y, p.r);
      g.fillStyle(color);
      for (const p of puffs) g.fillCircle(p.x, p.y, p.r);
      g.lineStyle(8, color);
      curve(g, -150, -92, -20, -228, 100, -142);
      curve(g, -152, -70, -10, -212, 115, -118);
      curve(g, -150, -50, 0, -196, 128, -94);
      break;
    }
    case 'spiky': {
      // Spikes around the top of the head, closed along a hairline above the brows.
      const a0 = Math.PI + 0.55;
      const a1 = 2 * Math.PI - 0.55;
      const pts = [];
      for (let i = 0; i <= 10; i++) {
        const a = a0 + (i / 10) * (a1 - a0);
        const k = i % 2 ? 1.38 : 1.0;
        pts.push({ x: Math.cos(a) * 182 * k, y: Math.sin(a) * 200 * k + 5 });
      }
      pts.push({ x: 100, y: -138 }, { x: 0, y: -150 }, { x: -100, y: -138 });
      poly(g, color, pts, LINE);
      break;
    }
    case 'mop': {
      // Bowl cut: a dome over the top that comes down the temples, and a zigzag fringe.
      const a0 = Math.PI + 0.2;
      const a1 = 2 * Math.PI - 0.2;
      const pts = [];
      for (let i = 0; i <= 16; i++) {
        const a = a0 + (i / 16) * (a1 - a0);
        pts.push({ x: Math.cos(a) * 190, y: Math.sin(a) * 215 + 10 });
      }
      // Teeth of the fringe: tips at y -100, notches at y -126 (all inside the dome).
      for (let i = 0; i <= 8; i++) {
        const x = 150 - i * 37.5;
        pts.push({ x, y: -100 });
        if (i < 8) pts.push({ x: x - 18.75, y: -126 });
      }
      poly(g, color, pts, LINE);
      break;
    }
    case 'mohawk': {
      poly(g, color, [
        { x: -26, y: -170 }, { x: -40, y: -250 }, { x: -12, y: -205 }, { x: 0, y: -280 },
        { x: 12, y: -205 }, { x: 40, y: -250 }, { x: 26, y: -170 }, { x: 22, y: -120 }, { x: -22, y: -120 },
      ], LINE);
      break;
    }
    case 'bun':
      blob(g, color, 0, -150, 300, 110);
      blob(g, color, 0, -222, 90, 80);
      g.lineStyle(4, shade(color, 0.7));
      curve(g, -100, -150, -40, -180, 0, -160);
      curve(g, 100, -150, 40, -180, 0, -160);
      break;
    default: // 'bald'
  }
}

/** Soaked: whatever the style, it's plastered flat with strands flopped over the left eye. */
export function drawHairWet(g, style, color) {
  g.fillStyle(0xffffff, 0.8);
  for (const [x, y] of [[-95, -125], [75, -150], [120, 40], [-125, 60], [30, 150]]) g.fillEllipse(x, y, 10, 16);
  g.fillStyle(WATER, 0.9);
  for (const [x, y] of [[-140, 95], [135, 105]]) g.fillEllipse(x, y, 9, 14);

  if (style === 'bald') return;
  g.lineStyle(7, color);
  for (const s of [-1, 1]) {
    curve(g, s * 140, -95, s * 162, -50, s * 160, 5);
    curve(g, s * 148, -85, s * 168, -40, s * 168, 20);
    curve(g, s * 132, -100, s * 152, -60, s * 150, -10);
  }
  if (style !== 'combover') {
    // A flat wet cap where the hair was.
    g.fillStyle(color);
    g.fillEllipse(0, -168, 250, 46);
  }
  g.lineStyle(8, color);
  curve(g, -60, -176, -112, -120, -104, -32);
  curve(g, -30, -182, -76, -96, -64, 4);
  curve(g, 0, -184, -36, -110, -28, -36);
}
