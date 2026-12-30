// The graffiti, letters and banners of the Burn Yard, painted on one sheet when the track is opened (its places: build/yard-atlas.js).
// A piece is built as writers build it: a background, then letter by letter, each over the one before: block shadow, outline, fill with fades and patterns, light on its edges. Words and shapes are our own, only the kind of picture on each container follows the photos (docs/burn-yard.md).
import { mulberry } from '../physics/util.js';
import { ART, SHEET } from './build/yard-atlas.js';

const FONT = '"Arial Black","Segoe UI",Arial,sans-serif', RIB = 47.9; // a rib of the container wall in pixels
// Letters as strokes in a field of 4 by 6, y down.
const LETTERS = {
  A: [[[-0.1, 6], [1.3, 0.2], [2.6, 0], [4.1, 6]], [[0.7, 4.1], [3.5, 3.7]]], B: [[[0.4, 6], [0.3, 0.2], [3, 0.2], [3.5, 1.7], [1.7, 2.8], [3.9, 3.8], [3.4, 5.8], [0.4, 5.8]]], C: [[[4, 1], [2.8, 0.1], [0.7, 0.7], [0.1, 3.2], [0.9, 5.6], [3.2, 5.9], [4.2, 4.6]]], D: [[[0.4, 6], [0.3, 0.3], [2.7, 0.3], [3.9, 2.8], [2.9, 5.6], [0.4, 5.7]]],
  E: [[[4.1, 0], [0.7, 0.4], [0.2, 3], [0.7, 5.7], [4.1, 5.8]], [[0.3, 3], [3.2, 2.6]]], F: [[[4.2, 0], [0.6, 0.4], [0.3, 6.3]], [[0.4, 3.1], [3.3, 2.6]]], G: [[[3.9, 1.1], [2.7, 0.1], [0.6, 0.8], [0.1, 3.4], [1.1, 5.7], [3.6, 5.6], [3.8, 3.4], [2.2, 3.4]]], H: [[[0.4, -0.2], [0.2, 6.2]], [[3.6, -0.2], [3.9, 6.2]], [[0.3, 3.3], [3.7, 2.7]]],
  I: [[[1.7, 0], [1.4, 6]], [[0.2, 0.3], [3, 0]], [[0.1, 6], [2.9, 5.7]]], K: [[[0.4, -0.2], [0.2, 6.2]], [[4, -0.1], [0.8, 3.2], [4.2, 6.3]]], L: [[[0.6, -0.2], [0.3, 5.6], [4.1, 5.4]]], M: [[[0, 6.2], [0.4, 0.2], [2, 3.3], [3.7, 0.1], [4.2, 6.2]]], N: [[[0.1, 6.2], [0.4, 0.2], [3.5, 5.8], [3.9, -0.2]]], O: [[[2.3, 0.2], [0.5, 1], [0.2, 4], [1.6, 5.8], [3.6, 5], [3.9, 1.9], [2, 0.1]]],
  P: [[[0.2, 6.3], [0.4, 0.3], [3.3, 0.4], [3.8, 2.2], [0.6, 3.7]]], Q: [[[2.3, 0.2], [0.5, 1], [0.2, 4], [1.6, 5.7], [3.6, 5], [3.9, 1.9], [2, 0.1]], [[2.3, 3.9], [4.5, 6.6]]], R: [[[0.2, 6.2], [0.4, 0.3], [3.3, 0.4], [3.6, 2.1], [0.9, 3.3], [4.3, 6.3]]], S: [[[4.1, 0.7], [2.5, 0.1], [0.5, 0.9], [0.9, 2.5], [3.3, 3.3], [3.7, 4.9], [2, 5.8], [-0.2, 5.3]]], T: [[[-0.2, 0.5], [4.4, 0]], [[2.2, 0.2], [1.7, 6.4]]],
  U: [[[0.4, -0.2], [0.2, 4.5], [1.7, 5.7], [3.5, 4.8], [3.9, -0.3]]], V: [[[0, -0.1], [1.9, 5.9], [4.1, -0.2]]], W: [[[0, -0.1], [0.8, 5.8], [2.2, 2.4], [3.4, 5.8], [4.5, -0.2]]], X: [[[0, 0], [4.2, 6.2]], [[4.1, -0.1], [-0.1, 6]]], Y: [[[0, -0.1], [2, 3], [4.1, -0.2]], [[2, 2.8], [1.7, 6.4]]], Z: [[[0.1, 0.4], [3.8, 0.2], [0.3, 5.7], [4.3, 5.6]]],
};

function blank(w, h) { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return [c, c.getContext('2d')]; }
const spray = (g, x, y, r, c, a) => { const s = g.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, c); s.addColorStop(0.35, c + 'a0'); s.addColorStop(1, c + '00'); g.save(); g.globalAlpha *= a; g.fillStyle = s; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); };
const line = (g, l) => { g.beginPath(); l.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); };
/** Fine drops of a can around a line. */
const mist = (g, x, y, r, c, n, rnd) => { g.fillStyle = c; for (let i = 0; i < n; i++) { const a = rnd() * 6.283, d = r * (0.6 + rnd() * rnd() * 1.3), s = 0.5 + rnd() ** 4 * 2.6; g.globalAlpha = 0.2 + rnd() * 0.5; g.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d, s, s); } g.globalAlpha = 1; };

