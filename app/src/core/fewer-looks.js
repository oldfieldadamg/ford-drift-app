// Fewer triangles for a part with several looks: paint, glass, trim of one colour. For small copies (simple-model.js).
const PAINT = 1, LIGHTS = [2, 3], GLASS = 4, NEXT = 40; // NEXT: colours closer than this count as one, of 255
const CREASE = Math.cos(38 * Math.PI / 180);

/** One colour for each look: models have hundreds that hardly differ, and each of them would be a surface of its own. Every triangle gets one look, so points between two are there twice. */
export function calm(part) {
  const { idx, mat, col } = part, T = idx.length / 3, exact = new Map();
  for (let t = 0; t < T; t++) {
    const own = [0, 1, 2].map(k => (col[idx[t * 3] * 3 + k] + col[idx[t * 3 + 1] * 3 + k] + col[idx[t * 3 + 2] * 3 + k]) / 3 >> 2), m = mat[idx[t * 3]], key = (m === 1 || m === GLASS ? [m] : [m, ...own]).join(); // the paint has the player's colour, a pane none
    if (!exact.has(key)) exact.set(key, { m, sum: [0, 0, 0], tris: [] });
    const e = exact.get(key); e.tris.push(t); own.forEach((v, k) => { e.sum[k] += v * 4 + 2; });
  }
  const looks = [];
  for (const e of [...exact.values()].sort((a, b) => b.tris.length - a.tris.length)) {
    const c = e.sum.map(v => v / e.tris.length), same = looks.find(l => l.m === e.m && Math.hypot(...l.c.map((v, k) => v - c[k])) < NEXT);
    if (same) same.tris.push(...e.tris); else looks.push({ m: e.m, c, tris: [...e.tris] });
  }
  const out = { pos: [], nor: [], col: [], mat: [], idx: new Uint32Array(idx.length) };
  for (const { m, c, tris } of looks) {
    const now = new Map();
    for (const t of tris) for (let j = 0; j < 3; j++) {
      const i = idx[t * 3 + j];
      if (!now.has(i)) { now.set(i, out.mat.length); out.pos.push(...part.pos.subarray(i * 3, i * 3 + 3)); out.nor.push(...part.nor.subarray(i * 3, i * 3 + 3)); out.col.push(...c.map(Math.round)); out.mat.push(m); }
      out.idx[t * 3 + j] = now.get(i);
    }
  }
  return { name: part.name, c: part.c, sc: part.sc, idx: out.idx, pos: Int16Array.from(out.pos), nor: Int8Array.from(out.nor), col: Uint8Array.from(out.col), mat: Uint8Array.from(out.mat) };
}

/** part: from calm(). most: triangles. move: nothing moves further than this, in game units, even if more triangles are left then. share: of all triangles, for grilles, linings and other things without paint. Points in one place are one for each look, so the simplifier knows where two looks meet and only shortens that edge along itself. */
export function less(part, most, simplifier, move, share = 1) {
  const { pos, idx, mat, col, sc, c } = part, ids = new Map(), place = [], from = [], tris = [], known = new Set();
  const at = i => { const p = [0, 1, 2].map(j => pos[i * 3 + j] * sc), key = `${p.map(v => Math.round(v * 80))} ${mat[i]} ${col.subarray(i * 3, i * 3 + 3)}`; if (!ids.has(key)) { ids.set(key, from.length); from.push(i); place.push(...p.map(v => Math.round(v * 80) / 80)); } return ids.get(key); };
  for (let t = 0; t < idx.length; t += 3) {
    const v = [at(idx[t]), at(idx[t + 1]), at(idx[t + 2])], id = [...v].sort((a, b) => a - b).join();
    if (v[0] !== v[1] && v[1] !== v[2] && v[0] !== v[2] && !known.has(id)) { known.add(id); tris.push(...v); }
  }
  const all = Uint32Array.from(tris), points = Float32Array.from(place);
  let made = all;
  if (made.length / 3 > most) { // first the trim alone, or a grille of a thousand thin bars costs the doors their shape
    const fixed = Uint8Array.from(from, i => +(mat[i] === PAINT || mat[i] === GLASS || LIGHTS.includes(mat[i]))), trim = count(made, i => !fixed[i]), over = trim - Math.round(most * share);
    if (over > 0) made = simplifier.simplifyWithAttributes(made, points, 3, new Float32Array(from.length), 1, [0], fixed, made.length - over * 3, move * 2, ['ErrorAbsolute', 'Prune'])[0];
    if (made.length / 3 > most) made = simplifier.simplify(made, points, 3, most * 3, move, ['ErrorAbsolute', 'Prune'])[0];
  }
  return shaded(points, made, i => ({ mat: mat[from[i]], col: col.subarray(from[i] * 3, from[i] * 3 + 3) }), { name: part.name, c, sc });
}

