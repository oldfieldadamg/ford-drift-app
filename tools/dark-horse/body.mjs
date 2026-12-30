// The body of the Dark Horse SC with its Track Pack: the Dark Horse's, with a new nose, hood, tail, wing and sills, drawn after Ford's own photos of the car (docs/dark-horse.md).
// Sizes in game units (10.81 are 1 m): x forward, y up, z right.
import { rayTree } from '../ray-tree.mjs';
import { hood } from './hood.mjs';
import { lamp } from './lamp.mjs';
import { nose, wasNose } from './nose.mjs';
import { joined, sheetMaker } from './panels.mjs';
import { CUT, letters, recess, tail, wasTail, wing } from './tail.mjs';

const PLAIN = 0, PAINT = 1, LIGHT = 2, METAL = 10, GLOSS = 12, WEAVE = 16;
const SKIN = { mat: PAINT, col: [0, 24, 99] }, CARBON = { mat: WEAVE, col: [36, 37, 40] }, GREY = { mat: PLAIN, col: [60, 62, 65] }, DARK = { mat: PLAIN, col: [26, 26, 28] }, BAND = { mat: PLAIN, col: [57, 61, 66] }, NET = { mat: METAL, col: [58, 60, 64] }, BLACK = { mat: PLAIN, col: [5, 5, 5] }, TIP = { mat: METAL, col: [40, 41, 44] }, AMBER = { mat: LIGHT, col: [214, 106, 20] }, RED = { mat: GLOSS, col: [150, 10, 9] };

