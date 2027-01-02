// The lamps of the cars, each with its job (daytime light, low beam, marker, tail, brake, reverse): node tools/lamps.mjs [id ...]
// Reads tools/lamps/cars.mjs, which says what shines on each car, and puts the triangles that shine as parts of their own at the end of the car's file in app/data/models/ and of its small copy in
// app/data/models-small/ (app/src/core/lamp-jobs.js). Everything else in the files stays as it is, so it can run again. car-shade.mjs calls it, so a car that is made anew gets its lamps with its shade.
// --list shows what each rule found. All cars: 10 s.
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { gunzipSync, gzipSync } from 'node:zlib';
import { MeshoptSimplifier } from 'three/addons/libs/meshopt_simplifier.module.js';
import { isLamps, JOBS } from '../app/src/core/lamp-jobs.js';
import { readPart } from '../app/src/core/model.js';
import { fewer } from '../app/src/core/simple-model.js';
import { CARS, HUES } from './lamps/cars.mjs';

const at = f => new URL('../app/data/' + f, import.meta.url), PAINT = 1, GLASS = 4;
const OFF = 0.03; // how far in front of its lens a lamp is, game units: 3 mm
const MOST = 1200, NEAR = 700, FAR = 160; // triangles of all lamps: of the model, and of the two shapes of its small copy

function read(folder, id, count) {
  const zip = fs.readFileSync(at(`${folder}/${id}.bin`)), raw = zip[0] === 0x1f && zip[1] === 0x8b ? gunzipSync(zip) : zip, meta = JSON.parse(fs.readFileSync(at(`${folder}/${id}.json`)));
  const old = meta.parts.filter(p => isLamps(p.name));
  if (count) return old.reduce((n, p) => n + p.t, 0);
  const end = old.length ? Math.min(...old.map(p => p.pos)) : raw.length;
  meta.parts = meta.parts.filter(p => !isLamps(p.name));
  return { meta, raw: raw.subarray(0, end), buffer: raw.buffer.slice(raw.byteOffset, raw.byteOffset + end) };
}

/** Adds parts at the end of the file and leaves the rest alone. */
function write(folder, id, { meta, raw }, parts) {
  const pieces = [raw];
  let end = raw.length;
  const put = a => { const gap = -end & 3; pieces.push(Buffer.alloc(gap), Buffer.from(a.buffer, a.byteOffset, a.byteLength)); const from = end + gap; end = from + a.byteLength; return from; };
  const table = parts.filter(p => p.idx.length).map(p => ({ name: p.name, v: p.mat.length, t: p.idx.length / 3, c: p.c, sc: p.sc, pos: put(p.pos), nor: put(p.nor), col: put(p.col), mat: put(p.mat), idx: put(p.idx) }));
  const all = Buffer.concat(pieces), file = at(`${folder}/${id}.bin`);
  if (!gunzipSync(fs.readFileSync(file)).equals(all)) fs.writeFileSync(file, gzipSync(all, { level: 9 })); // or it would only undo what squeeze.py has packed better
  fs.writeFileSync(at(`${folder}/${id}.json`), JSON.stringify({ ...meta, parts: [...meta.parts, ...table] }) + '\n');
}

