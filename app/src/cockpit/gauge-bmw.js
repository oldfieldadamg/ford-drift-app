// The gauges of the BMW 525i (E34, 1990) for the American market. Drawn by hand after a straight photo of a real car's, see docs/gauges.md: all places are in the pixels of that photo.
// Fuel, temperature and mileage are part of the picture and do not move: the game has no such numbers.
import { around, box, glow, line, ring, shape, tick, words } from './gauge-paint.js';

const WIDE = 1280, HIGH = 648, LEFT = 40, TOP = 120, S = WIDE / 960; // the panel in the photo: 960 x 486 pixels from (40, 120)
const WHITE = '#e9ebe8', DIM = '#b9bcba', RED = '#e8451f', FACE = '#0d0e0f', PLATE = '#17181a', AMBER = '#ff8b2e', DARK = '#08090a';
const narrow = { weight: 700, squeeze: 0.76 }, small = { weight: 700, squeeze: 0.82 };
const SPEED = [355, 361], REVS = [681, 361], R = 141;
const speedAt = mph => Math.max(-137, Math.min(131, -149 + mph * 1.865)), revsAt = (k, max = 7) => -110 + k * 31.45 * 7 / max; // measured: 80 mph stands straight up, 20 mph are 37 degrees

const disc = (ctx, [x, y], r, colour = FACE) => { ctx.fillStyle = colour; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ring(ctx, x, y, r - 1, r + 0.6, 0, 360, '#050506'); };
const pane = (ctx, x, y, w, h, r = 4) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = DARK; ctx.fill(); ctx.strokeStyle = '#26282a'; ctx.lineWidth = 1.2; ctx.stroke(); };
/** A white hand with a black hub. */
function hand(ctx, [x, y], angle, long, tail, wide, hub) {
  const [nx, ny] = around(0, 0, angle + 90, 1), at = (r, side) => { const [a, b] = around(x, y, angle, r); return [a + nx * side, b + ny * side]; }, blade = [at(-tail, wide), at(long, wide * 0.72), at(long, -wide * 0.72), at(-tail, -wide)];
  shape(ctx, blade.map(([a, b]) => [a + 2, b + 3]), 'rgba(0,0,0,.45)');
  ctx.fillStyle = glow(ctx, x - hub * 0.3, y - hub * 0.4, hub * 1.4, [[0, '#33363a'], [0.6, '#1b1d1f'], [1, '#0c0d0e']]); ctx.beginPath(); ctx.arc(x, y, hub, 0, 7); ctx.fill();
  shape(ctx, blade, '#f0f1ee'); line(ctx, [at(-tail, wide * 0.55), at(long, wide * 0.4)], 'rgba(120,124,122,.55)', wide * 0.35);
}
function pump(ctx, x, y) {
  ctx.fillStyle = WHITE; ctx.fillRect(x - 6, y - 7, 9, 14); ctx.fillStyle = FACE; ctx.fillRect(x - 4.4, y - 5.2, 5.8, 4);
  line(ctx, [[x + 3, y - 1], [x + 5.4, y - 1], [x + 5.4, y + 4.5], [x + 8, y + 4.5], [x + 8, y - 4], [x + 5, y - 7]], WHITE, 1.3);
}
function thermometer(ctx, x, y) {
  line(ctx, [[x, y - 9], [x, y + 1]], WHITE, 2.2); for (const d of [-7.5, -4.5]) line(ctx, [[x, y + d], [x + 4, y + d]], WHITE, 1.2);
  ctx.fillStyle = WHITE; ctx.beginPath(); ctx.arc(x, y + 1.6, 2.4, 0, 7); ctx.fill();
  const wave = Array.from({ length: 21 }, (_, i) => [x - 9 + i * 0.9, y + 6.4 + Math.sin(i * 0.94) * 1.5]); line(ctx, wave, WHITE, 1.3); for (const s of [-1, 1]) line(ctx, [[x + s * 9, y + 2.4], [x + s * 4.4, y + 2.4]], WHITE, 1.2);
}
/** Figures of straight bars, as on the car's display. */
const BARS = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abfgcd' };
function display(ctx, text, right, y, h, colour) {
  const w = h * 0.52, pitch = w * 1.36, put = (c, x) => { const P = { a: [[0, 0], [1, 0]], b: [[1, 0], [1, 0.5]], c: [[1, 0.5], [1, 1]], d: [[0, 1], [1, 1]], e: [[0, 0.5], [0, 1]], f: [[0, 0], [0, 0.5]], g: [[0, 0.5], [1, 0.5]] }; for (const k of BARS[c]) line(ctx, P[k].map(([u, v]) => [x + u * w + (1 - v) * 1.4, y - h / 2 + v * h]), colour, h * 0.13); };
  let x = right - w;
  for (const c of [...text].reverse()) { if (c === '.') { ctx.fillStyle = colour; ctx.fillRect(x + w + 1, y + h / 2 - 1.4, 1.9, 1.9); continue; } put(c, x); x -= pitch; }
}

