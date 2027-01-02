// What a wheel meets beside the tire: arms, struts, hubs, axles and the inner wheel well of a car's own model, at full steering and at the end of the springs. docs/best-practices.md, "Wheels". Used by wheel-room.test.js and tools/wheels/room.mjs.
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { REAL_WHEELS } from '../src/physics/car-data.js';
import { mounted, onRim, sizesOf, tall } from '../src/physics/tyre-size.js';
import { dressedAt, fitting } from '../src/physics/wheel-catalog.js';
import { mounting } from '../src/physics/wheel-offset.js';
import { drawnAt, reachOn, roomIn } from '../src/render/wheels/brake-room.js';
import { makeWheel } from '../src/render/wheels/makers.js';
import { TYRES, tyreIn } from '../src/render/tyre-fit.js';

const at = id => new URL(`../data/models/${id}`, import.meta.url);
export function load(id) {
  const b = fs.readFileSync(at(`${id}.bin`)), raw = b[0] === 0x1f ? gunzipSync(b) : b;
  return { id, meta: JSON.parse(fs.readFileSync(at(`${id}.json`), 'utf8')), buffer: raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length) };
}

const FULL = ['f150_raptor_r', 'ford_bronco_4dr_2022', 'redbull_rb22_2026'], TURNS = id => [-65, -50, -35, -20, 0, 20, 35, 50, 65].filter(a => Math.abs(a) <= (FULL.includes(id) ? 35 : 65)); // degrees, LOCK in tyres.js: 35 in every car, 65 with the angle kit, which those in FULL cannot have
/** mm, how far a wheel drops and rises from where it stands: bump and droop of springsOf() in jumps.js, for cars 20 more up, because lowered ones stand higher in their springs. */
const TRAVEL = id => ({ f150_raptor_r: [-160, 0, 180], ford_bronco_4dr_2022: [-130, 0, 140] })[id] || [-80, 0, 100];
const STEP = 10, SLOT = 5, HUB = 105, LEAST = 5, SECTORS = 24, RING = 20, NONE = 999; // mm between two points of the model; mm of radius; LEAST: less is not counted, the points are not closer together; inside HUB the wheel sits on the car's own hub; SECTORS x RING: pieces of a wheel's surroundings

/** All points of the triangles given by corner(n), no further apart than gap. */
function spread(count, corner, gap, use) {
  for (let t = 0; t < count; t++) {
    const [a, b, c] = [corner(t * 3), corner(t * 3 + 1), corner(t * 3 + 2)], n = Math.min(400, Math.max(1, Math.ceil(Math.max(...[[a, b], [b, c], [a, c]].map(([p, q]) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]))) / gap)));
    for (let u = 0; u <= n; u++) for (let v = 0; u + v <= n; v++) { const [q, h, m] = [u / n, v / n, 1 - (u + v) / n]; use(a[0] * q + b[0] * h + c[0] * m, a[1] * q + b[1] * h + c[1] * m, a[2] * q + b[2] * h + c[2] * m); }
  }
}
/** Points of a part around wheel i, in mm from the middle of its tire: ahead, up, and outwards. */
function around({ meta, buffer }, name, i, unit, middle, most) {
  const part = meta.parts.find(p => p.name === name), w = meta.wheels[i], side = w.z < 0 ? -1 : 1, seen = new Set(), list = [];
  if (!part) return list;
  const own = name.startsWith('wheel'), pos = new Int16Array(buffer, part.pos, part.v * 3), index = new Uint32Array(buffer, part.idx, part.t * 3), from = own ? [0, 0, middle] : [w.x, w.y, w.z + middle];
  const p = k => [0, 1, 2].map(a => (pos[k * 3 + a] * part.sc + part.c[a] - from[a]) * (a === 2 ? side : 1) / unit), near = [];
  for (let t = 0; t < part.t; t++) { const c = [0, 1, 2].map(k => p(index[t * 3 + k])); if ([0, 1].every(a => Math.min(...c.map(q => q[a])) < most && Math.max(...c.map(q => q[a])) > -most) && Math.min(...c.map(q => q[2])) < 300 && Math.max(...c.map(q => q[2])) > -350) near.push(...c); }
  spread(near.length / 3, k => near[k], STEP, (x, y, z) => {
    const key = (Math.round(x / STEP) + 200) * 1e6 + (Math.round(y / STEP) + 200) * 1e3 + Math.round(z / STEP) + 200;
    if (Math.hypot(x, y) < most && z > -350 && z < 300 && !seen.has(key)) { seen.add(key); list.push([x, y, z]); }
  });
  return list;
}
/** How far inwards something round and turning reaches at each radius: a list in steps of SLOT. */
const inwards = list => list.reduce((o, [x, y, z]) => { const k = Math.floor(Math.hypot(x, y) / SLOT); if (k < o.length) o[k] = Math.min(o[k], z); return o; }, new Float32Array(120).fill(NONE));

