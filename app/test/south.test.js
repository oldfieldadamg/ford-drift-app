// The south of the off-road park: both trucks get over the dunes, the jumps and through Hell's Gate the way real ones do, sizes are what the boards say, and a run can begin at every place of the list.
import { FIELD } from '../src/physics/east.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import { STARTS, TRAILS } from '../src/physics/park.js';
import { PLACES } from '../src/physics/park-door.js';
import { createSim } from '../src/physics/sim.js';
import { JUMPS, WHOOPS } from '../src/physics/south.js';
import { CAMERAS, moveCamera } from '../src/render/camera.js';
import { parkGrass } from '../src/world/build/park.js';
import { data } from './load.js';

const M = 10.17, DT = 1 / 120, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), turnTo = a => Math.atan2(Math.sin(a), Math.cos(a));
const TRUCKS = ['ford_bronco_4dr_2022', 'f150_raptor_r'], IDLE = { steer: 0, throttle: 0, brake: 0, hand: false };

function begin(car = TRUCKS[0], from, save = {}) {
  const said = [], sim = createSim({ ...data, save: { ...data.save, ...save, ...(from && { parkStart: from }) }, random: () => 0.5, onEvent: (type, d) => { if (type === 'error') throw d.error; if (d?.text) said.push(d.text); } });
  sim.start({ car, track: 'park', mode: 'ta' });
  return { sim, c: sim.state, park: sim.track.park, said };
}
/** A driver with a steady speed, who slows down for bends. air: 0 for 38 psi, 1 for 20, 2 for 12. Returns how far they got, the steepest lean, the longest flight and whether they tipped over. */
function drive(car, id, from, to, mph, { range = 'high', lockers = 0, air = 0, aside = 0 } = {}) {
  const { sim, c, park, said } = begin(car), trail = park.trails.find(t => t.id === id), long = trail.length, at = s => park.placeAt(id, trail.closed ? (s % long + long) % long : clamp(s, 0, long - 1), aside), [x, y, a] = at(from);
  Object.assign(c, { cd: 0, x, y, a, z: null, vx: 0, vy: 0, wheels: null });
  Object.assign(c.low, { range, lockers, air, psi: [38, 20, 12][air] });
  sim.step(DT, IDLE);
  const bend = q => Math.abs(turnTo(at(q + 16)[2] - at(q)[2])) / 16, most = q => { let v = mph; for (let d = 0; d < 30; d += 5) { const k = bend(q + d); if (k > 0.002) v = Math.min(v, Math.sqrt(0.14 * 9.81 / k + 2 * d) * 2.237); } return v; };
  let s = from, best = from, since = 0, time = 0, lean = 0, up = 0, flight = 0, rub = 0, over = false;
  while (s < to && time < 900 && since < 10) {
    let near = Infinity, on = s;
    for (let q = s - 4; q < s + 25; q++) { const [px, py] = at(q), d = (px - c.x) ** 2 + (py - c.y) ** 2; if (d < near) { near = d; on = q; } }
    s = on;
    const v = c.crawl.speed() * 2.237, [px, py] = at(s + 3.5 + Math.abs(v) * 0.35), off = turnTo(Math.atan2(py - c.y, px - c.x) - c.a), slow = most(s) - v;
    sim.step(DT, { steer: clamp(off * 2.2, -0.7, 0.7), throttle: slow > -0.3 ? clamp(slow * 0.35 + 0.3, 0, 1) : 0, brake: slow < -1 ? clamp(-slow * 0.25, 0, 1) : 0, hand: false });
    time += DT; since += DT; lean = Math.max(lean, Math.abs(c.gr) * 57.3);
    up = c.crawl.hubs.reduce((sum, h) => sum + h.load, 0) < 100 ? up + DT : 0; flight = Math.max(flight, up);
    if (c.crawl.touch > 300) rub += DT;
    over ||= c.crawl.Z[2] < 0.2;
    if (s > best + 0.5) { best = s; since = 0; }
  }
  return { s: best, lean, flight, rub, over, said };
}