/** Which surface a line along an axis meets first. axis: 0 along the car, 2 across it; from: 1 seen from the front or the right, -1 from the other side. Returns (a, b) => place on that axis; a: along the other flat axis, b: height. */
function facing(part, axis, from, glass) {
  const { pos, idx, mat, c, sc } = part, other = 2 - axis, cells = new Map(), key = (a, b) => Math.floor(a * 2) * 4096 + Math.floor(b * 2);
  const P = (i, k) => pos[i * 3 + k] * sc + c[k];
  for (let k = 0; k < idx.length; k += 3) {
    if (!glass && mat[idx[k]] === GLASS) continue;
    const a = [0, 1, 2].map(j => P(idx[k + j], other)), b = [0, 1, 2].map(j => P(idx[k + j], 1));
    for (let x = Math.floor(Math.min(...a) * 2); x <= Math.floor(Math.max(...a) * 2); x++) for (let y = Math.floor(Math.min(...b) * 2); y <= Math.floor(Math.max(...b) * 2); y++) {
      const id = x * 4096 + y;
      if (!cells.has(id)) cells.set(id, []);
      cells.get(id).push(k);
    }
  }
  return (a, b, limit = Infinity) => {
    let best;
    for (const k of cells.get(key(a, b)) || []) {
      const [i, j, m] = [idx[k], idx[k + 1], idx[k + 2]], ax = P(i, other), ay = P(i, 1), bx = P(j, other) - ax, by = P(j, 1) - ay, cx = P(m, other) - ax, cy = P(m, 1) - ay, area = bx * cy - cx * by;
      if (Math.abs(area) < 1e-9) continue;
      const u = ((a - ax) * cy - cx * (b - ay)) / area, v = (bx * (b - ay) - (a - ax) * by) / area;
      if (u < -1e-6 || v < -1e-6 || u + v > 1 + 1e-6) continue;
      const d = P(i, axis) * (1 - u - v) + P(j, axis) * u + P(m, axis) * v;
      if (d * from < limit && (best === undefined || d * from > best * from)) best = d;
    }
    return best;
  };
}

/** Shapes of cars.mjs as triangles of points [a, height]. */
function outline({ disc, bar, poly }) {
  const quad = (a, b, c, d) => [[a, b, c], [c, b, d]];
  if (disc) { // a middle and two rings, so that it lies on a round lens
    const [a, b, r, tall = r] = disc, n = 14, p = (k, s) => [a + s * r * Math.cos(k / n * 2 * Math.PI), b + s * tall * Math.sin(k / n * 2 * Math.PI)];
    return Array.from({ length: n }, (_, k) => [[[a, b], p(k, 0.55), p(k + 1, 0.55)], ...quad(p(k, 1), p(k + 1, 1), p(k, 0.55), p(k + 1, 0.55))]).flat();
  }
  if (bar) { // from one end to the other, as high as it says: [a0, b0, a1, b1, height]
    const [a0, b0, a1, b1, tall] = bar, n = Math.max(1, Math.round(Math.hypot(a1 - a0, b1 - b0) / 0.25)), rows = Math.max(1, Math.round(tall / 0.15)), upright = Math.abs(b1 - b0) > Math.abs(a1 - a0);
    const p = (k, row) => { const s = (row / rows - 0.5) * tall; return [a0 + (a1 - a0) * k / n + (upright ? s : 0), b0 + (b1 - b0) * k / n + (upright ? 0 : s)]; };
    return Array.from({ length: n * rows }, (_, i) => { const k = i % n, row = Math.floor(i / n); return quad(p(k, row), p(k + 1, row), p(k, row + 1), p(k + 1, row + 1)); }).flat();
  }
  return poly.slice(2).map((q, k) => [poly[0], poly[k + 1], q]);
}

