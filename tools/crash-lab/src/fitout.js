// Gets a car of the lab ready for its driver: the seat is set lower and the wheel pulled out as the dummy needs it (app/src/crash/dummy/cabins.js), and a car without seats gets some.
import { CLOTH, METAL, RUBBER, TRIM } from '../../../app/src/crash/car-file.js';
import { seatAt, wheelAt, pulledUp } from '../../../app/src/crash/dummy/cabins.js';

/** What each corner is held by: the body, the driver's seat, or the steering column. */
export const BODY = 0, SEAT = 1, COLUMN = 2;
/** Boxes [low, high] around the driver's seat and the wheel in each model; whatever is one piece and lies in it whole belongs to it. */
const IN = {
  coupe: { seat: [[0.07, 0.24, -0.62], [0.63, 1.2, 0.22]], wheel: [[0.17, 0.62, 0.18], [0.57, 1.02, 0.40]] },
  mustang: { seat: [[0.10, 0.40, -0.70], [0.60, 1.16, 0.06]], wheel: [[0.15, 0.6, 0.02], [0.56, 0.97, 0.21]] },
  f150_raptor_r: { seat: [[0.18, 1.0, -0.1], [0.68, 1.85, 0.66]], wheel: [[0.21, 1.22, 0.60], [0.65, 1.63, 0.80]] },
};
/** The GT's own seats and wheel: which material of dummy/gt.py is what here. [kind, color] */
const LOOKS = [[CLOTH, 38], [RUBBER, 30], [METAL, 120], [CLOTH, 34], [TRIM, 150]];

/** Pieces of floor and dash that the model's file counts to a door, because they lie beside it, go to the body: otherwise the door drags them along. Returns the part of each corner. */
export function atHome(raw) {
  const n = raw.count, up = Int32Array.from({ length: n }, (_, i) => i), find = i => { while (up[i] !== i) { up[i] = up[up[i]]; i = up[i]; } return i; }, seen = new Map(), { pos, idx } = raw, part = raw.part.slice(), doors = raw.parts.map(p => /^door/.test(p.group) && !p.bit), shell = raw.parts.findIndex(p => p.group === 'shell' && !p.bit), size = new Map();
  for (let i = 0; i < n; i++) { if (!doors[part[i]]) continue; const p = i * 3, key = `${Math.round(pos[p] * 2000)} ${Math.round(pos[p + 1] * 2000)} ${Math.round(pos[p + 2] * 2000)} ${part[i]}`, j = seen.get(key); if (j === undefined) seen.set(key, i); else up[find(i)] = find(j); }
  for (let t = 0; t < idx.length; t += 3) if (doors[part[idx[t]]]) { const a = find(idx[t]); up[find(idx[t + 1])] = a; up[find(idx[t + 2])] = a; }
  for (let i = 0; i < n; i++) if (doors[part[i]]) { const r = find(i), c = size.get(r) || size.set(r, [9, -9]).get(r); c[0] = Math.min(c[0], pos[i * 3]); c[1] = Math.max(c[1], pos[i * 3]); }
  for (let i = 0; i < n; i++) if (doors[part[i]]) { const [a, b] = size.get(find(i)); if (a * b < 0 || Math.min(Math.abs(a), Math.abs(b)) < 0.4) part[i] = shell; }
  return part;
}

