// The caves of the Endless Rockies: there are enough of them, the mountain over them keeps its shape, trucks get in, through, around and out again, their walls hold, and the camera stays inside.
import assert from 'node:assert/strict';
import test from 'node:test';
import { endlessTrack } from '../src/physics/endless.js';
import { find } from '../src/physics/catalog.js';
import { openShelves } from '../src/physics/parts.js';
import { createSim } from '../src/physics/sim.js';
import { isFinished, PARTS } from '../src/physics/trip.js';
import { data } from './load.js';

openShelves(find);

const M = 10.17, DT = 1 / 120, ID = 'endlessrockies', BRONCO = 'ford_bronco_4dr_2022', RAPTOR = 'f150_raptor_r', clamp = (v, a, b) => Math.max(a, Math.min(b, v)), turn = a => Math.atan2(Math.sin(a), Math.cos(a));
const lands = new Map(), landOf = seed => { if (!lands.has(seed)) { const l = endlessTrack(ID, seed).endless; while (l.net.ahead(l.start[0], l.start[1], 2400, 1000)); lands.set(seed, l); } return lands.get(seed); }, cavesOf = l => [...l.net.trails.values()].filter(t => t?.cave).map(t => t.cave);
function begin(car, seed, save = {}) {
  const said = [], sim = createSim({ ...data, save, tracks: { ...data.tracks, real: { [ID]: { seed } } }, random: () => 0.5, onEvent: (type, d) => { if (type === 'error') throw d.error; if (d?.text) said.push(d.text); } }); sim.start({ car, track: ID, mode: 'ta' }); sim.state.cd = 0;
  const land = sim.track.endless; while (land.net.ahead(land.start[0], land.start[1], 2400, 1000)); return { sim, c: sim.state, land, said, caves: cavesOf(land) };
}
/** Puts the truck on the cave's trail, as if it had come from there. */
function put({ c, land }, cave, s, dir = 1, y = 0) { const [x, z, a] = cave.place(s, y); Object.assign(c, { x: x * M, y: z * M, a: dir > 0 ? a : a + Math.PI, z: null, vx: 0, vy: 0, wheels: null }); c.crawl = undefined; const m = cave.mouths[dir > 0 || cave.end ? 0 : 1]; land.go(1, 1, 0); land.go(m.x, m.z, m.h); land.go(x, z, cave.at(x, z).h); }
/** Drives along the trail until the place s is reached. Returns how often the truck stood still for 6 s, and how far it was from the middle. */
function drive({ sim, c }, cave, goal, dir, mph, seconds = 80) {
  let still = 0, stuck = 0, off = 0;
  for (let k = 0; k < seconds / DT; k++) {
    const x = c.x / M, z = c.y / M, v = c.sp / M, p = cave.at(x, z); if ((goal - p.s) * dir < 0) return { stuck, off, there: true };
    const [u, w] = cave.place(p.s + dir * (4 + v * 0.8)), way = Math.atan2(w - z, u - x), want = (cave.trail.obstacles.at(p.s + dir * 4) ? 5 : mph) / 2.237;
    sim.step(DT, { steer: clamp(turn(way - c.a) * 2.4, -1, 1), throttle: v > want + 0.6 ? 0 : clamp((want - v) * 0.6 + 0.3, 0, 1), brake: v > want + 0.6 ? 0.35 : 0, hand: false });
    if (sim.track.endless.under) off = Math.max(off, Math.abs(p.y)); still = v < 0.25 ? still + DT : 0; if (still > 6) { stuck++; still = 0; sim.reset(); }
  }
  return { stuck, off, there: false };
}

