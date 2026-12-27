// Draws the twigs of our own trees, for regions.js: a bunch of leaves, a tuft of needles, a bough of a conifer. Each on a canvas of its own, light in front and dark behind, so that a flat card has depth.
import { mulberry } from '../../app/src/physics/util.js';

const SIZE = 768, css = (c, k = 1) => `rgb(${c.map(v => Math.round(Math.min(1, Math.max(0, v * k)) * 255)).join()})`;
const mix = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f);
/** Outlines of leaves, 1 long from 0 to 1 along x, half of it as [x, y]. */
const OUTLINE = {
  egg: [[0, 0], [0.12, 0.16], [0.35, 0.27], [0.6, 0.25], [0.82, 0.14], [1, 0]],
  lance: [[0, 0], [0.2, 0.07], [0.45, 0.1], [0.75, 0.06], [1, 0]],
  oak: [[0, 0], [0.12, 0.08], [0.2, 0.17], [0.27, 0.1], [0.38, 0.25], [0.47, 0.14], [0.6, 0.3], [0.7, 0.17], [0.83, 0.2], [0.92, 0.09], [1, 0]],
  maple: [[0, 0], [0.05, 0.2], [0.1, 0.42], [0.28, 0.3], [0.42, 0.55], [0.5, 0.24], [0.66, 0.26], [0.74, 0.12], [1, 0]],
  star: [[0, 0], [0.06, 0.45], [0.27, 0.2], [0.52, 0.5], [0.52, 0.15], [1, 0]],
  heart: [[0, 0], [-0.04, 0.2], [0.12, 0.38], [0.4, 0.36], [0.7, 0.18], [1, 0]],
  round: [[0, 0], [0.1, 0.24], [0.35, 0.4], [0.7, 0.36], [0.93, 0.18], [1, 0]],
};
function canvas() { const c = document.createElement('canvas'); c.width = c.height = SIZE; return [c, c.getContext('2d')]; }

/**
 * A round bunch with a ragged edge. leaf: name of the outline, long: length of a leaf as a share of the picture, many: how many, tone: [behind, in front], bark: the twigs. also: { every, tone, leaf, long }: some of them are flowers, berries or young leaves. down: leaves hang instead of facing outwards.
 */
export function leaves({ seed = 1, leaf, long, many, tone, bark = [0.3, 0.24, 0.18], also, down = 0, spread = 0.46, narrow = 1 }) {
  const rnd = mulberry(seed), [c, g] = canvas(), M = SIZE / 2;
  g.lineCap = 'round';
  for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283 + rnd() * 0.5, r = SIZE * spread * (0.55 + 0.3 * rnd()); g.strokeStyle = css(bark, 0.7 + 0.3 * rnd()); g.lineWidth = 5; g.beginPath(); g.moveTo(M, M); g.quadraticCurveTo(M + Math.cos(a + 0.3) * r * 0.5, M + Math.sin(a + 0.3) * r * 0.5, M + Math.cos(a) * r, M + Math.sin(a) * r); g.stroke(); }
  const lumps = Array.from({ length: 11 }, (_, k) => { const a = k * 2.4, r = Math.sqrt(k / 11) * 0.36; return [Math.cos(a) * r, Math.sin(a) * r, 0.1 + 0.07 * rnd()]; });
  for (let k = 0; k < many; k++) {
    const front = k / many, [lx, ly, lr] = lumps[Math.floor(rnd() * lumps.length)], b = rnd() * 6.283, q = Math.sqrt(rnd()) * lr * 1.25, x = (lx + Math.cos(b) * q) * spread / 0.46, y = (ly + Math.sin(b) * q) * spread / 0.46, extra = also && k % also.every === 0 && front > (also.from ?? 0.3), kind = extra && also.leaf || leaf, l = (extra && also.long || long) * SIZE * (0.7 + 0.5 * rnd());
    const a = down ? Math.PI / 2 + (rnd() - 0.5) * 1.5 / down : Math.atan2(y, x) + (rnd() - 0.5) * 2.4, lit = 0.86 + 0.26 * rnd() - 0.16 * (y - ly) / 0.17, colour = extra ? also.tone : mix(tone[0], tone[1], front ** 1.3 * (0.75 + 0.25 * rnd())), flat = narrow * (0.55 + 0.45 * rnd());
    g.save(); g.translate(M + x * SIZE, M + y * SIZE); g.rotate(a); g.scale(l, l * flat);
    const half = OUTLINE[kind];
    for (const s of [1, -1]) { g.fillStyle = css(colour, lit * (s > 0 ? 1 : 0.86)); g.beginPath(); g.moveTo(0, 0); for (const [u, v] of half) g.lineTo(u, v * s); g.lineTo(0, 0); g.fill(); }
    g.restore();
  }
  return c;
}

