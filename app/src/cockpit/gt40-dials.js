// The six round instruments of the Ford GT40, after photos of the Gulf cars (docs/gt40.md): Smiths, Stewart-Warner and CAV, each with its own numbers and spacing.
// Also drawn onto the car's picture by tools/gt40/picture.mjs. Only the rev counter shows what the driving model knows; the others follow the engine's revs and time as a warm engine's would.
import { around, line, ring, shape, tick, words } from './gauge-paint.js';

export const SIZE = [800, 320], size = SIZE, top = 8; // the rev counter on the left, the five small ones in two rows beside it
const WHITE = '#eceae2', RED = '#e8341c', BLACK = '#0b0c0d', DIM = '#b9b7ae', TAU = Math.PI * 2;
/** Degrees from straight up at each number: these scales have no even steps. */
const at = (table, v) => { let i = 1; while (i < table.length - 1 && v > table[i][0]) i++; const [a, b] = [table[i - 1], table[i]]; return a[1] + (b[1] - a[1]) * Math.max(-0.02, Math.min(1.03, (v - a[0]) / (b[0] - a[0]))); };
const REVS = [[1, -139], [8, 99]], OIL = [[40, -168], [60, -136], [80, -98], [100, -57], [120, -8], [130, 36], [140, 86]], WATER = [[30, -160], [50, -128], [70, -84], [90, -26], [100, 16], [110, 66], [120, 124]];
const FUEL = [[0, -150], [5, -112], [10, -76], [15, -38], [20, 0], [25, 48], [30, 104]], AMPS = [[-60, -66], [60, 66]], PRESSURE = [[0, -135], [100, 135]];

function disc(c, x, y, r) {
  const g = c.createRadialGradient(x, y - r * 0.2, r * 0.1, x, y, r);
  g.addColorStop(0, '#17181a'); g.addColorStop(1, BLACK);
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
}
/** What shines through the glass's edge: the light rim behind the face. */
const rim = (c, x, y, r) => { ring(c, x, y, r * 0.955, r, 0, 360, '#4b473e'); ring(c, x, y, r * 0.975, r, 200, 340, '#8d8778'); };
const number = (c, x, y, r, table, v, text, size) => words(c, text ?? String(v), ...around(x, y, at(table, v), r), size, WHITE, { weight: 700, squeeze: 0.72 });

