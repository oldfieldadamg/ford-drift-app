// Damage while driving (src/damage/): what a hit reports, how the soft body bends, stays bent and is repaired. docs/crash.md, "Damage while driving".
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { readCar } from '../src/crash/car-file.js';
import { createDamaged } from '../src/damage/body.js';
import { cleanSave } from '../src/core/clean-save.js';
import { createDenting } from '../src/denting.js';
import { valueOf, SETTINGS } from '../src/ui/settings-list.js';
import { LITTLE, hardOf, joules, labOf } from '../src/damage/hits.js';
import { createSim } from '../src/physics/sim.js';
import { data, seeded } from './load.js';

const MPH = 0.44704, folder = new URL('../data/damage/', import.meta.url), IDS = readdirSync(folder).map(f => f.replace('-bent.bin', '')), made = {};
const load = id => (made[id] ??= createDamaged(readCar(new Uint8Array(gunzipSync(readFileSync(new URL(`${id}-bent.bin`, folder)))))));
const wall = (d, mph) => ({ v: [0, mph * MPH], n: [0, -1], box: { at: [0, d.plan.front + 1], half: [10, 1], yaw: 0, low: 0, high: 1.1 } });
const run = (d, hit) => { const took = d.hit(hit); let n = 0; while (!d.advance(0.016) && n++ < 60); assert.ok(n < 60, 'it never ends'); return took; };
const far = (d, name) => { let most = 0; d.names.forEach((q, i) => { if (name.test(d.built.group[i])) most = Math.max(most, Math.hypot(...[0, 1, 2].map(a => d.now[i * 3 + a] - d.rest[i * 3 + a]))); }); return most; };
function shapes(d) { const n = d.count, to = { sc: 0.001, c: [0, 0, 0], unit: 0.1, mid: 0 }, pos = new Int16Array(n * 3), nor = new Int8Array(n * 3); d.shape(pos, nor, to); return pos; }

test('the three cars that bend are the ones the game asks for', () => {
  const asked = readFileSync(new URL('../src/denting.js', import.meta.url), 'utf8').match(/CARS = \[(.*?)\]/)[1].match(/\w+/g);
  assert.deepEqual([...asked].sort(), [...IDS].sort());
});

for (const id of IDS) test(`${id}: bends in a hit, more when faster, stays bent, and is whole again after a repair`, () => {
  const d = load(id), whole = shapes(d);
  assert.ok(run(d, wall(d, 8))); const little = far(d, /^bumperF/);
  d.repair(); run(d, wall(d, 30)); const much = far(d, /^bumperF/), cabin = far(d, /^door/);
  assert.ok(little > 0.005 && little < 0.2, `8 mph: ${little} m`); assert.ok(much > 0.2 && much < 1, `30 mph: ${much} m`); assert.ok(cabin < 0.1, `the doors moved ${cabin} m`);
  assert.ok(d.now.every(Number.isFinite)); assert.ok(d.news.some(q => q.kind === 'lens'), 'no lamp broke');
  for (const w of d.wheels) assert.ok(Math.abs(w.x) <= 0.05 && Math.abs(w.z) <= 0.14 && Math.abs(w.toe) <= 0.12 && Math.abs(w.lean) <= 0.14, 'a wheel stands where it could not roll');
  for (let k = 0; k < 4; k++) run(d, wall(d, 60)); const third = Float64Array.from(d.now); run(d, wall(d, 60));
  assert.ok(far(d, /^door/) < 0.2, `five hits push the doors by ${far(d, /^door/)} m`); let more = 0; d.names.forEach((q, i) => { if (/^beamF/.test(q)) more = Math.max(more, Math.abs(d.now[i * 3 + 2] - third[i * 3 + 2])); }); assert.ok(more < 0.05, `a crushed front goes on and on: ${more} m more`);
  d.repair(); assert.equal(far(d, /./), 0); assert.deepEqual(shapes(d), whole); assert.equal(d.news.length, 0);
});

