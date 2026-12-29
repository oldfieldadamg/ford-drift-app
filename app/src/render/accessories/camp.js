// What a truck carries for a night outside: tent, awning, boxes, cans, boards, jack, shovel and the flag for the dunes. Tent and awning unfold while the truck stands: open, 0 to 1. Sizes of real ones, with sources, in docs/accessories.md.
import { deck } from '../../physics/truck-mounts.js';
import { mix } from '../wheels/kit.js';
import { bent, METAL } from './build.js';

const { cos, sin, PI, min, max } = Math, ease = t => t * t * (3 - 2 * t), part = (t, a, b) => ease(max(0, min(1, (t - a) / (b - a))));
const TENT = { long: 2159, wide: 1270, high: 165, angle: 0.785 }; // Roofnest Falcon: 85 x 50 x 6.5 in, 60 in high at its open end
/** Where a tent begins and ends: at the back of a roof, so that boxes fit in front of it, or right behind the cab. */
const tentAt = m => { const back = m.carrier.on === 'roof' ? m.carrier.from + 12 : m.carrier.to - 8 - TENT.long; return [back, back + TENT.long]; };

/** A hard shell, hinged in front: its lid goes up like a mouth, with cloth between. */
export function tent(s, m, has, open = 0) {
  const [x0, x1] = tentAt(m), half = TENT.wide / 2, base = deck(m) + 2, up = part(open, 0.05, 0.75) * TENT.angle, hinge = [x1 - 10, base + 84], c = cos(up), d = sin(up);
  const lid = ([x, y, z]) => { const [a, b] = [x - hinge[0], y - hinge[1]]; return [hinge[0] + a * c + b * d, hinge[1] - a * d + b * c, z]; };
  for (const z of [-420, 420]) s.box(x0 + 120, x1 - 120, base - 4, base + 22, z - 24, z + 24, { edge: 3, kind: METAL, color: 'alu' });
  s.box(x0 + 6, x1 - 6, base + 18, base + 80, -half + 6, half - 6, { edge: 10, color: 'shell' });
  const outline = (e, h) => { const q = 90; return [[x0 + e + q, e - half], [x1 - e - q, e - half], [x1 - e, e - half + q], [x1 - e, half - e - q], [x1 - e - q, half - e], [x0 + e + q, half - e], [x0 + e, half - e - q], [x0 + e, e - half + q], [x0 + e + q, e - half]].map(([x, z]) => lid([x, base + h, z])); };
  const layers = [[6, 86], [0, 90], [0, 122], [12, 140], [70, 156], [130, 160]].map(([e, h]) => outline(e, h));
  s.sheet(layers, { color: 'shell' });
  const flat = (e, h) => { const o = outline(e, h), mid = lid([(x0 + x1) / 2, base + h, 0]); return [o, o.map(() => mid)]; };
  s.sheet(flat(130, 160), { color: 'shell' });
  s.sheet(flat(6, 86).map(r => [...r].reverse()), { color: 'shell' });
  for (const z of [-330, 0, 330]) s.box(x0 + 210, x1 - 210, base + 157, base + 165, z - 40, z + 40, { edge: 3, color: 'shell', turn: lid });
  if (!open) {
    s.box(x0 + 12, x1 - 12, base + 78, base + 89, -half + 12, half - 12, { edge: 2, color: 'dark' }); // the seal between both shells
    for (const k of [0.25, 0.75]) s.both(() => s.box(mix(x0, x1, k) - 20, mix(x0, x1, k) + 20, base + 48, base + 116, half - 6, half + 9, { edge: 3, kind: METAL, color: 'steel' }));
    s.both(() => s.box(x0 - 8, x0 + 8, base + 48, base + 116, 330, 370, { edge: 3, kind: METAL, color: 'steel' }));
    return;
  }
  const e = 34, low = base + 80, rear = lid([x0 + e, base + 88, 0]), front = [x1 - e, low + 4], look = { color: 'canvas' }, n = 6;
  s.both(() => { // the sides hang a little inwards between their edges
    const rows = Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = [mix(x0 + e, front[0], t), low], b = [mix(rear[0], front[0], t), mix(rear[1], front[1], t)]; return Array.from({ length: 6 }, (_, j) => { const v = j / 5; return [mix(a[0], b[0], v), mix(a[1], b[1], v), half - e - 26 * sin(v * PI) * sin(min(1, 2 - 2 * t) * PI / 2)]; }); });
    s.cloth(rows, look);
    if (up > 0.6) { // a window with a flap
      const p = (u, v) => { const a = rows[Math.round(u * n)], q = min(5, v * 5), i = min(4, Math.floor(q)); return a[i].map((w, k) => mix(w, a[i + 1][k], q - i) + (k === 2 ? 6 : 0)); };
      s.cloth([[p(1 / n, 0.3), p(1 / n, 0.62)], [p(2 / n, 0.3), p(2 / n, 0.62)], [p(3 / n, 0.32), p(3 / n, 0.62)]], { color: 'dark' });
    }
  });
  const back = Array.from({ length: 7 }, (_, i) => { const v = i / 6; return [-1, -0.42, 0.42, 1].map(k => [mix(x0 + e, rear[0], v) + 22 * sin(v * PI), mix(low, rear[1], v), k * (half - e)]); });
  s.cloth(back, look);
  if (up > 0.6) s.cloth([0.06, 0.4, 0.74].map(v => [-0.4, 0, 0.4].map(k => [mix(x0 + e, rear[0], v) + 22 * sin(v * PI) - 6, mix(low, rear[1], v), k * (half - e)])), { color: 'dark' }); // the door
  const pull = part(open, 0.6, 1); // the ladder comes out: over the back, or where the truck is in its way, over the left side
  if (pull) {
    const over = x0 < m.back.line[0][1] - 60, from = over ? [x0 + 10, low - 10, 0] : [-725, low - 10, -half + 10], to = over ? [x0 - 620, 0, 0] : [-725, 0, -half - 1150], at = (t, w) => [0, 1, 2].map(j => mix(from[j], to[j], t * pull) + ((over ? j === 2 : j === 0) ? w : 0));
    for (const w of [-190, 190]) s.tube([at(0, w), at(1, w)], 17, { seg: 8, square: 8, kind: METAL, color: 'alu' });
    for (let k = 1; k < 8; k++) s.tube([at(k / 8, -190), at(k / 8, 190)], 14, { seg: 8, ends: false, kind: METAL, color: 'alu' });
  }
}

