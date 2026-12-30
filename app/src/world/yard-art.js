// The Burn Yard's pictures, painted when the track is opened: graffiti, lettering and banners on one sheet (its places: build/yard-atlas.js), and the rubber, cracks and tar on the ground on a second one that lies over the asphalt.
// All words and shapes are our own, only the kind of picture on each container follows the photos (docs/burn-yard.md).
import { BufferAttribute, BufferGeometry, CanvasTexture, LinearMipmapLinearFilter, Mesh, MeshBasicMaterial, ShaderMaterial, SRGBColorSpace, Texture, UniformsLib, UniformsUtils } from 'three';
import { mulberry } from '../physics/util.js';
import { ART, SHEET } from './build/yard-atlas.js';
import { toGeometry } from './objects.js';

const M = 10.17, FONT = '"Arial Black","Segoe UI",Arial,sans-serif';
// Letters as strokes in a field of 4 by 6, y down; graffiti is drawn along them with a broad pen.
const LETTERS = {
  A: [[[0, 6], [1.6, 0], [2.6, 0], [4, 6]], [[0.8, 3.9], [3.4, 3.7]]], B: [[[0.3, 6], [0, 0], [3, 0.2], [3.4, 1.8], [1.6, 2.9], [3.8, 3.7], [3.5, 5.9], [0.3, 6]]], C: [[[3.9, 1.2], [2.8, 0], [0.6, 0.5], [0, 3.2], [0.8, 5.8], [3.2, 6], [4, 4.7]]], D: [[[0.2, 6], [0, 0], [2.7, 0.3], [4, 2.8], [3, 5.6], [0.2, 6]]],
  E: [[[4, 0], [0.4, 0.2], [0, 6], [4, 5.7]], [[0.3, 3], [3.2, 2.7]]], F: [[[4, 0], [0.4, 0.3], [0, 6.2]], [[0.3, 3.1], [3.2, 2.7]]], G: [[[3.9, 1.2], [2.7, 0], [0.5, 0.6], [0, 3.4], [1, 5.9], [3.7, 5.7], [3.9, 3.4], [2.3, 3.4]]], H: [[[0.2, 0], [0, 6]], [[3.8, 0], [4, 6]], [[0.2, 3.3], [3.8, 2.8]]],
  I: [[[1.6, 0], [1.4, 6]], [[0.4, 0.2], [2.8, 0]], [[0.3, 6], [2.7, 5.8]]], K: [[[0.3, 0], [0, 6]], [[3.8, 0], [0.4, 3.4], [4, 6.2]]], L: [[[0.4, 0], [0, 5.8], [4, 5.6]]], M: [[[0, 6], [0.4, 0], [2, 3.4], [3.8, 0], [4.2, 6]]], N: [[[0, 6], [0.3, 0], [3.6, 6], [4, 0]]], O: [[[2.2, 0], [0.4, 1], [0, 4], [1.6, 6], [3.6, 5], [4, 2], [2.2, 0]]],
  P: [[[0, 6.3], [0.3, 0], [3.4, 0.4], [3.9, 2.3], [0.5, 3.6]]], Q: [[[2.2, 0], [0.4, 1], [0, 4], [1.6, 6], [3.6, 5], [4, 2], [2.2, 0]], [[2.4, 4], [4.4, 6.5]]], R: [[[0, 6], [0.3, 0], [3.4, 0.4], [3.6, 2.2], [0.6, 3.3], [4.2, 6.2]]], S: [[[3.9, 0.9], [2.4, 0], [0.4, 0.9], [0.8, 2.6], [3.4, 3.4], [3.8, 5], [2, 6], [0, 5.2]]], T: [[[0, 0.3], [4.2, 0]], [[2.1, 0.2], [1.8, 6.2]]],
  U: [[[0.2, 0], [0, 4.6], [1.6, 6], [3.6, 5], [4, 0]]], V: [[[0, 0], [1.8, 6], [4, 0]]], W: [[[0, 0], [0.8, 6], [2.2, 2.6], [3.4, 6], [4.4, 0]]], X: [[[0, 0], [4, 6]], [[4, 0], [0, 6]]], Y: [[[0, 0], [1.9, 3], [4, 0]], [[1.9, 3], [1.7, 6.2]]], Z: [[[0.2, 0.2], [4, 0], [0, 6], [4.2, 5.8]]],
};

