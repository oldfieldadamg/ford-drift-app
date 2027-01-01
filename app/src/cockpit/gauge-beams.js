// The gauges of the AE86 coupe with the BEAMS engine: those of Adam's own model of it, drawn after a straight picture of the model, see docs/gauges.md. All places are in the pixels of that picture.
// The model's rev counter ends at 8 with red from 7.5; here at 9 with red from the car's own redline, 8,200 rpm.
// The model's rev counter, temperature, fuel and oil gauges had their hands beside their dials; here they sit in the middle of them. Fuel, temperature, oil and mileage do not move: the game has no such numbers.
import { around, glow, line, ring, shape, tick, words } from './gauge-paint.js';

const WIDE = 1536, HIGH = 527, WHITE = '#dcdcd8', GREY = '#8a8b88', RED = '#d8432f', FACE = '#0e0e0f', NEEDLE = '#e8a75c';
const REVS = [347, 254], SPEED = [905, 254], revsAt = (k, max = 8) => -110 + 220 * Math.min(1.02, k / max), speedAt = mph => -115 + 230 * Math.min(1.02, mph / 130);
const say = (ctx, text, x, y, size, colour = WHITE, weight = 500) => words(ctx, text, x, y, size, colour, { weight, squeeze: 1.1 });

function hand(ctx, [x, y], angle, long, tail, wide, hub) {
  const [nx, ny] = around(0, 0, angle + 90, 1), at = (r, side) => { const [a, b] = around(x, y, angle, r); return [a + nx * side, b + ny * side]; };
  const blade = [at(-tail, wide), at(long * 0.6, wide * 0.7), at(long, wide * 0.3), at(long, -wide * 0.3), at(long * 0.6, -wide * 0.7), at(-tail, -wide)];
  shape(ctx, blade.map(([a, b]) => [a + 2, b + 4]), 'rgba(0,0,0,.45)'); shape(ctx, blade, NEEDLE); line(ctx, [at(0, 0), at(long * 0.97, 0)], '#ffd09a', wide * 0.4);
  ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.beginPath(); ctx.arc(x + 2, y + 5, hub, 0, 7); ctx.fill();
  ctx.fillStyle = glow(ctx, x - hub * 0.3, y - hub * 0.5, hub * 1.5, [[0, '#46484a'], [0.55, '#232425'], [1, '#0c0c0d']]); ctx.beginPath(); ctx.arc(x, y, hub, 0, 7); ctx.fill();
}
/** A small gauge: a quarter of a ring with five marks. */
function little(ctx, x, y, r, low, high, share, hot) {
  ring(ctx, x, y, r - 1.5, r + 1.5, -53, 53, WHITE);
  for (let i = 0; i < 5; i++) tick(ctx, x, y, -53 + 26.5 * i, r - (i % 4 ? 11 : 14), r, WHITE, i % 4 ? 2.4 : 3.6);
  if (hot) ring(ctx, x, y, r - 9, r + 1.5, 38, 53, RED); else ring(ctx, x, y, r - 8, r + 1.5, -53, -40, WHITE);
  say(ctx, low, x - r * 0.96, y - r * 0.47, 15); say(ctx, high, x + r * 0.96, y - r * 0.47, 15);
  hand(ctx, [x, y], -53 + 106 * share, r * 0.82, 6, 2.4, 11);
}
/** Six figures on drums, the last one white. */
const drums = (ctx, text, x, y, step, size) => [...text].forEach((c, i, all) => {
  const last = i === all.length - 1; ctx.fillStyle = last ? '#dedfdd' : blendDark(ctx, y, size); ctx.fillRect(x + i * step - step * 0.44, y - size * 0.72, step * 0.88, size * 1.44);
  words(ctx, c, x + i * step, y, size, last ? '#141414' : WHITE, { weight: 700, squeeze: 0.9 });
});
const blendDark = (ctx, y, size) => { const g = ctx.createLinearGradient(0, y - size, 0, y + size); g.addColorStop(0, '#000'); g.addColorStop(0.5, '#1b1b1c'); g.addColorStop(1, '#000'); return g; };
const pump = (ctx, x, y, k, ink) => { const l = list => list.map(([a, b]) => [x + a * k, y + b * k]); shape(ctx, l([[-7, -8], [3, -8], [3, 8], [-7, 8]]), ink); shape(ctx, l([[-5, -6], [1, -6], [1, -1.5], [-5, -1.5]]), FACE); line(ctx, l([[3, -1], [5.6, -1], [5.6, 5], [8, 5], [8, -4], [5, -7]]), ink, 1.4 * k); };
const can = (ctx, x, y, k, ink) => { const l = list => list.map(([a, b]) => [x + a * k, y + b * k]); shape(ctx, l([[-8, -1], [4, -1], [12, -5], [12.6, -3.6], [5, 5], [-8, 5]]), ink); shape(ctx, l([[-3, -4.4], [2, -4.4], [2, -3], [0.4, -3], [0.4, -1], [-1.4, -1], [-1.4, -3], [-3, -3]]), ink); line(ctx, l([[-8, 0], [-12, -2.4]]), ink, 1.6 * k); };