/**
 * An awning that stands by itself, after Alu-Cab's 270 Shadow Awn with 2 m arms: a bag beside the rack, and three arms that swing out from a hinge at the back, out to the side, straight back and across behind the truck.
 * The makers' areas, 6.1 m2 with 2 m and 10 m2 with 2.6 m, are just what three right angles between such arms give.
 * Behind a bed with a tent on it only two of them open: the tent's ladder needs the third.
 */
export function awning(s, m, has, open = 0) {
  const [x, y, z] = m.awning, long = 2010, swing = part(open, 0, 0.8), roof = m.carrier.on === 'roof', fields = has('tent') && !roof ? 2 : 3;
  s.box(x, x + long, y + 28, y + 46, z - 62, z - 44, { edge: 2, kind: METAL, color: 'alu' }); // the rail it hangs on
  for (const at of roof ? [x + 330, x + long - 420] : [m.carrier.to - 330, m.carrier.level + 260]) { // brackets from the rack
    s.plate([[-40, 58], [40, 58], [40, -20], [-40, -20]], 6, (a, b, w) => [at + a, y + b, z - 66 + w]);
    s.box(at - 40, at + 40, y + 46, y + 53, m.carrier.half - 34, z - 40, { edge: 2 });
  }
  if (!open) {
    s.loft([[x - 20, y, z, 30, 34, 3], [x + 14, y, z, 52, 56, 3], [x + 520, y - 2, z, 55, 59, 3], [x + 1000, y, z, 53, 57, 3], [x + 1500, y - 2, z, 55, 59, 3], [x + long - 14, y, z, 52, 56, 3], [x + long + 20, y, z, 30, 34, 3]], { seg: 20, color: 'bag' });
    for (const k of [0.16, 0.5, 0.84]) { const c = x + long * k; s.loft([[c - 18, y - 1, z, 57, 61, 3], [c + 18, y - 1, z, 57, 61, 3]], { steps: 1, seg: 20, color: 'dark' }); s.box(c - 22, c + 22, y - 14, y + 14, z + 58, z + 68, { edge: 3, color: 'shell' }); }
    return;
  }
  s.box(x - 20, x + long, y - 8, y + 26, z - 50, z - 14, { edge: 4, color: 'bag' }); // the empty bag, rolled up
  s.round([x, y - 30, z], [0, 1, 0], [[0, 0], [38, 0], [38, 74], [0, 74]], { seg: 14 });
  const turn = Array.from({ length: fields + 1 }, (_, k) => k * swing * PI / 2), rise = 150, tip = (a, r, lift = 0) => [x + cos(a) * r, y + 44 + rise * r / long * (1 - 0.35 * r / long) + lift, z + sin(a) * r], arm = a => [tip(a, 40), tip(a, long / 2), tip(a, long)];
  turn.forEach((a, k) => { if (k) s.tube(arm(a), 17, { seg: 8, square: 8, kind: METAL, color: 'alu' }); });
  for (let k = 0; k < fields; k++) { // cloth between two arms: it sags in the middle, and its edge is cut in a curve
    const [a, b] = [turn[k], turn[k + 1]], n = 8;
    if (b - a < 0.05) continue;
    const rows = Array.from({ length: n + 1 }, (_, i) => { const t = i / n, A = tip(a, long), B = tip(b, long), e = [0, 1, 2].map(j => mix(A[j], B[j], t)), hub = tip(a, 0); return Array.from({ length: 7 }, (_, j) => { const v = j / 6, w = sin(t * PI); return [0, 1, 2].map(q => mix(hub[q], e[q], v * (1 - 0.05 * w)) + (q === 1 ? 20 - 60 * w * v * v : 0)); }); });
    s.cloth(rows, { color: 'shade', under: 'cloth' });
    const hem = rows.map(r => r.at(-1)); s.cloth([hem, hem.map(p => [p[0], p[1] - 90, p[2]])], { color: 'shade' });
  }
  const legs = part(open, 0.75, 1);
  if (legs) turn.forEach((a, k) => { if (!k) return; const p = tip(a, long - 30), len = (p[1] - 10) * legs; s.tube([p, [p[0] + cos(a) * 60 * legs, p[1] - len, p[2] + sin(a) * 60 * legs]], 13, { seg: 8, kind: METAL, color: 'alu' }); });
}