const count = (idx, is) => { let n = 0; for (let t = 0; t < idx.length; t += 3) n += is(idx[t]); return n; };

/** Directions from the triangles around each point, apart where the surface has an edge. Files are not careful about which side is the front, so a neighbour that looks the other way is turned round. */
function shaded(place, idx, look, { name, c, sc }) {
  const face = [], around = new Map(), out = { pos: [], nor: [], col: [], mat: [], idx: [] }, p = i => place.subarray(i * 3, i * 3 + 3);
  for (let t = 0; t < idx.length; t += 3) {
    const [a, b, d] = [p(idx[t]), p(idx[t + 1]), p(idx[t + 2])], u = [0, 1, 2].map(j => b[j] - a[j]), w = [0, 1, 2].map(j => d[j] - a[j]);
    face.push([u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]);
    for (let j = 0; j < 3; j++) { const i = idx[t + j]; if (!around.has(i)) around.set(i, []); around.get(i).push(t / 3); }
  }
  const size = face.map(n => Math.hypot(...n) || 1e-9), made = new Map();
  for (let t = 0; t < idx.length; t += 3) for (let j = 0; j < 3; j++) {
    const i = idx[t + j], f = t / 3, own = face[f], sum = [0, 0, 0];
    for (const g of around.get(i)) { const dot = (own[0] * face[g][0] + own[1] * face[g][1] + own[2] * face[g][2]) / size[f] / size[g]; if (Math.abs(dot) > CREASE) for (let q = 0; q < 3; q++) sum[q] += face[g][q] * Math.sign(dot); }
    const l = Math.hypot(...sum) || 1, n = sum.map(v => Math.round(v / l * 127)), key = `${i}|${n.map(v => v >> 3)}`;
    if (!made.has(key)) { const { mat, col } = look(i); made.set(key, out.mat.length); out.pos.push(...p(i)); out.nor.push(...n); out.col.push(...col); out.mat.push(mat); }
    out.idx.push(made.get(key));
  }
  return { name, c, sc, pos: Int16Array.from(out.pos, v => Math.round(v / sc)), nor: Int8Array.from(out.nor), col: Uint8Array.from(out.col), mat: Uint8Array.from(out.mat), idx: Uint32Array.from(out.idx) };
}

const WOVEN = 16;
/** Carbon fibre is far darker under its lacquer (render/materials.js) than its colour says, and the small copies have no such lacquer. */
export const plainer = part => ({ ...part, col: part.col.map((v, i) => (part.mat[i / 3 | 0] === WOVEN ? v * 0.4 : v)) });

