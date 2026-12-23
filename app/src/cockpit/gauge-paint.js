// Small drawing helpers for the gauge faces: words, rings, needles, the row of gears. ctx: a canvas's 2D context. Angles in degrees from straight up, clockwise.
const RAD = Math.PI / 180;

/** squeeze: how narrow the letters are; Ford's own are narrower than the system's. */
export function words(ctx, text, x, y, size, colour, { weight = 600, align = 'center', squeeze = 0.86, slant = 0 } = {}) {
  ctx.save();
  ctx.transform(squeeze, 0, -slant, 1, x, y);
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = colour;
  ctx.fillText(text, 0, size * 0.05);
  ctx.restore();
}

/** The place at distance r from the middle (x, y). */
export const around = (x, y, angle, r) => [x + Math.sin(angle * RAD) * r, y - Math.cos(angle * RAD) * r];

export function line(ctx, points, colour, width, close) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.beginPath();
  points.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p)));
  if (close) ctx.closePath();
  ctx.stroke();
}
export function shape(ctx, points, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  points.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p)));
  ctx.closePath();
  ctx.fill();
}
/** Part of a ring between the distances near and far. */
export function ring(ctx, x, y, near, far, from, to, colour) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = far - near;
  ctx.beginPath();
  ctx.arc(x, y, (near + far) / 2, (from - 90) * RAD, (to - 90) * RAD);
  ctx.stroke();
}
export const tick = (ctx, x, y, angle, near, far, colour, width) => line(ctx, [around(x, y, angle, near), around(x, y, angle, far)], colour, width);
export function box(ctx, x, y, w, h, colour, width, fill) {
  if (fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }
  if (width) { ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.strokeRect(x, y, w, h); }
}
/** Colours over a distance: stops is a list of [share, colour]. */
export function blend(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  return g;
}
/** From the middle (x, y) outwards. */
export function glow(ctx, x, y, r, stops) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  return g;
}

/** The letters of the gear lever. gear: from reading(): 'R', 'N' or a number, which is D. frame: a box around the chosen one, instead of a larger letter. */
export function lever(ctx, x, y, size, gear, { letters = 'PRNDM', gap = size * 1.25, plain = '#c9ced6', chosen = '#ff8a1f', frame = false } = {}) {
  const now = letters.includes(gear) ? gear : 'D';
  [...letters].forEach((l, i) => {
    const at = x + i * gap;
    words(ctx, l, at, l === now && !frame ? y - size * 0.12 : y, l === now && !frame ? size * 1.4 : size, l === now ? chosen : plain);
    if (l === now && frame) box(ctx, at - size * 0.48, y - size * 0.62, size * 0.96, size * 1.24, chosen, 2.5);
  });
}

/** Square figures with cut corners, as on the Ford GT's screen: strokes on a grid 2 wide and 4 high. */
const CUT = {
  0: [[[0.45, 0], [1.55, 0], [2, 0.45], [2, 3.55], [1.55, 4], [0.45, 4], [0, 3.55], [0, 0.45], [0.45, 0], [1, 0]]],
  1: [[[0.3, 0], [1.1, 0], [1.1, 4]], [[0.2, 4], [2, 4]]],
  2: [[[0, 0.8], [0, 0.45], [0.45, 0], [1.55, 0], [2, 0.45], [2, 1.55], [1.55, 2], [0.45, 2], [0, 2.45], [0, 4], [2, 4]]],
  3: [[[0, 0.8], [0, 0.45], [0.45, 0], [1.55, 0], [2, 0.45], [2, 1.55], [1.6, 2], [2, 2.45], [2, 3.55], [1.55, 4], [0.45, 4], [0, 3.55], [0, 3.2]], [[0.6, 2], [1.6, 2]]],
  4: [[[1.5, 4], [1.5, 0], [0, 2.7], [0, 3], [2.1, 3]]],
  5: [[[2, 0], [0, 0], [0, 1.7], [1.55, 1.7], [2, 2.15], [2, 3.55], [1.55, 4], [0.45, 4], [0, 3.55], [0, 3.2]]],
  6: [[[2, 0.8], [2, 0.45], [1.55, 0], [0.45, 0], [0, 0.45], [0, 3.55], [0.45, 4], [1.55, 4], [2, 3.55], [2, 2.25], [1.55, 1.8], [0, 1.8]]],
  7: [[[0, 0], [2, 0], [2, 0.6], [0.9, 2.4], [0.9, 4]]],
  8: [[[0.45, 1.9], [0, 1.5], [0, 0.45], [0.45, 0], [1.55, 0], [2, 0.45], [2, 1.5], [1.55, 1.9], [0.45, 1.9], [0, 2.35], [0, 3.55], [0.45, 4], [1.55, 4], [2, 3.55], [2, 2.35], [1.55, 1.9]]],
  9: [[[0, 3.2], [0, 3.55], [0.45, 4], [1.55, 4], [2, 3.55], [2, 0.45], [1.55, 0], [0.45, 0], [0, 0.45], [0, 1.75], [0.45, 2.2], [2, 2.2]]],
  N: [[[0, 4], [0, 0], [2, 4], [2, 0]]],
  R: [[[0, 4], [0, 0], [1.55, 0], [2, 0.45], [2, 1.75], [1.55, 2.2], [0, 2.2]], [[1.1, 2.2], [2, 4]]],
};
/** Writes them from the left (align 0), around the middle (0.5) or up to x (1); y is the middle. wide: compared with the height. */
export function square(ctx, text, x, y, height, colour, { align = 0.5, wide = 0.62, bold = 0.15 } = {}) {
  const w = height * wide, pitch = w * 1.42, left = x - align * (pitch * text.length - (pitch - w));
  ctx.lineJoin = 'miter';
  [...text].forEach((c, i) => { for (const stroke of CUT[c] || []) line(ctx, stroke.map(([u, v]) => [left + i * pitch + u / 2 * w, y + (v / 4 - 0.5) * height]), colour, height * bold); });
}