const DIM = { red: '#5f1c19', amber: '#6b431c', blue: '#25367d' }; // lamps that are off can just be read, as on the model
const LAMPS = [
  (ctx, x, y) => { ctx.strokeStyle = DIM.red; ctx.lineWidth = 2.6; ctx.strokeRect(x - 14, y - 7, 28, 16); shape(ctx, [[x - 11, y - 11], [x - 5, y - 11], [x - 5, y - 7], [x - 11, y - 7]], DIM.red); shape(ctx, [[x + 5, y - 11], [x + 11, y - 11], [x + 11, y - 7], [x + 5, y - 7]], DIM.red); line(ctx, [[x - 10, y + 1], [x - 4, y + 1]], DIM.red, 2); line(ctx, [[x + 4, y + 1], [x + 10, y + 1]], DIM.red, 2); line(ctx, [[x + 7, y - 2], [x + 7, y + 4]], DIM.red, 2); },
  (ctx, x, y) => can(ctx, x, y, 1.6, DIM.red), 'BRAKE', 'CHECK/ENGINE',
  (ctx, x, y) => { ctx.beginPath(); ctx.arc(x + 4, y, 11, -Math.PI / 2, Math.PI / 2); ctx.closePath(); ctx.strokeStyle = DIM.blue; ctx.lineWidth = 3; ctx.stroke(); for (const d of [-9, -4.5, 0, 4.5, 9]) line(ctx, [[x - 17, y + d], [x - 2, y + d]], DIM.blue, 2.2); },
  'DOOR', (ctx, x, y) => { ctx.fillStyle = DIM.red; ctx.beginPath(); ctx.arc(x - 2, y - 11, 4, 0, 7); ctx.fill(); shape(ctx, [[x - 7, y - 6], [x + 2, y - 6], [x + 3, y + 5], [x + 9, y + 6], [x + 10, y + 13], [x + 6, y + 13], [x + 4, y + 9], [x - 6, y + 8]], DIM.red); },
  'O/D OFF', 'WASHER', (ctx, x, y) => pump(ctx, x, y, 1.6, DIM.amber),
];