for (const car of TRUCKS) {
  test(`${car} gets round the climbs of Silver Sands at 12 psi, and with a run-up; from a standstill at 38 they dig in`, () => {
    const soft = drive(car, 'dunes', 480, 1950, 22, { air: 2 });
    assert.ok(soft.s >= 1949 && !soft.over, `it gets to ${soft.s.toFixed(0)} of 1950 m`);
    const hard = drive(car, 'dunes', 962, 1015, 22);
    assert.ok(hard.s < 975, `with full tyres it gets to ${hard.s.toFixed(0)} m of the second climb`);
  });
  test(`${car} drives the whoops and flies over the Jump Line`, () => {
    const whoops = drive(car, 'dunes', 30, 480, 20, { air: 2 }), jumps = drive(car, 'jumps', 40, 540, 40, { air: 2 });
    assert.ok(whoops.s >= 479 && !whoops.over, `whoops: ${whoops.s.toFixed(0)} of 480 m`);
    assert.ok(jumps.s >= 539 && !jumps.over, `jumps: ${jumps.s.toFixed(0)} of 540 m`);
    assert.ok(jumps.flight > 0.4 && jumps.flight < 1.6, `${jumps.flight.toFixed(2)} s in the air`);
  });
  test(`${car} has to straddle the crack in Hell's Gate: a foot off it scrapes along the wall or tips, two feet off it is stuck there`, () => {
    const climb = aside => drive(car, 'gate', 505, 600, 3, { range: 'low', lockers: 1, aside }), clean = climb(0);
    assert.ok(clean.s >= 599 && clean.rub === 0 && clean.lean < 25, `in the middle: ${clean.s.toFixed(0)} m, scrapes ${clean.rub.toFixed(1)} s, leans ${clean.lean.toFixed(0)}`);
    for (const side of [-1, 1]) { const foot = climb(side * 0.3), two = climb(side * 0.62); assert.ok(foot.rub > 1, `a foot off: ${foot.rub.toFixed(1)} s`); assert.ok(two.s < 598 && two.rub > 5, `two feet off: ${two.s.toFixed(0)} m, ${two.rub.toFixed(1)} s`); }
  });
  test(`${car} gets back up the far dune on its ramp`, () => {
    const ramp = drive(car, 'back', 6, 262, 14, { air: 1 });
    assert.ok(ramp.s >= 261 && ramp.lean < 10, `it gets to ${ramp.s.toFixed(0)} of 262 m`);
  });
  test(`${car} goes over the narrow fin, down into Hell's Gate and out of it, in low range with the back locked`, () => {
    for (const [from, to] of [[30, 230], [330, 640]]) {
      const run = drive(car, 'gate', from, to, 5, { range: 'low', lockers: 1 });
      assert.ok(run.s >= to - 1 && !run.over, `it gets to ${run.s.toFixed(0)} of ${to} m`);
      assert.ok(run.lean < 32, `leans ${run.lean.toFixed(0)} degrees`);
    }
  });
}

test('whoops and jumps are as high as their boards say, and all of it is sugar sand on real dunes', () => {
  const { sim, park } = begin(), lies = (id, s) => park.trails.find(t => t.id === id).lies(null, s, 0).h, high = (id, s) => sim.track.elev.f(...park.placeAt(id, s).slice(0, 2)) / M;
  for (const { from, to, apart, high: h } of WHOOPS) { const mid = from + apart * Math.floor((to - from) / apart / 2); assert.ok(Math.abs(lies('dunes', mid + apart / 2) - lies('dunes', mid) - h) < 0.02, `whoops of ${h} m`); }
  for (const { at, up, top, high: h } of JUMPS) assert.ok(Math.abs(lies('jumps', at + up + top / 2) - h) < 0.02 && Math.abs(lies('jumps', at - 2)) < 0.01, `jump of ${h} m`);
  assert.ok(high('dunes', 705) - high('dunes', 615) > 12 && high('dunes', 1015) - high('dunes', 945) > 13 && high('dunes', 1470) - high('dunes', 1522) > 17, 'two climbs and a drop');
  assert.ok(high('gate', 385) - high('gate', 432) > 15 && high('gate', 568) - high('gate', 515) > 16, "Hell's Gate");
  for (const [id, places] of [['dunes', [100, 400, 700, 1000, 1500, 1800]], ['jumps', [50, 300, 500]]]) for (const s of places) {
    const { soil, deep, grip } = park.ground(...park.placeAt(id, s).slice(0, 2));
    assert.ok(soil === 'sand' && deep > 0.3 && grip === 0.45, `${id} ${s}: ${soil} ${deep} ${grip}`);
  }
  assert.equal(park.ground(...park.placeAt('gate', 545).slice(0, 2)).grip, 0.95);
  const grows = parkGrass(park);
  for (let s = 0; s < 1900; s += 20) assert.equal(grows(...park.placeAt('dunes', s).slice(0, 2), 0.05), undefined, 'no grass in the way');
});