/** Tufts of long needles at the ends of twigs, as pines have. long: needles, tufts: how many. */
export function needles({ seed = 1, long, tufts, tone, bark = [0.4, 0.28, 0.2], thick = 4, each = 62, open = 2.6, spread = 0.36 }) {
  const rnd = mulberry(seed), [c, g] = canvas(), M = SIZE / 2, ends = Array.from({ length: tufts }, (_, k) => { const a = k * 2.4 + rnd() * 0.4, r = Math.sqrt((k + 0.4) / tufts) * spread * SIZE; return [M + Math.cos(a) * r, M + Math.sin(a) * r, a]; });
  g.lineCap = 'round';
  for (const [x, y] of ends) { g.strokeStyle = css(bark, 0.8); g.lineWidth = 7; g.beginPath(); g.moveTo(M, M); g.quadraticCurveTo((M + x) / 2, (M + y) / 2 + 20, x, y); g.stroke(); }
  for (let pass = 0; pass < 2; pass++) for (const [x, y, way] of ends) for (let k = 0; k < each / 2; k++) {
    const a = way + (rnd() - 0.5) * 2 * open, l = long * SIZE * (0.65 + 0.4 * rnd()), up = -Math.sin(a) * 0.12, f = pass * 0.5 + 0.5 * rnd(); g.strokeStyle = css(mix(tone[0], tone[1], f), 1.04 + up + 0.15 * rnd()); g.lineWidth = thick * (0.7 + 0.5 * rnd());
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.55, y + Math.sin(a) * l * 0.55 - l * 0.05, x + Math.cos(a) * l, y + Math.sin(a) * l + l * 0.07); g.stroke();
  }
  return c;
}

/** A bough from the foot of the picture to its top. side: angle of the twigs, needle: their length, twigs: pairs of them, full: how wide it stays towards the tip, tassel: twigs curve upwards. */
export function bough({ seed = 1, tone, bark = [0.36, 0.26, 0.19], needle = 0.03, twigs = 17, side = 0.95, thick = 4.5, full = 0.75, tassel = 0, dense = 1 }) {
  const rnd = mulberry(seed), [c, g] = canvas(), M = SIZE / 2; g.lineCap = 'round';
  const shoot = (x, y, a, l, f) => { // one twig with needles to both sides
    const n = Math.max(4, Math.round(l / 9 * dense)); let px = x, py = y, way = a;
    for (let k = 0; k <= n; k++) {
      const t = k / n, size = needle * SIZE * (1 - 0.45 * t) * (0.8 + 0.4 * rnd());
      for (const s of [-1, 1]) { const b = way + s * (0.75 + 0.35 * rnd()), light = mix(tone[0], tone[1], Math.min(1, f * 0.55 + 0.45 * t + 0.15 * rnd())); g.strokeStyle = css(light, 1 + 0.24 * rnd()); g.lineWidth = thick; g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(b) * size, py + Math.sin(b) * size); g.stroke(); }
      way += tassel * 0.09 * (way > -Math.PI / 2 ? -1 : 1); px += Math.cos(way) * l / n; py += Math.sin(way) * l / n;
    }
  };
  g.strokeStyle = css(bark, 0.8); g.lineWidth = 10; g.beginPath(); g.moveTo(M, SIZE); g.lineTo(M, SIZE * 0.25); g.stroke();
  for (let pass = 0; pass < 2; pass++) for (let k = 0; k < twigs; k++) { // from the tip to the foot, then once more on top
    const t = 1 - (k + 0.5 * pass) / twigs, y = SIZE * (0.97 - 0.88 * t), l = SIZE * 0.47 * (1 - t ** (1 / (1.02 - full)) * 0.8) * Math.min(1, 0.55 + t * 1.6) * (0.78 + 0.3 * rnd()) * (pass ? 0.72 : 1);
    for (const s of [-1, 1]) { const a = -Math.PI / 2 + s * (side + (rnd() - 0.5) * 0.3) * (1 - 0.35 * t); shoot(M, y, a, l, pass * 0.6 + 0.4 * rnd()); if (l > SIZE * 0.2) for (const q of [0.35, 0.62]) shoot(M + Math.cos(a) * l * q, y + Math.sin(a) * l * q, a - s * 0.75, l * 0.36, pass * 0.7 + 0.3 * rnd()); }
  }
  shoot(M, SIZE * 0.14, -Math.PI / 2, SIZE * 0.11, 1);
  return c;
}