/** A bar of a letter as a surface: wide at its ends, narrower on its way, its ends cut in the same slant for all. l: [x, y], b: half its breadth. */
function bar(l, b, flare) {
  const n = l.length, left = [], right = [];
  for (let i = 0; i < n; i++) {
    const p = l[i], a = l[Math.max(0, i - 1)], z = l[Math.min(n - 1, i + 1)], u = [p[0] - a[0], p[1] - a[1]], v = [z[0] - p[0], z[1] - p[1]], lu = Math.hypot(...u) || 1, lv = Math.hypot(...v) || 1, d0 = i ? [u[0] / lu, u[1] / lu] : [v[0] / lv, v[1] / lv], d1 = i < n - 1 ? [v[0] / lv, v[1] / lv] : d0, end = !i || i === n - 1;
    let m = [-(d0[1] + d1[1]), d0[0] + d1[0]]; const lm = Math.hypot(...m); m = lm > 0.35 ? m.map(e => e / lm) : [-d0[1], d0[0]]; const cos = Math.max(0.52, m[0] * -d0[1] + m[1] * d0[0]), w = b * (end ? flare : 0.94) / cos;
    let q = [m[0] * w, m[1] * w]; if (end) { const s = Math.abs(d0[1]) > Math.abs(d0[0]) ? [Math.sign(m[0]), -0.36 * Math.sign(m[0])] : [0.3 * Math.sign(m[1]), Math.sign(m[1])], k = b * flare / Math.max(0.6, Math.abs(s[0] * m[0] + s[1] * m[1])); q = [s[0] * k, s[1] * k]; }
    left.push([p[0] + q[0], p[1] + q[1]]); right.push([p[0] - q[0], p[1] - q[1]]);
  }
  return [...left, ...right.reverse()];
}

/** The bars of one letter in the field x, y, w, h, with arrows and spurs. */
function letter(c, x, y, w, h, b, rnd, { flare = 1.22, bend = 0.5, wild = 0.6 }) {
  const lean = (rnd() - 0.5) * 0.7, turn = (rnd() - 0.5) * 0.16, at = ([a, e]) => { const u = (a - 2) / 4 * Math.max(w - b * 1.9, w * 0.5) + lean * (3 - e) / 6 * w * 0.3, v = (e - 3) / 6 * (h - b * 1.7); return [x + w / 2 + u * Math.cos(turn) - v * Math.sin(turn), y + h / 2 + v * Math.cos(turn) + u * Math.sin(turn)]; }, parts = [];
  for (const s of LETTERS[c] || []) {
    const l = []; s.forEach((p, i) => { if (i) { const q = s[i - 1], d = [p[0] - q[0], p[1] - q[1]], long = Math.hypot(d[0], d[1]); if (long > 4) { const o = (rnd() < 0.5 ? -1 : 1) * bend * (0.6 + rnd() * 0.6), f = 0.42 + rnd() * 0.16; l.push(at([q[0] + d[0] * f - d[1] / long * o, q[1] + d[1] * f + d[0] / long * o])); } } l.push(at(p)); }); parts.push(bar(l, b, flare));
    for (const [e, q] of [[l[0], l[1]], [l.at(-1), l.at(-2)]]) { // an end that goes on as an arrow or a spur
      const d = [e[0] - q[0], e[1] - q[1]], long = Math.hypot(...d) || 1, u = [d[0] / long, d[1] / long], n = [-u[1], u[0]], P = (f, o) => [e[0] + u[0] * b * f + n[0] * b * o, e[1] + u[1] * b * f + n[1] * b * o], r = rnd(); if (r > wild) continue;
      if (r < wild * 0.42) { const s = rnd() < 0.5 ? 1 : -1; parts.push([P(-0.6, -0.6 * s), P(0.5, -0.5 * s), P(1.1, 0.5 * s), P(0.6, 0.9 * s), P(2.5, 2.3 * s), P(2.5, -0.5 * s), P(1.9, 0, 0), P(1.3, -1.2 * s), P(-0.2, -1 * s)]); }
      else { const s = rnd() < 0.5 ? 1 : -1; parts.push([P(-1, s), P(0.6, s * 1.1), P(1.2, s * 2.5), P(-0.4, s * 1.9)]); }
    }
  }
  return parts;
}

