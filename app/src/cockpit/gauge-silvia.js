// The gauges of the Nissan Silvia S13 K's (1992) for Japan. Drawn by hand after a straight photo of a real car's, see docs/gauges.md: all places are in the pixels of that photo.
// Fuel, temperature, mileage and clock are part of the picture and do not move: the game has no such numbers.
import { around, glow, line, ring, shape, tick, words } from './gauge-paint.js';

const WIDE = 1536, HIGH = 430, LEFT = 80, TOP = 355, S = WIDE / 1128; // the panel in the photo: 1128 x 316 pixels from (80, 355)
const WHITE = '#e4e6e3', DIM = '#8f9391', FACE = '#0c0d0e', PLATE = '#121314', NEEDLE = '#e9e8dc', AMBER = '#cdb592';
const SPEED = [481, 519], REVS = [807, 518], R = 142;
/** Angles of the figures, measured: both dials start a little closer together. */
const between = (list, k) => { const i = Math.max(0, Math.min(list.length - 2, Math.floor(k))); return list[i] + (list[i + 1] - list[i]) * (k - i); };
const speedAt = kmh => (kmh < 20 ? between([-110, -104.5, -91], kmh / 10) : Math.min(116, -91 + (kmh - 20) * 1.25));
const REV = [-110, -90, -68, -45.3, -22.7, 0, 27.5, 56, 84, 110], revsAt = (k, max = 9) => Math.min(113, between(REV, k * 9 / max));