export const beams = {
  top: 9, size: [WIDE, HIGH],
  back(ctx, now) {
    ctx.fillStyle = glow(ctx, WIDE / 2, HIGH * 0.45, WIDE * 0.6, [[0, '#131314'], [1, '#09090a']]); ctx.fillRect(0, 0, WIDE, HIGH); ctx.lineCap = 'butt'; ctx.lineJoin = 'miter';
    // Rev counter.
    for (let i = 0; i <= now.max * 10; i++) { const big = i % 10 === 0, half = i % 5 === 0, hot = i * 100 >= now.red; tick(ctx, ...REVS, revsAt(i / 10, now.max), big ? 173 : half ? 181 : 188, 205, hot ? RED : WHITE, big ? 5 : half ? 3 : 2.2); }
    ring(ctx, ...REVS, 209, 216, revsAt(now.red / 1000, now.max), 111, RED);
    for (let i = 0; i <= now.max; i++) { const [x, y] = around(...REVS, revsAt(i, now.max), 143); say(ctx, String(i), x, y, 24); }
    say(ctx, 'TWIN CAM 16 VALVE', 347, 187, 12.5); say(ctx, 'x1000 RPM', 347, 366, 17);
    // Speedometer: mph outside, km/h inside.
    for (let v = 0; v <= 130; v += 5) tick(ctx, ...SPEED, speedAt(v), v % 10 ? 203 : 191, 222, WHITE, v % 10 ? 4 : 6.5);
    for (let v = 0; v <= 130; v += 10) { const [x, y] = around(...SPEED, speedAt(v), 165); say(ctx, String(v), x, y, 21); }
    for (let v = 0; v <= 200; v += 10) tick(ctx, ...SPEED, speedAt(v / 1.609), v % 40 ? 121 : 118, 129, GREY, 2.2);
    for (let v = 0; v <= 200; v += 40) { const [x, y] = around(...SPEED, speedAt(v / 1.609), 101); say(ctx, String(v), x, y, 11.5, GREY); }
    say(ctx, 'MPH', 905, 195, 15); say(ctx, 'km/h', 905, 215, 11, GREY);
    ctx.fillStyle = '#030303'; ctx.beginPath(); ctx.roundRect(848, 322, 114, 29, 3); ctx.roundRect(869, 366, 72, 26, 3); ctx.fill();
    drums(ctx, '086421', 861, 337, 17.4, 14); drums(ctx, '3157', 881, 379, 16, 13);
    ctx.fillStyle = glow(ctx, 979, 377, 11, [[0, '#55585a'], [0.6, '#1e2021'], [1, '#0a0a0b']]); ctx.beginPath(); ctx.arc(981, 380, 9, 0, 7); ctx.fill();
    for (const s of [-1, 1]) shape(ctx, [[8, -7], [20, -7], [20, -14], [38, 0], [20, 14], [20, 7], [8, 7]].map(([a, b]) => [686 + s * a, 31 + b]), '#123d1f');
    // Water, fuel and oil.
    little(ctx, 1342, 147, 67.5, 'C', 'H', 0.46, true); little(ctx, 1342, 293, 67.5, 'E', 'F', 0.62); little(ctx, 168, 510, 60.5, 'L', 'H', 0.58);
    line(ctx, [[1343, 97], [1343, 113]], WHITE, 3); for (const d of [98, 103]) line(ctx, [[1343, d], [1349, d]], WHITE, 1.8); line(ctx, Array.from({ length: 21 }, (_, i) => [1332 + i * 1.1, 116 + Math.sin(i * 0.9) * 1.6]), WHITE, 1.6);
    pump(ctx, 1343, 246, 1, WHITE); can(ctx, 167, 475, 0.9, WHITE);
    say(ctx, 'UNLEADED FUEL ONLY', 1325, 361, 11);
    // Warning lamps.
    LAMPS.forEach((lamp, i) => {
      const x = 401 + i * 101.4, y = 498.5; ctx.beginPath(); ctx.roundRect(x - 36.5, y - 20, 73, 40, 4); ctx.fillStyle = '#070708'; ctx.fill(); ctx.strokeStyle = '#4c4f50'; ctx.lineWidth = 1.4; ctx.stroke();
      if (typeof lamp === 'function') return lamp(ctx, x, y);
      const rows = lamp.split('/E').map((t, k) => (k ? `E${t}` : t)); rows.forEach((t, k) => say(ctx, t, x, y + (k - (rows.length - 1) / 2) * 14, 11, /BRAKE|DOOR/.test(t) ? DIM.red : DIM.amber, 700));
    });
  },
  front(ctx, now) { hand(ctx, SPEED, speedAt(now.mph), 188, 56, 4.4, 26); hand(ctx, REVS, revsAt(now.rpm * now.max, now.max), 170, 56, 4.4, 26); },
};
