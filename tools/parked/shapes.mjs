// What make.mjs takes the cars of a full parking lot apart with: directions and shade from the full model for a shape with fewer triangles, and what one sees through the windows.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { gunzipSync } from 'node:zlib';
import { readPart } from '../../app/src/core/model.js';
import { GLASS, METAL, PAINT, PLAIN } from '../detailed-car.mjs';

const COAT = 12, PICTURES = [11, 15];
const data = new URL('../../app/data/', import.meta.url);

/** A model of the game with its parts as arrays; what has the car's picture on it gets the picture's colours. */
export function open(id) {
  const meta = JSON.parse(readFileSync(new URL(`models/${id}.json`, data))), raw = readFileSync(new URL(`models/${id}.bin`, data)), b = raw[0] === 0x1f && raw[1] === 0x8b ? gunzipSync(raw) : raw, buffer = b.buffer.slice(b.byteOffset, b.byteOffset + b.length);
  const picture = meta.picture && points(new URL(`models/${id}.webp`, data).pathname);
  return { meta, parts: meta.parts.map(p => {
    const part = readPart(buffer, p), uv = Number.isInteger(p.uv) && new Uint16Array(buffer, p.uv, p.v * 2);
    if (uv && picture) part.mat.forEach((m, i) => { if (PICTURES.includes(m)) { const x = Math.min(picture.w - 1, uv[i * 2] / 65535 * picture.w | 0), y = Math.min(picture.h - 1, uv[i * 2 + 1] / 65535 * picture.h * (m === 15 ? 0.5 : 1) | 0), at = (y * picture.w + x) * 3; for (let k = 0; k < 3; k++) part.col[i * 3 + k] = picture.rgb[at + k]; } });
    part.mat = part.mat.map(m => (m <= METAL ? m : m === COAT ? PAINT : PLAIN));
    return part;
  }) };
}
function points(file) { // 256 points wide is enough for a colour at each corner
  const out = execFileSync('python3', ['-c', 'import sys\nfrom PIL import Image\ni=Image.open(sys.argv[1]).convert("RGB"); i=i.resize((256, max(1, 256*i.height//i.width)), Image.BOX); sys.stdout.buffer.write(i.width.to_bytes(4,"little")+i.height.to_bytes(4,"little")+i.tobytes())', file], { maxBuffer: 1 << 26 });
  return { w: out.readUInt32LE(0), h: out.readUInt32LE(4), rgb: out.subarray(8) };
}

const POINTS = 720, CLOSE = 0.03, SHOWN = 0.3; // of each view; how far behind the front something may lie and still be part of it, game units; which share of a triangle must be seen
/** The triangles that one sees from outside, from 26 sides: like outside() in app/src/core/simple-model.js, but with finer pictures, and slivers along an edge stay: from close by a car without them has cracks. */
function shown(part) {
  const { pos, idx, sc } = part, n = part.mat.length, T = idx.length / 3, seen = new Uint8Array(T), met = new Uint8Array(T), depth = new Float32Array(POINTS * POINTS), px = new Float32Array(n), py = new Float32Array(n), pz = new Float32Array(n);
  let most = 1; for (const v of pos) most = Math.max(most, Math.abs(v));
  const k = POINTS / 2 / (most * 1.45);
  for (let side = 0; side < 27; side++) {
    if (side === 13) continue; // the middle is no direction
    const d = [side % 3 - 1, Math.floor(side / 3) % 3 - 1, Math.floor(side / 9) - 1], l = Math.hypot(...d), [a, b, c] = d.map(v => v / l), flat = Math.hypot(a, c), [ux, uz] = flat > 0.01 ? [-c / flat, a / flat] : [1, 0], [vx, vy, vz] = [-b * uz, uz * a - ux * c, b * ux];
    for (let i = 0; i < n; i++) { const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2]; px[i] = (x * ux + z * uz) * k + POINTS / 2; py[i] = (x * vx + y * vy + z * vz) * k + POINTS / 2; pz[i] = (x * a + y * b + z * c) * sc; }
    depth.fill(-Infinity);
    for (const last of [false, true]) for (let t = 0; t < T; t++) {
      if (last && seen[t]) continue;
      const i = idx[t * 3], j = idx[t * 3 + 1], m = idx[t * 3 + 2], area = (px[j] - px[i]) * (py[m] - py[i]) - (px[m] - px[i]) * (py[j] - py[i]); if (Math.abs(area) < 1e-6) continue;
      const x1 = Math.min(POINTS - 1, Math.floor(Math.max(px[i], px[j], px[m]))), y1 = Math.min(POINTS - 1, Math.floor(Math.max(py[i], py[j], py[m]))); let covers = 0, wins = 0;
      for (let y = Math.max(0, Math.ceil(Math.min(py[i], py[j], py[m]))); y <= y1; y++) for (let x = Math.max(0, Math.ceil(Math.min(px[i], px[j], px[m]))); x <= x1; x++) {
        const wj = ((x - px[i]) * (py[m] - py[i]) - (px[m] - px[i]) * (y - py[i])) / area, wm = ((px[j] - px[i]) * (y - py[i]) - (x - px[i]) * (py[j] - py[i])) / area; if (wj < 0 || wm < 0 || wj + wm > 1) continue;
        const z = pz[i] + (pz[j] - pz[i]) * wj + (pz[m] - pz[i]) * wm, at = y * POINTS + x;
        if (!last) { if (z > depth[at]) depth[at] = z; } else { covers++; if (z > depth[at] - CLOSE) wins++; }
      }
      if (last && covers) { met[t] = 1; if (wins > covers * SHOWN) seen[t] = 1; }
    }
  }
  for (let turn = 0; turn < 3; turn++) { const near = new Set(); for (let t = 0; t < T; t++) if (seen[t]) for (let j = 0; j < 3; j++) near.add(idx[t * 3 + j]); for (let t = 0; t < T; t++) if (!met[t] && [0, 1, 2].some(j => near.has(idx[t * 3 + j]))) seen[t] = 1; } // no point of any picture met it: it goes with its neighbours
  return seen;
}

