// Straighter panel edges and even light on models whose triangles were thinned out too roughly before we got them: there the gaps around doors and bonnet run in a zigzag, and the directions beside them make dents that are not there.
const GLASS = 4, STEPS = 12, IN = 0.5, OUT = -0.53; // Taubin's smoothing: a step in and a slightly larger one out, so that nothing shrinks
const MOST = 0.16, CORNER = Math.cos(50 * Math.PI / 180), CREASE = Math.cos(35 * Math.PI / 180); // how far a point may move (1.4 cm), what stays a corner, what stays an edge

/** part: from readPart() in model.js. Returns it with new places for the points along open edges, and new directions except on glass. */
export function smoothPanels(part) {
  const { mat, idx, sc } = part, n = mat.length, pos = Float64Array.from(part.pos), nor = part.nor.slice(), ids = new Map(), one = new Uint32Array(n);
  for (let i = 0; i < n; i++) {
    const key = `${part.pos[i * 3]},${part.pos[i * 3 + 1]},${part.pos[i * 3 + 2]}`;
    if (!ids.has(key)) ids.set(key, i);
    one[i] = ids.get(key);
  }
  const uses = new Map(), size = n + 1;
  for (let k = 0; k < idx.length; k += 3) for (let j = 0; j < 3; j++) {
    const a = one[idx[k + j]], b = one[idx[k + (j + 1) % 3]];
    if (a !== b) { const key = a < b ? a * size + b : b * size + a; uses.set(key, (uses.get(key) || 0) + 1); }
  }
  const beside = new Map(), join = (a, b) => { if (!beside.has(a)) beside.set(a, []); beside.get(a).push(b); };
  for (const [key, count] of uses) if (count === 1) { const a = Math.floor(key / size), b = key % size; join(a, b); join(b, a); }
  const line = [...beside].filter(([, l]) => l.length === 2);
  const at = (a, i) => [a[i * 3], a[i * 3 + 1], a[i * 3 + 2]], less = (a, b) => a.map((v, j) => v - b[j]), long = v => Math.hypot(...v), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  // A corner is where the line turns as seen from some way along it on both sides; a zigzag goes on the same way.
  const along = (from, to) => { let before = from, now = to; for (let k = 0; k < 3; k++) { const l = beside.get(now); if (l.length !== 2) break; [before, now] = [now, l[0] === before ? l[1] : l[0]]; if (now === from) break; } return at(pos, now); };
  const free = line.filter(([i, [a, b]]) => { const p = at(pos, i), u = less(p, along(i, a)), w = less(along(i, b), p); return dot(u, w) > CORNER * long(u) * long(w); });
  const start = pos.slice(), most = MOST / sc;
  for (let step = 0; step < STEPS * 2; step++) {
    const share = step % 2 ? OUT : IN;
    const moves = free.map(([i, [a, b]]) => { const p = at(pos, i), pa = at(pos, a), pb = at(pos, b), la = 1 / (long(less(pa, p)) || 1), lb = 1 / (long(less(pb, p)) || 1); return p.map((v, j) => v + share * ((pa[j] * la + pb[j] * lb) / (la + lb) - v)); });
    free.forEach(([i], k) => pos.set(moves[k], i * 3));
  }
  for (const [i] of free) { const s = at(start, i), d = less(at(pos, i), s), l = long(d); if (l > most) pos.set(s.map((v, j) => v + d[j] * most / l), i * 3); }
  const out = part.pos.slice();
  for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) out[i * 3 + j] = Math.max(-32767, Math.min(32767, Math.round(pos[one[i] * 3 + j])));

  const around = new Map(), faces = [];
  for (let k = 0; k < idx.length; k += 3) {
    const p = [0, 1, 2].map(j => at(out, idx[k + j])), u = less(p[1], p[0]), w = less(p[2], p[0]), f = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = long(f);
    // The models are careless about which side is the front: the old direction knows.
    const old = [0, 1, 2].reduce((s, j) => s.map((v, q) => v + nor[idx[k + j] * 3 + q]), [0, 0, 0]), way = dot(f, old) < 0 ? -1 : 1;
    faces.push(l ? { f: f.map(v => v * way), unit: f.map(v => v * way / l) } : null);
    if (l) for (let j = 0; j < 3; j++) { const o = one[idx[k + j]]; if (!around.has(o)) around.set(o, []); around.get(o).push(faces.length - 1); }
  }
  const sums = new Float64Array(n * 3);
  faces.forEach((face, t) => {
    if (!face || mat[idx[t * 3]] === GLASS) return;
    for (let j = 0; j < 3; j++) {
      const i = idx[t * 3 + j];
      for (const o of around.get(one[i])) if (dot(faces[o].unit, face.unit) > CREASE) for (let q = 0; q < 3; q++) sums[i * 3 + q] += faces[o].f[q];
    }
  });
  for (let i = 0; i < n; i++) { const s = at(sums, i), l = long(s); if (l) nor.set(s.map(v => Math.round(v / l * 127)), i * 3); }
  return { ...part, pos: out, nor };
}