/** The lamps of a body as [{ job, rule, corners: [[x, y, z] x 3], normals, colour, lid }]. */
function shining(id, { meta, buffer }) {
  const body = readPart(buffer, meta.parts.find(p => p.name === 'body')), { pos, nor, col, mat, idx, c, sc } = body, { pick = [], draw = [] } = CARS[id], out = [];
  const lids = (meta.panels || []).filter(p => p.name.startsWith('pop_')), lidOf = t => lids.find(p => t >= p.from && t < p.to), P = i => [0, 1, 2].map(k => pos[i * 3 + k] * sc + c[k]);
  for (let k = 0; k < idx.length; k += 3) {
    const m = mat[idx[k]], corners = [0, 1, 2].map(j => P(idx[k + j])), [x, y, z] = [0, 1, 2].map(a => (corners[0][a] + corners[1][a] + corners[2][a]) / 3), rgb = [0, 1, 2].map(a => (col[idx[k] * 3 + a] + col[idx[k + 1] * 3 + a] + col[idx[k + 2] * 3 + a]) / 3);
    const within = (v, range) => !range || v >= range[0] && v <= range[1];
    const rule = pick.findIndex(r => (r.of || [2, 3]).includes(m) && within(x, r.x) && within(y, r.y) && within(Math.abs(z), r.z) && (!r.hue || HUES[r.hue](...rgb)) && (!r.where || r.where(x, y, Math.abs(z))));
    if (rule < 0 || !pick[rule].job) continue;
    const normals = [0, 1, 2].map(j => { const n = [0, 1, 2].map(a => nor[idx[k + j] * 3 + a] / 127), lid = lidOf(k / 3), s = lid ? Math.sign(n[0] * Math.cos(-lid.open) - n[1] * Math.sin(-lid.open)) || 1 : (Math.abs(n[0]) > 0.2 ? n[0] * x : n[2] * z) < 0 ? -1 : 1; // some panels of the models look inwards; a lens on a lid looks ahead once that is raised
      return n.map(v => v * s); });
    out.push({ job: pick[rule].job, rule: `pick ${rule}`, corners: corners.map((q, j) => (pick[rule].ahead ? [q[0] + Math.sign(x) * pick[rule].ahead[0], q[1], q[2] + Math.sign(z) * pick[rule].ahead[1]] : q.map((v, a) => v + normals[j][a] * OFF))), normals: pick[rule].ahead ? normals.map(() => [0.8, -0.6, 0]) : normals, colour: pick[rule].paint, lid: lidOf(k / 3) });
  }
  const seen = {};
  draw.forEach((r, n) => {
    const axis = r.on === 'side' ? 2 : 0;
    for (const side of r.once ? [1] : [1, -1]) {
      const from = axis ? side : r.on === 'back' ? -1 : 1, meets = seen[`${axis} ${from} ${!!r.glass}`] ||= facing(body, axis, from, r.glass), flip = axis ? 1 : side;
      const triangles = outline(r), limit = r.behind ?? Infinity, hits = triangles.flat().map(([a, b]) => meets(a * flip, b, limit)).filter(v => v !== undefined).sort((a, b) => a - b), level = r.level && meets(r.level[0] * flip, r.level[1]) - from * r.level[2], usual = r.along?.[0] ?? level ?? (r.front ? hits.at(from > 0 ? -1 : 0) : hits[hits.length >> 1]); // level: as deep as this point [a, height], and so much further in. front: as its foremost point
      if (usual === undefined) throw new Error(`${id}: nothing there for draw ${n}`);
      const place = ([a, b]) => { let d = r.along ? r.along[0] + (r.along[1] - r.along[0]) * (a - r.bar[0]) / (r.bar[2] - r.bar[0]) : r.flat || r.front || r.level ? usual : meets(a * flip, b, limit) ?? usual; if (!r.along && Math.abs(d - usual) > (r.bend ?? 0.6)) d = usual; d += from * (r.lift ?? OFF * 1.5); return axis ? [a, b, d] : [d, b, a * flip]; };
      for (const t of triangles) out.push({ job: r.job, rule: `draw ${n}`, corners: t.map(place), normals: t.map(() => (axis ? [0, 0, side] : [from, 0, 0])), colour: r.paint });
    }
  });
  return { body, list: out };
}