/** Two boxes of 20 x 16 x 9 in side by side, strapped down: Front Runner's Wolf Pack Pro. */
export function boxes(s, m) {
  const [front, y, n] = m.boxes, long = 510, deep = 390, high = 238, x = front - deep;
  for (let k = 0; k < n; k++) {
    const z = (k - (n - 1) / 2) * (long + 18), a = z - long / 2, b = z + long / 2;
    s.box(x + 14, x + deep - 14, y, y + high - 52, a + 14, b - 14, { edge: 16, color: 'shell' });
    s.box(x, x + deep, y + high - 58, y + high - 34, a, b, { edge: 8, color: 'shell' });
    s.box(x + 8, x + deep - 8, y + high - 36, y + high, a + 8, b - 8, { edge: 14, color: 'shell' });
    for (const d of [-150, -50, 50, 150]) { s.box(x + 6, x + 20, y + 22, y + high - 60, z + d - 8, z + d + 8, { edge: 3, color: 'shell' }); s.box(x + deep - 20, x + deep - 6, y + 22, y + high - 60, z + d - 8, z + d + 8, { edge: 3, color: 'shell' }); }
    for (const c of [a - 6, b - 4]) s.box(x + deep / 2 - 45, x + deep / 2 + 45, y + high - 78, y + high - 22, c, c + 10, { edge: 3, color: 'dark' }); // latches
    for (const d of [-130, 130]) { s.box(x - 3, x + deep + 3, y + high - 1, y + high + 3, z + d - 13, z + d + 13, { edge: 1, color: 'orange' }); for (const e of [x - 4, x + deep]) s.box(e, e + 4, y - 4, y + high + 2, z + d - 13, z + d + 13, { edge: 1, color: 'orange' }); }
  }
}