function blank(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.lineJoin = 'miter'; g.miterLimit = 3; return [c, g]; }
function texture(c, on = 8) { const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = on; t.minFilter = LinearMipmapLinearFilter; return t; }

/** One piece of graffiti in the field x, y, w, h: shade behind, outline, colour, light on its edges, arrows, drips. */
function piece(g, word, x, y, w, h, rnd, { fill, edge, deep, glow, light = '#fff', fat = 1 }) {
  const n = word.length, step = w / (n + 0.25), k = [step / 4.1, h / 6.4], broad = Math.min(step * 0.33, h * 0.22) * fat, all = [];
  [...word].forEach((c, i) => { const lean = (rnd() - 0.5) * 0.6, up = (rnd() - 0.5) * h * 0.12, big = 0.98 + rnd() * 0.2; for (const s of LETTERS[c] || []) all.push(s.map(([a, b]) => [x + step * (i + 0.12) + (a * big + lean * (b - 3) * 0.32) * k[0], y + up + b * big * k[1]])); });
  for (let i = 0; i < n; i++) { const s = all[Math.floor(rnd() * all.length)], [a, b] = s.slice(-2), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; if (rnd() < 0.55) all.push([[b[0], b[1]], [b[0] + d[0] * broad * 1.3 + d[1] * broad, b[1] + d[1] * broad * 1.3 - d[0] * broad], [b[0] + d[0] * broad * 2.4, b[1] + d[1] * broad * 1.4]]); } // bars that shoot out of the letters
  const draw = (wide, style, dx = 0, dy = 0, dash) => { g.lineWidth = wide; g.strokeStyle = style; g.setLineDash(dash || []); for (const s of all) { g.beginPath(); s.forEach(([a, b], i) => (i ? g.lineTo(a + dx, b + dy) : g.moveTo(a + dx, b + dy))); g.stroke(); } g.setLineDash([]); };
  g.save(); g.lineCap = 'square';
  if (glow) { g.shadowColor = glow; g.shadowBlur = broad * 0.9; draw(broad * 1.7, glow); g.shadowBlur = 0; }
  for (let i = 12; i > 0; i--) draw(broad * 1.24, deep, -i * broad * 0.05, i * broad * 0.055); // depth, down to the left
  draw(broad * 1.42, edge); const shade = g.createLinearGradient(0, y, 0, y + h); fill.forEach((c, i) => shade.addColorStop(i / (fill.length - 1), c)); draw(broad, shade);
  g.globalAlpha = 0.5; draw(broad * 0.34, fill.at(-1), broad * 0.1, broad * 0.14); g.globalAlpha = 0.85; draw(Math.max(1.5, broad * 0.07), light, -broad * 0.3, -broad * 0.32); g.globalAlpha = 1; // a darker heart, light on the upper left edge
  g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 0.28; for (const s of all) for (let i = 0; i < 3; i++) { const [a, b] = s[Math.floor(rnd() * s.length)]; g.fillStyle = i ? edge : light; g.beginPath(); g.arc(a + (rnd() - 0.5) * broad, b + (rnd() - 0.5) * broad, broad * (0.06 + rnd() * 0.12), 0, 7); g.fill(); }
  g.globalAlpha = 0.7; g.lineCap = 'round'; for (let i = 0; i < n * 2; i++) { const s = all[Math.floor(rnd() * all.length)], [a, b] = s[Math.floor(rnd() * s.length)], l = h * (0.06 + rnd() * 0.22); g.strokeStyle = rnd() < 0.5 ? edge : fill[0]; g.lineWidth = 1.5 + rnd() * 2; g.beginPath(); g.moveTo(a, b + broad * 0.5); g.lineTo(a, b + broad * 0.5 + l); g.stroke(); } // paint that ran down
  g.restore();
}
const spray = (g, x, y, r, c, a) => { const s = g.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, c); s.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a; g.fillStyle = s; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; };
function tag(g, word, x, y, w, h, c, wide, rnd) { const step = w / word.length; g.strokeStyle = c; g.lineWidth = wide; g.lineCap = g.lineJoin = 'round'; [...word].forEach((l, i) => { for (const s of LETTERS[l] || []) { g.beginPath(); s.forEach(([a, b], k) => { const p = [x + step * (i + a / 4.6), y + b / 6.4 * h + (rnd() - 0.5) * h * 0.06]; k ? g.lineTo(...p) : g.moveTo(...p); }); g.stroke(); } }); g.lineJoin = 'miter'; }