/** Triangles as a part, equal points once. */
function pack(name, { c, sc }, list) {
  const known = new Map(), idx = [], pos = [], nor = [], col = [], mat = [], whole = v => Math.max(-32767, Math.min(32767, Math.round(v)));
  for (const t of list) t.corners.forEach((q, j) => {
    const row = [...q.map((v, a) => whole((v - c[a]) / sc)), ...t.normals[j].map(v => whole(v * 127)), ...t.colour.map(whole), t.job], key = row.join();
    if (!known.has(key)) { known.set(key, mat.length); pos.push(...row.slice(0, 3)); nor.push(...row.slice(3, 6)); col.push(...row.slice(6, 9)); mat.push(t.job); }
    idx.push(known.get(key));
  });
  return { name, c, sc, pos: Int16Array.from(pos), nor: Int8Array.from(nor), col: Uint8Array.from(col), mat: Uint8Array.from(mat), idx: Uint32Array.from(idx) };
}

const NEXT = 1; // game units: triangles closer than this belong to one lamp
/** The lamps among these triangles, each by itself. Put together from fewer points, two lamps on either side of the car once became one bar right across it. */
function loose(list) {
  const cells = new Map(), root = list.map((_, i) => i), find = i => { while (root[i] !== i) i = root[i] = root[root[i]]; return i; };
  list.forEach((t, i) => { for (const q of t.corners) { const key = q.map(v => Math.floor(v / NEXT)).join(); if (cells.has(key)) root[find(i)] = find(cells.get(key)); else cells.set(key, i); } });
  for (const [key, i] of cells) { const [x, y, z] = key.split(',').map(Number); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) { const j = cells.get([x + a, y + b, z + c].join()); if (j !== undefined) root[find(j)] = find(i); } }
  return [...Map.groupBy(list, (_, i) => find(i)).values()];
}

/** At most about this many triangles, shared out among the jobs and colours, so that no small lamp is lost for a large one. */
function lighterLamps(name, body, list, most, apart = false) {
  if (list.length <= most) return pack(name, body, list);
  const jobs = [...Map.groupBy(list, t => `${t.job} ${t.colour}`).values()].flatMap(own => (apart ? loose(own) : [own])), least = Math.floor(most / jobs.length / 3), rest = most - least * jobs.length;
  const kept = jobs.flatMap(own => {
    const part = pack('lamps', body, own), n = (apart ? Math.max(2, least) : least) + Math.floor(rest * own.length / list.length), p = own.length > n ? fewer(part, n, MeshoptSimplifier) : part;
    const point = i => [0, 1, 2].map(a => p.pos[i * 3 + a] * p.sc + p.c[a]);
    return Array.from({ length: p.idx.length / 3 }, (_, t) => { const ends = [0, 1, 2].map(j => p.idx[t * 3 + j]); return { job: own[0].job, corners: ends.map(point), normals: ends.map(i => [...p.nor.subarray(i * 3, i * 3 + 3)].map(v => v / 127)), colour: own[0].colour }; });
  });
  return pack(name, body, kept);
}

/** In a small copy windows are not clear and its shape is simpler, so a lamp behind its glass or inside the body comes to the surface. Where there is no surface at its height it stays: such a point once went to the middle of the car, as a bar of light along it. */
function surfaced(part, small, how) {
  const { pos, mat, c, sc } = part, all = { ...small, mat: small.mat.map(m => (m === GLASS ? 0 : m)) }, front = facing(all, 0, 1), back = facing(all, 0, -1), out = pos.slice();
  for (let i = 0; i < mat.length; i++) {
    const [x, y, z] = [0, 1, 2].map(a => pos[i * 3 + a] * sc + c[a]), hit = (x > 0 ? front : back)(z, y), by = hit === undefined ? NaN : (hit - x) * Math.sign(x);
    if (by > -how && by < 2.5) out[i * 3] = Math.max(-32767, Math.min(32767, Math.round((hit + Math.sign(x) * how - c[0]) / sc)));
  }
  return { ...part, pos: out };
}

