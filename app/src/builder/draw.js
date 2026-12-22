// Draws a sketch on the canvas: picture behind it, hills as colours, road, routes, points and jumps.
import { FEAT } from '../physics/terrain.js';
import { spline, splineOpen } from '../physics/track-gen.js';
import { GRID } from './hills.js';
import { SIZE, curve } from './lines.js';

const [W, H] = SIZE, RED = '#ff4455', ORANGE = '#ff9a2e', CYAN = 'rgba(80,220,255,.55)';
const JUMP = { table: ['T', '#ffb02e'], crest: ['C', '#7fe08a'], whoops: ['W', '#6cc7ff'], mud: ['M', '#9a6a3a'], water: ['~', '#3fa9ff'] };
let heat;

/** back: { image, strength } or nothing. trail: the line being drawn freehand. */
export function drawSketch(canvas, s, { back, trail } = {}) {
  const g = canvas.getContext('2d'), k = canvas.width / W;
  g.setTransform(k, 0, 0, k, 0, 0);
  g.fillStyle = '#0b1424';
  g.fillRect(0, 0, W, H);
  if (back) { g.globalAlpha = back.strength; g.drawImage(back.image, 0, 0, W, H); g.globalAlpha = 1; }
  g.strokeStyle = `rgba(120,160,230,${back ? 0.06 : 0.12})`;
  g.lineWidth = 1;
  g.beginPath();
  for (let x = 0; x <= W; x += 50) { g.moveTo(x, 0); g.lineTo(x, H); }
  for (let y = 0; y <= H; y += 50) { g.moveTo(0, y); g.lineTo(W, y); }
  g.stroke();
  if (s.hills) drawHills(g, s.hills, s.mode === 'hills');

  g.lineJoin = g.lineCap = 'round';
  const line = (pts, colour, width, { loop, dash = [] } = {}) => {
    if (pts.length < 2) return;
    g.setLineDash(dash);
    g.strokeStyle = colour;
    g.lineWidth = width;
    g.beginPath();
    pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
    if (loop) g.closePath();
    g.stroke();
    g.setLineDash([]);
  };
  const dot = ([x, y], r, colour, ring) => { g.fillStyle = colour; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); if (ring) { g.strokeStyle = ring; g.lineWidth = 2; g.stroke(); } };
  if (trail) { line(trail, RED, 4); return; }

  const { gen, pts, branches, route, sel } = s;
  if (gen?.ok) { // the finished road: shows what the smoothing of corners did
    const { cx, cy, s: scale } = gen.map, home = p => [(p[0] - gen.ww / 2) / scale + cx, (p[1] - gen.wh / 2) / scale + cy], dash = [6, 5];
    line((gen.open ? splineOpen(gen.ctrl) : spline(gen.ctrl)).map(home), CYAN, 2, { loop: !gen.open, dash });
    for (const b of gen.branches) line(splineOpen(b).map(home), CYAN, 2, { dash });
  }
  line(s.line(), RED, 4, { loop: s.closed && !s.stage && pts.length >= 3 });
  if (!s.closed && !s.stage && pts.length > 1) line([pts.at(-1), pts[0]], 'rgba(255,68,85,.55)', 2, { dash: [8, 8] });
  for (const b of branches) line(curve(b), ORANGE, 4);
  if (route) line(curve(route), ORANGE, 3, { dash: [8, 6] });
  if (s.mode === 'click' || s.mode === 'branch') {
    const picked = (b, i) => sel?.b === b && sel.i === i;
    pts.forEach((p, i) => (picked(-1, i) ? dot(p, 9, '#ffd23d', '#000') : dot(p, 5, '#fff')));
    branches.forEach((b, n) => b.forEach((p, i) => { const end = i === 0 || i === b.length - 1; if (picked(n, i)) dot(p, 9, '#ffd23d', '#000'); else dot(p, end ? 6 : 5, end ? ORANGE : '#ffd7a8', end && '#3a1d00'); }));
    route?.forEach(p => dot(p, 5, '#ffd7a8'));
  }
  for (const j of s.jumps) drawJump(g, j);
  if (!pts.length) return;
  dot(pts[0], sel?.b === -1 && sel.i === 0 ? 9 : 7, '#7fe08a', '#0b1424');
  if (s.stage && pts.length > 1) { // chequered finish
    const [x, y] = pts.at(-1);
    g.fillStyle = '#fff';
    g.fillRect(x - 8, y - 8, 16, 16);
    g.fillStyle = '#000';
    g.fillRect(x - 8, y - 8, 8, 8);
    g.fillRect(x, y, 8, 8);
    g.strokeStyle = RED;
    g.lineWidth = 2;
    g.strokeRect(x - 8, y - 8, 16, 16);
  }
}

function drawJump(g, { p: [x, y], ty }) {
  const [letter, colour] = JUMP[ty], liquid = FEAT[ty].liq;
  g.fillStyle = colour;
  g.strokeStyle = '#000';
  g.lineWidth = 2;
  g.beginPath();
  if (liquid) g.ellipse(x, y, 15, 10, 0, 0, Math.PI * 2); else { g.moveTo(x, y - 14); g.lineTo(x + 13, y + 9); g.lineTo(x - 13, y + 9); g.closePath(); }
  g.fill();
  g.stroke();
  g.fillStyle = ty === 'mud' ? '#fff' : '#000';
  g.font = 'bold 12px sans-serif';
  g.textAlign = 'center';
  g.fillText(letter, x, y + (liquid ? 4 : 6));
}

/** Blue is low, green to yellow and red is high. full: while painting, with numbers. */
function drawHills(g, d, full) {
  if (!d.some(v => Math.abs(v) >= 0.5)) return;
  if (!heat) { heat = document.createElement('canvas'); heat.width = GRID.W; heat.height = GRID.H; }
  const c = heat.getContext('2d'), image = c.createImageData(GRID.W, GRID.H);
  d.forEach((height, i) => {
    const v = height / GRID.MAX * 2.2, t = Math.min(1, v), low = v < 0;
    image.data.set([low ? 40 : 80 + 175 * Math.min(1, t * 2), low ? 120 : 230 - 150 * Math.max(0, t * 2 - 1), low ? 255 : 40, (full ? 150 : 70) * Math.min(1, Math.abs(v) * 4)], i * 4);
  });
  c.putImageData(image, 0, 0);
  g.drawImage(heat, 0, 0, W, H);
  if (!full) return;
  g.fillStyle = 'rgba(255,255,255,.7)';
  g.font = '11px sans-serif';
  g.textAlign = 'center';
  for (let j = 3; j < GRID.H; j += 8) for (let i = 3; i < GRID.W; i += 8) { const v = Math.round(d[j * GRID.W + i]); if (Math.abs(v) >= 5) g.fillText(`${v > 0 ? '+' : ''}${v}`, i * 10, j * 10 + 3); }
}