/** The wide figures with round corners: corners of their lines on a grid 2 wide and 4 high. */
const FIGURES = {
  0: [[[1, 0], [2, 0], [2, 4], [0, 4], [0, 0], [1, 0]]], 1: [[[0.5, 0.75], [0.62, 0.75], [1.3, 0], [1.3, 4]]], 2: [[[0, 1], [0, 0], [2, 0], [2, 2], [0, 2], [0, 4], [2.05, 4]]],
  3: [[[0, 0.9], [0, 0], [2, 0], [2, 2], [0.7, 2]], [[1, 2], [2, 2], [2, 4], [0, 4], [0, 3.1]]], 4: [[[1.55, 4], [1.55, 0.05]], [[1.6, 0.05], [0.05, 2.75]], [[0, 2.85], [2.15, 2.85]]], 5: [[[1.95, 0], [0.1, 0], [0.05, 1.7], [2, 1.7], [2, 4], [0, 4], [0, 3.1]]],
  6: [[[2, 0.8], [2, 0], [0, 0], [0, 4], [2, 4], [2, 1.8], [0.05, 1.8]]], 7: [[[0, 0], [2, 0], [2, 0.7], [0.9, 2.4], [0.8, 4]]], 8: [[[1, 0], [2, 0], [2, 1.9], [0, 1.9], [0, 0], [1, 0]], [[1, 1.9], [2, 1.9], [2, 4], [0, 4], [0, 1.9], [1, 1.9]]], 9: [[[1.95, 2.2], [0, 2.2], [0, 0], [2, 0], [2, 4], [0, 4], [0, 3.2]]],
};
function figures(ctx, text, x, y, high, colour, { wide = 0.86, bold = 0.19, gap = 1.42, slant = 0 } = {}) {
  const w = high * wide, step = [...text].map(c => (c === '1' ? 0.78 : 1) * w * gap), whole = step.reduce((s, v) => s + v, 0) - w * (gap - 1);
  let left = x - whole / 2; ctx.strokeStyle = colour; ctx.lineWidth = high * bold;
  [...text].forEach((c, i) => {
    const at = ([u, v]) => [left + (u / 2 - (c === '1' ? 0.2 : 0)) * w + (1 - v / 2) * slant * high, y + (v / 4 - 0.5) * high];
    for (const stroke of FIGURES[c] || []) { const p = stroke.map(at); ctx.beginPath(); ctx.moveTo(...p[0]); for (let k = 1; k < p.length - 1; k++) ctx.arcTo(...p[k], ...p[k + 1], c === '1' ? 0 : high * 0.17); ctx.lineTo(...p.at(-1)); ctx.stroke(); }
    left += step[i];
  });
}
/** A white hand with a black hub. */
function hand(ctx, [x, y], angle, long, wide, hub, tail) {
  const [nx, ny] = around(0, 0, angle + 90, 1), at = (r, side) => { const [a, b] = around(x, y, angle, r); return [a + nx * side, b + ny * side]; };
  if (tail) shape(ctx, [at(-tail, 3.2), at(0, 3.2), at(0, -3.2), at(-tail, -3.2)], '#1f2123');
  const blade = [at(hub * 0.6, wide), at(long * 0.86, wide * 0.55), at(long, wide * 0.36), at(long, -wide * 0.36), at(long * 0.86, -wide * 0.55), at(hub * 0.6, -wide)];
  shape(ctx, blade.map(([a, b]) => [a + 1.6, b + 2.6]), 'rgba(0,0,0,.5)'); shape(ctx, blade, NEEDLE);
  ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.beginPath(); ctx.arc(x + 1.4, y + 2.4, hub, 0, 7); ctx.fill();
  ctx.fillStyle = glow(ctx, x - hub * 0.3, y - hub * 0.4, hub * 1.5, [[0, '#2f3134'], [0.7, '#1e2022'], [1, '#101113']]); ctx.beginPath(); ctx.arc(x, y, hub, 0, 7); ctx.fill();
}
const field = (ctx, points, r) => { ctx.beginPath(); ctx.moveTo(...points[0]); for (let i = 1; i < points.length; i++) ctx.arcTo(...points[i], ...points[(i + 1) % points.length], r); ctx.closePath(); ctx.fillStyle = FACE; ctx.fill(); ctx.strokeStyle = '#050506'; ctx.lineWidth = 1.6; ctx.stroke(); };
const pump = (ctx, x, y, k, ink) => { const l = list => list.map(([a, b]) => [x + a * k, y + b * k]); shape(ctx, l([[-6, -7], [3, -7], [3, 7], [-6, 7]]), ink); shape(ctx, l([[-4.4, -5.2], [1.4, -5.2], [1.4, -1.2], [-4.4, -1.2]]), FACE); line(ctx, l([[3, -1], [5.4, -1], [5.4, 4.5], [8, 4.5], [8, -4], [5, -7]]), ink, 1.3 * k); };
const LAMPS = '#474b4b'; // warning lamps that are off can just be read
const small = [
  (l, d) => l([[-7, 2], [-3, 2], [-1, -2], [4, -2], [8, -4]]) || l([[-4, 2], [-4, 5], [5, 5], [6, -2]]) || d(8.4, 0.6, 1), // oil
  (l, d) => d(0, -5, 1.8) || l([[-3, 6], [-2, -1], [2, -1], [3, 6]]) || l([[-5, -4], [5, 5]]), // belt
  l => l([[-2.6, -6], [2.6, -6], [3.4, 6], [-3.4, 6], [-2.6, -6]]) || l([[-3, -1], [-7, 3]]) || l([[3, -1], [7, 3]]), // a door is open
  l => l([[-7, -4], [7, -4], [7, 5], [-7, 5], [-7, -4]]) || l([[-5, -4], [-5, -6], [-3, -6]]) || l([[3, -6], [5, -6], [5, -4]]) || l([[-4.6, 0.4], [-1.6, 0.4]]) || l([[1.8, 0.4], [4.8, 0.4]]), // battery
];

