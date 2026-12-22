// Finds a road in a picture: everything with the colour that was tapped, cleaned up, thinned to a line, and followed round its loop.
const W = 450, H = 300, N = W * H;
export const PIXELS = [W, H];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const beside = i => { const x = i % W, y = (i / W) | 0; return [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, y > 0 ? i - W : -1, y < H - 1 ? i + W : -1].filter(j => j >= 0); };

/** Grows (or shrinks) the marked area by two pixels. Beyond the edge nothing is marked. */
function grow(from, on) {
  const pass = (src, step, along, lines) => {
    const out = new Uint8Array(N);
    for (let l = 0; l < lines; l++) for (let k = 0; k < along; k++) {
      const at = step === 1 ? l * W + k : k * W + l;
      let v = on ? 0 : 1;
      for (let j = -2; j <= 2; j++) { const there = k + j >= 0 && k + j < along && src[at + j * step]; if (on ? there : !there) { v = on ? 1 : 0; break; } }
      out[at] = v;
    }
    return out;
  };
  return pass(pass(from, 1, W, H), W, H, W);
}
function fill(from, allowed) {
  const seen = new Uint8Array(N), wait = [from], all = [];
  seen[from] = 1;
  while (wait.length) { const i = wait.pop(); all.push(i); for (const j of beside(i)) if (allowed[j] && !seen[j]) { seen[j] = 1; wait.push(j); } }
  return all;
}
/** The eight pixels around one, clockwise from above; nothing at the edge. */
const around = (m, i) => { const x = i % W, y = (i / W) | 0; return x < 1 || y < 1 || x >= W - 1 || y >= H - 1 ? null : [m[i - W], m[i - W + 1], m[i + 1], m[i + W + 1], m[i + W], m[i + W - 1], m[i - 1], m[i - W - 1]]; };
const count = p => (p ? p.reduce((a, b) => a + b, 0) : 0);

/** Zhang-Suen thinning, then dead ends are cut until only loops are left. */
function thin(m) {
  for (let changed = true, round = 0; changed && round < 200; round++) {
    changed = false;
    for (const second of [false, true]) {
      const off = [];
      for (let i = 0; i < N; i++) {
        if (!m[i]) continue;
        const p = around(m, i);
        if (!p) { off.push(i); continue; }
        const b = count(p);
        if (b < 2 || b > 6 || p.filter((v, j) => !v && p[(j + 1) % 8]).length !== 1) continue;
        if (second ? p[0] * p[2] * p[6] || p[0] * p[4] * p[6] : p[0] * p[2] * p[4] || p[2] * p[4] * p[6]) continue;
        off.push(i);
      }
      if (off.length) changed = true;
      for (const i of off) m[i] = 0;
    }
  }
  let ends = [];
  for (let i = 0; i < N; i++) if (m[i] && count(around(m, i)) <= 1) ends.push(i);
  while (ends.length) {
    const next = [];
    for (const i of ends) {
      if (!m[i]) continue;
      m[i] = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const j = i + dy * W + dx; if ((dx || dy) && j >= 0 && j < N && m[j] && count(around(m, j)) <= 1) next.push(j); }
    }
    ends = next;
  }
}
/** Walks along the thin line from `start`, as straight on as it can. */
function follow(m, start) {
  const seen = new Uint8Array(N), path = [start];
  let at = start, px = 0, py = 0;
  seen[start] = 1;
  for (;;) {
    let best = -1, most = -Infinity, bx = 0, by = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const j = at + dy * W + dx;
      if ((!dx && !dy) || j < 0 || j >= N || !m[j]) continue;
      if (j === start && path.length > 20) return { path, closed: true };
      if (seen[j]) continue;
      const straight = px || py ? (dx * px + dy * py) / Math.hypot(dx, dy) / Math.hypot(px, py) : 0;
      if (straight > most) { most = straight; best = j; bx = dx; by = dy; }
    }
    if (best < 0) return { path, closed: false };
    seen[best] = 1;
    path.push(best);
    px = px * 0.6 + bx;
    py = py * 0.6 + by;
    at = best;
  }
}

/** pixels: rgba of the picture at 450 x 300. at: the tap in the 900 x 600 drawing. Returns { pts, closed } in the drawing. Throws an error that says what to do. */
export function traceRoad(pixels, at, tolerance) {
  const sx = clamp(Math.round(at[0] / 2), 2, W - 3), sy = clamp(Math.round(at[1] / 2), 2, H - 3), tone = [0, 1, 2].map(q => { let n = 0; for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) n += pixels[((sy + y) * W + sx + x) * 4 + q]; return n / 25; });
  const like = new Uint8Array(N);
  for (let i = 0; i < N; i++) if ((pixels[i * 4] - tone[0]) ** 2 + (pixels[i * 4 + 1] - tone[1]) ** 2 + (pixels[i * 4 + 2] - tone[2]) ** 2 < tolerance ** 2) like[i] = 1;
  const road = grow(grow(like, true), false); // closes gaps from lane markings, cars and shadows
  let from = sy * W + sx;
  if (!road[from]) {
    let near = Infinity;
    for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) { const i = (sy + y) * W + sx + x; if (sx + x >= 0 && sy + y >= 0 && sx + x < W && sy + y < H && road[i] && x * x + y * y < near) { near = x * x + y * y; from = i; } }
  }
  if (!road[from]) throw new Error('That spot does not look like road. Tap the middle of the road, or raise the tolerance.');
  const part = fill(from, road), m = new Uint8Array(N);
  if (part.length > N * 0.6) throw new Error('Almost the whole picture has that colour. Lower the tolerance and try again.');
  for (const i of part) m[i] = 1;
  const rest = m.map(v => 1 - v); // small holes are cars and markings, the large ones are the infield
  for (let i = 0; i < N; i++) {
    if (!rest[i]) continue;
    const hole = fill(i, rest);
    for (const j of hole) rest[j] = 0;
    if (hole.length < N * 0.004 && hole.every(j => beside(j).length === 4)) for (const j of hole) m[j] = 1;
  }
  thin(m);
  let start = -1, near = Infinity;
  for (let i = 0; i < N; i++) if (m[i]) { const d = ((i % W) - sx) ** 2 + (((i / W) | 0) - sy) ** 2; if (d < near) { near = d; start = i; } }
  if (start < 0) throw new Error('There is no closed loop there. Try another tolerance, tap another part of the road, or trace it by hand.');
  const { path, closed } = follow(m, start);
  if (path.length < 40) throw new Error('Only a small loop was found there. Tap the middle of the main road, or change the tolerance.');
  return { pts: path.filter((_, i) => i % 3 === 0).map(i => [(i % W) * 2 + 1, ((i / W) | 0) * 2 + 1]), closed };
}