export const bmw = {
  top: 7, size: [WIDE, HIGH],
  back(ctx, now) {
    ctx.fillStyle = '#070708'; ctx.fillRect(0, 0, WIDE, HIGH);
    ctx.save(); ctx.scale(S, HIGH / 486); ctx.translate(-LEFT, -TOP);
    // The grey plate in the shape of an arch.
    ctx.beginPath(); ctx.moveTo(58, 588); ctx.quadraticCurveTo(38, 480, 78, 372); ctx.quadraticCurveTo(140, 214, 280, 168); ctx.quadraticCurveTo(518, 118, 756, 168); ctx.quadraticCurveTo(896, 214, 960, 372); ctx.quadraticCurveTo(1000, 480, 980, 588); ctx.closePath();
    ctx.fillStyle = glow(ctx, 518, 380, 520, [[0, '#1d1f21'], [0.7, PLATE], [1, '#0e0f10']]); ctx.fill();
    for (const [x, y, w, h] of [[460, 213, 112, 32], [494, 259, 47, 28], [494, 430, 49, 27], [461, 473, 113, 30]]) pane(ctx, x, y, w, h);
    ctx.fillStyle = '#8b8063'; ctx.beginPath(); ctx.arc(517, 415, 5.6, 0, 7); ctx.fill(); ring(ctx, 517, 415, 5.4, 7, 0, 360, '#3a3a36');
    words(ctx, 'VDO', 517, 514, 11, '#54585a', { weight: 700, squeeze: 1.25 });
    // Speed: miles outside, kilometres inside.
    disc(ctx, SPEED, R + 3);
    for (let v = 10; v <= 150; v += 5) { const ten = v % 10 === 0; tick(ctx, ...SPEED, -149 + v * 1.865, v % 20 === 0 || v === 10 || v === 150 ? 118 : ten ? 121 : 126, R - 2, WHITE, v % 20 === 0 || v === 10 || v === 150 ? 4 : ten ? 2.4 : 1.4); }
    [['20', 263, 398], ['40', 257, 336], ['60', 291, 283], ['80', 355, 257], ['100', 413, 281], ['120', 455, 334], ['140', 449, 398]].forEach(([t, x, y]) => words(ctx, t, x, y, 25, WHITE, narrow));
    [['20', 298, 404], ['40', 287, 377], ['60', 286, 349], ['80', 297, 323], ['100', 315, 303], ['120', 344, 292], ['140', 372, 292], ['160', 402, 306], ['180', 418, 329], ['200', 425, 356], ['220', 423, 381], ['240', 411, 407]].forEach(([t, x, y]) => words(ctx, t, x, y, 12, DIM, small));
    for (let k = 20; k <= 240; k += 10) tick(ctx, ...SPEED, -149 + k / 1.609 * 1.865, 80, k % 20 ? 84 : 88, DIM, 1.3);
    words(ctx, 'km/h', 357, 432, 9, WHITE, small); words(ctx, 'MPH', 358, 453, 15, WHITE, small); words(ctx, 'ELECTRONIC', 358, 467, 8.6, WHITE, { weight: 700, squeeze: 0.95 });
    // Engine speed, and under it how far a gallon goes.
    disc(ctx, REVS, R + 3);
    ring(ctx, ...REVS, 120, 137, revsAt(now.red / 1000 - 0.2, now.max), revsAt(now.max, now.max) - 1, RED);
    for (let i = 0; i <= now.max * 2; i++) tick(ctx, ...REVS, revsAt(i / 2, now.max), i % 2 ? 122 : 116, R - 2, WHITE, i % 2 ? 1.6 : 4.2);
    for (let v = 0; v <= now.max; v++) words(ctx, String(v), ...around(...REVS, revsAt(v, now.max), 105), 25, WHITE, narrow);
    words(ctx, '1/min', 680, 296, 12.5, WHITE, small); words(ctx, 'x 1000', 680, 310, 12.5, WHITE, small);
    line(ctx, [[562, 439], [578, 446], [606, 428], ...Array.from({ length: 13 }, (_, i) => around(...REVS, 222 - i * 7, 86)), [754, 424], [782, 442], [799, 436]], '#54585b', 1.6);
    for (const a of [-139, -133.5]) tick(ctx, ...REVS, a, 113, R - 2, WHITE, 9);
    [[-150, 3], [-160, 3], [-168, 2], [-181, 3], [-201, 3.4], [-222, 5]].forEach(([a, w]) => tick(ctx, ...REVS, a, 116, R - 2, WHITE, w));
    [['40', 622, 454], ['25', 641, 461], ['20', 657, 465], ['15', 676, 467], ['10', 718, 456], ['8', 748, 438]].forEach(([t, x, y]) => words(ctx, t, x, y, 14.5, WHITE, narrow)); words(ctx, 'MPG', 675, 451, 8.4, WHITE, small);
    // Fuel and coolant.
    disc(ctx, [138, 441], 67); disc(ctx, [899, 440], 67);
    [-52, -26, 0, 26, 52].forEach((a, i) => { tick(ctx, 138, 473, a, 50, i === 0 ? 60 : 62, i === 0 ? RED : WHITE, i === 0 ? 5 : i % 2 ? 1.6 : 3); });
    words(ctx, 'R', 94, 417, 12, WHITE, small); words(ctx, 'F', 183, 417, 12, WHITE, small); words(ctx, '1/2', 141, 397, 12, WHITE, small);
    pump(ctx, 143, 433); words(ctx, 'UNLEADED GASOLINE', 144, 450, 10.6, WHITE, { weight: 700, squeeze: 0.72 }); words(ctx, 'ONLY', 143, 494, 10, WHITE, { weight: 700, squeeze: 0.78 });
    ring(ctx, 899, 472, 57, 70, -45, -29, '#2f7fc0'); ring(ctx, 899, 472, 57, 70, 25, 41, '#d2452c'); for (const a of [-17, -2, 12]) tick(ctx, 899, 472, a, 58, 68, WHITE, 1.8);
    thermometer(ctx, 896, 436);
    // The strip below: display, service interval, warning lamps. Lamps that are off can just be read.
    pane(ctx, 84, 534, 163, 32, 3); pane(ctx, 279, 526, 88, 45, 3); pane(ctx, 373, 526, 291, 45, 3); pane(ctx, 673, 526, 95, 45, 3); pane(ctx, 775, 520, 196, 52, 3);
    ctx.fillStyle = '#2a0f04'; ctx.fillRect(281, 528, 84, 41);
    display(ctx, '178670', 363, 536.5, 11, AMBER); display(ctx, '525.0', 363, 558, 11, AMBER); words(ctx, 'miles', 295, 550, 10, AMBER, small);
    for (let i = 0; i < 5; i++) box(ctx, 452 + i * 17.4, 555, 16, 12, '#3f3d12', 1.2); ctx.fillStyle = '#2b2710'; ctx.fillRect(540, 556, 15, 11); ctx.fillStyle = '#2e0f0a'; ctx.fillRect(558, 556, 17, 11);
    words(ctx, 'INSPECTION', 625, 561, 12, '#3a2210', small); words(ctx, 'OIL SERVICE', 412, 561, 11, '#2c1a0d', small);
    for (const [a, b, x, w] of [['PARK', 'BRAKE', 810, 36], ['ANTI', 'LOCK', 891, 32], ['SRS', '', 933, 34]]) { ctx.fillStyle = '#170706'; ctx.fillRect(x - w / 2, 533, w, 29); words(ctx, a, x, b ? 541 : 548, b ? 12 : 13, '#4a1a14', small); if (b) words(ctx, b, x, 554, 12, '#4a1a14', small); }
    hand(ctx, [138, 473], 12, 58, 22, 3.2, 15); hand(ctx, [899, 472], -3, 60, 22, 3.2, 15); // two thirds of a tank, and warm
    ctx.restore();
  },
  front(ctx, now) {
    ctx.save(); ctx.scale(S, HIGH / 486); ctx.translate(-LEFT, -TOP);
    hand(ctx, SPEED, speedAt(now.mph), 122, 34, 4, 23); hand(ctx, REVS, revsAt(now.rpm * now.max, now.max), 124, 36, 4, 23);
    ctx.restore();
  },
};