function paintSheet() {
  const [c, g] = blank(...SHEET), rnd = mulberry(1987), field = (name, f) => { const [x, y, w, h] = ART[name]; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); f(w, h); g.restore(); };
  g.fillStyle = '#17181b'; g.fillRect(0, 0, ...SHEET);
  // the wall nearest the gate: red letters on blue, with spots of light
  field('red', (w, h) => {
    g.fillStyle = '#0d1a3a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) spray(g, rnd() * w, rnd() * h, 60 + rnd() * 150, ['#1d4fa8', '#0f2f78', '#2b77cf', '#071026'][i % 4], 0.35 + rnd() * 0.3);
    for (let i = 0; i < 300; i++) { const r = rnd() ** 3 * 9 + 1.5; spray(g, rnd() * w, rnd() * h, r * 3, '#9fd0ff', 0.6); g.fillStyle = '#e8f4ff'; g.beginPath(); g.arc(rnd() * w, rnd() * h, r * 0.5, 0, 7); g.fill(); }
    const look = { fill: ['#d3324a', '#a3122a', '#4c0716'], edge: '#e8909c', deep: '#1a0409', glow: '#0a0e1f', light: '#ffc4cb' }; piece(g, 'SIDEWAYS', 34, 74, 1010, 250, rnd, look); piece(g, 'SMOKE', 1150, 66, 830, 262, rnd, look); tag(g, 'EST', 1064, 40, 70, 50, '#cfe3ff', 5, rnd);
  });
  field('teal', (w, h) => {
    g.fillStyle = '#0c2b33'; g.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) spray(g, rnd() * w, rnd() * h, 70 + rnd() * 160, ['#0f6f73', '#18a09a', '#123a52', '#0b1c24'][i % 4], 0.5);
    for (let i = 0; i < 46; i++) { const x = rnd() * w, y = rnd() < 0.5 ? rnd() * 70 : h - rnd() * 70, r = 24 + rnd() * 62; g.fillStyle = ['#1fb3a6', '#127c80', '#0c4a55', '#3fd6c1'][i % 4]; g.strokeStyle = '#071318'; g.lineWidth = 6; g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * 1.047 + rnd() * 0.5, q = r * (k % 2 ? 0.55 : 1.15); g.lineTo(x + Math.cos(a) * q * 1.5, y + Math.sin(a) * q); } g.closePath(); g.fill(); g.stroke(); }
    piece(g, 'TORQUE', 60, 74, 880, 250, rnd, { fill: ['#b7a2ff', '#6f4fd0', '#2f1c72'], edge: '#e9fbf0', deep: '#120a2c', glow: '#0a1512', light: '#fff', fat: 1.05 }); piece(g, 'DRIFT', 1200, 70, 700, 252, rnd, { fill: ['#fbeffa', '#dcb7e6', '#9a78c0'], edge: '#1a1030', deep: '#4c2d78', glow: '#e6fffb', light: '#fff', fat: 1.12 });
    piece(g, 'GO', 985, 120, 170, 130, rnd, { fill: ['#e2ff8a', '#8fc93a', '#3f7a1c'], edge: '#0b1f0d', deep: '#0b1f0d', light: '#f8ffe0' });
  });
  field('violet', (w, h) => {
    g.fillStyle = '#241c3c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 80; i++) spray(g, rnd() * w, rnd() * h, 60 + rnd() * 170, ['#5a3fa0', '#8a63cf', '#1c1530', '#2e6d86'][i % 4], 0.5);
    for (let i = 0; i < 60; i++) { g.fillStyle = ['#a58be6', '#6a4bb8', '#3a2a66', '#cbb8f5'][i % 4]; g.globalAlpha = 0.8; g.beginPath(); g.arc(rnd() * w, h - rnd() * 60, 14 + rnd() * 34, 0, 7); g.fill(); } g.globalAlpha = 1;
    piece(g, 'SEND', 60, 70, 700, 256, rnd, { fill: ['#e7dcff', '#a487e2', '#5a3da2'], edge: '#140d26', deep: '#0f0a1c', glow: '#bfa6ff', light: '#fff', fat: 1.15 }); piece(g, 'BURNOUT', 850, 78, 1120, 244, rnd, { fill: ['#9ff0e2', '#4aa5c0', '#4b3a9a'], edge: '#f6f0ff', deep: '#150c2e', glow: '#1a1030', light: '#fff' });
  });
  field('tags', (w, h) => { g.fillStyle = '#1b1c20'; g.fillRect(0, 0, w, h); for (let i = 0; i < 14; i++) spray(g, rnd() * w, rnd() * h, 120, '#2a2c33', 0.6); g.globalAlpha = 0.75; piece(g, 'LOOSE', 60, 70, 560, 250, rnd, { fill: ['#1d1f26', '#1d1f26', '#1d1f26'], edge: '#7d86a6', deep: '#1b1c20', light: '#99a2c4', fat: 1.2 }); g.globalAlpha = 0.8; tag(g, 'KICK', 700, 210, 190, 84, '#6d7590', 6, rnd); tag(g, 'NOLIFT', 740, 60, 250, 60, '#a9aebb', 4, rnd); tag(g, 'RPM', 650, 320, 120, 46, '#7a3b45', 5, rnd); g.globalAlpha = 1; });
  // the badge of the speedway: two wings and a shield, white on black
  field('badge', (w, h) => {
    g.fillStyle = '#17181b'; g.fillRect(0, 0, w, h); const x = w / 2, y = h / 2, white = '#e4e6ea';
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const l = 390 - i * 30 - (i > 4 ? 40 : 0), t = y - 96 + i * 27; g.fillStyle = i % 2 ? '#c4c8d0' : white; g.beginPath(); g.moveTo(x + s * 60, t); g.lineTo(x + s * l, t - 26 + i * 3); g.lineTo(x + s * (l - 34), t + 21); g.lineTo(x + s * 60, t + 23); g.fill(); }
    g.fillStyle = '#17181b'; g.strokeStyle = white; g.lineWidth = 12; g.beginPath(); g.moveTo(x - 250, y - 58); g.lineTo(x + 250, y - 58); g.lineTo(x + 286, y); g.lineTo(x + 250, y + 58); g.lineTo(x - 250, y + 58); g.lineTo(x - 286, y); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = white; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 92px ${FONT}`; g.fillText('BURN YARD', x, y + 5, 480); g.fillStyle = '#17181b'; g.fillRect(x - 150, y + 70, 300, 46); g.strokeRect(x - 150, y + 70, 300, 46); g.fillStyle = white; g.font = `900 34px ${FONT}`; g.fillText('SPEEDWAY', x, y + 95, 270);
    g.beginPath(); for (let k = 0; k < 10; k++) { const a = k * 0.6283 - 1.5708, r = k % 2 ? 14 : 34; g.lineTo(x + Math.cos(a) * r, y - 96 + Math.sin(a) * r); } g.fill();
  });
  field('name', (w, h) => { // white stencil letters near the gate's end
    g.fillStyle = '#1a1b1e'; g.fillRect(0, 0, w, h); for (let i = 0; i < 24; i++) spray(g, rnd() * w, rnd() * h, 160, i % 2 ? '#24262b' : '#141518', 0.5);
    g.fillStyle = '#e6e7e8'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.font = `900 150px "Arial Narrow",Impact,${FONT}`; g.save(); g.translate(236, 142); g.scale(0.72, 1); g.fillText('BURN YARD', 0, 4); const l = g.measureText('BURN YARD').width; g.restore(); const r = 236 + l * 0.72;
    g.fillRect(196, 66, 16, 146); g.fillRect(196, 66, 40, 16); g.fillRect(196, 196, 40, 16); g.fillRect(r + 22, 66, 16, 146); g.fillRect(r - 2, 66, 40, 16); g.fillRect(r - 2, 196, 40, 16);
    g.fillStyle = '#1a1b1e'; for (let k = 0; k < 9; k++) g.fillRect(236 + (k + 0.47) * l * 0.72 / 9, 74, 5, 132); // the bridges of the stencil
  });
  const plate = (name, back, ink, ...words) => field(name, (w, h) => { g.fillStyle = back; g.fillRect(0, 0, w, h); g.fillStyle = g.strokeStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; words.forEach((t, i) => { g.font = `900 ${words.length > 1 ? (i ? 34 : 54) : 78}px ${FONT}`; g.fillText(t, w / 2, words.length > 1 ? h * (i ? 0.75 : 0.36) : h * 0.53, w - 34); }); });
  plate('ad1', '#d6d4cd', '#a3231f', 'YARD CAST', 'BARRIERS TO GO'); plate('ad2', '#d6d4cd', '#23262b', 'TIRES IN', 'SMOKE OUT'); plate('ad3', '#d6d4cd', '#a3231f', 'NO LIFT', 'NO BRAKES'); plate('ad4', '#d6d4cd', '#1f4a86', 'SEND IT', 'SAFELY');
  plate('ban1', '#b3211d', '#fff', 'BURN YARD'); plate('ban2', '#f1efe8', '#b3211d', 'SIDEWAYS CLUB'); plate('ban3', '#17191d', '#f0f0ee', 'TIRE SMOKE'); plate('ban4', '#1c4f9c', '#fff', 'OPEN SATURDAY');
  field('start', (w, h) => { g.fillStyle = '#202125'; g.fillRect(0, 0, w, h); g.fillStyle = '#d9dadb'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 104px ${FONT}`; g.fillText('START', w / 2, h / 2 + 6, w - 36); g.strokeStyle = '#202125'; g.lineWidth = 5; for (let i = 0; i < 26; i++) { const x = rnd() * w, y = rnd() * h; g.globalAlpha = 0.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 20 + rnd() * 50, y + (rnd() - 0.5) * 16); g.stroke(); } g.globalAlpha = 1; });
  // weather: rust and dust runs down from the ribs
  g.globalAlpha = 0.1; for (let i = 0; i < 900; i++) { const x = rnd() * 2048, y = Math.floor(rnd() * 5) * 404 + rnd() * 60, l = 60 + rnd() * 320; g.fillStyle = i % 3 ? '#0b0b0c' : '#8a7a66'; g.fillRect(x, y, 1 + rnd() * 5, Math.min(l, 404 - y % 404)); } g.globalAlpha = 1;
  return c;
}