/** Fills of the letters, drawn where the letter already is. [x, y, w, h]: around it. */
const PATTERN = {
  dots(g, [x, y, w, h], c, rnd) { g.fillStyle = c; const s = 15; for (let j = 0; j * s < h; j++) for (let i = 0; i * s < w; i++) { const f = j * s / h, r = s * 0.42 * Math.max(0, f * 1.25 - 0.2); if (r > 0.8) { g.beginPath(); g.arc(x + (i + (j % 2) / 2) * s, y + j * s, r * (0.85 + rnd() * 0.3), 0, 7); g.fill(); } } },
  spots(g, [x, y, w, h], c, rnd) { g.fillStyle = c; for (let i = 0; i < 16; i++) { g.beginPath(); g.arc(x + rnd() * w, y + rnd() * h, 3 + rnd() ** 2 * 13, 0, 7); g.fill(); } },
  bars(g, [x, y, w, h], c) { g.fillStyle = c; for (let i = 0; i < 9; i++) { const v = y + h * (0.42 + i * 0.065); g.fillRect(x, v, w, 2 + i * 1.4); } },
  cracks(g, [x, y, w, h], c, rnd) { g.strokeStyle = c; for (let i = 0; i < 7; i++) { let p = [x + rnd() * w, y + rnd() * h], a = rnd() * 6.3; for (let k = 0; k < 6; k++) { a += (rnd() - 0.5) * 1.7; const q = [p[0] + Math.cos(a) * 15, p[1] + Math.sin(a) * 15]; g.lineWidth = 3.4 - k * 0.5; line(g, [p, q]); g.stroke(); p = q; } } },
  flames(g, [x, y, w, h], c, rnd) { g.fillStyle = c; g.beginPath(); g.moveTo(x, y + h); for (let u = 0; u < w; u += 17) { g.quadraticCurveTo(x + u + 2, y + h * 0.72, x + u + 9, y + h * (0.34 + rnd() * 0.3)); g.quadraticCurveTo(x + u + 10, y + h * 0.7, x + u + 17, y + h * 0.78); } g.lineTo(x + w, y + h); g.fill(); },
};

/** One word. fill: colours from top to bottom; deep: the block behind [colour, darker]; line: outline; halo: line around it all; inner: light along the edges; pattern: [name, colour] or several; round: soft letters, thrown up fast. */
function piece(g, word, x, y, w, h, rnd, o) {
  const { fill, deep = ['#111', '#000'], line: ink = '#0b0b10', halo, inner = '#fff', pattern = [], fat = 1, drop = [-0.34, 0.36], round, flare, bend, wild, alpha = 1, over = 1.16, thin = 1 } = o, n = word.length, step = w / (n + over - 1), b = Math.min(step * 0.165, h * 0.12) * fat, e = Math.max(2, b * 0.15) * thin, pad = b * 3.4, [layer, q] = blank(w + pad * 2, h + pad * 2), X = pad, Y = pad;
  q.lineJoin = round ? 'round' : 'miter'; q.miterLimit = 2.4; q.lineCap = 'round';
  const all = [...word].map((c, i) => { const slim = 'IJ'.includes(c) ? 0.8 : 1, big = i === 0 || i === n - 1 ? 1.06 : 0.9 + rnd() * 0.12, up = (i % 2 ? 1 : -1) * h * 0.022 + (rnd() - 0.5) * h * 0.05, L = [X + step * (i + (1 - slim) / 2), Y + h * (1 - big) / 2 + up, step * over * slim, h * big]; if (round) return { round: (LETTERS[c] || []).map(s => s.map(([a, v]) => [L[0] + a / 4 * L[2] * 0.72 + L[2] * 0.14, L[1] + v / 6 * L[3] * 0.72 + L[3] * 0.14])), box: L }; return { parts: letter(c, ...L, b, rnd, { flare, bend, wild }), box: L }; });
  /** A letter's surface, larger by r. */
  const put = (k, t, r, style, dx = 0, dy = 0) => { k.save(); k.translate(dx, dy); k.fillStyle = k.strokeStyle = style; k.lineJoin = t.round || r > b * 0.5 ? 'round' : 'miter'; k.miterLimit = 2.4; k.lineCap = 'round'; if (t.round) { k.lineWidth = b * 2.5 + r * 2; for (const s of t.round) { k.beginPath(); s.forEach(([a, v], i) => { const p = s[i - 1]; if (!i) k.moveTo(a, v); else if (i === s.length - 1) k.lineTo(a, v); else { const z = s[i + 1]; k.quadraticCurveTo(a, v, (a + z[0]) / 2, (v + z[1]) / 2); } void p; }); k.stroke(); } } else for (const s of t.parts) { line(k, s); k.closePath(); k.fill(); if (r > 0) { k.lineWidth = r * 2; k.stroke(); } } k.restore(); };
  const dx = drop[0] * b * 2, dy = drop[1] * b * 2, steps = Math.ceil(Math.hypot(dx, dy) / 2);
  if (halo) { for (const t of all) for (let i = 0; i <= 3; i++) put(q, t, b * 0.42 + e * 2, halo, dx * i / 3, dy * i / 3); }
  for (const t of all) for (let i = 0; i <= steps; i += 2) put(q, t, e * 2.3, ink, dx * i / steps, dy * i / steps); // the outline of the block
  for (const t of all) { const s = q.createLinearGradient(0, Y, 0, Y + h); s.addColorStop(0, deep[0]); s.addColorStop(1, deep[1]); for (let i = steps; i > 0; i--) put(q, t, e * 0.8, s, dx * i / steps, dy * i / steps); }
  for (const t of all) {
    const [bx, by, bw, bh] = t.box, B = [Math.floor(bx - b * 3), Math.floor(by - b * 3), Math.ceil(bw + b * 6), Math.ceil(bh + b * 6)], [m, k] = blank(B[2], B[3]), box = [0, 0, B[2], B[3]], tone = k.createLinearGradient(0, b * 3, 0, B[3] - b * 3); k.translate(-B[0], -B[1]);
    put(q, t, e, ink); put(k, t, 0, '#fff'); k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'source-atop'; fill.forEach((c, j) => tone.addColorStop(j / (fill.length - 1), c)); k.fillStyle = tone; k.fillRect(...box);
    for (let j = 0; j < 7; j++) spray(k, rnd() * B[2], rnd() * B[3], b * (1 + rnd() * 2), fill[Math.floor(rnd() * fill.length)], 0.55); // fades by hand
    for (const [name, c, a = 1] of pattern) { k.globalAlpha = a; PATTERN[name](k, box, c, rnd); k.globalAlpha = 1; }
    // dark along the lower right edge, light along the upper left one
    const rim = (sx, sy, c, a, soft) => { const [r, f] = blank(B[2], B[3]); f.translate(-B[0], -B[1]); put(f, t, 0, c); f.globalCompositeOperation = 'destination-out'; if (soft) f.filter = `blur(${soft}px)`; put(f, t, 0, '#000', sx, sy); k.globalAlpha = a; k.drawImage(r, 0, 0); k.globalAlpha = 1; };
    rim(-b * 0.3, -b * 0.34, fill.at(-1) === fill[0] ? ink : fill.at(-1), 0.75, b * 0.12); rim(b * 0.13, b * 0.15, inner, 0.92, 0);
    k.fillStyle = inner; for (let j = 0; j < 3; j++) { const u = rnd() * B[2], v = b * 3 + rnd() * bh * 0.5; k.globalAlpha = 0.85; k.beginPath(); k.ellipse(u, v, b * 0.09 + rnd() * 3, b * 0.2 + rnd() * 6, 0.5, 0, 7); k.fill(); } k.globalAlpha = 1;
    q.drawImage(m, B[0], B[1]);
  }
  g.save(); g.globalAlpha = alpha; g.drawImage(layer, x - pad, y - pad);
  for (let i = 0; i < n * 2; i++) { const t = all[Math.floor(rnd() * n)].box, u = x - pad + t[0] + rnd() * t[2], v = y - pad + t[1] + t[3] * (0.75 + rnd() * 0.25), l = h * (0.04 + rnd() ** 2 * 0.3); g.strokeStyle = rnd() < 0.6 ? ink : fill.at(-1); g.lineCap = 'round'; g.globalAlpha = alpha * 0.75; g.lineWidth = 1.2 + rnd() * 1.8; line(g, [[u, v], [u + rnd() * 2, v + l]]); g.stroke(); } // paint that ran down
  g.restore(); for (let i = 0; i < n * 3; i++) mist(g, x + rnd() * w, y + rnd() * h, b * 1.4, i % 2 ? ink : fill[0], 9, rnd);
}