function revs(c, x, y, r) {
  disc(c, x, y, r);
  ring(c, x, y, r * 0.66, r * 0.675, 0, 360, '#26282b');
  const [a, b] = [at(REVS, 6.2), at(REVS, 7)];
  shape(c, [around(x, y, a, r * 0.16), around(x, y, a, r * 0.5), around(x, y, a - 2, r * 0.52), around(x, y, a - 2, r * 0.95), ...[0, 0.25, 0.5, 0.75, 1].map(t => around(x, y, a + (b - a) * t, r * 0.95)), around(x, y, b, r * 0.56), around(x, y, b - 5, r * 0.5), around(x, y, b - 5, r * 0.3), around(x, y, b, r * 0.16)], RED);
  for (let v = 10; v <= 80; v++) {
    const big = v % 10 === 0, half = v % 5 === 0;
    if (big) { const [px, py] = around(x, y, at(REVS, v / 10), r * 0.9); c.save(); c.translate(px, py); c.rotate(at(REVS, v / 10) * Math.PI / 180); c.fillStyle = WHITE; c.fillRect(-r * 0.02, -r * 0.05, r * 0.04, r * 0.1); c.restore(); }
    else if (v > 50 || half) tick(c, x, y, at(REVS, v / 10), r * (half ? 0.86 : 0.89), r * 0.95, WHITE, r * 0.014);
  }
  for (let v = 10; v <= 80; v += 10) number(c, x, y, r * 0.74, REVS, v / 10, String(v), r * 0.155);
  words(c, 'SMITHS', x - r * 0.08, y - r * 0.4, r * 0.065, WHITE, { weight: 700 });
  words(c, 'RPM', x, y + r * 0.35, r * 0.17, WHITE, { weight: 700, squeeze: 0.75 });
  words(c, 'X 100', x, y + r * 0.49, r * 0.095, WHITE, { weight: 700 });
  words(c, '8 CYL', x, y + r * 0.58, r * 0.06, DIM);
  words(c, 'NEGATIVE EARTH', x, y + r * 0.655, r * 0.045, DIM);
  rim(c, x, y, r);
}
/** Smiths' temperature gauges. hot: where the red on the edge begins. */
function heat(c, x, y, r, table, name, hot, whole) {
  disc(c, x, y, r);
  const [a, b] = [table[0][0], table.at(-1)[0]];
  for (let v = a; v <= b; v += 10) { const big = table.some(q => q[0] === v); tick(c, x, y, at(table, v), r * (big ? 0.8 : 0.84), r * 0.92, WHITE, r * (big ? 0.045 : 0.025)); }
  for (const [v] of table) number(c, x, y, r * 0.62, table, v, undefined, r * 0.21);
  words(c, name, x, y - r * 0.27, r * 0.15, WHITE, { weight: 700 });
  words(c, '°C', x + r * 0.22, y + r * 0.2, r * 0.15, WHITE);
  words(c, 'SMITHS', x, y + r * 0.66, r * 0.09, WHITE, { weight: 700 });
  words(c, 'MADE IN G.B.', x, y + r * 0.77, r * 0.055, DIM);
  rim(c, x, y, r);
  ring(c, x, y, r * (whole ? 0.9 : 0.93), r, at(table, hot), whole ? 112 : at(table, b), RED);
}
function fuel(c, x, y, r) {
  disc(c, x, y, r);
  for (let v = 0; v <= 30; v++) tick(c, x, y, at(FUEL, v), r * (v % 5 ? 0.83 : 0.76), r * 0.91, WHITE, r * (v % 5 ? 0.022 : 0.045));
  for (const [v] of FUEL) if (v !== 5) number(c, x, y, r * 0.6, FUEL, v, undefined, r * 0.22);
  words(c, 'FUEL', x - r * 0.1, y - r * 0.24, r * 0.14, WHITE, { weight: 700 });
  words(c, 'PRESSURE', x + r * 0.05, y + r * 0.27, r * 0.14, WHITE, { weight: 700 });
  words(c, 'S·W', x, y + r * 0.62, r * 0.12, WHITE, { weight: 800 });
  rim(c, x, y, r);
}
function amps(c, x, y, r) {
  disc(c, x, y, r);
  const py = y + r * 0.1;
  c.save(); c.beginPath(); c.arc(x, y, r * 0.93, 0, TAU); c.clip();
  shape(c, [[x - r * 0.12, y + r * 0.28], [x + r * 0.3, y + r * 0.22], [x + r * 0.62, y + r], [x + r * 0.02, y + r]], '#c9bc96'); // the window onto the works
  for (let i = 0; i < 7; i++) line(c, [[x - r * 0.06 + i * r * 0.012, y + r * (0.36 + i * 0.045)], [x + r * 0.3 + i * r * 0.008, y + r * (0.3 + i * 0.045)]], i % 2 ? '#8a3f16' : '#d9793a', r * 0.045);
  c.restore();
  ring(c, x, py, r * 0.63, r * 0.645, -66, 66, WHITE);
  for (let v = -60; v <= 60; v += 5) tick(c, x, py, at(AMPS, v), r * (v % 20 ? 0.56 : 0.5), r * 0.64, WHITE, r * 0.026);
  for (let v = -60; v <= 60; v += 20) number(c, x, py, r * 0.75, AMPS, v, String(Math.abs(v)), r * 0.16);
  words(c, 'AMPERES', x, y - r * 0.82, r * 0.075, WHITE);
  c.strokeStyle = WHITE; c.lineWidth = r * 0.02; c.beginPath(); c.ellipse(x, y - r * 0.12, r * 0.24, r * 0.11, 0, 0, TAU); c.stroke();
  words(c, 'C.A.V', x, y - r * 0.12, r * 0.13, WHITE, { weight: 700 });
  words(c, 'MADE IN', x - r * 0.42, y + r * 0.1, r * 0.075, WHITE); words(c, 'ENGLAND', x + r * 0.42, y + r * 0.1, r * 0.075, WHITE);
  for (const s of [-1, 1]) { c.fillStyle = '#c4c2ba'; c.beginPath(); c.arc(x + s * r * 0.62, y + r * 0.42, r * 0.06, 0, TAU); c.fill(); }
  rim(c, x, y, r);
}
function pressure(c, x, y, r) {
  disc(c, x, y, r);
  for (let v = 0; v <= 100; v += 5) tick(c, x, y, at(PRESSURE, v), r * (v % 20 ? 0.84 : 0.77), r * 0.92, WHITE, r * (v % 20 ? 0.025 : 0.045));
  for (let v = 0; v <= 100; v += 20) number(c, x, y, r * 0.6, PRESSURE, v, undefined, r * 0.2);
  words(c, 'OIL', x, y - r * 0.27, r * 0.15, WHITE, { weight: 700 });
  words(c, 'LB/IN²', x, y + r * 0.3, r * 0.12, WHITE);
  words(c, 'SMITHS', x, y + r * 0.68, r * 0.09, WHITE, { weight: 700 });
  rim(c, x, y, r);
}
/** tail: how far it reaches behind the middle. cap: the radius of what covers the middle, of metal on the rev counter. */
function needle(c, x, y, r, angle, { long = 0.8, tail = 0.12, wide = 0.05, cap = 0.12, metal = false } = {}) {
  const [u, v] = [Math.sin(angle * Math.PI / 180), -Math.cos(angle * Math.PI / 180)], p = (f, s) => [x + (u * f - v * s) * r, y + (v * f + u * s) * r];
  shape(c, [p(-tail, -wide * 0.8), p(long, -wide * 0.3), p(long, wide * 0.3), p(-tail, wide * 0.8)], '#fbfaf4');
  const g = c.createRadialGradient(x - r * cap * 0.4, y - r * cap * 0.4, 0, x, y, r * cap);
  for (const [t, k] of metal ? [[0, '#ffffff'], [0.45, '#8f949a'], [0.6, '#d5d9dc'], [1, '#4a4e53']] : [[0, '#3a3c40'], [1, '#101113']]) g.addColorStop(t, k);
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r * cap, 0, TAU); c.fill();
  if (metal) { c.fillStyle = '#1c1e21'; c.beginPath(); c.arc(x, y, r * cap * 0.36, 0, TAU); c.fill(); }
}