test('hits from each side bend that side', () => {
  const d = load('mustang'), p = d.plan, at = { L: { v: [20 * MPH, 0], n: [-1, 0], round: { at: [p.half + 0.3, -0.1], r: 0.15 } }, R: { v: [-20 * MPH, 0], n: [1, 0], round: { at: [-p.half - 0.3, -0.1], r: 0.15 } } };
  for (const s of 'LR') { d.repair(); run(d, at[s]); const [near, other] = [far(d, RegExp(`^door${s}`)), far(d, RegExp(`^door${s === 'L' ? 'R' : 'L'}`))]; assert.ok(near > 0.1 && near > 2.5 * other, `door ${s}: ${near}, the other ${other}`); }
  d.repair(); assert.equal(d.hit({ ...wall(d, 20), n: [0, 1] }), false, 'going away from it is no hit');
});

test('the numbers of the game in those of the soft body', () => {
  const from = { unit: 0.1, mid: 2 }, a = 0.7, c = Math.cos(a), s = Math.sin(a), at = (f, r) => ({ x: 50 + c * f - s * r, y: -20 + s * f + c * r });
  const p = at(30, 5), h = labOf({ x: 50, y: -20, a, vx: c * 100, vy: s * 100, av: 0, nx: -c, ny: -s, thing: { t: 0, x: p.x, z: p.y, r: 2 } }, from), near = (q, w) => assert.ok(Math.abs(q - w) < 1e-9, `${q}, not ${w}`);
  near(h.round.at[0], -0.5); near(h.round.at[1], 2.8); near(h.v[0], 0); near(h.v[1], 100 * 0.22 * 0.44704); near(h.n[1], -1); near(hardOf(h), h.v[1]);
  const b = labOf({ x: 50, y: -20, a, vx: 0, vy: 0, nx: 1, ny: 0, thing: { t: 1, x: 50, z: -20, hx: 40, hz: 3, c, s: -s } }, from); // lies along the car
  near(b.box.yaw % Math.PI, b.box.yaw < 0 ? -Math.PI / 2 : Math.PI / 2);
  const stake = { ...h, kg: 2 }; assert.ok(joules(stake) < LITTLE, 'a stake bends no steel');
});

test('a run tells how it hit a wall and another car, and v4.8 does not', () => {
  const list = [], drive = as48 => { const sim = createSim({ ...data, save: { opts: {}, gm: { bots: 1 } }, random: seeded(3), as48, onEvent(type, d) { if (type === 'struck') list.push(d); } }); sim.choose({ car: 'mustang', track: 'spa', mode: 'race' }); sim.start({ car: 'mustang', track: 'spa', mode: 'race' }); sim.state.cd = 0; return sim; };
  for (const as48 of [false, true]) {
    list.length = 0; const sim = drive(as48), c = sim.state, b = c.bots[0]; Object.assign(c, { x: b.x - Math.cos(b.a) * 58, y: b.y - Math.sin(b.a) * 58, a: b.a, vx: Math.cos(b.a) * 150, vy: Math.sin(b.a) * 150, sp: 150 });
    for (let i = 0; i < 60; i++) sim.step(1 / 120, {});
    if (as48) { assert.equal(list.length, 0); continue; }
    assert.ok(list.length && list[0].other && list[0].speed > 40 && list[0].speed < 100, `half of 33 mph each: ${list[0]?.speed * 0.22}`);
    const o = sim.track.colL.find(k => k.t === 1 && !k.loose && k.hx > 20 && k.hz > 2); list.length = 0;
    Object.assign(c, { x: o.x - o.s * (o.hz + 40), y: o.z - o.c * (o.hz + 40), a: Math.atan2(o.c, o.s) }); Object.assign(c, { vx: Math.cos(c.a) * 200, vy: Math.sin(c.a) * 200, sp: 200, av: 0, z: null });
    for (let i = 0; i < 60; i++) sim.step(1 / 120, {});
    assert.ok(list.some(d => d.thing && d.speed > 60), `the wall was not told: ${list.map(d => `${d.thing?.loose?.kind} ${d.speed}`)}`);
  }
});