/** Rubber laid in circles, cracks, tar. Everything is black and see-through, so that the light on the asphalt and its shade stay. world: { area, outline, lap, rings } in units. */
function paintGround({ area: [x0, z0, x1, z1], outline, lap, rings, cracks, seams }, small) {
  const W = small ? 1024 : 2048, k = W / (x1 - x0), [c, g] = blank(W, Math.round((z1 - z0) * k)), rnd = mulberry(4711), m = M * k, p = ([x, z]) => [(x - x0) * k, (z - z0) * k], ink = a => `rgba(5,5,6,${a})`;
  const path = l => { g.beginPath(); l.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); };
  // a film of rubber, thin toward its rim
  g.save(); g.filter = `blur(${(m * 1.1).toFixed(1)}px)`; path(outline.map(p)); g.closePath(); g.fillStyle = ink(0.2); g.fill(); g.restore();
  // where cars go round and round it is thicker
  g.lineCap = 'round'; g.lineJoin = 'round'; const way = lap.map(p), at = i => way[((Math.round(i) % way.length) + way.length) % way.length], out = i => { const a = at(i - 1), b = at(i + 1), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; };
  /** One tyre's trace: it swells and fades along its way, its edges a little darker than its middle. */
  const trace = (l, wide, dark) => { const n = l.length; for (let i = 1; i < n; i++) { const f = i / n, a = dark * Math.min(1, Math.sin(Math.PI * f) * 2.2) * (0.75 + 0.25 * Math.sin(i * 0.7)); if (a < 0.012) continue; g.lineCap = 'butt'; g.strokeStyle = ink(a); g.lineWidth = wide; g.beginPath(); g.moveTo(...l[i - 1]); g.lineTo(l[i][0] + (l[i][0] - l[i - 1][0]) * 0.06, l[i][1] + (l[i][1] - l[i - 1][1]) * 0.06); g.stroke(); g.lineWidth = wide * 0.16; g.strokeStyle = ink(a * 0.7); const d = [l[i][1] - l[i - 1][1], l[i - 1][0] - l[i][0]], q = Math.hypot(...d) || 1; for (const s of [-0.42, 0.42]) { const o = [d[0] / q * wide * s, d[1] / q * wide * s]; g.beginPath(); g.moveTo(l[i - 1][0] + o[0], l[i - 1][1] + o[1]); g.lineTo(l[i][0] + o[0], l[i][1] + o[1]); g.stroke(); } } };
  const sweep = (i0, long, off, drift, dark) => { for (const t of [0, 1.5]) { const l = [], n = Math.ceil(long); for (let i = 0; i <= n; i++) { const f = i / n, [a, b] = out(i0 + i), o = (off + t + drift * (f - 0.5) + Math.sin(f * 5 + off) * 0.25) * m, q = at(i0 + i); l.push([q[0] + a * o, q[1] + b * o]); } trace(l, (0.19 + rnd() * 0.09) * m, dark * (t ? 0.85 : 1)); } };
  for (let i = 0; i < 150; i++) sweep(rnd() * way.length, way.length * (0.06 + rnd() ** 2 * 0.34), (rnd() + rnd() - 1) * 6, (rnd() - 0.5) * 10, 0.08 + rnd() ** 3 * 0.38);
  for (const [x, z, r, count] of rings) for (let i = 0; i < count; i++) { const [a, b] = p([x, z]), R = r * (0.55 + rnd() * 0.75) * m, t0 = rnd() * 6.283, long = 0.8 + rnd() ** 2 * 6, e = 1 + (rnd() - 0.5) * 0.25, ox = (rnd() - 0.5) * m * 1.6, oz = (rnd() - 0.5) * m * 1.6; for (const t of [0, 1.5]) trace(Array.from({ length: Math.ceil(long * 14) }, (_, q) => { const f = t0 + q / 14, s = R + t * m + Math.sin(f * 1.7 + t0) * m * 0.3; return [a + ox + Math.cos(f) * s * e, b + oz + Math.sin(f) * s / e]; }), (0.18 + rnd() * 0.1) * m, 0.1 + rnd() ** 2 * 0.42); }
  for (let i = 0; i < 150; i++) { const q = p(outline[Math.floor(rnd() * outline.length)]), e = p(lap[Math.floor(rnd() * lap.length)]), s = [q[0] + (e[0] - q[0]) * rnd(), q[1] + (e[1] - q[1]) * rnd()], a = rnd() * 6.283, l = (3 + rnd() * 9) * m, bend = (rnd() - 0.5) * 1.6; for (const t of [0, 1.5]) trace(Array.from({ length: 24 }, (_, v) => { const f = v / 23, w = a + bend * f; return [s[0] + Math.cos(w) * l * f - Math.sin(a) * t * m, s[1] + Math.sin(w) * l * f + Math.cos(a) * t * m]; }), 0.23 * m, 0.16 + rnd() * 0.3); } // straight launches
  // scrubbed again: light streaks between the marks, stones that show through
  g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 700; i++) { const s = rnd() * way.length, o = (rnd() + rnd() - 1) * 7, n = 3 + Math.floor(rnd() * 9), l = Array.from({ length: n }, (_, v) => { const q = at(s + v * 0.8), [a, b] = out(s + v * 0.8); return [q[0] + a * (o + v * 0.04) * m, q[1] + b * (o + v * 0.04) * m]; }); g.strokeStyle = `rgba(0,0,0,${0.05 + rnd() * 0.16})`; g.lineCap = 'round'; g.lineWidth = (0.03 + rnd() ** 2 * 0.3) * m; path(l); g.stroke(); }
  for (let i = 0; i < (small ? 14000 : 46000); i++) { const s = (0.008 + rnd() * 0.02) * m + 0.4; g.fillStyle = `rgba(0,0,0,${0.12 + rnd() * 0.3})`; g.fillRect(rnd() * c.width, rnd() * c.height, s, s); } g.globalCompositeOperation = 'source-over';
  for (let i = 0; i < (small ? 4000 : 12000); i++) { const s = (0.01 + rnd() ** 3 * 0.06) * m + 0.4; g.fillStyle = ink(0.15 + rnd() * 0.35); g.fillRect(rnd() * c.width, rnd() * c.height, s, s * (0.6 + rnd())); } // crumbs of tyre
  // cracks: they wander, fork, and are broken out at their edges
  const crack = (a, b, wide, forks) => { const A = p(a), B = p(b), l = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.max(6, Math.round(l / m / 0.22)), q = []; let o = 0; for (let i = 0; i <= n; i++) { o = o * 0.88 + (rnd() - 0.5) * 0.34 * m; const f = i / n; q.push([A[0] + (B[0] - A[0]) * f - (B[1] - A[1]) / l * o, A[1] + (B[1] - A[1]) * f + (B[0] - A[0]) / l * o]); }
    g.lineCap = 'round'; g.strokeStyle = ink(0.28); g.lineWidth = wide * m * 3.2; path(q); g.stroke(); for (let i = 1; i < q.length; i++) { g.strokeStyle = ink(0.92); g.lineWidth = Math.max(0.8, wide * m * (0.5 + rnd() * 1.1)); path([q[i - 1], q[i]]); g.stroke(); if (rnd() < 0.12) { g.fillStyle = ink(0.75); g.beginPath(); g.arc(q[i][0] + (rnd() - 0.5) * wide * m * 3, q[i][1], wide * m * (0.6 + rnd()), 0, 7); g.fill(); } }
    for (let i = 0; i < forks; i++) { const s = q[Math.floor((0.15 + rnd() * 0.7) * q.length)], t = Math.atan2(B[1] - A[1], B[0] - A[0]) + (rnd() < 0.5 ? 1 : -1) * (0.6 + rnd() * 0.7), r = l * (0.15 + rnd() * 0.25), back = ([x, y]) => [x / k + x0, y / k + z0]; crack(back(s), back([s[0] + Math.cos(t) * r, s[1] + Math.sin(t) * r]), wide * 0.6, forks > 1 && rnd() < 0.6 ? 1 : 0); } };
  for (const [a, b, wide, forks] of cracks) crack(a, b, wide, forks);
  for (const [a, b, wide] of seams) { const A = p(a), B = p(b), l = Math.hypot(B[0] - A[0], B[1] - A[1]), n = [-(B[1] - A[1]) / l * wide / 2 * m, (B[0] - A[0]) / l * wide / 2 * m]; g.fillStyle = ink(0.16); g.beginPath(); g.moveTo(A[0] + n[0], A[1] + n[1]); g.lineTo(B[0] + n[0], B[1] + n[1]); g.lineTo(B[0] - n[0], B[1] - n[1]); g.lineTo(A[0] - n[0], A[1] - n[1]); g.fill(); for (const s of [-1, 1]) { g.strokeStyle = ink(0.8); g.lineWidth = 0.035 * m; path(Array.from({ length: 40 }, (_, i) => [A[0] + (B[0] - A[0]) * i / 39 + n[0] * s + (rnd() - 0.5) * 0.05 * m, A[1] + (B[1] - A[1]) * i / 39 + n[1] * s + (rnd() - 0.5) * 0.05 * m])); g.stroke(); } } // a trench that was closed again, sealed on both sides
  for (let i = 0; i < 46; i++) { const [a, b] = p(lap[Math.floor(rnd() * lap.length)]), x = a + (rnd() - 0.5) * 18 * m, y = b + (rnd() - 0.5) * 18 * m, r = (0.1 + rnd() ** 2 * 0.7) * m, s = g.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, ink(0.4)); s.addColorStop(0.7, ink(0.26)); s.addColorStop(1, ink(0)); g.fillStyle = s; g.fillRect(x - r, y - r, r * 2, r * 2); } // oil
  return c;
}