/** raw: of readCar. extra: seats and wheel, of readDummy, or null. Returns a car like raw, with `held`. */
export function fitOut(raw, cab, extra) {
  raw = { ...raw, part: atHome(raw) };
  const n = raw.count, box = IN[raw.id], pos = Float32Array.from(raw.pos), held = new Uint8Array(n), wheel = wheelAt(cab.wheel), pulled = wheel.map((v, i) => v - cab.wheel.at[i]);
  if (box) {
    const up = Int32Array.from({ length: n }, (_, i) => i), find = i => { while (up[i] !== i) { up[i] = up[up[i]]; i = up[i]; } return i; }, seen = new Map();
    for (let i = 0; i < n; i++) { const p = i * 3, key = Math.round((pos[p] + 4) * 4000) * 4e9 + Math.round((pos[p + 1] + 4) * 4000) * 63245 + Math.round((pos[p + 2] + 4) * 4000), j = seen.get(key); if (j === undefined) seen.set(key, i); else up[find(i)] = find(j); }
    for (let t = 0; t < raw.idx.length; t += 3) { const a = find(raw.idx[t]); up[find(raw.idx[t + 1])] = a; up[find(raw.idx[t + 2])] = a; }
    const fits = [box.seat, box.wheel].map(() => new Uint8Array(n).fill(1)); for (let i = 0; i < n; i++) { const r = find(i); [box.seat, box.wheel].forEach(([lo, hi], k) => { if (fits[k][r]) for (let a = 0; a < 3; a++) if (pos[i * 3 + a] < lo[a] || pos[i * 3 + a] > hi[a]) { fits[k][r] = 0; break; } }); }
    for (let i = 0; i < n; i++) { const r = find(i); held[i] = fits[0][r] ? SEAT : fits[1][r] ? COLUMN : BODY; }
    if (cab.raised) { // the headrest; its posts stay in the backrest
      const [up1, on] = pulledUp(cab), from = cab.seat.head[0][1] - 0.04, low = new Float32Array(n).fill(9), high = new Float32Array(n).fill(-9), y = i => raw.pos[i * 3 + 1]; for (let i = 0; i < n; i++) if (held[i] === SEAT) { const r = find(i); low[r] = Math.min(low[r], y(i)); high[r] = Math.max(high[r], y(i)); }
      for (let i = 0; i < n; i++) if (held[i] === SEAT) { const r = find(i); if (low[r] > from && (high[r] - low[r] > 0.08 || y(i) > (low[r] + high[r]) / 2)) { pos[i * 3 + 1] += up1; pos[i * 3 + 2] += on; } }
    }
    const slid = [0, -cab.slid[0], cab.slid[1]]; for (let i = 0; i < n; i++) if (held[i]) { const by = held[i] === SEAT ? slid : pulled; for (let a = 0; a < 3; a++) pos[i * 3 + a] += by[a]; }
  }
  const more = { pos: [], nor: [], col: [], kind: [], idx: [], held: [] }; let m = n;
  if (extra) for (const p of extra.parts) {
    for (let i = p.first; i < p.first + p.verts; i++) { const [kind, tone] = LOOKS[extra.kind[i]]; for (let a = 0; a < 3; a++) { more.pos.push(extra.pos[i * 3 + a] * extra.scale); more.nor.push(extra.nor[i * 3 + a]); more.col.push(tone); } more.kind.push(kind); more.held.push(p.name === 'wheel' ? COLUMN : SEAT); }
    for (let i = p.from; i < p.from + p.count; i++) more.idx.push(extra.idx[i] - p.first + m); m += p.verts;
  } else if (Math.hypot(...pulled) > 0.02) { // the column behind a wheel that was pulled out
    const { axis } = cab.wheel, long = Math.hypot(...pulled) + 0.10, sides = 20, u = [1, 0, 0], v = [0, -axis[2], axis[1]];
    [[0.035, 0.036], [0.045, 0.040], [long, 0.050]].forEach(([back, r], k) => { for (let i = 0; i < sides; i++) { const a = i / sides * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), out = u.map((q, j) => q * c + v[j] * s); for (let j = 0; j < 3; j++) { more.pos.push(wheel[j] - axis[j] * back + out[j] * r); more.nor.push(Math.round(out[j] * 127)); more.col.push(36); } more.kind.push(TRIM); more.held.push(COLUMN); if (k) { const b = m + k * sides, i2 = (i + 1) % sides; more.idx.push(b - sides + i, b - sides + i2, b + i, b - sides + i2, b + i2, b + i); } } }); m += sides * 3;
  }
  // ---- carpet, and rails under the seat: many models have nothing there
  const quad = (a, b, c, d, tone) => { const u = b.map((v, i) => v - a[i]), v = d.map((q, i) => q - a[i]), w = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...w); for (const p of [a, b, c, d]) { more.pos.push(...p); more.nor.push(...w.map(q => Math.round(q / l * 127))); more.col.push(tone, tone, tone); more.kind.push(CLOTH); more.held.push(SEAT); } more.idx.push(m, m + 1, m + 2, m, m + 2, m + 3); m += 4; };
  const x0 = cab.x - 0.27, x1 = cab.x + 0.27, pan = seatAt(cab).pan;
  for (const [stuff, , [[za, ya], [zb, yb]]] of cab.fixed) if (stuff === 'floor') quad([x0, ya - 0.006, za], [x0, yb - 0.006, zb], [x1, yb - 0.006, zb], [x1, ya - 0.006, za], 58);
  for (const s of [-1, 1]) { const x = cab.x + s * 0.17, [z0, z1] = [pan[0][0] + 0.02, pan[1][0] - 0.06], y0 = cab.floor - 0.004, y1 = y0 + 0.035, a = x - 0.016, b = x + 0.016; quad([a, y1, z0], [a, y1, z1], [b, y1, z1], [b, y1, z0], 120); quad([b, y0, z0], [b, y1, z0], [b, y1, z1], [b, y0, z1], 105); quad([a, y0, z1], [a, y1, z1], [a, y1, z0], [a, y0, z0], 105); }
  if (box && raw.id !== 'coupe') { const z0 = pan[0][0] + 0.03, z1 = pan[1][0] - 0.05, y0 = cab.floor + 0.03, a = cab.x - 0.19, b = cab.x + 0.19, ya = pan[0][1] - 0.075, yb = pan[1][1] - 0.075; quad([b, y0, z0], [b, ya, z0], [b, yb, z1], [b, y0, z1], 46); quad([a, y0, z1], [a, yb, z1], [a, ya, z0], [a, y0, z0], 46); quad([a, y0, z1], [b, y0, z1], [b, yb, z1], [a, yb, z1], 46); }
  if (m === n) return { ...raw, pos, held };
  const join = (a, b, Type) => { const o = new Type(a.length + b.length); o.set(a); o.set(b, a.length); return o; }, shell = raw.parts.findIndex(p => p.group === 'shell' && !p.bit);
  return { ...raw, count: m, pos: join(pos, more.pos, Float32Array), nor: join(raw.nor, more.nor, Int8Array), col: join(raw.col, more.col, Uint8Array), kind: join(raw.kind, more.kind, Uint8Array), part: join(raw.part, new Array(m - n).fill(shell), raw.part.constructor), idx: join(raw.idx, more.idx, Uint32Array), held: join(held, more.held, Uint8Array) };
}