const LAP = 5; // how high up in the car every pane faces away from, game units
const PANE = 4; // game units: a pane takes its directions from this far around, for at its edge the model's turn away, and a large triangle would carry that across the glass
function paneOf({ pos, idx, mat, sc, c }) {
  const list = [];
  for (let t = 0; t < idx.length; t += 3) if (mat[idx[t]] === GLASS) {
    const [a, b, d] = [0, 1, 2].map(j => [0, 1, 2].map(k => pos[idx[t + j] * 3 + k] * sc + c[k])), u = b.map((v, k) => v - a[k]), w = d.map((v, k) => v - a[k]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], area = Math.hypot(...n);
    if (area > 1e-4) list.push({ at: a.map((v, k) => (v + b[k] + d[k]) / 3), n, area });
  }
  return (p, own) => {
    let best, most = 0; const near = [];
    for (const f of list) { const d = Math.hypot(f.at[0] - p[0], f.at[1] - p[1], f.at[2] - p[2]); if (d > PANE) continue; const like = (f.n[0] * own[0] + f.n[1] * own[1] + f.n[2] * own[2]) / f.area, w = Math.exp(-((d / 1.6) ** 2)) * like ** 8; near.push([f, w]); if (w * f.area > most) { most = w * f.area; best = f; } } // like: the corner of a side window lies close to the rear one
    const sum = [0, 0, 0]; if (!best) return sum;
    for (const [{ n, area }, w] of near) { const dot = (n[0] * best.n[0] + n[1] * best.n[1] + n[2] * best.n[2]) / area / best.area; if (Math.abs(dot) > 0.8) for (let k = 0; k < 3; k++) sum[k] += n[k] * w * Math.sign(dot); }
    const out = sum[0] * p[0] + sum[1] * (p[1] - LAP) + sum[2] * p[2] < 0 ? -1 : 1; // panes have an inner and an outer side, and a triangle between a point of each would shine in the middle
    return sum.map(v => v * out);
  };
}

const REACH = 0.7, CELL = 0.7; // game units: from how far away a point takes its direction
/** Gives each point of a simple shape the direction that the full model has there, so that the light runs over it as over the model, however few triangles are left. */
export function turned(part, from) {
  const cells = new Map(), at = (p, i) => [0, 1, 2].map(j => p.pos[i * 3 + j] * p.sc + p.c[j]), key = (x, y, z) => (x + 512) * 1048576 + (y + 512) * 1024 + z + 512, pane = paneOf(from), used = new Set(from.idx), nor = part.nor.slice();
  for (const i of used) { const k = key(...at(from, i).map(v => Math.floor(v / CELL))); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(i); }
  for (let i = 0; i < part.mat.length; i++) {
    const p = at(part, i), [a, b, c] = p.map(v => Math.floor(v / CELL)), own = [0, 1, 2].map(j => part.nor[i * 3 + j] / 127), sum = [0, 0, 0];
    for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) for (const q of cells.get(key(a + x, b + y, c + z)) || []) {
      if (from.mat[q] !== part.mat[i]) continue;
      const r = at(from, q), d = Math.hypot(r[0] - p[0], r[1] - p[1], r[2] - p[2]); if (d > REACH) continue;
      const n = [0, 1, 2].map(j => from.nor[q * 3 + j] / 127), dot = n[0] * own[0] + n[1] * own[1] + n[2] * own[2], w = Math.max(0, Math.abs(dot) - 0.6) * Math.exp(-((d / 0.12) ** 2)) + 1e-9 * (Math.abs(dot) > 0.6);
      for (let j = 0; j < 3; j++) sum[j] += n[j] * w * Math.sign(dot);
    }
    if (part.mat[i] === GLASS) pane(p, own).forEach((v, j) => { sum[j] = v || sum[j]; });
    const l = Math.hypot(...sum); if (l > 0) for (let j = 0; j < 3; j++) nor[i * 3 + j] = Math.round(sum[j] / l * 127);
  }
  return { ...part, nor, idx: faced(part, nor) };
}

/** Every triangle the way round that its directions say, or the graphics card takes some of a pane for its back and mirrors the ground in them. */
function faced({ pos, idx }, nor) {
  const out = idx.slice();
  for (let t = 0; t < idx.length; t += 3) {
    const [a, b, d] = [0, 1, 2].map(j => idx[t + j] * 3), u = [0, 1, 2].map(k => pos[b + k] - pos[a + k]), w = [0, 1, 2].map(k => pos[d + k] - pos[a + k]);
    const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    if (n.reduce((s, v, k) => s + v * (nor[a + k] + nor[b + k] + nor[d + k]), 0) < 0) { out[t + 1] = idx[t + 2]; out[t + 2] = idx[t + 1]; }
  }
  return out;
}