/** Two flat cans of 17 x 13.5 x 3 in on a plate, one for gas and one for water: RotopaX, 2 gallons each. On the left: on the rack of a bed, or beside the window. */
export function cans(s, m) {
  const { at: [x, y, z], lean, up } = m.side, [w, h] = up ? [343, 432] : [432, 343], c = cos(lean), d = sin(lean);
  const at = ([a, b, t]) => [x + a, y + b * c + t * d, z - b * d + t * c];
  s.only(-1, () => {
    if (m.carrier.on === 'roof') { // the plate over the window, hung from the rack and held at its lower edge
      s.slotted(-w - 24, w + 24, -h / 2 + 10, h / 2 - 8, 5, 5, 6, (a, b, t) => at([a, b, 26 + t]));
      const [hx, hy, hz] = [w - 40, m.carrier.y + m.carrier.high + 10, m.carrier.half - 6];
      for (const k of [-1, 1]) { const p = at([k * hx, h / 2 - 30, 24]); s.loft([[p[0], p[1], p[2], 22, 4, 8], [p[0], mix(p[1], hy, 0.5), mix(p[2], hz, 0.35) + 8, 22, 4, 8], [p[0], hy, hz + 4, 22, 4, 8]], { steps: 3, seg: 12 }); s.box(-20 + k * hx, 20 + k * hx, -h / 2 - 34, -h / 2 + 20, -4, 26, { edge: 3, turn: at }); }
    }
    ['fuel', 'water'].forEach((color, k) => {
      const a = (k - 0.5) * (w + 14), box = (p, q, r, t, u, v, e = 8) => s.box(a + p, a + q, r, t, u, v, { edge: e, color, turn: at }), [W, H] = [w / 2, h / 2], f = 32;
      box(-W, W, -H, H, f, f + 62, 14);
      for (const [p, q, r, t] of [[-W + 26, W - 26, H - 62, H - 26], [-W + 26, W - 26, 26 - H, 62 - H], [-W + 26, 62 - W, 74 - H, H - 74], [W - 62, W - 26, 74 - H, H - 74]]) box(p, q, r, t, f + 50, f + 76, 9); // the raised ribs
      const hub = at([a, 0, f + 60]), tip = at([a, 0, f + 61]), axis = tip.map((v, j) => v - hub[j]);
      s.round(hub, axis, [[54, 0], [54, 12], [40, 18], [0, 18]], { seg: 18, color: 'dark' }); // the lock through its middle
      s.box(a - 46, a + 46, -9, 9, f + 74, f + 92, { edge: 5, color: 'shell', turn: at });
      const neck = at([a + W - 44, H - 6, f + 30]), above = at([a + W - 44, H + 30, f + 30]);
      s.round(neck, above.map((v, j) => v - neck[j]), [[26, 0], [26, 30], [21, 34], [0, 34]], { seg: 14, color: k ? 'water' : 'dark' });
    });
  });
}