const chosen = (part, keep) => ({ ...part, idx: part.idx.filter((_, i) => keep(Math.floor(i / 3))) });
/** The body in pieces: { body, hood, panes, inside }, only what one can see from outside. hood: [from, to], its triangles in the file. inside: what is behind the glass. */
export function apart(body, hood = [0, 0]) {
  const known = new Set(), twice = Array.from({ length: body.idx.length / 3 }, (_, t) => { const k = [0, 1, 2].map(j => body.pos.subarray(body.idx[t * 3 + j] * 3, body.idx[t * 3 + j] * 3 + 3).join()).sort().join(' '); return known.has(k) || !known.add(k); }), of = chosen(body, t => !twice[t]); // some models have every panel twice
  const glass = t => of.mat[of.idx[t * 3]] === GLASS, isHood = (from => t => from[t] >= hood[0] && from[t] < hood[1])(twice.flatMap((v, t) => (v ? [] : [t]))), closed = shown(of), panes = [], solid = [];
  for (let t = 0; t < closed.length; t++) (glass(t) ? panes : solid).push(t);
  const through = shown(chosen(of, t => !glass(t))), open = new Uint8Array(closed.length); solid.forEach((t, i) => { open[t] = through[i]; });
  return { body: chosen(of, t => closed[t] && !glass(t) && !isHood(t)), hood: chosen(of, t => closed[t] && isHood(t)), panes: chosen(of, t => closed[t] && glass(t)), inside: chosen(of, t => open[t] && !closed[t] && !glass(t)) };
}

const REACH = 0.7, CELL = 0.7; // game units: from how far away a point takes its direction
/** Gives each point of a simple shape the direction that the full model has there, so that the light runs over it as over the model, however few triangles are left. */
export function turned(part, from) {
  const cells = new Map(), at = (p, i) => [0, 1, 2].map(j => p.pos[i * 3 + j] * p.sc + p.c[j]), key = (x, y, z) => (x + 512) * 1048576 + (y + 512) * 1024 + z + 512, used = new Set(from.idx), nor = part.nor.slice();
  for (const i of used) { const k = key(...at(from, i).map(v => Math.floor(v / CELL))); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(i); }
  for (let i = 0; i < part.mat.length; i++) {
    const p = at(part, i), [a, b, c] = p.map(v => Math.floor(v / CELL)), own = [0, 1, 2].map(j => part.nor[i * 3 + j] / 127), sum = [0, 0, 0];
    for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) for (const q of cells.get(key(a + x, b + y, c + z)) || []) {
      if (from.mat[q] !== part.mat[i]) continue;
      const r = at(from, q), d = Math.hypot(r[0] - p[0], r[1] - p[1], r[2] - p[2]); if (d > REACH) continue;
      const n = [0, 1, 2].map(j => from.nor[q * 3 + j] / 127), dot = n[0] * own[0] + n[1] * own[1] + n[2] * own[2], w = Math.max(0, Math.abs(dot) - 0.6) * Math.exp(-((d / 0.12) ** 2)) + 1e-9 * (Math.abs(dot) > 0.6);
      for (let j = 0; j < 3; j++) sum[j] += n[j] * w * Math.sign(dot);
    }
    const l = Math.hypot(...sum); if (l > 0) for (let j = 0; j < 3; j++) nor[i * 3 + j] = Math.round(sum[j] / l * 127);
  }
  return { ...part, nor };
}