// ---- what it does to the driving: src/physics/hurt.js
const G = 9.81, wheel = (front, side, o) => ({ front, side, bend: 0, toe: 0, back: 0, ...o }), told = (o, { fL, fR, rL, rR } = {}) => ({ wheels: [wheel(true, 1, fL), wheel(true, -1, fR), wheel(false, 1, rL), wheel(false, -1, rR)], stack: 0, room: 0.27, engine: 0, jolt: 0, ...o });
/** Drives on the skid pad, kept in its place. Returns the state, what was said, and how the car turned. */
function drive(hurt, { car = 'mustang', mode = 'ta', mph = 45, seconds = 3, input = () => ({}), as48 = false } = {}) {
  const notes = [], sim = createSim({ ...data, as48, save: { opts: { time: 0 } }, random: seeded(5), onEvent(type, d) { if (type === 'note') notes.push(d.text); if (type === 'error') throw d.error; } });
  sim.choose({ car, track: 'fair', mode }); sim.start({ car, track: 'fair', mode }); const c = sim.state, { x, y, a } = c; c.cd = 0; notes.length = 0; if (hurt) sim.hurt(hurt);
  c.vx = mph / 0.22 * Math.cos(a); c.vy = mph / 0.22 * Math.sin(a); for (let t = 0; t < seconds; t += 1 / 120) { Object.assign(c, { x, y }); sim.step(1 / 120, input(c, t)); }
  return { sim, c, notes, turned: (c.a - a) * 57.3, mph: Math.hypot(c.vx, c.vy) * 0.22 };
}

test('a scrape along a rail does nothing, a harder one bends the wheel, and at crash test speed it breaks', () => {
  for (const id of IDS) {
    const d = load(id), k = 25 * Math.PI / 180, bends = [5, 10, 16, 26].map(mph => { d.repair(); const into = mph * MPH * (d.plan.tough || 1); run(d, { v: [Math.sin(k) * into / Math.sin(k), Math.cos(k) * into / Math.sin(k)], n: [-1, 0], box: { at: [d.plan.half + 1, d.plan.front], half: [1, 10], yaw: 0, low: 0, high: 0.81 } }); return d.hurt(); });
    const of = h => Math.max(...h.wheels.map(w => w.bend)); assert.ok(of(bends[0]) < 0.02, `${id} at 5 mph: ${of(bends[0])}`); assert.ok(of(bends[1]) > 0.05 && of(bends[1]) < 0.4, `${id} at 10: ${of(bends[1])}`); assert.ok(of(bends[2]) < 0.6 && of(bends[2]) > of(bends[1])); assert.ok(of(bends[3]) > 0.9, `${id} at 26: ${of(bends[3])}`);
    for (const h of bends) for (const w of h.wheels) if (w.bend) assert.equal(w.side, 1, 'the wheels of the other side were not struck');
    d.repair(); assert.equal(of(d.hurt()), 0);
  }
});

test('the hood stays on as long as its hinges or its latch hold', () => {
  for (const id of IDS) { const d = load(id); d.repair(); run(d, wall(d, 35)); assert.ok(!d.news.some(q => q.wide), `${id} lost its hood at 35 mph, no modern car did`); d.repair(); }
});

test('bent and flat wheels pull and drag as measured on real cars', () => {
  for (const mode of ['ta', 'drift']) {
    const whole = drive(null, { mode, seconds: 1 }), slower = h => (whole.mph - drive(h, { mode, seconds: 1 }).mph) * MPH / G;
    assert.ok(Math.abs(whole.turned) < 0.01);
    for (const [k, way] of [['fL', 1], ['fR', -1]]) { const d = drive(told({}, { [k]: { bend: 0.26, toe: way * 0.03 } }), { mode }); assert.ok(d.turned * way > 3, `${k} in ${mode}: ${d.turned}`); assert.match(d.notes[0], way > 0 ? /pulls to the right/ : /pulls to the left/); }
    const flat = slower(told({}, { fL: { bend: 0.5 } })); assert.ok(flat > 0.015 && flat < 0.08, `one flat front tire in ${mode}: ${flat} g, measured 0.03 to 0.08 with all that rolls`);
    assert.ok(drive(told({}, { fL: { bend: 0.5 } }), { mode }).turned < 0, 'it pulls to the side of the flat tire');
  }
});

test('without water the engine gets hot, loses half of its power and then stops; a repair makes all of it good', () => {
  const full = () => ({ throttle: 1 }), hot = drive(told({ stack: 0.15 }), { seconds: 90, mph: 0, input: full });
  assert.match(hot.notes[0], /radiator/); assert.match(hot.notes[1], /half power/); assert.match(hot.notes[2], /shut down/);
  hot.sim.reset(); assert.equal(hot.c.hurt, undefined);
  assert.ok(drive(told({ stack: 0.02 }), { seconds: 40, mph: 0, input: full }).c.hurt.heat < 100, 'a whole radiator keeps it cool');
});