/** Triangles of a lid as it stands while the lights are on. */
const raised = list => list.map(t => {
  const [[x, y]] = t.lid.hinge, [s, c] = [Math.sin(-t.lid.open), Math.cos(-t.lid.open)], turn = ([p, q, z]) => [p * c - q * s, p * s + q * c, z];
  return { ...t, corners: t.corners.map(([p, q, z]) => { const [a, b, w] = turn([p - x, q - y, z]); return [a + x, b + y, w]; }), normals: t.normals.map(turn) };
});
/** The pop-up headlights of a small copy, which is all one piece: they stand there raised while the lights are on, over the shut ones. */
function podOf(id, { meta, buffer }) {
  const { pos, nor, mat, idx, c, sc } = readPart(buffer, meta.parts.find(p => p.name === 'body')), out = [];
  for (const lid of (meta.panels || []).filter(p => p.name.startsWith('pop_'))) for (let t = lid.from; t < lid.to; t++) {
    const at = [0, 1, 2].map(j => idx[t * 3 + j]), job = { [PAINT]: JOBS.LID, 0: JOBS.POD, 12: JOBS.POD }[mat[at[0]]];
    if (job) out.push({ job, lid, colour: job === JOBS.LID ? [255, 255, 255] : [31, 31, 33], corners: at.map(i => [0, 1, 2].map(a => pos[i * 3 + a] * sc + c[a])), normals: at.map(i => [0, 1, 2].map(a => nor[i * 3 + a] / 127)) });
  }
  return raised(out);
}
/** Two parts in the same scale as one. */
function joined(a, b) {
  const all = k => { const list = new a[k].constructor(a[k].length + b[k].length); list.set(a[k]); list.set(b[k], a[k].length); return list; }, idx = all('idx');
  for (let i = a.idx.length; i < idx.length; i++) idx[i] += a.mat.length;
  return { ...a, idx, pos: all('pos'), nor: all('nor'), col: all('col'), mat: all('mat') };
}

/** Gives one car its lamps. */
export async function addLamps(id, list = false) {
  await MeshoptSimplifier.ready;
  const full = read('models', id), { body, list: lit } = shining(id, full);
  if (list) {
    const rules = {};
    for (const t of lit) (rules[`${Object.keys(JOBS).find(k => JOBS[k] === t.job)} ${t.rule}`] ||= []).push(t);
    for (const [name, ts] of Object.entries(rules)) { const range = a => { const v = ts.flatMap(t => t.corners.map(q => (a === 2 ? Math.abs(q[2]) : q[a]))); return `${Math.min(...v).toFixed(1)}..${Math.max(...v).toFixed(1)}`; }; console.log(`  ${name}: ${ts.length} at x ${range(0)}, y ${range(1)}, z ${range(2)}`); }
  }
  write('models', id, full, [lighterLamps('lamps', body, lit.filter(t => !t.lid), MOST), lighterLamps('lamps_pop', body, lit.filter(t => t.lid), MOST)]);
  const small = read('models-small', id), of = name => readPart(small.buffer, small.meta.parts.find(p => p.name === name)), pods = podOf(id, full), lifted = raised(lit.filter(t => t.lid));
  const made = (name, n, shape, how) => {
    const share = Math.round(n * 0.4), fixed = surfaced({ ...lighterLamps('lamps', body, lit.filter(t => !t.lid), pods.length ? n - share : n, true), name }, of(shape), how);
    return pods.length ? joined(joined(fixed, lighterLamps('lamps', body, lifted, Math.round(share / 5), true)), lighterLamps('lamps', body, pods, share, true)) : fixed;
  };
  const near = made('lamps', NEAR, 'body', 0.04), far = made('lampsfar', FAR, 'far', 0.12);
  write('models-small', id, small, [near, far]);
  console.log(`${id}: ${read('models', id, true)} triangles shine (of ${lit.length} found), ${near.idx.length / 3} and ${far.idx.length / 3} in the small copy`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const ids = process.argv.slice(2).filter(a => !a.startsWith('--'));
  for (const id of ids.length ? ids : Object.keys(CARS)) await addLamps(id, process.argv.includes('--list'));
}