/** A jack of 48 in: a bar with holes, the lifting part with its handle, and its foot. Standing at the back door as Hi-Lift's own mount holds it, or across the front of a bed. */
export function jack(s, m) {
  const { at: [x, y, z], up } = m.jack, long = 1289, at = up ? ([a, b, c]) => [x + c, y + a, z + b] : ([a, b, c]) => [x + b * 0 - c, y + b, z - long / 2 + a], box = (a, b, c, d, e, f, look) => s.box(a, b, c, d, e, f, { edge: 3, turn: at, ...look }), red = { color: 'fuel' };
  s.slotted(0, long, -17, 17, 17, 1, 26, (a, b, w) => at([a, b, w]), red);
  box(-14, 8, -58, 58, -78, 78, { ...red, edge: 6 }); // foot
  for (const [a, b, w, d] of [[150, 330, 34, 26], [180, 300, 46, 30], [360, 430, 32, 24]]) box(a, b, -w, w, -d, d, { ...red, edge: 7 });
  box(170, 200, -128, -40, -20, 20, red); // the nose that lifts
  const rod = [[330, 44, 0], [380, 66, 0], [1130, 40, 0]].map(at);
  s.tube(bent(rod, 60), 16, { seg: 10, kind: METAL, color: 'steel' });
  box(long - 74, long + 4, -30, 30, -20, 20, red);
  for (const a of up ? [120, 640] : [190, 1100]) { // mounts
    if (up) { box(a - 26, a + 26, -34, 34, 14, 66, { color: 'coat' }); box(a - 30, a + 30, -44, 44, 58, 66, { color: 'coat' }); } else box(a - 24, a + 24, -40, 40, -44, -14, { color: 'coat' });
    const p = at([a, 0, up ? -12 : 14]), q = at([a, 0, up ? -13 : 15]); s.round(p, q.map((v, j) => v - p[j]), [[24, 0], [24, 14], [15, 20], [0, 20]], { seg: 8, color: 'dark' });
  }
}

/** A round-pointed shovel of 40 in with a D grip, as Krazy Beaver's, in two clamps on the left: under the edge of a roof rack, or on the hoop of a bed rack. */
export function shovel(s, m) {
  const { on, half, y, high, from, to, level } = m.carrier, roof = on === 'roof', x0 = roof ? -500 : level + 180, h = roof ? y + 28 : y + high + 52, z = roof ? half + 74 : half + 62;
  const at = ([a, b, c]) => [x0 + a, h + b, z + c];
  s.only(-1, () => {
    s.tube([at([110, 0, 0]), at([690, 0, 0])], 17, { seg: 12, color: 'wood' });
    s.tube([at([10, -58, 0]), at([10, 58, 0])], 14, { seg: 10, color: 'dark' });
    for (const k of [-1, 1]) s.tube(bent([at([10, k * 58, 0]), at([70, k * 40, 0]), at([130, 0, 0])], 40), 10, { seg: 8, color: 'dark' });
    s.tube([at([660, 0, 0]), at([770, 0, 0])], 21, { seg: 12, kind: METAL, color: 'steel' });
    const blade = [[0, 34], [0.12, 100], [0.55, 104], [0.8, 74], [0.94, 34], [1, 4]].map(([t, w]) => [-1, -0.5, 0, 0.5, 1].map(k => at([750 + t * 270, k * w, 16 - 26 * (1 - k * k) * (1 - t * 0.6)])));
    s.cloth(blade, { kind: METAL, color: 'steel' });
    for (const a of [230, 600]) { const c = at([a, 0, 0]); s.round([c[0] - 20, c[1], c[2]], [1, 0, 0], [[25, 0], [27, 3], [27, 37], [25, 40]], { seg: 12, color: 'dark' }); s.box(c[0] - 18, c[0] + 18, roof ? c[1] : y + high - 14, roof ? y + high + 8 : c[1] + 8, roof ? half - 8 : half + 20, roof ? half + 60 : c[2], { edge: 3 }); }
  });
}