test('a hard hit cuts the fuel for a moment, a very hard one ends the drive', () => {
  const full = () => ({ throttle: 1 }), short = drive(told({ jolt: 20 * MPH }), { mph: 0, seconds: 6, input: full }), late = drive(null, { mph: 0, seconds: 3, input: full });
  assert.match(short.notes[0], /Fuel/); assert.ok(Math.abs(short.mph - late.mph) < 3, `${short.mph}, three seconds late: ${late.mph}`);
  for (const [why, h] of Object.entries({ 'too damaged to drive': told({ jolt: 36 * MPH }), 'engine is damaged': told({ stack: 0.3 }), 'suspension is damaged': told({}, { fR: { bend: 1, toe: -0.12 } }) })) { const d = drive(h, { mph: 0, input: full }); assert.ok(d.mph < 0.5, `${why}: it still drives, ${d.mph} mph`); assert.match(d.notes[0], new RegExp(why)); assert.match(d.notes[0], /RECOVER/); assert.doesNotMatch(d.notes.join(' '), /broken|wrecked/i, 'Adam: "xx is damaged", not broken'); }
  assert.equal(drive(told({ jolt: 36 * MPH }), { as48: true }).c.hurt, undefined);
});

// ---- the ground itself: rolling over, falling on the nose, landing hard
test('ground bends what lands on it: the roof when upside down, the nose when it digs in', () => {
  for (const id of IDS) {
    const d = load(id), hit = (n, mph) => { d.repair(); return run(d, { ground: { n, v: n.map(q => -q * mph * MPH) } }); }, lost = (name, k) => { let most = 0; d.names.forEach((q, i) => { if (name.test(q)) most = Math.max(most, Math.abs(d.now[i * 3 + k] - d.rest[i * 3 + k])); }); return most; };
    assert.ok(hit([0, -1, 0], 12)); const roof = lost(/^(roof|top)/, 1); assert.ok(roof > 0.03 && roof < 0.4, `${id}: the roof gave ${roof} m`); assert.ok(d.now.every(Number.isFinite));
    assert.ok(hit([0, 0.7, -0.71], 15)); const nose = far(d, /^bumperF/); assert.ok(nose > 0.03 && nose < 0.8, `${id}: the nose gave ${nose} m`);
    d.repair();
  }
});

test('a landing: the Raptor takes 10 ft, bends from 16 ft and is done at 25 ft, as real ones; a car gives sooner', () => {
  const at = drop => { const got = [], sim = createSim({ ...data, random: seeded(5), onEvent(type, d) { if (type === 'struck' && d.land) got.push(d); if (type === 'error') throw d.error; } });
    sim.start({ car: 'f150_raptor_r', track: 'park', mode: 'ta' }); const c = sim.state, none = { steer: 0, throttle: 0, brake: 0, hand: false }; c.cd = 0; sim.step(1 / 120, none); c.crawl.z += drop; for (let i = 0; i < 360; i++) sim.step(1 / 120, none);
    return Math.max(0, ...got.flatMap(d => d.land)); };
  for (const m of [1, 2.1, 3]) assert.equal(at(m), 0, `${m} m`); const four = at(4), five = at(5), high = at(7.6); assert.ok(four > 0 && four < 0.3, `4 m: ${four}`); assert.ok(five > four && five < 0.6, `5 m: ${five}`); assert.ok(high > 0.95, `7.6 m: ${high}`);
  const road = (car, track, drop) => { const got = [], sim = createSim({ ...data, random: seeded(5), anyCar: true, onEvent(type, d) { if (type === 'struck' && d.land) got.push(d); if (type === 'error') throw d.error; } }); // jumps.js, everywhere else
    sim.start({ car, track, mode: 'ta' }); const c = sim.state, none = { steer: 0, throttle: 0, brake: 0, hand: false }; c.cd = 0; for (let i = 0; i < 30; i++) sim.step(1 / 120, none); c.z += drop * 10.17; c.wheels.body.z += drop * 10.17; c.wheels.forEach(w => { w.z += drop * 10.17; }); c.air = true; for (let i = 0; i < 360; i++) sim.step(1 / 120, none);
    return Math.max(0, ...got.flatMap(d => d.land)); };
  assert.equal(road('f150_raptor_r', 'dirttest', 3), 0); assert.ok(road('f150_raptor_r', 'dirttest', 7.6) > 0.8); assert.equal(road('mustang', 'haruna', 1), 0); const car = road('mustang', 'haruna', 2); assert.ok(car > 0.1 && car < 0.5, `the Mustang at 2 m: ${car}`); assert.ok(road('mustang', 'haruna', 6) > 0.95);
  const d = load('f150_raptor_r'); d.repair(); d.land([0.4, 0, 0, 0]); const once = Math.max(...d.hurt().wheels.map(w => w.bend)); d.land([0.4, 0, 0, 0]); const twice = Math.max(...d.hurt().wheels.map(w => w.bend));
  assert.ok(Math.abs(once - 0.4) < 0.01 && twice > once && twice < 0.8, 'a second landing adds to the first'); d.repair(); assert.equal(Math.max(...d.hurt().wheels.map(w => w.bend)), 0);
});

