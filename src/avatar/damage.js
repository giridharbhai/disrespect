import { LINE, shade, blob, poly, rotRect } from './draw.js';

const BRUISE = 0x7b3fa0;
const PLASTER = 0xf3cf98;
const BANDAGE = 0xfdfdf6;

/**
 * When each piece of damage appears: after `at` hits (out of 10).
 * Edit freely to change the order. Names match the layers drawn below.
 */
export const DAMAGE_SCHEDULE = [
  { at: 1, show: ['bruiseCheek'] },
  { at: 2, show: ['tieCrooked'] },
  { at: 3, show: ['plasterCheek'] },
  { at: 4, show: ['bump1'] },
  { at: 5, show: ['untucked'] },
  { at: 6, show: ['blackEye'] },
  { at: 7, show: ['headBandage'] },
  { at: 8, show: ['torn'] },
  { at: 9, show: ['bump2', 'plasterChin'] },
];

function plaster(g, cx, cy, angle, w = 74, h = 24) {
  poly(g, PLASTER, rotRect(cx, cy, w, h, angle), 3);
  g.fillStyle(shade(PLASTER, 0.8));
  for (const d of [-1, 0, 1]) {
    const x = cx + Math.cos(angle) * d * 9;
    const y = cy + Math.sin(angle) * d * 9;
    g.fillCircle(x, y, 2.5);
  }
}

function bump(g, skin, x, y, w, h) {
  blob(g, skin, x, y, w, h);
  g.fillStyle(0xe2626f, 0.35);
  g.fillEllipse(x, y + 4, w * 0.6, h * 0.5);
  g.fillStyle(0xffffff, 0.5);
  g.fillEllipse(x - w * 0.15, y - h * 0.2, w * 0.3, h * 0.2);
}

/** Damage on the head, in head coordinates. All hidden to start with. */
export function drawHeadDamage(scene, look) {
  const { skin } = look;
  const layers = {};
  const make = (name, draw) => {
    const g = scene.add.graphics();
    draw(g);
    g.setVisible(false);
    layers[name] = g;
  };

  make('bruiseCheek', (g) => {
    g.fillStyle(BRUISE, 0.35);
    g.fillEllipse(98, 58, 64, 44);
    g.fillStyle(BRUISE, 0.35);
    g.fillEllipse(100, 60, 38, 26);
  });
  make('plasterCheek', (g) => {
    plaster(g, -108, 68, 0.6);
    plaster(g, -108, 68, -0.6);
  });
  make('blackEye', (g) => {
    g.lineStyle(14, BRUISE, 0.55);
    g.strokeCircle(65, -15, 48);
  });
  make('bump1', (g) => bump(g, skin, 42, -190, 76, 54));
  make('bump2', (g) => bump(g, skin, -48, -184, 58, 42));
  make('headBandage', (g) => {
    poly(g, BANDAGE, [
      { x: -122, y: -152 }, { x: 0, y: -160 }, { x: 122, y: -152 },
      { x: 130, y: -122 }, { x: 0, y: -128 }, { x: -130, y: -122 },
    ]);
    // Knot tails sticking out on the right
    poly(g, BANDAGE, [{ x: 124, y: -140 }, { x: 175, y: -165 }, { x: 168, y: -140 }]);
    poly(g, BANDAGE, [{ x: 124, y: -134 }, { x: 172, y: -112 }, { x: 160, y: -132 }]);
    g.lineStyle(2, 0xd9d9cf);
    g.lineBetween(-100, -140, 100, -140);
  });
  make('plasterChin', (g) => plaster(g, 82, 146, -0.55)); // on the jaw, clear of the open mouth

  return layers;
}

/** Damage on the clothes, in upper-body coordinates. All hidden to start with. */
export function drawBodyDamage(scene, look) {
  const { shirt, skin, bodyWidth: bw } = look;
  const layers = {};

  // Shirt flap hanging out over the belt on one side.
  let g = scene.add.graphics();
  poly(g, shirt, [
    { x: 28, y: -46 }, { x: bw / 2 - 4, y: -46 }, { x: bw / 2 - 6, y: 12 },
    { x: bw / 2 - 30, y: 4 }, { x: 70, y: 16 }, { x: 46, y: 6 }, { x: 30, y: 12 },
  ], LINE - 1);
  g.setVisible(false);
  layers.untucked = g;

  // Rips in the shirt showing skin.
  g = scene.add.graphics();
  const rip = (cx, cy, s) =>
    poly(g, skin, [
      { x: cx - 22 * s, y: cy - 8 * s }, { x: cx - 8 * s, y: cy - 18 * s }, { x: cx + 4 * s, y: cy - 6 * s },
      { x: cx + 20 * s, y: cy - 14 * s }, { x: cx + 18 * s, y: cy + 10 * s }, { x: cx + 2 * s, y: cy + 4 * s },
      { x: cx - 12 * s, y: cy + 16 * s },
    ], 3);
  // Kept clear of the name tag (which covers the middle of the chest).
  rip(-bw / 2 + 34, -212, 0.9);
  rip(-bw / 2 + 40, -58, 1);
  g.setVisible(false);
  layers.torn = g;

  return layers;
}