/** Two boards to drive out of sand on, 1150 x 330 x 85 mm together: flat on the roof, or upright beside the tent or on the rack of a bed. */
export function boards(s, m, has) {
  const { from, to, y, half } = m.carrier, bed = m.carrier.on === 'bed', up = bed || has('tent'), base = deck(m), z0 = up ? half + 12 : -165, x0 = bed ? to - 1210 : up ? from + 60 : has('boxes') ? to - 1650 : to - 1330;
  const low = bed ? y + 6 : base - 24, at = up ? (u, v, w) => [x0 + u, low + v, z0 + w] : (u, v, w) => [x0 + u, base + w, z0 + v];
  s.only(up && !bed ? -1 : 1, () => {
    for (const k of [0, 1]) {
      const w = 6 + k * 40, row = (v, h) => Array.from({ length: 21 }, (_, i) => { const u = i * 57.5, end = min(1, min(u, 1150 - u) / 90); return at(u, 165 + (v - 165) * (0.82 + 0.18 * end), w + h); }), sheet = [[0, 0], [4, 26], [40, 28], [44, 10], [286, 10], [290, 28], [326, 26], [330, 0]].map(([v, h]) => row(v, h));
      s.cloth(up ? sheet.reverse() : sheet, { color: 'orange' });
      if (k) for (let i = 2; i < 19; i++) for (let j = 0; j < 5; j++) { const [u, v] = [i * 57.5 + (j % 2 ? 14 : -14), 68 + j * 48], o = at(u, v, w + 10), q = at(u, v, w + 11); s.round(o, q.map((n, d) => n - o[d]), [[13, 0], [7, 14], [0, 14]], { seg: 5, color: 'orange' }); }
    }
    for (const u of [260, 890]) { // pins with a knob, on a bracket from the rack
      const c = at(u, 165, up ? -40 : 0), t = at(u, 165, 96), top = at(u, 165, 105);
      s.tube([c, t], 9, { seg: 8, kind: METAL, color: 'steel' });
      s.round(t, top.map((v, j) => v - t[j]), [[34, 0], [34, 9], [0, 9]], { seg: 8, color: 'dark' });
      if (up) s.box(x0 + u - 24, x0 + u + 24, bed ? low + 120 : base - 38, bed ? low + 210 : low + 200, z0 - 18, z0 - 10, { edge: 2 });
    }
  });
}

/** Three steps beside the back window, from the rack to the body: Front Runner's for the Bronco. */
export function ladder(s, m) {
  const { y, high, half } = m.carrier, x = -1590, top = y + high + 20, foot = [1395, 776];
  const at = (t, w) => [x + w, mix(top - 60, foot[0], t), mix(half + 74, foot[1] + 60, t)];
  s.only(m.ladder?.side || -1, () => {
    for (const w of [-122, 122]) {
      const p = at(0, w), q = at(1, w);
      s.tube(bent([[p[0], top, half - 10], [p[0], top, p[2]], q, [q[0], q[1] - 30, foot[1] - 8]], 45), 13, { seg: 10 });
      s.box(q[0] - 26, q[0] + 26, q[1] - 58, q[1] - 6, foot[1] - 8, foot[1] + 8, { edge: 2 });
    }
    for (const t of [0.12, 0.5, 0.88]) { const [a, b] = [at(t, -122), at(t, 122)]; s.box(a[0], b[0], a[1] - 9, a[1] + 9, a[2] - 26, a[2] + 26, { edge: 4 }); s.box(a[0] + 12, b[0] - 12, a[1] + 8, a[1] + 11, a[2] - 18, a[2] + 18, { edge: 1, color: 'dark' }); }
  });
}

/** A whip with an orange flag 10 ft above the ground, as the dunes of Silver Lake ask for. It stands at the front and leans back a little. */
export function flag(s, { flag: [x, y, z] }) {
  const top = 3048, lean = t => x - 90 * t * t, at = t => [lean(t), mix(y, top, t), z];
  s.box(x - 26, x + 26, y - 16, y + 6, z - 20, z + 20, { edge: 4 });
  s.round([x, y, z], [0, 1, 0], [[15, 0], [15, 40], [9, 58], [9, 96], [0, 97]], { seg: 10, kind: METAL, color: 'steel' });
  s.tube(Array.from({ length: 9 }, (_, k) => at(k / 8)), 4.5, { seg: 6, grow: t => 1 - 0.4 * t, color: 'dark' });
  const rows = Array.from({ length: 9 }, (_, i) => { const u = i / 8; return [0, 0.5, 1].map(v => { const p = at(1 - v * 0.17); return [p[0] - 8 - u * 300, p[1] - u * 26 - v * 0, p[2] + sin(u * 7 + v) * 22 * u]; }); });
  s.cloth(rows, { color: 'flag' });
}