test('every mountain range has caves and tunnels, with a crystal hall or a way out, under enough rock', () => {
  for (const seed of [1, 5]) {
    const l = landOf(seed), caves = cavesOf(l); assert.ok(caves.some(c => c.end) && caves.some(c => !c.end), `seed ${seed}`);
    for (const c of caves) {
      assert.equal(c.end, !!c.hall && c.trail.end === 'cave'); assert.ok(c.back - c.s0 > 60);
      for (let s = c.s0; s < c.back - 0.5; s += 3) { const [x, z, , h] = c.place(s); if (c.depth(s) > 12) assert.ok(l.drawn(x, z) > h + c.high(s) + 1, `${c.trail.name}: the roof comes out of the mountain at ${s.toFixed(0)}`); assert.ok(c.half(s) >= 2.4 || c.end && s > c.hall.s, `${c.trail.name}: too narrow at ${s.toFixed(0)}`); }
    }
  }
});

test('the mountain is where it was: over a cave a truck stands on the slope, under it on the cave floor', () => {
  const run = begin(BRONCO, 1), { land, caves, sim, c } = run, cave = caves.find(q => !q.end), s = (cave.s0 + cave.s1) / 2, [x, z, , h] = cave.place(s), top = land.open(x, z);
  assert.ok(top > h + 9); land.go(x, z, top); assert.equal(land.under, null); assert.ok(Math.abs(land.height(x, z) - top) < 0.01);
  Object.assign(c, { x: x * M, y: z * M, z: null, vx: 0, vy: 0, wheels: null }); c.crawl = undefined; for (let k = 0; k < 120; k++) sim.step(DT, { steer: 0, throttle: 0, brake: 1, hand: false }); assert.equal(land.under, null); assert.ok(c.gh / M > h + 7, 'did not fall through');
  put(run, cave, s); assert.equal(land.under, cave); assert.ok(Math.abs(land.height(x, z) - h) < 0.8); assert.equal(land.outside(x * M, z * M) / M, top);
});

test('both trucks drive through a tunnel both ways and into a hall, and hear where they are', () => {
  for (const [car, seed] of [[BRONCO, 1], [RAPTOR, 5]]) {
    const run = begin(car, seed), tunnel = run.caves.find(q => !q.end), hall = run.caves.find(q => q.end);
    for (const dir of [1, -1]) { put(run, tunnel, dir > 0 ? tunnel.s0 - 15 : tunnel.s1 + 15, dir); const { stuck, off, there } = drive(run, tunnel, dir > 0 ? tunnel.s1 + 30 : tunnel.s0 - 30, dir, 13); assert.ok(there && !stuck && off < 2.4, `${car} in ${tunnel.trail.name}: ${stuck} ${off}`); assert.equal(run.land.under, null, 'out again'); }
    put(run, hall, hall.s0 - 15); assert.ok(drive(run, hall, hall.hall.s, 1, 13).there); assert.equal(run.land.under, hall); assert.ok(run.said.some(t => /^(An old mine tunnel|A cave), \d+ ft/.test(t)), run.said.join('|'));
  }
});

test('whoever reaches the hall has finished the trail, with credits on top for going underground', () => {
  const save = {}, run = begin(BRONCO, 1, save), cave = run.caves.find(q => q.end), { trail } = cave; run.sim.save.roam = { seed: 1, found: { [trail.key]: 2 ** (PARTS - 1) - 1 } };
  put(run, cave, trail.long * (1 - 1.8 / PARTS)); drive(run, cave, cave.hall.s + 1, 1, 12, 60); assert.ok(isFinished(run.sim.save.roam.found[trail.key])); assert.ok(run.said.includes('The crystal hall at its end'), run.said.join('|')); assert.equal(run.c.roam.earned, 60 * trail.rated + 150);
});

