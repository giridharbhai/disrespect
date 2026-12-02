import Phaser from 'phaser';

// Small drawing helpers shared by the avatar files.

export const OUTLINE = 0x2b2b35;
export const LINE = 5;

/** Darken (f < 1) or lighten (f > 1) a 0xRRGGBB colour. */
export function shade(hex, f) {
  const c = (v) => Math.max(0, Math.min(255, Math.round(v * f)));
  return (c((hex >> 16) & 255) << 16) | (c((hex >> 8) & 255) << 8) | c(hex & 255);
}

/** Stroke a smooth curve from (x0,y0) to (x1,y1) bending toward (cx,cy). */
export function curve(g, x0, y0, cx, cy, x1, y1) {
  const V = Phaser.Math.Vector2;
  const pts = new Phaser.Curves.QuadraticBezier(new V(x0, y0), new V(cx, cy), new V(x1, y1)).getPoints(24);
  g.strokePoints(pts);
}

/** Filled, outlined ellipse. */
export function blob(g, color, x, y, w, h) {
  g.fillStyle(color);
  g.fillEllipse(x, y, w, h);
  g.lineStyle(LINE, OUTLINE);
  g.strokeEllipse(x, y, w, h);
}

/** Filled, outlined rounded rectangle. */
export function box(g, color, x, y, w, h, r) {
  g.fillStyle(color);
  g.fillRoundedRect(x, y, w, h, r);
  g.lineStyle(LINE, OUTLINE);
  g.strokeRoundedRect(x, y, w, h, r);
}

/** Filled, outlined polygon from [{x,y}, ...]. */
export function poly(g, color, pts, line = LINE - 1) {
  g.fillStyle(color);
  g.fillPoints(pts, true);
  g.lineStyle(line, OUTLINE);
  g.strokePoints(pts, true);
}

/** Corners of a w x h rectangle centred on (cx, cy), turned by angle (radians). */
export function rotRect(cx, cy, w, h, angle) {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [
    [-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2],
  ].map(([x, y]) => ({ x: cx + x * c - y * s, y: cy + x * s + y * c }));
}

/** Points of a 5-pointed star. */
export function starPoints(cx, cy, outer, inner) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? inner : outer;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
  }
  return pts;
}
