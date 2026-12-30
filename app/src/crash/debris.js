// What breaks and comes off in a crash test: windows, lamps, mirrors, trim. Worked out once from the finished film, so that it can be played forward, backward and slowly.
// Windshield: laminated, it cracks and stays. All other windows: tempered, they burst at once into cubes about as large as they are thick. docs/crash.md.
import { PLANS } from './plans.js';

const G = 9.81;
/** Parts whose lens or glass bursts, and those that come off whole. bend: how far the metal around may be bent before. What sits under the hood or behind the windshield stays there: it would have to pass through them. */
export const LENS = /Headlight (Lens|Bulb)|Fog Light|Turn Signal$|Side Marker Light|Tail Light|High Mount/, WHOLE = [[/(?<!Rear View )Mirror$/, 0.3, 1500], [/Grille/, 0.35, 9e9], [/Front Lip/, 0.4, 9e9], [/Headlight Cover/, 0.5, 6000], [/License Plate/, 0.3, 4000], [/Garnish|Spoiler|Side Moulding|Wiper|Antenna/, 0.45, 9000], [/Mud Flap|Muffler/, 0.7, 9e9], [/Center Cap/, 9, 12000]];
export const PANES = { 'Windshield Glass': ['pillarAL', 'pillarAR', 'roofAL', 'roofAR', 'cowl', 'top0'], 'Rear Window Glass': ['roofCL', 'roofCR', 'deckL', 'deckR', 'shelf', 'top3'], 'FL Door Glass': ['doorL.t0', 'doorL.t1', 'doorL.t2', 'doorL.t3', 'doorL.t4', 'doorL.12', 'doorL.32'], 'FR Door Glass': ['doorR.t0', 'doorR.t1', 'doorR.t2', 'doorR.t3', 'doorR.t4', 'doorR.12', 'doorR.32'], 'RL Quarter Window Glass': ['roofBL', 'roofCL', 'pillarBL', 'quarterL', 'deckL'], 'RR Quarter Window Glass': ['roofBR', 'roofCR', 'pillarBR', 'quarterR', 'deckR'] };
export const TEMPERED = 0.05; // share by which the frame of a tempered window may change before it bursts
/** Colours of shards, light not screen values. */
const TINT = { glass: [0.62, 0.78, 0.74], clear: [0.8, 0.83, 0.85], amber: [0.85, 0.3, 0.02], red: [0.55, 0.01, 0.015], dark: [0.02, 0.02, 0.022], paint: [0.8, 0.8, 0.79], stone: [0.42, 0.41, 0.39] };