export function darkHorseSC(part) {
  const { pos, idx, mat, col, sc, c } = part, S = sheetMaker();
  const at = (i, j) => pos[i * 3 + j] * sc + c[j], middle = k => [0, 1, 2].map(j => (at(idx[k], j) + at(idx[k + 1], j) + at(idx[k + 2], j)) / 3), corners = ok => { const t = []; for (let k = 0; k < idx.length; k += 3) if (ok(mat[idx[k]], middle(k), col[idx[k] * 3])) for (let q = 0; q < 3; q++) t.push(at(idx[k + q], 0), at(idx[k + q], 1), at(idx[k + q], 2)); return rayTree(new Float32Array(t)); };
  const top = corners(m => m === PAINT), down = (x, z) => { const d = top.hit(x, 30, z, 0, -1, 0, 29); return d < 29 ? 30 - d : NaN; };

  nose(S, { SKIN, GREY, NET, DARK, BLACK, SPLIT: { mat: PLAIN, col: [21, 21, 23] }, AMBER, PONY: { mat: METAL, col: [62, 64, 72] } });

  lamp(S, { HOUSE: { mat: PLAIN, col: [12, 12, 14] }, TRIM: { mat: METAL, col: [46, 48, 53] }, LINE: { mat: METAL, col: [104, 108, 116] }, CLEAR: { mat: METAL, col: [176, 181, 190] }, EYE: { mat: GLOSS, col: [92, 98, 112] }, GLOW: { mat: LIGHT, col: [255, 200, 90] }, GLIMMER: { mat: LIGHT, col: [255, 116, 0] } });
  hood(S, down, { SKIN, CARBON, BLACK, DARK, BOLT: { mat: METAL, col: [120, 120, 124] } });

  tail(S, { SKIN, BAND, DARK, BLACK, NET: { mat: PLAIN, col: [30, 31, 33] }, WALL: BLACK, TIP, LIP: { mat: METAL, col: [84, 86, 90] }, RED, CHROME: { mat: METAL, col: [170, 172, 176] }, CLEAR: { mat: PLAIN, col: [188, 191, 198] } });
  recess(S, (y, z) => top.hit(-40, y, z, 1, 0, 0, 39) - 40, { SKIN, PLATE: { mat: METAL, col: [168, 170, 174] }, FRAME: { mat: METAL, col: [110, 112, 116] } });
  letters(S, (x, y, s) => 30 - top.hit(x, y, s * 30, 0, 0, -s, 29), { mat: METAL, col: [92, 94, 100] });
  wing(S, { CARBON, DARK, BOLT: { mat: METAL, col: [120, 120, 124] } });
  // A closed liner behind the regular car's, which has holes: the ground shone through beside the wheels.
  for (const s of [1, -1]) for (const [x, y, r, from, to] of [[15.2, 3.7, 4.8, -8, 196], [-13.9, 3.79, 5.05, -18, 190]]) {
    const ring = (r, z) => Array.from({ length: 25 }, (_, i) => { const a = (from + (to - from) * i / 24) * Math.PI / 180; return [x + r * Math.cos(a), y + r * Math.sin(a), s * z]; }), LINER = { mat: PLAIN, col: [16, 16, 18] };
    S.band(ring(r, 9.1), ring(r, 5), LINER, { open: true, soft: true }); S.band(ring(r, 5), ring(1.6, 5), LINER, { open: true });
  }

  // What the new parts take the place of.
  const parts = pieces(part);
  const gone = new Set(parts.filter(p => (p.dark && p.count < 40 && p.low[1] > 11.3 && p.high[0] < -24.6) || p.dark && p.low[0] > -25.6 && p.high[0] < -18.5 && p.low[1] > 10.2 && p.high[1] > 11.3 && p.low[1] < 11.2 && !(p.high[0] > -19.5)).map(p => p.id)), hoodId = parts.filter(p => p.low[0] > 7 && p.high[0] < 24.8 && p.low[1] > 7.4 && p.high[2] > 8.5).map(p => p.id), badge = parts.find(p => p.low[0] > 24.2 && p.count > 800 && p.high[2] < 1.6)?.id;
  const lampIds = new Set(parts.filter(p => p.low[0] > 18.5 && p.high[0] < 24.3 && p.low[1] > 6.5 && p.high[1] < 8.4 && (p.low[2] > 5 || p.high[2] < -5)).map(p => p.id));
  // The bumper's paint is cut along the edge of the new recess: what lies outside of it stays.
  const cut = k => {
    let piece = [0, 1, 2].map(q => ({ p: [0, 1, 2].map(j => at(idx[k + q], j)), n: [0, 1, 2].map(j => part.nor[idx[k + q] * 3 + j] / 127) })), left = [];
    for (let i = 0; i < CUT.length && piece.length > 2; i++) {
      const [az, ay] = CUT[i], [bz, by] = CUT[(i + 1) % CUT.length], side = v => (bz - az) * (v.p[1] - ay) - (by - ay) * (v.p[2] - az), inner = [], outer = [];
      piece.forEach((v, q) => { const w = piece[(q + 1) % piece.length], a = side(v), b = side(w); (a >= 0 ? inner : outer).push(v); if (a * b < 0) { const t = a / (a - b), mix = f => v[f].map((c, j) => c + (w[f][j] - c) * t), m = { p: mix('p'), n: mix('n') }; inner.push(m); outer.push(m); } });
      if (outer.length > 2) left.push(outer); piece = inner;
    }
    if (piece.length < 3) return false;
    for (const l of left) for (let i = 1; i + 1 < l.length; i++) tris.push({ p: [l[0].p, l[i].p, l[i + 1].p], n: [l[0].n, l[i].n, l[i + 1].n], look: SKIN });
    return true;
  };
  const marker = (x, y, w) => x > -19.45 && x < -17.75 && y > 4.1 && y < 6.2 && w > 8.6; // the side markers behind the rear wheels, red as in America
  const keep = k => {
    const id = part.piece[k / 3], m = mat[idx[k]], shade = col[idx[k] * 3], [x, y, z] = middle(k), w = Math.abs(z);
    if (gone.has(id) || id === badge || (m !== PAINT && x > 8 && x < 10.2 && y > 6.8 && y < 8.4 && w > 8.5)) return false;
    if (hoodId.includes(id)) return !(m === PLAIN && x > 17 && y < 10.4) && !(m === PAINT && [0, 1, 2].every(q => { const a = at(idx[k + q], 0); return a > 19 && a < 22.9 && Math.abs(at(idx[k + q], 2)) < 3.9; }));
    if (x > 18.95 && x < 23.95 && y > 6.68 && y < 7.95 && w > 5.62 && w < 9.55 && m === PLAIN) return false; // lamp.mjs has the inside of the headlights
    if (m === METAL && shade > 240 && x > 10.5 && x < 11.8 && y < 5.6 && w > 9) return false; // white clips in the front arches
    if (lampIds.has(id)) return true;
    if (wasNose([x, y, z])) return false;
    if (m === PAINT && y > 10 && [0, 1, 2].every(q => at(idx[k + q], 0) < -22.12 && Math.abs(at(idx[k + q], 2)) < 7.08)) return false; // the lid under the ducktail
    if (!marker(x, y, w) && wasTail([x, y, z], m !== PAINT)) return false;
    return !(m === PAINT && x < -24 && cut(k));
  };
  // The housings of the tail lamps are glossy black.
  const shiny = { mat: GLOSS, col: [7, 7, 8], id: 0 }, recolour = k => { const [x, y, z] = middle(k), w = Math.abs(z); return mat[idx[k]] === 4 && marker(x, y, w) ? { mat: GLOSS, col: [120, 9, 10], id: 2 } : mat[idx[k]] !== PLAIN ? null : x < -21.5 && y > 8.1 && y < 10.25 && w > 4.7 && w < 8.6 ? shiny : x < -24 && y > 8 && y < 9.4 && w < 0.7 ? { mat: METAL, col: col.subarray(idx[k] * 3, idx[k] * 3 + 3).map(v => Math.min(255, v * 1.25)), id: 1 } : null; };
  const tris = S.tris;
  return joined(part, tris, { keep, recolour });
}

/** The pieces that hang together in a part: { id, count, low, high, dark }. part.piece gets the piece of each triangle. */
function pieces(part) {
  const { pos, idx, mat, sc, c } = part, n = mat.length, first = new Map(), up = new Int32Array(n), root = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
  for (let i = 0; i < n; i++) { const key = `${pos[i * 3]},${pos[i * 3 + 1]},${pos[i * 3 + 2]}`; if (!first.has(key)) first.set(key, i); up[i] = first.get(key); }
  for (let k = 0; k < idx.length; k += 3) for (const j of [1, 2]) { const a = root(idx[k]), b = root(idx[k + j]); if (a !== b) up[b] = a; }
  const all = new Map(); part.piece = new Int32Array(idx.length / 3);
  for (let k = 0; k < idx.length; k += 3) {
    const id = root(idx[k]), p = all.get(id) || { id, count: 0, low: [99, 99, 99], high: [-99, -99, -99], dark: true };
    all.set(id, p); p.count++; part.piece[k / 3] = id; if (mat[idx[k]] !== PLAIN) p.dark = false;
    for (let q = 0; q < 3; q++) for (let j = 0; j < 3; j++) { const v = pos[idx[k + q] * 3 + j] * sc + c[j]; p.low[j] = Math.min(p.low[j], v); p.high[j] = Math.max(p.high[j], v); }
  }
  return [...all.values()];
}
