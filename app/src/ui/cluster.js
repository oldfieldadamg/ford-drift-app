// The drawings of the sports car cluster (rev counter and slip angle), and where the readouts stand that move with the car.
import { tachScale } from './readouts.js';

const at = (r, deg) => [r * Math.cos(deg * Math.PI / 180), r * Math.sin(deg * Math.PI / 180)].map(v => v.toFixed(1));
const arc = (r, a, b) => `M${at(r, a)}A${r} ${r} 0 ${+(b - a > 180)} 1 ${at(r, b)}`;
const line = (d, width, colour, more = '') => `<path d="${d}" stroke-width="${width.toFixed(1)}" stroke="${colour}" ${more}/>`;
const tick = (from, to, deg, width, colour) => line(`M${at(from, deg)}L${at(to, deg)}`, width, colour);

/**
 * The rev counter: { box, svg, max }. The path with data-live is drawn as far as the engine turns.
 * red: the redline. size: the radius of the round one with its numbers, or half the width of the flat one for phones (flat: true).
 */
export function dial(red, size, flat) {
  const { max, marks } = tachScale(red), step = marks[1], R = flat ? size * 1.56 : size, [A, B] = flat ? [230.1, 309.9] : [150, 345], to = v => A + (B - A) * v / max;
  const wide = flat ? 4 : R * 0.05;
  let svg = line(arc(R, A, B), wide, 'rgba(255,255,255,.35)') + line(arc(R, to(red), B), wide, '#ff4a4a') + line(arc(R, A, B), wide * 1.4, '#4ab4ff', 'pathLength="1" data-live');
  for (let v = 0; v <= max; v += flat ? step : step / 4) {
    const whole = v % step === 0, colour = v >= red ? '#ff7a7a' : '#fff';
    if (flat ? v && v < max : true) svg += tick(R - (flat ? 3 : R * 0.04), R - (flat ? 8 : R * (whole ? 0.14 : 0.1)), to(v), whole ? 1.7 : 1, colour);
    if (whole && !flat) { const [x, y] = at(R * 0.75, to(v)); svg += `<text x="${x}" y="${y}" fill="${colour}">${v / 1000}</text>`; }
  }
  return { max, svg, box: flat ? [-size - 4, -R - 4, size * 2 + 8, R * 0.234 + 8] : [-R - 4, -R - 4, R * 2 + 8, R * 1.72] };
}

export const MOST = 60; // degrees at the end of the slip angle's scale
/** The slip angle: a ring on the ground behind the car, seen from above and behind. The path with data-live is drawn as far as the car slides. */
export function slide() {
  const flat = d => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${x},${(y * 0.62).toFixed(1)}`), ring = (a, b) => flat(`M${Array.from({ length: 25 }, (_, i) => at(100, a + (b - a) * i / 24)).join('L')}`);
  let svg = line(ring(165, 15), 4, 'rgba(255,255,255,.5)') + line(ring(165, 15), 7, '#ffb21f', 'pathLength="1" data-live');
  for (let v = 0; v <= MOST; v += 5) svg += line(flat(`M${at(101, 165 - 150 * v / MOST)}L${at(v % 30 ? 108 : 113, 165 - 150 * v / MOST)}`), 2, '#fff');
  return { svg, box: [-114, 12, 228, 62] };
}

/**
 * The free place nearest to `wish`: { x, y }, or undefined if the screen is full. size: { width, height }. area, taken: rectangles { left, top, right, bottom }.
 */
export function nearestSpot({ width, height }, area, taken, wish, step = 8) {
  const free = (x, y) => x >= area.left && y >= area.top && x + width <= area.right && y + height <= area.bottom && !taken.some(t => x < t.right + 3 && x + width > t.left - 3 && y < t.bottom + 3 && y + height > t.top - 3);
  const hold = (v, a, b) => Math.max(a, Math.min(b, v)), x0 = hold(wish.x, area.left, area.right - width), y0 = hold(wish.y, area.top, area.bottom - height);
  if (free(x0, y0)) return { x: x0, y: y0 };
  let best, least = Infinity;
  for (let x = x0 - Math.floor((x0 - area.left) / step) * step; x + width <= area.right; x += step) {
    for (let y = y0 - Math.floor((y0 - area.top) / step) * step; y + height <= area.bottom; y += step) {
      const far = (x - x0) ** 2 + (y - y0) ** 2;
      if (far < least && free(x, y)) { least = far; best = { x, y }; }
    }
  }
  return best;
}