/** Where each is on the picture: [middle x, middle y, radius]. */
export const DIALS = { revs: [160, 160, 158], amps: [400, 80, 78], fuel: [560, 80, 78], oil: [720, 80, 78], water: [400, 240, 78], pressure: [560, 240, 78] };
export function back(c) {
  c.fillStyle = BLACK; c.fillRect(0, 0, ...SIZE);
  revs(c, ...DIALS.revs); amps(c, ...DIALS.amps); fuel(c, ...DIALS.fuel); pressure(c, ...DIALS.pressure);
  heat(c, ...DIALS.oil, OIL, 'OIL', 118, true);
  heat(c, ...DIALS.water, WATER, 'WATER', 98);
}
/** now: from reading() in gauges.js. still: the engine is off. */
export function front(c, now, still) {
  const k = now.rpm * now.max;
  needle(c, ...DIALS.revs, at(REVS, Math.max(1, still ? 1 : k)), { long: 0.84, tail: 0, wide: 0.022, cap: 0.13, metal: true });
  needle(c, ...DIALS.amps.with(1, DIALS.amps[1] + 8), at(AMPS, still ? 0 : Math.min(14, k * 5 - 4)), { long: 0.62, tail: 0.1, wide: 0.02, cap: 0.05 });
  needle(c, ...DIALS.fuel, at(FUEL, still ? 0 : 6.2 - k * 0.15), { long: 0.62, tail: 0.3, wide: 0.055, cap: 0.15 });
  needle(c, ...DIALS.oil, at(OIL, still ? 40 : 88), { long: 0.72, wide: 0.025, cap: 0.1 });
  needle(c, ...DIALS.water, at(WATER, still ? 30 : 82), { long: 0.72, wide: 0.025, cap: 0.1 });
  needle(c, ...DIALS.pressure, at(PRESSURE, still ? 0 : Math.min(72, 22 + k * 17)), { long: 0.72, wide: 0.03, cap: 0.11 });
}