/** The real mountains all the way round, behind everything (tools/burnyard/skyline.py): a ring that goes along with the camera. The picture says how much light a slope gets (red) and how much haze lies before it (green); its colours come from the day's haze, so dusk, rain and night suit it. */
function mountains({ d, top, low }) {
  const map = new Texture(), img = new Image(), N = 96, at = [], uv = [], index = []; img.onload = () => { map.image = img; map.needsUpdate = true; }; img.src = `data:image/webp;base64,${d}`; map.anisotropy = 4;
  for (let i = 0; i <= N; i++) for (const e of [0, 1]) { const a = i / N * 2 * Math.PI, h = e ? top : -0.06; at.push(Math.cos(a), h, Math.sin(a)); uv.push(i / N, (h - low) / (top - low)); if (e && i) index.push(2 * i - 2, 2 * i, 2 * i + 1, 2 * i - 2, 2 * i + 1, 2 * i - 1); } // its foot goes on below the picture
  const g = new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array(at), 3)).setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)).setIndex(index);
  const material = new ShaderMaterial({
    fog: true, transparent: true, depthWrite: false, side: 2, uniforms: UniformsUtils.merge([UniformsLib.fog, { map: { value: null } }]),
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position * 100.0, 1.0); gl_Position.z = gl_Position.w * 0.99999; }',
    fragmentShader: `uniform sampler2D map; uniform vec3 fogColor; varying vec2 vUv; void main() { vec4 m = texture2D(map, vUv); if (m.a < 0.02) discard;
vec3 slope = mix(vec3(0.07, 0.085, 0.12), vec3(0.4, 0.34, 0.26), m.r * m.r); gl_FragColor = vec4(fogColor * mix(slope, vec3(0.62, 0.72, 0.86), min(1.0, 0.16 + m.g * 0.95)), smoothstep(0.3, 0.7, m.a));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,
  });
  material.uniforms.map.value = map; const mesh = new Mesh(g, material); mesh.frustumCulled = false; mesh.renderOrder = -20; mesh.name = 'mountains';
  return { mesh, dispose() { g.dispose(); material.dispose(); map.dispose(); } };
}

/** art: from buildWorld, { vertices, ground: { area, vertices, ... } }. materials: createSurfaces(). phone: pictures of half the size on the ground. */
export function createYardArt(art, materials, phone) {
  const sheet = texture(paintSheet()), rubber = texture(paintGround(art.ground, phone)), painted = materials.picture(sheet), film = new MeshBasicMaterial({ map: rubber, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const walls = new Mesh(toGeometry(art.vertices, true), painted), ground = new Mesh(toGeometry(art.ground.vertices, true), film);
  walls.receiveShadow = true; ground.renderOrder = -5; for (const m of [walls, ground]) m.matrixAutoUpdate = false;
  const hills = art.skyline && mountains(art.skyline); if (hills) hills.mesh.matrixAutoUpdate = false;
  return { meshes: [walls, ground, ...(hills ? [hills.mesh] : [])], dispose() { hills?.dispose(); for (const m of [walls, ground]) m.geometry.dispose(); painted.dispose(); film.dispose(); sheet.dispose(); rubber.dispose(); } };
}