test('a truck that falls on its side or its roof tells which way it hit the ground', () => {
  const got = [], sim = createSim({ ...data, random: seeded(5), onEvent(type, d) { if (type === 'struck' && d.ground) got.push(d); if (type === 'error') throw d.error; } }), none = { steer: 0, throttle: 0, brake: 0, hand: false };
  sim.start({ car: 'f150_raptor_r', track: 'park', mode: 'ta' }); const c = sim.state; c.cd = 0; sim.step(1 / 120, none); const s = c.crawl; s.z += 1.2; s.wx = s.X[0] * 5; s.wy = s.X[1] * 5; for (let i = 0; i < 500; i++) sim.step(1 / 120, none);
  assert.ok(got.length, 'nothing was told'); const h = got.reduce((a, b) => (a.speed > b.speed ? a : b)); assert.ok(h.speed * 0.22 > 5, `${h.speed * 0.22} mph`);
  assert.ok(h.ground.n[1] < 0.8, 'the ground pushes from the side or on the roof'); assert.deepEqual(labOf(h, { unit: 0.1, mid: 0 }).ground, h.ground); assert.ok(Math.abs(hardOf(h) - h.speed * 0.22 * MPH) < 0.01);
});

test('what is bolted on goes where its mounts go, and comes back', () => {
  const d = load('f150_raptor_r'), to = { sc: 0.001, c: [0, 0, 0], unit: 0.1, mid: 0 }, front = (d.plan.front + 0.3) / 0.1 / 0.001, pos = Float32Array.from([front, 7000, 0, 0, 7000, 8000]), nor = Int8Array.from([127, 0, 0, 0, 127, 0]), out = new Float32Array(6), n = new Int8Array(6);
  d.repair(); const shape = d.bolt(pos, nor, to); shape(out, n); assert.ok(out.every((q, i) => Math.abs(q - pos[i]) < 1), 'at rest it stays');
  run(d, wall(d, 35)); shape(out, n); const moved = (pos[0] - out[0]) * 0.0001; assert.ok(moved > 0.2 && moved < 1, `${moved} m`); assert.ok(Math.abs(out[3] - pos[3]) * 0.0001 < 0.1);
  d.repair(); shape(out, n); assert.ok(out.every((q, i) => Math.abs(q - pos[i]) < 1));
});

test('the setting: full, cosmetic only or off, saved, and counting as soon as the player drives on', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { opts } = cleanSave({ opts: { damage: 'looks' } }), choice = SETTINGS.find(s => s.key === 'damage'); assert.equal(valueOf(opts, choice), 'looks'); assert.equal(valueOf(cleanSave({ opts: { damage: false } }).opts, choice), false); assert.equal(valueOf({}, choice), true);
  let whole = 0; const save = { opts: { damage: true } }, sim = { save, state: { car: { id: 'mustang' } }, car: {}, mode: 'play', hurt(told) { if (!told) whole++; } }, denting = createDenting({ sim, stage: { car: {} } });
  denting.begin(); denting.show(true); assert.equal(whole, 0, 'full damage stays when the player drives on');
  save.opts.damage = 'looks'; denting.show(false); assert.equal(whole, 0); denting.show(true); assert.equal(whole, 1, 'it drives as if whole');
});