test('a run begins at every place of the list, on the ground and standing still, and at the camp if a save names another', () => {
  assert.equal(new Set(STARTS.map(p => p.id)).size, STARTS.length);
  assert.deepEqual(PLACES, STARTS.map(({ id, name }) => ({ id, name })), 'the menu has the same list');
  for (const t of TRAILS) assert.ok(t.starts?.length === 0 || STARTS.some(p => p.trail === t.id), `${t.name} is missing`);
  for (const { id, trail, name } of [...STARTS, { id: 'nowhere', trail: 'meadow', name: 'nowhere' }]) {
    const { sim, c, park } = begin(TRUCKS[1], id), x = c.x, y = c.y;
    for (let k = 0; k < 5 / DT; k++) sim.step(DT, IDLE);
    if (trail) assert.equal(park.near(c.x / M, c.y / M).trail.id, trail, name);
    else if (id === 'snowlab') assert.ok(c.x / M < FIELD[0] && c.x / M > FIELD[0] - 4, name);
    else assert.ok(park.ground(c.x, c.y).soil === 'loam' && Math.abs(c.x / M - (id.includes('bog') ? 749 : 917)) < 3, name);
    assert.ok(Math.hypot(c.x - x, c.y - y) / M < 1.5, `${name}: it rolls ${(Math.hypot(c.x - x, c.y - y) / M).toFixed(1)} m`);
    assert.ok(Math.abs(c.gp) < 0.2 && Math.abs(c.gr) < 0.2, `${name}: level enough to start`);
  }
});

test("Hell's Gate climbs at 25 degrees or more over 100 feet, as high as the real one", () => {
  const { sim, park } = begin(), high = s => sim.track.elev.f(...park.placeAt('gate', s).slice(0, 2)) / M;
  let most = 0;
  for (let s = 510; s < 540; s++) most = Math.max(most, (high(s + 30.5) - high(s)) / 30.5);
  assert.ok(most > 0.466 && most < 0.55, `${(most * 100).toFixed(0)}% over 100 feet`);
  assert.ok(Math.abs(high(568) - high(512) - 17.4) < 0.5, `${(high(568) - high(512)).toFixed(1)} m up`);
});

test('no wall of the gullies is cut away in front of the camera, wherever it looks from', () => {
  const { sim, park } = begin(), height = (x, y) => sim.track.elev.f(x, y), hills = { height, wall: () => false }, wide = 956 / 440;
  for (const camera of [CAMERAS[0], CAMERAS.find(c => c.around)]) for (let s = 392; s < 575; s += 14) for (let turn = 0; turn < (camera.around ? 6.2 : 0.1); turn += 0.52) for (const up of [-0.05, 0.1, 0.3]) {
    const [x, y, a] = park.placeAt('gate', s), z = height(x, y), cam = { yaw: a, shake: 0, fov: 0 }, car = { x, y, z, gh: z, a, sp: 0, vx: 0, vy: 0, len: 49, h: 19, maxSpeed: 500, boosting: false };
    let v;
    for (let k = 0; k < 50; k++) v = moveCamera(cam, car, { camera, hills, around: { turn, up, near: 1 }, random: () => 0.5 }, 0.05);
    const near = v.near || 12, to = v.target.map((q, i) => q - v.eye[i]), long = Math.hypot(...to), flat = Math.hypot(to[0], to[2]), half = Math.tan(v.fov * Math.PI / 360) * near;
    const f = to.map(q => q / long), r = [-to[2] / flat, 0, to[0] / flat], u = [-f[1] * r[2], f[0] * r[2] - f[2] * r[0], f[1] * r[0]].map(q => q * -1);
    if (u[1] < 0) u.forEach((q, i) => { u[i] = -q; });
    for (const i of [-1, -0.5, 0, 0.5, 1]) for (const j of [-1, 0]) { const at = v.eye.map((q, n) => q + f[n] * near + r[n] * i * half * wide + u[n] * j * half); assert.ok(at[1] > height(at[0], at[2]), `${camera.name} at ${s} m, turned ${turn.toFixed(2)}, ${up} up: ${((height(at[0], at[2]) - at[1]) / M).toFixed(2)} m inside the rock`); }
  }
});