/**
 * Where wheels of real makers touch something of a car that its own wheel leaves free.
 * Returns { given: [what the garage puts on], listed: [every size it offers], sizes: their number, inner: how much further in than its own tire another could stand, mm, for HUBS in wheel-offset.js }, each touch { style, name, by: mm, turn: degrees, lift: mm, what: 'tire' or 'spokes' }.
 * Where a car's own wheel already goes through its model (many do at full lock or on the stops), that piece of the surroundings is left out: it says nothing about the new wheel.
 */
export function touches(model, axle) {
  const { id, meta } = model, { stock, unit } = sizesOf(id, meta.wheels), own = stock[axle], u = unit[axle], fit = TYRES[id], middle = i => (fit && tyreIn(model, i, fit)?.middle) || 0;
  const on = meta.wheels.flatMap((w, i) => (w.x > 0 === (axle === 'front') && !w.spare ? [i] : [])), R = tall(own) / 2, W = mounted(own) / 2, B = own[2] * 12.7 - 20;
  const reach = reachOn(model, axle, u, meta.wheels.map((_, i) => middle(i))), given = [], listed = [];
  for (const style of REAL_WHEELS) {
    for (const s of fitting(style, id, axle, stock)) { const on = mounting(id, axle, [0, 0, s.d, s.j], { [axle]: s.et }, style); listed.push({ style, name: `${s.d}x${s.j} ET${s.et}`, inner: on.out - mounted(onRim(own, s.d, s.j)) / 2 }); }
    const wanted = dressedAt(style, id, axle, own, stock);
    if (!wanted) continue;
    const size = wanted.fit, on = mounting(id, axle, size, { [axle]: wanted.et }, style), room = roomIn(reach, { edge: size[3] * 12.7 + 12, out: on.out, scale: drawnAt(reach, size[2]) }), w = makeWheel({ style, d: size[2], j: size[3], et: on.et, lugs: on.lugs, pcd: on.pcd, fine: 0.5, room }), points = [];
    for (const { p, i } of [w.paint, w.lip, w.cut].filter(Boolean)) spread(i.length / 3, k => [p[i[k] * 3], p[i[k] * 3 + 1], p[i[k] * 3 + 2] + on.out], SLOT, (...q) => points.push(q));
    given.push({ style, name: `${size[2]}x${size[3]} ET${on.et}`, inner: on.out - mounted(size) / 2, back: inwards(points), bar: size[2] * 12.7 - 22 });
  }
  let inner = Infinity; const worst = new Map(), note = (w, what, by, turn, lift) => { if (by > LEAST && by > (worst.get(w)?.by || 0)) worst.set(w, { style: w.style, name: w.name, by: Math.round(by), turn, lift, what }); };
  for (const i of on) {
    const body = around(model, 'body', i, u, middle(i), R * 1.25), beam = axle === 'back' ? around(model, 'axle', i, u, middle(i), R * 1.25) : [], back = inwards(around(model, `wheel${i}`, i, u, middle(i), R * 1.25));
    for (const turn of axle === 'front' ? TURNS(id) : [0]) for (const lift of TRAVEL(id)) {
      const c = Math.cos(turn * Math.PI / 180), s = Math.sin(turn * Math.PI / 180), met = new Set(), list = [];
      const see = ([x0, y0, z0], up) => {
        const y = y0 - up, x = x0 * c - z0 * s, z = x0 * s + z0 * c, r = Math.hypot(x, y);
        if (r > R || r < HUB || z > W) return;
        const sector = Math.floor((Math.atan2(y, x) / Math.PI / 2 + 0.5) * SECTORS) % SECTORS, ring = Math.floor(r / RING);
        list.push([r, z, sector * 100 + ring]);
        if (r >= B ? z > -W : z > back[Math.floor(r / SLOT)]) for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) met.add((sector + a + SECTORS) % SECTORS * 100 + ring + b);
      };
      for (const p of body) see(p, lift);
      for (const p of beam) see(p, 0); // it goes up and down with the wheel
      const free = list.filter(([, , cell]) => !met.has(cell)), beside = free.reduce((far, [r, z]) => (r >= B ? Math.max(far, z) : far), -NONE);
      inner = Math.min(inner, -W - beside);
      for (const w of [...given, ...listed]) note(w, 'tire', beside - w.inner, turn, lift);
      for (const w of given) for (const [r, z] of free) if (r < Math.min(B, w.bar)) note(w, 'spokes', z - w.back[Math.floor(r / SLOT)], turn, lift);
    }
  }
  const found = list => list.flatMap(w => worst.get(w) || []).sort((a, b) => b.by - a.by);
  return { given: found(given), listed: found(listed), sizes: listed.length, inner: Math.round(inner) };
}