/** film gets bits: { [part]: { crack, gone, from, path ... } }. Returns { shards: lists for the graphics card, puffs, knocks: for the sound }. size: of a glass cube in metres. broke: { name of a window: [s, x, y, z] } what the dummy breaks, when and where. */
export function debris(car, film, bend, { size = 0.014, seed = 5, broke } = {}) {
  let r = seed * 6151 % 2147483647; const rnd = () => (r = r * 48271 % 2147483647) / 2147483647, ball = k => { let a, b, c; do { a = rnd() * 2 - 1; b = rnd() * 2 - 1; c = rnd() * 2 - 1; } while (a * a + b * b + c * c > 1); return [a * k, b * k, c * k]; };
  const { times, frames, names, rest } = film, by = n => names.indexOf(n), bits = film.bits = {}, end = film.long, list = [], puffs = [], knocks = [];
  const panes = { ...PANES, ...PLANS[film.car]?.panes }, wall = film.id === 'wall' ? film.front + 0.015 : 99;
  // ---- boxes of the parts
  const box = car.parts.map(() => [9, 9, 9, -9, -9, -9]);
  for (let i = 0; i < car.count; i++) { const b = box[car.part[i]]; for (let a = 0; a < 3; a++) { const v = car.pos[i * 3 + a]; if (v < b[a]) b[a] = v; if (v > b[a + 3]) b[a + 3] = v; } }
  const mid = b => [0, 1, 2].map(a => (b[a] + b[a + 3]) / 2);
  const nearest = (g, p) => { let best = 0, e = 1e9; film.group.forEach((k, i) => { if (k !== g) return; const d = Math.hypot(rest[i * 3] - p[0], rest[i * 3 + 1] - p[1], rest[i * 3 + 2] - p[2]); if (d < e) { e = d; best = i; } }); return best; };
  // ---- when: looked up in the film, one picture in three
  const watch = [];
  car.parts.forEach((p, id) => {
    if (!p.bit) return;
    const c = mid(box[id]), b = bits[id] = { mid: c, box: box[id], name: p.bit, group: p.group, crack: undefined, gone: undefined, turn: [1, 0, 0, 0, 1, 0, 0, 0, 1] };
    if (panes[p.bit]) { const f = panes[p.bit].map(by).filter(i => i >= 0), pairs = f.flatMap((i, k) => f.slice(k + 1).map(j => [i, j, Math.hypot(rest[i * 3] - rest[j * 3], rest[i * 3 + 1] - rest[j * 3 + 1], rest[i * 3 + 2] - rest[j * 3 + 2])])); watch.push({ b, id, pairs, limit: /Windshield/.test(p.bit) ? 0.014 : TEMPERED }); return; }
    const lens = LENS.test(p.bit), rule = WHOLE.find(([re]) => re.test(p.bit)); if (!lens && !rule) return;
    watch.push({ b, id, at: /^wheel/.test(p.group) ? -1 : nearest(p.group, c), bend: lens ? 0.3 : rule[1], push: lens ? 1200 : rule[2], lens, wheel: /^wheel/.test(p.group) ? +p.group[5] : -1 });
  });
  const marks = film.marks; let from = 0;
  for (let k = 0; k < frames.length; k += k < 300 ? 3 : 2) {
    const t = times[k], F = frames[k]; bend.show(t);
    const upTo = (() => { let m = from; while (m < marks.length && marks[m].t <= t) m++; return m; })();
    for (const w of watch) {
      if (w.b.crack !== undefined) continue;
      let broken = false, hit = null; const mine = broke?.[w.b.name]; if (mine && t >= mine[0]) { broken = true; hit = mine.slice(1); }
      if (!broken && w.pairs) broken = w.pairs.some(([i, j, L]) => Math.abs(Math.hypot(F[i * 3] - F[j * 3], F[i * 3 + 1] - F[j * 3 + 1], F[i * 3 + 2] - F[j * 3 + 2]) / L - 1) > w.limit * (/Windshield/.test(w.b.name) ? 1 : 0.8 + 0.5 * rnd()));
      else if (!broken && w.at >= 0) broken = bend.bent[w.at] > w.bend;
      const here = w.wheel >= 0 ? null : bend.place(...w.b.mid, w.b.group), s = w.b.box;
      for (let m = from; m < upTo && !broken; m++) { const q = marks[m]; if (w.wheel >= 0) { if (!q.tyre || q.N < w.push) continue; const h = film.hubs[w.wheel], o = h.outer * 3; if (Math.hypot(F[o] - q.x, F[o + 1] - q.y, F[o + 2] - q.z) < 0.4) broken = true; continue; } if (q.N < (w.pairs ? 500 : w.push)) continue; if (Math.hypot(q.x - here[0], q.y - here[1], q.z - here[2]) < Math.hypot(s[3] - s[0], s[4] - s[1], s[5] - s[2]) * (w.pairs ? 0.42 : 0.5) + 0.05) { broken = true; hit = [q.x, q.y, q.z]; } }
      if (broken) breakIt(w, t, hit);
    }
    from = upTo;
  }

  /** The speed of a place on the car. */
  function speedAt(p, g, t) { bend.show(t + 0.002); const b = bend.place(...p, g); bend.show(t); const a = bend.place(...p, g); return { a, v: a.map((q, i) => (b[i] - q) / 0.002) }; }
  function breakIt(w, t, hit) {
    const { b } = w; b.crack = t;
    if (/Windshield/.test(b.name)) { knocks.push({ t, kind: 'crack' }); const { v } = speedAt(b.mid, b.group, t); spray(b, t, v, 260, 'glass', 0.0035, 0.9, true); return; }
    if (w.pairs) { b.gone = t; knocks.push({ t, kind: 'glass' }); burst(w.id, b, t, hit); return; }
    const kind = /Amber|Turn|Marker/.test(b.name) ? 'amber' : /Tail|High/.test(b.name) ? 'red' : /Cover/.test(b.name) ? 'dark' : 'clear', { v } = speedAt(b.mid, b.group, t);
    if (w.lens) { spray(b, t, v, /Tail/.test(b.name) ? 46 : /Bulb/.test(b.name) ? 6 : 24, kind, 0.02, 1.6); if (/Tail/.test(b.name)) spray(b, t, v, 20, 'clear', 0.018, 1.6); knocks.push({ t, kind: 'lens' }); if (/Tail|Marker|High/.test(b.name) || rnd() < 0.5) { b.gone = t; return; } }
    else knocks.push({ t, kind: 'part' });
    fly(w, b, t, v);
  }
  /** A part that comes off flies, bounces and comes to lie flat. */
  function fly(w, b, t, v0) {
    bend.show(t); const p = w.wheel >= 0 ? [0, 1, 2].map(a => film.frames[0][film.hubs[w.wheel].outer * 3 + a] * 0 + bend.now[film.hubs[w.wheel].outer * 3 + a]) : bend.place(...b.mid, b.group), out = ball(0.9), v = v0.map((q, i) => q * 0.96 + out[i]); const long = Math.max(...[0, 1, 2].map(a => b.box[a + 3] - b.box[a])), little = Math.min(1, 0.25 / long); v[1] = Math.max(-1, Math.min(v[1], 3)) * 0.4 + (0.5 + rnd()) * little; v[0] += Math.sign(b.mid[0]) * rnd() * 1.2; // long parts fall, small ones are thrown
    const size3 = [0, 1, 2].map(a => (b.box[a + 3] - b.box[a]) / 2), least = size3.indexOf(Math.min(...size3)), step = 0.005, path = []; let q = [0, 0, 0, 1], w3 = ball(10 * little);
    b.turn = turnOf(bend, film, long > 0.7 ? { ...b, group: 'shell', mid: [0, 0.4, 0] } : b);
    const flat = Math.min(...size3) + 0.004;
    for (let s = 0; s < (end - t + 0.5) / step && s < 1400; s++) {
      path.push(...p, ...q);
      v[1] -= G * step; for (let a = 0; a < 3; a++) p[a] += v[a] * step;
      const l = Math.hypot(...w3) * step; if (l > 1e-6) { const k = Math.sin(l / 2) / l * step, [x, y, z, c] = [w3[0] * k, w3[1] * k, w3[2] * k, Math.cos(l / 2)]; q = mul([x, y, z, c], q); }
      const R = quatRows(q), T = mul3(R, b.turn), reach = [0, 1, 2].reduce((s2, a) => s2 + Math.abs(T[3 + a]) * size3[a], 0), h = Math.max(flat, reach * 0.9);
      if (p[1] < h) { p[1] = h; if (v[1] < 0) v[1] *= -0.28; const f = Math.max(0, 1 - 5 * step - 3 * step * (Math.abs(v[1]) < 0.4)); v[0] *= f; v[2] *= f; w3 = w3.map(k => k * (1 - 6 * step));
        const up = [T[least], T[3 + least], T[6 + least]], sgn = Math.sign(up[1]) || 1, tip = [up[2] * sgn, 0, -up[0] * sgn]; w3 = w3.map((k, a) => k + tip[a] * -26 * step * 6); } // tips over onto its broad side
      const wall = film.shapes[0]?.kind === 'block' && film.id === 'wall' ? film.front + 0.02 : 99; if (p[2] > wall) { p[2] = wall; v[2] *= -0.2; }
    }
    Object.assign(b, { from: t, step, path: Float32Array.from(path) });
  }
  /** Small pieces from a place: way = how they start, broad = size, wild = speed. */
  function spray(b, t, v, count, kind, broad, wild, sheet) {
    const n = Math.round(count);
    for (let k = 0; k < n; k++) { const at = [0, 1, 2].map(a => b.box[a] + rnd() * (b.box[a + 3] - b.box[a])); if (sheet) at[1] = b.box[4] + (b.box[1] - b.box[4]) * (at[2] - b.box[2]) / (b.box[5] - b.box[2]); const p = bend.place(...at, b.group), o = ball(wild), s = broad * (0.4 + rnd() * rnd() * 1.6); launch(p, v.map((q, i) => q * (0.85 + 0.15 * rnd()) + o[i] + (i === 1 ? 0.5 * wild * rnd() : 0)), t + rnd() * 0.006, [s, s * (0.4 + rnd() * 0.6), 0.0025 + 0.001 * rnd()], TINT[kind], kind === 'glass' || kind === 'clear', ball(30), null, sheet); }
  }
  /** A tempered pane: cells that fill it without gaps, then fall apart, some still hanging together. */
  function burst(id, b, t, hit) {
    const { v } = speedAt(b.mid, b.group, t), center = hit || bend.place(...b.mid, b.group), clumps = Array.from({ length: 40 }, () => ({ v: ball(0.7), late: rnd() ** 3 * 0.09, w: ball(7), whole: rnd() < 0.35 }));
    const thick = Math.min(b.box[3] - b.box[0], b.box[4] - b.box[1], b.box[5] - b.box[2]); void thick;
    const { idx, pos, part } = car, before = list.length; let left = 0; const side = Math.sign(b.mid[0]) * (Math.abs(b.mid[0]) > 0.3 ? 1 : 0);
    for (let k = 0; k < idx.length; k += 3) {
      if (part[idx[k]] !== id) continue;
      const [A, B, C] = [0, 1, 2].map(j => [0, 1, 2].map(a => pos[idx[k + j] * 3 + a])), u = B.map((q, i) => q - A[i]), w2 = C.map((q, i) => q - A[i]), nn = [u[1] * w2[2] - u[2] * w2[1], u[2] * w2[0] - u[0] * w2[2], u[0] * w2[1] - u[1] * w2[0]], area = Math.hypot(...nn) / 2; left += area / (size * size) / (car.single ? 1 : 2); // the coupe's file has both faces of a pane
      while (left >= 1) { left--; let [a, c] = [rnd(), rnd()]; if (a + c > 1) { a = 1 - a; c = 1 - c; } const at = A.map((q, i) => q + u[i] * a + w2[i] * c), p = bend.place(...at, b.group), l = area * 2 || 1, n = nn.map(q => q / l), clump = clumps[Math.floor((at[0] * 1.7 + at[1] * 5.3 + at[2] * 4.1 + 20) * 3.1) % 40], o = ball(clump.whole ? 0.12 : 0.55), far = Math.hypot(...p.map((q, i) => q - center[i]));
        const away = side * (0.35 + rnd() * 0.9), push = hit ? 1.4 * Math.exp(-far * 3) : 0; launch(p, [v[0] + clump.v[0] + o[0] + away, v[1] * 0.8 + clump.v[1] * 0.6 + o[1], v[2] + clump.v[2] + o[2] + push * side], t + far / 1500 + clump.late + rnd() * 0.012, [size * (0.75 + rnd() * 0.45), size * (0.75 + rnd() * 0.45), 0.0038], TINT.glass, true, clump.whole ? clump.w : ball(28), n, false, t); }
    }
    if (b.name === 'FL Door Glass') for (let k = before; k < list.length; k++) list[k].door = true; // the lab leaves the driver's window out when one looks in
  }
  /** The whole way of a piece, as up to three arcs and its place of rest. */
  function launch(p, v, t0, s, tint, clear, spin, n, inside, seen = t0) {
    const arcs = []; let t = t0, at = [...p], u = [...v];
    for (let k = 0; k < 3; k++) {
      const h = Math.max(0, at[1] - 0.003), fall = (u[1] + Math.sqrt(u[1] * u[1] + 2 * G * h)) / G, toWall = u[2] > 0.01 && at[2] < wall ? (wall - at[2]) / u[2] : 99, dt = Math.min(fall, toWall);
      arcs.push([...at, t, ...u]); const e = [at[0] + u[0] * dt, Math.max(0.003, at[1] + u[1] * dt - G * dt * dt / 2), at[2] + u[2] * dt], speed = u[1] - G * dt; t += dt; at = e;
      u = toWall < fall ? [u[0] * 0.7, speed, -u[2] * 0.15] : [u[0] * (0.3 + rnd() * 0.3) + (rnd() - 0.5) * 0.4, -speed * (0.12 + rnd() * 0.2), u[2] * (0.3 + rnd() * 0.3) + (rnd() - 0.5) * 0.4];
    }
    void inside;
    list.push({ arcs, rest: [...at, t], s, tint, clear, spin, n: n || ball(1), seen });
  }

  // ---- paint, plastic, stone and dust where things rub or crush
  for (const m of marks) {
    const hard = Math.min(1, m.N / 9000), speed = Math.hypot(...m.v); if (m.tyre && m.on !== 'krail') continue;
    const stone = m.on === 'krail', count = m.road ? (rnd() < 0.25 * hard + 0.05 ? 1 : 0) : rnd() < 0.35 * hard + 0.05 ? 2 : 0;
    for (let k = 0; k < count; k++) { const o = ball(1.5 + speed * 0.12), s = 0.004 + rnd() ** 3 * 0.026, kind = stone && rnd() < 0.6 ? 'stone' : rnd() < 0.5 ? 'paint' : rnd() < 0.7 ? 'dark' : 'clear', n = m.n || [0, 1, 0]; launch([m.x + n[0] * 0.03, Math.max(0.01, m.y), m.z + n[2] * 0.03], [0, 1, 2].map(a => m.v[a] * 0.35 + o[a] + n[a] * (1 + speed * 0.12 * rnd()) + (a === 1 ? rnd() * 1.6 : 0)), m.t + rnd() * 0.004, [s, s * (0.4 + rnd() * 0.6), 0.002 + s * 0.15], TINT[kind], kind === 'clear', ball(40)); }
    if (rnd() < (m.road ? 0.10 : 0.12) * (0.3 + hard) && puffs.length < 260) puffs.push({ t: m.t, at: [m.x, Math.max(0.05, m.y), m.z], v: m.v.map((q, a) => q * 0.12 + ball(0.5)[a]), size: 0.06 + 0.15 * rnd() * (0.4 + hard), shade: stone ? 0.62 : m.road ? 0.45 : 0.55 });
  }
  bend.show(0);
  return { shards: list, puffs, knocks };
}
/** How a part is turned at the moment it comes off. */
function turnOf(bend, film, b) { const p = b.mid, g = b.group; if (/^wheel/.test(g)) return [1, 0, 0, 0, 1, 0, 0, 0, 1]; const o = bend.place(...p, g), ax = [[0.05, 0, 0], [0, 0.05, 0], [0, 0, 0.05]].map(d => bend.place(p[0] + d[0], p[1] + d[1], p[2] + d[2], g).map((q, i) => q - o[i])), unit = v => { const l = Math.hypot(...v) || 1; return v.map(q => q / l); }, x = unit(ax[0]), dot = ax[1].reduce((s, q, i) => s + q * x[i], 0), y = unit(ax[1].map((q, i) => q - dot * x[i])), z = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]; void film; return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; }
const mul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const quatRows = ([x, y, z, w]) => [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)];
const mul3 = (A, B) => { const o = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]); return o; };