test('walls hold a truck that comes fast and slanting, and the back of a hall one that comes straight on', () => {
  const run = begin(RAPTOR, 1), { sim, c, land } = run, hall = run.caves.find(q => q.end), tunnel = run.caves.find(q => !q.end);
  for (const [cave, s, aside, mph] of [[tunnel, tunnel.s0 + 25, 0.5, 35], [tunnel, tunnel.s0 + 45, -0.6, 30], [hall, hall.hall.s - 6, 0, 35], [hall, hall.hall.s, 1.4, 30]]) {
    put(run, cave, s); c.a += aside; for (let k = 0; k < 20; k++) sim.step(DT, { steer: 0, throttle: 0, brake: 0, hand: false }); const v = mph / 2.237 * M; c.vx = Math.cos(c.a) * v; c.vy = Math.sin(c.a) * v; if (c.crawl) Object.assign(c.crawl, { vx: v / M * Math.cos(c.a), vy: -v / M * Math.sin(c.a) });
    for (let k = 0; k < 3 / DT; k++) { sim.step(DT, { steer: 0, throttle: 0.6, brake: 0, hand: false }); const p = cave.at(c.x / M, c.y / M); assert.ok(land.under === cave && cave.inside(p.s, p.y, 0.2), `${cave.trail.name} at ${p.s.toFixed(1)}, ${p.y.toFixed(1)}`); assert.ok(c.gh / M < p.h + 3 && c.gh / M > p.h - 1); }
  }
});

test('a truck turns around in a hall and finds the way out, also with a trailer', () => {
  for (const tow of [false, true]) {
    const run = begin(BRONCO, 1, tow ? { credits: 1e6, shop: 1, parts: { [BRONCO]: { trailer: 1 } } } : {}), { sim, c } = run, cave = run.caves.find(q => q.end); put(run, cave, cave.hall.s - cave.hall.half * 0.5, 1, 4); sim.step(DT, { steer: 0, throttle: 0, brake: 0, hand: false }); assert.equal(!!c.tow, tow);
    const back = cave.place(cave.hall.s)[2] + Math.PI; let t = 0, gear = 1, wait = 0; // as a driver does it: forwards and backwards until the nose points to the way out
    for (; t < 90 && Math.abs(turn(cave.place(cave.s0 + 20)[2] + Math.PI - c.a)) > 0.5 && Math.abs(turn(back - c.a)) > 0.45; t += DT) { wait += DT; if (wait > 5) { wait = 0; gear = -gear; } sim.step(DT, wait < 1 ? { steer: -gear, throttle: 0, brake: 0, hand: false } : gear > 0 ? { steer: -1, throttle: c.sp / M > 2 ? 0 : 0.4, brake: 0, hand: false } : { steer: 1, throttle: 0, brake: c.sp / M > 2 ? 0 : 1, hand: false }); }
    assert.ok(t < 90, `${tow ? 'with trailer' : 'alone'}: does not get around`); const { there } = drive(run, cave, cave.s0 - 10, -1, 9, 110); assert.ok(there, `${tow ? 'with trailer' : 'alone'}: does not come out`);
  }
});

test('the camera stays in the rock tube wherever the truck drives, and is free outside', () => {
  for (const cave of cavesOf(landOf(1))) for (let s = cave.s0 + 2; s < cave.back - 2; s += 4) {
    const [x, z, a, h] = cave.place(s), room = cave.room(x * M, z * M, M); if (cave.depth(s) > 3) assert.ok(room.low > 0.99);
    for (const way of [0, 1.5, 3.1, 4.6]) { // the camera 6 m away on each side and too high
      const eye = [(x + 6 * Math.cos(a + way)) * M, (h + 7) * M, (z + 6 * Math.sin(a + way)) * M]; room.keep(eye); const p = cave.at(eye[0] / M, eye[2] / M); if (cave.depth(p.s) < 1) continue;
      assert.ok(Math.abs(p.y) < cave.half(p.s) - 0.4 || cave.half(p.s) < 1.5, `${cave.trail.name} ${s.toFixed(0)} ${way}: ${p.y.toFixed(1)} of ${cave.half(p.s).toFixed(1)}`); assert.ok(eye[1] / M < p.h + cave.high(p.s) - 0.5 && eye[1] / M > p.h + 0.4);
    }
  }
  const cave = cavesOf(landOf(1))[0], [x, z, , h] = cave.place(cave.s0 - 25); assert.equal(cave.room(x * M, z * M, M).low, 0); const eye = [x * M, (h + 30) * M, z * M]; cave.room(x * M, z * M, M).keep(eye); assert.equal(eye[1], (h + 30) * M);
});