export const silvia = {
  top: 9, size: [WIDE, HIGH],
  back(ctx, now) {
    ctx.fillStyle = '#060607'; ctx.fillRect(0, 0, WIDE, HIGH);
    ctx.save(); ctx.scale(S, HIGH / 316); ctx.translate(-LEFT, -TOP); ctx.lineJoin = 'round'; ctx.lineCap = 'butt';
    ctx.fillStyle = PLATE; ctx.fillRect(LEFT, TOP, 1128, 278); ctx.fillStyle = '#08090a'; ctx.fillRect(LEFT, 633, 1128, 40); line(ctx, [[LEFT, 633], [1208, 633]], '#232527', 1.2);
    ctx.beginPath(); ctx.roundRect(591, 375, 103, 31, 4); ctx.fillStyle = '#0a0b0d'; ctx.fill(); ctx.strokeStyle = '#1b1d1f'; ctx.lineWidth = 1; ctx.stroke();
    // The two dials: round above, straight sides below.
    for (const [x, y] of [SPEED, REVS]) { ctx.beginPath(); ctx.arc(x, y, R + 5, Math.PI * 0.86, Math.PI * 0.14); ctx.lineTo(x + 116, 624); ctx.quadraticCurveTo(x + 112, 630, x + 100, 630); ctx.lineTo(x - 100, 630); ctx.quadraticCurveTo(x - 112, 630, x - 116, 624); ctx.closePath(); ctx.fillStyle = FACE; ctx.fill(); ctx.strokeStyle = '#040405'; ctx.lineWidth = 2; ctx.stroke(); }
    for (let v = 0; v <= 180; v += 2) { const big = v % 20 === 0, ten = v % 10 === 0; tick(ctx, ...SPEED, speedAt(v), big ? 127 : ten ? 131 : 129.5, R, big || ten ? WHITE : '#b9bcba', big ? 3.4 : ten ? 3.6 : 1.1); }
    [['0', 378, 557], ['20', 379, 519], ['40', 387, 473], ['60', 413, 435], ['80', 454, 410], ['100', 503, 405], ['120', 547, 428], ['140', 573, 466], ['160', 583, 508], ['180', 580, 559]].forEach(([t, x, y]) => figures(ctx, t, x, y, 12, WHITE));
    words(ctx, 'km/h', 486, 464, 15, WHITE, { weight: 600, squeeze: 1.12 });
    for (let i = 0; i <= 90; i++) { const big = i % 10 === 0, half = i % 5 === 0; tick(ctx, ...REVS, revsAt(i / 10), big ? 127 : half ? 131 : 129.5, R + 1, big || half ? WHITE : '#b9bcba', big ? 3.4 : half ? 3.6 : 1.1); }
    ring(ctx, ...REVS, 122, 128.6, revsAt(now.red / 1000, now.max) - 1, 110, '#ee7a5e');
    [[693, 557], [685, 518], [700, 475], [725, 438], [760, 410], [807, 404], [857, 418], [898, 457], [914, 505], [911, 556]].forEach(([x, y], i) => figures(ctx, String(Math.round(i * now.max / 9)), x, y, 13, WHITE));
    words(ctx, 'x1000r/min', 802, 463, 14.5, WHITE, { weight: 600, squeeze: 1.06 });
    for (const [x, y] of [[441, 518], [529, 517], [757, 516], [848, 516]]) { ctx.fillStyle = '#050506'; ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill(); ring(ctx, x, y, 4.4, 5.4, 200, 20, '#1d1f21'); }
    // Fuel on the left, water on the right.
    field(ctx, [[180, 556], [168, 556], [176, 500], [255, 432], [292, 432], [322, 500], [322, 556]], 14);
    [[30, 62, 77, 2.6], [45, 66, 82, 1.4], [62.5, 84, 100, 2.8], [81, 84, 100, 1.4], [90.6, 88, 99, 2.6]].forEach(([a, near, far, w]) => tick(ctx, 200, 531, a, near + (a < 40 ? 13 : a < 60 ? 6 : 0), far + (a < 40 ? 13 : a < 60 ? 6 : 0), WHITE, w));
    words(ctx, 'F', 267, 447, 14, WHITE, { squeeze: 1.12 }); words(ctx, '1/2', 299, 485.5, 10, WHITE, { squeeze: 1.1 }); words(ctx, 'E', 307, 534.5, 14, WHITE, { squeeze: 1.12 }); pump(ctx, 239, 497, 1.05, WHITE);
    field(ctx, [[1112, 556], [972, 556], [972, 500], [996, 432], [1040, 432], [1118, 480], [1126, 556]], 14);
    tick(ctx, 1100, 531, -90, 87, 104, WHITE, 3); [-81.5, -73.4, -64.8, -56, -47].forEach(a => tick(ctx, 1100, 531, a, 95, 102, WHITE, 1.5)); tick(ctx, 1100, 531, -45.5, 88, 105, WHITE, 2.6); tick(ctx, 1100, 531, -36, 88, 106, WHITE, 2.6);
    words(ctx, 'H', 1027, 443, 14, WHITE, { squeeze: 1.12 }); words(ctx, 'C', 987, 534.5, 14, WHITE, { squeeze: 1.12 });
    line(ctx, [[1061, 485], [1061, 497]], WHITE, 2); for (const d of [486, 490, 494]) line(ctx, [[1061, d], [1066, d]], WHITE, 1.1); for (const d of [499, 502.4]) line(ctx, Array.from({ length: 19 }, (_, i) => [1051 + i * 1.1, d + Math.sin(i * 0.95) * 1.1]), WHITE, 1);
    // Warning lamps.
    field(ctx, [[180, 573], [330, 573], [330, 616], [155, 616], [155, 573]], 8); field(ctx, [[980, 573], [1155, 573], [1155, 618], [962, 618], [962, 573]], 8);
    pump(ctx, 171, 582, 0.8, LAMPS); line(ctx, [[199, 582], [203, 579], [210, 579], [214, 582], [214, 585], [210, 588], [203, 588], [199, 585], [199, 582]], LAMPS, 1.3);
    [1018, 1057, 1095, 1133].forEach((x, i) => small[i](list => line(ctx, list.map(([a, b]) => [x + a, 581 + b]), LAMPS, 1.4), (a, b, r) => { ctx.fillStyle = LAMPS; ctx.beginPath(); ctx.arc(x + a, 581 + b, r, 0, 7); ctx.fill(); }));
    for (const x of [980, 1019, 1057, 1096, 1134]) { ctx.fillStyle = '#1a1c1d'; ctx.beginPath(); ctx.arc(x, 605, 6, 0, 7); ctx.fill(); } for (const x of [168, 205, 242, 279, 316]) { ctx.fillStyle = '#151718'; ctx.beginPath(); ctx.arc(x, 605, 5, 0, 7); ctx.fill(); }
    // Mileage, trip and clock.
    [...'054334'].forEach((c, i) => { const x = 381 + i * 16.3; ctx.fillStyle = '#060607'; ctx.fillRect(x - 7, 591, 14, 21); figures(ctx, c, x, 601.5, 11, '#d4d6d2', { wide: 0.74 }); });
    [...'022'].forEach((c, i) => { const x = 522 + i * 23; ctx.fillStyle = '#060607'; ctx.fillRect(x - 7, 591, 14, 21); figures(ctx, c, x, 601.5, 11, '#d4d6d2', { wide: 0.74 }); }); ctx.fillStyle = '#cfb894'; ctx.fillRect(583, 593, 15, 17); figures(ctx, '0', 590.5, 601.5, 11, '#2a2018', { wide: 0.7 });
    ctx.beginPath(); ctx.roundRect(710, 589, 89, 32, 6); ctx.fillStyle = AMBER; ctx.fill(); ctx.strokeStyle = '#060607'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.lineCap = 'round'; figures(ctx, '12', 737, 605, 18, '#1c1712', { wide: 0.6, bold: 0.13, slant: 0.1 }); figures(ctx, '48', 774, 605, 18, '#1c1712', { wide: 0.6, bold: 0.13, slant: 0.1 }); ctx.lineCap = 'butt'; for (const y of [600, 609]) { ctx.fillStyle = '#1c1712'; ctx.fillRect(753.5, y, 2.6, 2.6); }
    words(ctx, 'PUSH', 841, 602, 10.6, WHITE, { squeeze: 1.05 }); words(ctx, 'RESET', 844, 612, 10.6, WHITE, { squeeze: 1.05 }); words(ctx, 'H', 869, 605, 10, WHITE, { squeeze: 1.05 }); words(ctx, 'M', 904, 605, 10, WHITE, { squeeze: 1.05 }); ring(ctx, 886, 603, 12.6, 14.2, -62, 62, WHITE);
    for (const [x, y] of [[886, 606], [638, 612]]) { ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.beginPath(); ctx.arc(x + 1, y + 3, 8, 0, 7); ctx.fill(); ctx.fillStyle = glow(ctx, x - 2, y - 3, 10, [[0, '#4a4d50'], [0.6, '#1a1c1e'], [1, '#0a0b0c']]); ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill(); }
    hand(ctx, [200, 531], 62, 96, 2.8, 16); hand(ctx, [1100, 531], -66, 90, 2.8, 16); // half a tank, and warm
    ctx.restore();
  },
  front(ctx, now) {
    ctx.save(); ctx.scale(S, HIGH / 316); ctx.translate(-LEFT, -TOP);
    hand(ctx, SPEED, speedAt(now.mph * 1.609), 126, 3.6, 16, 32); hand(ctx, REVS, revsAt(now.rpm * now.max, now.max), 126, 3.6, 16, 32);
    ctx.restore();
  },
};