/** A signature in one go, with a can or a marker: slanted, joined, with a line under it. */
function tag(g, word, x, y, w, h, c, wide, rnd, fancy = true) {
  const step = w / word.length; g.save(); g.strokeStyle = c; g.lineCap = g.lineJoin = 'round'; g.shadowColor = c; g.shadowBlur = wide * 0.7;
  [...word].forEach((l, i) => { const up = Math.sin(i * 1.9 + w) * h * 0.09; for (const s of LETTERS[l] || []) { const p = s.map(([a, b]) => [x + step * (i + a / 4.3) + (3 - b) * h * 0.035, y + up + b / 6.2 * h + (rnd() - 0.5) * h * 0.06]); g.lineWidth = wide * (0.8 + 0.4 * rnd()); g.beginPath(); g.moveTo(...p[0]); if (p.length < 4) p.forEach(q => g.lineTo(...q)); else { for (let k = 1; k < p.length - 1; k++) { const z = p[k + 1], last = k === p.length - 2, m = last ? z : [(p[k][0] + z[0]) / 2, (p[k][1] + z[1]) / 2]; g.quadraticCurveTo(...p[k], ...m); } } g.stroke(); } });
  if (fancy) { g.lineWidth = wide * 0.9; g.beginPath(); g.moveTo(x + w * 1.04, y + h * 0.9); g.bezierCurveTo(x + w * 0.7, y + h * 1.32, x + w * 0.3, y + h * 1.02, x - w * 0.04, y + h * 1.26); g.stroke(); for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(x + w * 1.07 + k * wide * 2.2, y + h * 0.1, wide * 0.6, 0, 7); g.fillStyle = c; g.fill(); } }
  for (let i = 0; i < 3; i++) if (rnd() < 0.6) { const u = x + rnd() * w; g.lineWidth = wide * 0.35; line(g, [[u, y + h * 0.9], [u, y + h * (1 + rnd() * 0.5)]]); g.stroke(); }
  g.restore();
}
/** A pointed leaf or shard, as they fill the ground between the letters. */
function shard(g, x, y, r, a, c, ink, rnd) { g.save(); g.translate(x, y); g.rotate(a); const s = g.createLinearGradient(-r, 0, r, 0); s.addColorStop(0, c[1]); s.addColorStop(1, c[0]); g.fillStyle = s; g.strokeStyle = ink; g.lineWidth = Math.max(2.5, r * 0.06); g.beginPath(); g.moveTo(-r, 0); g.bezierCurveTo(-r * 0.4, -r * 0.8, r * 0.3, -r * 0.6, r * 1.25, -r * (0.1 + rnd() * 0.3)); g.bezierCurveTo(r * 0.5, r * 0.1, r * 0.3, r * 0.7, -r, 0); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = c[2] || '#ffffff'; g.globalAlpha = 0.5; g.lineWidth = Math.max(1.5, r * 0.035); g.beginPath(); g.moveTo(-r * 0.7, -r * 0.1); g.quadraticCurveTo(0, -r * 0.5, r * 0.8, -r * 0.24); g.stroke(); g.restore(); }
/** A light that sparkles: a glow, a core, four rays. */
function star(g, x, y, r) { spray(g, x, y, r * 2.4, '#5fb4ff', 0.75); g.save(); g.translate(x, y); g.fillStyle = '#eaf6ff'; g.beginPath(); for (let k = 0; k < 8; k++) { const a = k * 0.7854, q = k % 2 ? r * 0.1 : r; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fill(); g.restore(); spray(g, x, y, r * 0.55, '#ffffff', 1); }

/** Bare black steel: repainted in patches, dusty at its foot. */
function steel(g, w, h, rnd, c = '#191a1d') {
  g.fillStyle = c; g.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) spray(g, rnd() * w, rnd() * h, 60 + rnd() * 170, i % 2 ? '#25272c' : '#121316', 0.55);
  for (let i = 0; i < 4; i++) { const x = rnd() * w * 0.85, y = rnd() * h * 0.6, a = 70 + rnd() * 190, b = 50 + rnd() * 110; g.globalAlpha = 0.5; g.fillStyle = ['#202226', '#141518', '#23211f'][i % 3]; for (let k = 0; k * 17 < b; k++) g.fillRect(x + rnd() * 9, y + k * 17, a - rnd() * 14, 19); g.globalAlpha = 1; } // painted over with a roller
}
/** Age on every wall: rubbed ribs, scratches, runs of rust, tire marks and dust at the foot. */
function wear(g, w, h, rnd, much = 1, faded = 0.11) {
  for (let x = RIB * 0.26; x < w; x += RIB) for (const o of [0, RIB * 0.25, RIB * 0.5, RIB * 0.75]) for (let y = rnd() * 40; y < h; y += 8 + rnd() * 46 / much) if (rnd() < 0.3) { g.globalAlpha = 0.2 + rnd() * 0.45; g.fillStyle = rnd() < 0.3 ? '#5e4230' : rnd() < 0.5 ? '#3a3b3f' : '#101113'; g.fillRect(x + o + (rnd() - 0.5) * 2.4, y, 0.8 + rnd() * 2, 2 + rnd() ** 3 * 26); }
  g.globalAlpha = faded; g.fillStyle = '#8f8d88'; g.fillRect(0, 0, w, h); for (let i = 0; i < 30; i++) spray(g, rnd() * w, rnd() * h * 0.8, 50 + rnd() * 150, '#a8a49a', 0.9); g.globalAlpha = 1; // bleached by the sun
  for (let i = 0; i < 15 * much * w / 2048; i++) { const x = rnd() * w, y = rnd() * h * 0.6, l = 40 + rnd() * h * 0.6, s = g.createLinearGradient(0, y, 0, y + l); s.addColorStop(0, '#6b3a1ecc'); s.addColorStop(0.15, '#5a3420a0'); s.addColorStop(1, '#5a342000'); g.globalAlpha = 0.5; g.fillStyle = s; g.fillRect(x, y, 1.5 + rnd() * 4, l); g.globalAlpha = 0.8; for (let k = 0; k < 7; k++) { g.fillStyle = k % 2 ? '#4b2a18' : '#6b3f24'; g.fillRect(x + (rnd() - 0.4) * 8, y + (rnd() - 0.5) * 12, 1 + rnd() * 4, 1 + rnd() * 5); } }
  for (let i = 0; i < 40 * w / 2048; i++) { const x = rnd() * w, y = h * (0.35 + rnd() * 0.6), l = 14 + rnd() ** 2 * 150; g.globalAlpha = 0.18 + rnd() * 0.35; g.strokeStyle = rnd() < 0.5 ? '#8d8f94' : '#0c0c0e'; g.lineWidth = 0.7 + rnd() * 1.8; line(g, [[x, y], [x + l, y + (rnd() - 0.5) * 14]]); g.stroke(); }
  const s = g.createLinearGradient(0, h * 0.74, 0, h); s.addColorStop(0, '#8a837700'); s.addColorStop(1, '#8a8377'); g.globalAlpha = 0.1 + faded * 1.6; g.fillStyle = s; g.fillRect(0, h * 0.74, w, h * 0.26); g.globalAlpha = 1; for (let i = 0; i < 60 * w / 2048; i++) spray(g, rnd() * w, h - rnd() * 34, 14 + rnd() * 46, '#1a1917', 0.4); // smoke and rubber thrown against it
}

export function paintSheet() {
  const [c, g] = blank(...SHEET), rnd = mulberry(1987), field = (name, f) => { const [x, y, w, h] = ART[name]; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); f(w, h); g.restore(); };
  g.fillStyle = '#17181b'; g.fillRect(0, 0, ...SHEET);
  // the wall nearest the gate: dark red letters with a pink line around them, on blue full of lights
  field('red', (w, h) => {
    steel(g, w, h, rnd); for (let i = 0; i < 120; i++) spray(g, rnd() * w, h * (0.5 + (rnd() - 0.5) * 0.95), 60 + rnd() * 150, ['#1d56b8', '#103a92', '#2f86dc', '#0a1a4a', '#154aa6'][i % 5], 0.55);
    for (let i = 0; i < 36; i++) shard(g, rnd() * w, rnd() * h, 40 + rnd() * 70, rnd() * 6.3, [['#2a7de0', '#0c2a70', '#8fd0ff'], ['#0f2f86', '#060f30', '#3f86d8']][i % 2], '#050a1e', rnd);
    const look = { fill: ['#e03a52', '#a81730', '#3d0512'], deep: ['#3a0a16', '#12030a'], line: '#f3a3b4', halo: '#0a0f28', inner: '#ffd3da', pattern: [['cracks', '#2a040c', 0.55], ['spots', '#f0637a', 0.45]], fat: 1.24, over: 1.3, wild: 0.72, thin: 1.15 };
    piece(g, 'SIDEWAYS', 46, 62, 1010, 268, rnd, look); piece(g, 'SMOKE', 1176, 58, 800, 276, rnd, look);
    for (let i = 0; i < 120; i++) { const x = rnd() * w, y = rnd() * h, q = rnd() ** 3; if (q > 0.35 || y < 60 || y > h - 60) star(g, x, y, 5 + q * 26); }
    tag(g, 'EST', 1078, 26, 74, 40, '#cfe3ff', 4, rnd); tag(g, 'RIKO', 1088, 330, 90, 38, '#f3a3b4', 3, rnd, false);
  });
  // two pieces on teal: dark violet letters with a light block behind them, pale ones with dots, a small green one between
  field('teal', (w, h) => {
    steel(g, w, h, rnd); for (let i = 0; i < 80; i++) spray(g, rnd() * w, rnd() * h, 70 + rnd() * 140, ['#0f7a7c', '#17a29a', '#123a5a', '#0b2a34'][i % 4], 0.6);
    for (let i = 0; i < 90; i++) { const edge = i > 36, x = rnd() * w, y = edge ? (rnd() < 0.5 ? rnd() * 90 : h - rnd() * 90) : rnd() * h; shard(g, x, y, 34 + rnd() * 66, edge ? (y < h / 2 ? -1.57 : 1.57) + (rnd() - 0.5) * 2 : rnd() * 6.3, [['#25c2b0', '#0c5a62', '#a6fff0'], ['#1a3f78', '#0a1a3a', '#6fa0e0'], ['#0f8f8a', '#083c46', '#5fe0d0'], ['#b6e34a', '#3f8a2a', '#f4ffc0']][i % 11 === 0 ? 3 : i % 3], '#06131a', rnd); }
    piece(g, 'TORQUE', 58, 66, 900, 270, rnd, { fill: ['#6a45b8', '#3f2486', '#1c0f4a'], deep: ['#f4f0ff', '#b9a8e6'], line: '#120a2c', halo: '#0c2430', inner: '#cbb8ff', pattern: [['flames', '#8f6fe0', 0.6], ['spots', '#b59cf5', 0.7]], fat: 1.16, over: 1.34, wild: 0.85 });
    piece(g, 'GO', 968, 112, 170, 170, rnd, { fill: ['#eaff8a', '#9fd43a', '#3f8a1c'], deep: ['#184a18', '#0a240c'], line: '#0b1f0d', inner: '#fbffe8', fat: 1.05, over: 1.2, wild: 0.9 });
    piece(g, 'DRIFT', 1172, 56, 790, 282, rnd, { fill: ['#ffffff', '#efd6f4', '#c79ede'], deep: ['#7a4fb0', '#3a1f66'], line: '#1a1030', halo: '#d6fff6', inner: '#ffffff', pattern: [['dots', '#c060c0', 0.8]], fat: 1.42, over: 1.26, flare: 1.1, wild: 0.6 });
    tag(g, 'VANDA', 1010, 318, 120, 42, '#e8fffa', 3.4, rnd); tag(g, 'K7', 24, 20, 50, 40, '#e8fffa', 4, rnd, false);
  });
  // the far wall: violet from edge to edge
  field('violet', (w, h) => {
    steel(g, w, h, rnd); for (let i = 0; i < 80; i++) spray(g, rnd() * w, rnd() * h, 60 + rnd() * 160, ['#5a3fa0', '#7d57c4', '#1c1530', '#2e6d86'][i % 4], 0.55);
    for (let i = 0; i < 80; i++) { const x = rnd() * w, y = h - rnd() * 110, r = 18 + rnd() * 44, s = g.createRadialGradient(x - r * 0.3, y - r * 0.4, 1, x, y, r); s.addColorStop(0, ['#dccbff', '#b79af0', '#7fd6e0'][i % 3]); s.addColorStop(1, ['#6a4bb8', '#43308a', '#2a6d8a'][i % 3]); g.fillStyle = s; g.strokeStyle = '#150e2a'; g.lineWidth = 4; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); } // clouds
    piece(g, 'SEND', 40, 56, 700, 280, rnd, { fill: ['#f6f0ff', '#bfa4f0', '#6a49b8'], deep: ['#3a2478', '#150c30'], line: '#120b24', halo: '#8fe6f0', inner: '#ffffff', pattern: [['bars', '#5a3da2', 0.7]], fat: 1.4, over: 1.28, wild: 0.7 });
    piece(g, 'BURNOUT', 806, 60, 1190, 274, rnd, { fill: ['#e4e8f2', '#9ea8c4', '#4c5278'], deep: ['#6c3fb4', '#26124e'], line: '#0e0a1c', halo: '#e9dcff', inner: '#ffffff', pattern: [['cracks', '#2b2350', 0.5], ['spots', '#7f6fd0', 0.6]], fat: 1.26, over: 1.36, wild: 0.85 });
    tag(g, 'MIRA', 744, 30, 90, 38, '#e9dcff', 3.4, rnd); tag(g, 'OK', 1950, 340, 60, 34, '#8fe6f0', 3.4, rnd, false);
  });
  // black steel with quick outlines and signatures
  field('tags', (w, h) => {
    steel(g, w, h, rnd, '#1b1c20'); piece(g, 'LOOSE', 40, 74, 560, 250, rnd, { round: true, fill: ['#1f2026', '#1b1c21'], deep: ['#1b1c20', '#1b1c20'], line: '#9aa2bd', inner: '#26272e', fat: 1.3, over: 1.3, drop: [0.1, 0.1], alpha: 0.82 });
    piece(g, 'KRO', 690, 170, 300, 170, rnd, { round: true, fill: ['#c9ccd4', '#9da2ae'], deep: ['#15161a', '#0c0c0f'], line: '#0c0c0f', inner: '#ffffff', fat: 1.25, over: 1.28 });
    tag(g, 'NOLIFT', 672, 40, 210, 60, '#b9bec9', 4, rnd); tag(g, 'RPM', 930, 60, 90, 50, '#b0404e', 5, rnd); tag(g, 'SETA', 610, 330, 110, 40, '#6fb7c9', 3.4, rnd); tag(g, 'ZED', 20, 344, 80, 36, '#8a8f9c', 3, rnd, false);
  });
  // the badge of the speedway: two wings and a shield, white on black
  field('badge', (w, h) => {
    steel(g, w, h, rnd, '#17181b'); const x = w / 2, y = h / 2, white = '#dfe1e4';
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const l = 390 - i * 30 - (i > 4 ? 40 : 0), t = y - 96 + i * 27; g.fillStyle = i % 2 ? '#bfc3ca' : white; g.beginPath(); g.moveTo(x + s * 60, t); g.lineTo(x + s * l, t - 26 + i * 3); g.lineTo(x + s * (l - 34), t + 21); g.lineTo(x + s * 60, t + 23); g.fill(); }
    g.fillStyle = '#17181b'; g.strokeStyle = white; g.lineWidth = 12; g.beginPath(); g.moveTo(x - 250, y - 58); g.lineTo(x + 250, y - 58); g.lineTo(x + 286, y); g.lineTo(x + 250, y + 58); g.lineTo(x - 250, y + 58); g.lineTo(x - 286, y); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = white; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 92px ${FONT}`; g.fillText('BURN YARD', x, y + 5, 480); g.fillStyle = '#17181b'; g.fillRect(x - 150, y + 70, 300, 46); g.strokeRect(x - 150, y + 70, 300, 46); g.fillStyle = white; g.font = `900 34px ${FONT}`; g.fillText('SPEEDWAY', x, y + 95, 270);
    g.beginPath(); for (let k = 0; k < 10; k++) { const a = k * 0.6283 - 1.5708, r = k % 2 ? 14 : 34; g.lineTo(x + Math.cos(a) * r, y - 96 + Math.sin(a) * r); } g.fill();
  });
  field('name', (w, h) => { // white stencil letters near the gate's end
    steel(g, w, h, rnd, '#1a1b1e'); const white = '#e2e3e4'; g.fillStyle = white; g.textBaseline = 'middle'; g.textAlign = 'left'; g.font = `900 150px "Arial Narrow",Impact,${FONT}`; const l = g.measureText('BURN YARD').width, r = 236 + l * 0.72;
    for (let i = 0; i < 26; i++) spray(g, 190 + rnd() * (r - 150), 66 + (i % 2) * 146 + (rnd() - 0.5) * 20, 26, '#9a9b9d', 0.16); // mist beyond the stencil
    g.fillStyle = white; g.save(); g.translate(236, 142); g.scale(0.72, 1); g.fillText('BURN YARD', 0, 4); g.restore();
    g.fillRect(196, 66, 16, 146); g.fillRect(196, 66, 40, 16); g.fillRect(196, 196, 40, 16); g.fillRect(r + 22, 66, 16, 146); g.fillRect(r - 2, 66, 40, 16); g.fillRect(r - 2, 196, 40, 16);
    g.fillStyle = '#1a1b1e'; for (let k = 0; k < 9; k++) g.fillRect(236 + (k + 0.47) * l * 0.72 / 9, 74, 5, 132); // the bridges of the stencil
    tag(g, 'DORI', 1180, 250, 130, 52, '#8f949e', 4, rnd); tag(g, 'SIXO', 1660, 60, 170, 70, '#5d626c', 5, rnd);
  });
  // a container nobody has painted for long: number, small signatures, a sticker or two
  field('bare', (w, h) => {
    steel(g, w, h, rnd, '#18191c'); g.fillStyle = '#8d9096'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.font = `700 30px ${FONT}`; g.fillText('BYDU 402019 7', 1690, 52); g.font = `700 22px ${FONT}`; g.fillText('45G1', 1690, 84);
    tag(g, 'MOKA', 300, 210, 150, 62, '#9ba0aa', 4.4, rnd); tag(g, 'JAX', 980, 270, 110, 56, '#7f3a44', 5, rnd); tag(g, 'LUZE', 1420, 150, 130, 50, '#5f7f8c', 3.6, rnd); tag(g, 'RIKO', 700, 90, 100, 40, '#6d717b', 3, rnd, false); piece(g, 'OZ', 1180, 180, 150, 130, rnd, { round: true, fill: ['#1b1c20', '#1b1c20'], deep: ['#18191c', '#18191c'], line: '#7f8693', inner: '#202126', fat: 1.1, over: 1.25, drop: [0.1, 0.1], alpha: 0.7 });
    for (const [x, y, c] of [[560, 170, '#c9c6bb'], [590, 196, '#a3231f'], [1880, 220, '#c9c6bb']]) { g.save(); g.translate(x, y); g.rotate((rnd() - 0.5) * 0.4); g.fillStyle = c; g.fillRect(-15, -10, 30, 20); g.fillStyle = '#22252a'; g.fillRect(-11, -3, 22, 4); g.restore(); }
  });
  for (const [name, much, faded] of [['red', 1, 0.09], ['teal', 1, 0.09], ['violet', 1, 0.09], ['tags', 1.4, 0.035], ['badge', 1.4, 0.03], ['name', 1.4, 0.035], ['bare', 1.7, 0.03]]) field(name, (w, h) => wear(g, w, h, rnd, much, faded));
  const plate = (name, back, ink, ...words) => field(name, (w, h) => { g.fillStyle = back; g.fillRect(0, 0, w, h); g.fillStyle = g.strokeStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; words.forEach((t, i) => { g.font = `900 ${words.length > 1 ? (i ? 34 : 54) : 78}px ${FONT}`; g.fillText(t, w / 2, words.length > 1 ? h * (i ? 0.75 : 0.36) : h * 0.53, w - 34); }); });
  plate('ad1', '#d6d4cd', '#a3231f', 'YARD CAST', 'BARRIERS TO GO'); plate('ad2', '#d6d4cd', '#23262b', 'TIRES IN', 'SMOKE OUT'); plate('ad3', '#d6d4cd', '#a3231f', 'NO LIFT', 'NO BRAKES'); plate('ad4', '#d6d4cd', '#1f4a86', 'SEND IT', 'SAFELY');
  for (const name of ['ad1', 'ad2', 'ad3', 'ad4']) field(name, (w, h) => { for (let i = 0; i < 46; i++) { g.globalAlpha = 0.12 + rnd() * 0.4; g.fillStyle = i % 3 ? '#d6d4cd' : '#3a3a3b'; const l = 10 + rnd() ** 2 * 170; g.fillRect(rnd() * w, h * (0.3 + rnd() * 0.7), l, 1 + rnd() * 5); } g.globalAlpha = 1; }); // rubbed by tires
  plate('ban1', '#b3211d', '#fff', 'BURN YARD'); plate('ban2', '#f1efe8', '#b3211d', 'SIDEWAYS CLUB'); plate('ban3', '#17191d', '#f0f0ee', 'TIRE SMOKE'); plate('ban4', '#1c4f9c', '#fff', 'OPEN SATURDAY');
  for (const name of ['ban1', 'ban2', 'ban3', 'ban4']) field(name, (w, h) => { for (let i = 0; i < 12; i++) { const x = rnd() * w, s = g.createLinearGradient(x - 26, 0, x + 26, 0); s.addColorStop(0, '#00000000'); s.addColorStop(0.5, i % 2 ? '#00000040' : '#ffffff30'); s.addColorStop(1, '#00000000'); g.fillStyle = s; g.save(); g.transform(1, 0, (rnd() - 0.5) * 0.5, 1, 0, 0); g.fillRect(x - 40, 0, 80, h); g.restore(); } g.fillStyle = '#c9c9c4'; for (let x = 8; x < w; x += 98) for (const y of [7, h - 7]) { g.beginPath(); g.arc(x, y, 3.4, 0, 7); g.fill(); } }); // folds and eyelets
  field('start', (w, h) => { g.fillStyle = '#202125'; g.fillRect(0, 0, w, h); g.fillStyle = '#d9dadb'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 104px ${FONT}`; g.fillText('START', w / 2, h / 2 + 6, w - 36); g.strokeStyle = '#202125'; g.lineWidth = 5; for (let i = 0; i < 26; i++) { const x = rnd() * w, y = rnd() * h; g.globalAlpha = 0.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 20 + rnd() * 50, y + (rnd() - 0.5) * 16); g.stroke(); } g.globalAlpha = 1; });
  return c;
}
