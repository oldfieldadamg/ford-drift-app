// The crawling model of low range: what a truck does at walking pace, against published figures where there are some, and how it takes over from the model of high range.
import assert from 'node:assert/strict';
import test from 'node:test';
import { CRAWLERS, createCrawler } from '../src/physics/crawler.js';
import { OBSTACLES, placeOf } from '../src/physics/proving.js';
import { AT as STONE, BOULDERS, longest, onTrail, trailHeight, placeAt } from '../src/physics/rock-trail.js';
import { createSim } from '../src/physics/sim.js';
import { brakeTorque, pressure } from '../src/physics/truck-pedals.js';
import { trackQuery } from '../src/physics/track.js';
import { mulberry } from '../src/physics/util.js';
import { data } from './load.js';

const M = 10.168, DT = 1 / 120, [BRONCO, RAPTOR] = Object.keys(CRAWLERS), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), turnTo = a => Math.atan2(Math.sin(a), Math.cos(a));

/** A truck on a ground of its own, without the game. */
function alone(id, ground, { grip = 0.68, more = {} } = {}) {
  const s = createCrawler({ ...CRAWLERS[id], ...more }, M, ground);
  s.grip = grip;
  s.place(0, 0, 0);
  const run = (seconds, gas = 0, brake = 0, steer = 0) => { for (let i = 0; i < seconds * 960; i++) s.step(1 / 960, gas, brake, steer); return s; };
  run(1, 0, 1);
  return { s, run };
}
/** A run in the game. at: [x, y, heading] in game units. */
function drive(car, track, at, low = true) {
  const said = [], sim = createSim({ ...data, anyCar: true, random: () => 0.5, onEvent: (type, d) => { if (type === 'error') throw d.error; if (d?.text) said.push(d.text); } });
  sim.start({ car, track, mode: 'ta' });
  const c = sim.state, T = sim.track;
  c.cd = 0;
  if (at) Object.assign(c, { x: at[0], y: at[1], a: at[2], z: null, vx: 0, vy: 0, wheels: null, gi: trackQuery(sim, T, at[0], at[1]).mi });
  const r = { sim, c, said, mph: () => (c.crawl ? c.crawl.speed() * 2.237 : (c.vx * Math.cos(c.a) + c.vy * Math.sin(c.a)) * 0.22), go(seconds, input = {}) { for (let i = 0; i < seconds / DT; i++) sim.step(DT, { steer: 0, throttle: 0, brake: 0, ...(typeof input === 'function' ? input() : input) }); return r; } };
  r.go(0.5);
  if (low && !c.crawl) { sim.range(); r.go(0.2); }
  return r;
}
/** Feet and hands that keep a walking pace along a line. aim(): the way to turn, in radians. */
function walk(r, aim, mph = 2.5) {
  let push = 0;
  return () => { const e = mph - r.mph(); push = clamp(push + e * 0.05 * DT, 0, 0.7); return { steer: clamp(aim() * 2.2, -1, 1), throttle: clamp(e * 0.12 + push + 0.1, 0, 0.85), brake: e < -1 ? clamp(-e * 0.25, 0, 1) : 0 }; };
}

test('it stands on its wheels with the weight where Ford has it, and creeps when the engine idles', () => {
  for (const id of [BRONCO, RAPTOR]) {
    const { s, run } = alone(id, () => 0), T = CRAWLERS[id], all = s.hubs.reduce((sum, h) => sum + h.load, 0);
    assert.ok(Math.abs(all / T.mass / 9.81 - 1) < 0.02, `${id} weighs ${(all / 9.81).toFixed(0)} kg`);
    assert.ok(Math.abs((s.hubs[0].load + s.hubs[1].load) / all - T.front) < 0.01);
    const creeps = run(6).speed() * 2.237;
    s.range = 'high';
    const high = run(8).speed() * 2.237;
    assert.ok(creeps > 0.6 && creeps < 1.6 && high > creeps * 2, `${id} low ${creeps.toFixed(2)} mph, high ${high.toFixed(2)}`);
  }
});

test('the brakes hold it on a 60% grade, and the engine holds it back on the way down', () => {
  const { s, run } = alone(BRONCO, x => 0.6 * x), x = s.x;
  run(10, 0, 1);
  assert.ok(Math.abs(s.x - x) < 0.005, `it moved ${((s.x - x) * 1000).toFixed(1)} mm`);
  const down = range => { const d = alone(BRONCO, q => -0.4 * q); d.s.range = range; return d.run(8).speed() * 2.237; }, low = down('low'), high = down('high');
  assert.ok(low < 4 && high > low * 3, `40% down without pedals after 8 s: low ${low.toFixed(1)} mph, high ${high.toFixed(1)}`);
});

test('it flexes as far as Ford says: ramp travel index of the Bronco Badlands, 500 and 620 with the front bar let go', () => {
  const T = CRAWLERS[BRONCO], base = (T.wheels.front - T.wheels.back) / M, slope = Math.tan(20 * Math.PI / 180);
  const index = free => { // how far one front wheel gets up a 20 degree ramp until another wheel lifts, for each 1000 of the wheelbase
    for (let up = 1; up < 3; up += 0.05) {
      const s = createCrawler(T, M, (x, y) => (y > 0.35 && x > 0 ? x * slope : 0));
      Object.assign(s, { free, grip: 0.9 });
      s.place(up * Math.cos(Math.atan(slope)) - T.wheels.front / M, 0, 0);
      for (let i = 0; i < 960 * 2; i++) s.step(1 / 960, 0, 1, 0);
      if (s.hubs.some(h => h.load < 60)) return up / base * 1000;
    }
    return Infinity;
  };
  const fixed = index(false), free = index(true);
  assert.ok(Math.abs(fixed - 500) < 40 && Math.abs(free - 620) < 40, `${fixed.toFixed(0)} and ${free.toFixed(0)}`);
});

test('a side slope tips it over at about the angle its height and width give', () => {
  const lies = degrees => { // does it ever lie on its side?
    const { s } = alone(BRONCO, (x, y) => y * Math.tan(degrees * Math.PI / 180), { grip: 1.6 });
    for (let i = 0; i < 960 * 4; i++) { s.step(1 / 960, 0, 1, 0); if (s.Z[2] < 0.2) return true; }
    return false;
  };
  assert.ok(!lies(33) && lies(50)); // rigid, it would be atan(0.85 / 0.8) = 47 degrees; springs and tyres give a little
});

test('a truck thrown on its side or its roof comes to rest: it never gains energy', () => {
  const dice = mulberry(4), some = by => (dice() - 0.5) * by;
  for (const id of [BRONCO, RAPTOR]) for (let k = 0; k < 8; k++) {
    const s = createCrawler(CRAWLERS[id], M, k % 2 ? () => 0 : (x, y) => trailHeight(x * M, -y * M) / M), [x, y] = placeAt(60 + dice() * 150, some(8)), last = [];
    s.place(x / M, -y / M, dice() * 6);
    s.z += 0.5 + dice() * 2;
    Object.assign(s, { vx: some(24), vy: some(24), wx: some(10), wy: some(6) });
    let least = Infinity;
    for (let i = 0; i < 960 * 6; i++) {
      s.step(1 / 960, 0, 1, 0);
      if (i % 24) continue;
      const e = 9.81 * s.z + (s.vx ** 2 + s.vy ** 2 + s.vz ** 2 + s.wx ** 2 + s.wy ** 2 + s.wz ** 2) / 2; // J for each kg, about
      if (last.push(e) > 28) last.shift();
      if (last.length === 28) least = Math.min(least, Math.max(...last)); // springs keep some of it for a moment
      assert.ok(e < least + 6, `${id}, throw ${k}: ${(e - least).toFixed(1)} J/kg out of nothing after ${(i / 960).toFixed(1)} s`);
    }
  }
});

test('low range goes in only at walking pace, and only for a truck on dirt', () => {
  const r = drive(BRONCO, 'proving', null, false);
  assert.ok(r.sim.hasLow && !r.c.crawl);
  r.go(3, { throttle: 1 });
  r.sim.range();
  assert.ok(!r.c.crawl && /Slow down/.test(r.said.at(-1)), r.said.at(-1));
  r.go(4, () => ({ brake: r.mph() > 0.5 ? 1 : 0 }));
  assert.equal(r.c.low.range, 'low'); // it remembers and shifts as soon as it can
  assert.ok(r.c.crawl);
  const at = [r.c.x, r.c.y];
  r.go(1);
  r.sim.range();
  r.go(0.5);
  assert.ok(!r.c.crawl && Math.hypot(r.c.x - at[0], r.c.y - at[1]) < 12, 'back in high range, where it stood');
  r.go(3, { throttle: 1 });
  assert.ok(r.mph() > 20 && Number.isFinite(r.c.z));
  for (const [car, track] of [['mustang', 'offroad'], [BRONCO, 'fair']]) { const o = drive(car, track, null, false); assert.ok(!o.sim.hasLow); o.sim.range(); o.go(0.2); assert.ok(!o.c.crawl); }
});

// the front tyres reach their limit first: a real SUV corners at about 0.7 g on asphalt that gives its tyres 0.85, four fifths
test('at speed full steering is full lock and still turns, and half of it uses the grip there is', () => {
  const turn = (car, steer) => {
    const r = drive(car, 'dirttest', [3200, 1900, 0.6]), s = r.c.crawl, v = 40 / 2.237;
    s.vx = Math.cos(0.6) * v; s.vy = -Math.sin(0.6) * v; s.gear = 8;
    for (const h of s.hubs) h.turn = v / s.truck.wheels.radius * M;
    Object.assign(r.c.low, { hold: false, gas: 0.6 }); // about the gas that keeps this speed
    r.go(0.8, { steer, throttle: 0.6 });
    const a = Math.atan2(r.c.vy, r.c.vx);
    r.go(0.7, { steer, throttle: 0.6 });
    return { g: Math.abs(turnTo(Math.atan2(r.c.vy, r.c.vx) - a)) / 0.7 * r.mph() / 2.237 / 9.81, wheels: -s.steer * 57.3, grip: s.grip, up: s.Z[2] };
  };
  for (const car of [BRONCO, RAPTOR]) {
    const half = turn(car, 0.5), full = turn(car, 1);
    assert.ok(half.g > half.grip * 0.75 && half.up > 0.97, `${car}: ${half.g.toFixed(2)} g of ${half.grip.toFixed(2)}`);
    assert.ok(full.wheels > CRAWLERS[car].lock - 1, `${car}: ${full.wheels.toFixed(0)} degrees`);
    assert.ok(full.g > full.grip * 0.64 && full.up > 0.97, `${car}: ${full.g.toFixed(2)} g at full lock`);
  }
});

test('on a hill the brake holds; let go and pressed again it is reverse, and the gas is forwards again', () => {
  const o = OBSTACLES.find(q => q.id === 'steep'), r = drive(RAPTOR, 'proving', [...placeOf(o, o.at + 8, 0), 0]);
  r.go(2, { throttle: 0.5 });
  assert.ok(r.mph() > 1);
  r.go(2, { brake: 1 });
  const x = r.c.x;
  r.go(4, { brake: 1 });
  r.go(3); // no pedals: the truck holds itself
  assert.ok(Math.abs(r.c.x - x) < 0.1, `it moved ${(r.c.x - x).toFixed(2)}`);
  r.go(1.5, { brake: 0.4 });
  assert.ok(r.mph() < -1 && r.c.gear === 0, 'backwards');
  r.go(3, { throttle: 0.6 });
  assert.ok(r.mph() > 0.3 && r.c.gear > 0, 'and forwards');
});

test('the brakes are as strong as their discs and pistons make them, and come in late in the pedal', () => {
  for (const id of [BRONCO, RAPTOR]) {
    const T = CRAWLERS[id], [front, back] = brakeTorque(T), needs = slope => { const g = T.mass * 9.81 * slope * T.wheels.radius / M; let p = 0; while (2 * (front + back) * pressure(p) < g && p < 1) p += 0.01; return p; };
    assert.ok(front / (front + back) > 0.6 && front / (front + back) < 0.7, `${id}: ${(front / (front + back)).toFixed(2)} of it in front`);
    const fifty = needs(Math.sin(Math.atan(0.5))), rock = needs(0.95);
    assert.ok(fifty > 0.5 && fifty < 0.7 && rock < 0.9, `${id}: a 50% grade takes ${fifty.toFixed(2)} of the pedal, locking the wheels on rock ${rock.toFixed(2)}`);
  }
  for (let p = 0.02; p <= 1; p += 0.01) assert.ok(pressure(p) >= pressure(p - 0.01) - 0.01, `at ${p.toFixed(2)}`);
});

test('in low range every place of the gas has its own speed, and half of the pedal is walking pace', () => {
  const speeds = [0.3, 0.4, 0.5].map(gas => { const t = alone(BRONCO, () => 0), v = t.run(8, gas).speed(); assert.ok(Math.abs(t.run(2, gas).speed() - v) < 0.12, `${gas}: steady`); return v * 2.237; });
  assert.ok(speeds[0] > 1 && speeds[1] > speeds[0] * 1.4 && speeds[2] > speeds[1] * 1.4 && speeds[2] < 6, speeds.map(v => v.toFixed(1)).join(', '));
});

test('down a 60% hill the brake sets the speed, stops it only when pressed well down, and never turns into reverse on the way', () => {
  const o = OBSTACLES.find(q => q.id === 'steep');
  for (const car of [BRONCO, RAPTOR]) {
    const down = () => { const r = drive(car, 'proving', [...placeOf(o, o.at + 9, 0), Math.PI]); r.go(1); r.go(0.1, { throttle: 0.3 }); return r; };
    const [free, half, most, stops] = [0, 0.5, 0.7, 0.8].map(brake => down().go(3, { brake }).mph());
    assert.ok(free > half * 1.5 && half > most && most > 0.3 && most < 1.3 && Math.abs(stops) < 0.1, `${car}: ${[free, half, most, stops].map(v => v.toFixed(1)).join(', ')} mph`);
    const r = down(); r.go(2, { brake: 0.8 });
    for (let k = 0; k < 4; k++) { r.go(0.2); r.go(0.6, { brake: 0.75 }); assert.ok(r.c.gear > 0 && r.mph() > -0.1, `${car}: ${r.mph().toFixed(1)} mph in gear ${r.c.gear}`); }
    r.go(1, { brake: 1 }); const x = r.c.x; r.go(3); // pressed through: it holds by itself
    assert.ok(Math.abs(r.c.x - x) / M < 0.03, `${car}: it moved ${((r.c.x - x) / M).toFixed(2)} m`);
  }
});

test('it starts uphill on 60% without rolling back, however gently the gas is pressed', () => {
  const o = OBSTACLES.find(q => q.id === 'steep');
  for (const car of [BRONCO, RAPTOR]) for (const throttle of [0.45, 0.7]) {
    const r = drive(car, 'proving', [...placeOf(o, o.at + 9, 0), 0]); r.go(1);
    const x = r.c.x; let back = 0;
    for (let t = 0; t < 3; t += DT) { r.go(DT, { throttle }); back = Math.min(back, (r.c.x - x) / M); }
    assert.ok(back > -0.03 && r.mph() > 0.3, `${car}, gas ${throttle}: back ${(-back).toFixed(2)} m, then ${r.mph().toFixed(1)} mph`);
  }
});

const stone = s => { const [x, y, a] = placeAt(s, 0); return [x + STONE[0] * 10.17, y + STONE[1] * 10.17, a]; };
/** How far a truck gets on the Sandstone Trail of the off-road park in this time. */
function trail(car, lockers, from, to, seconds) {
  const r = drive(car, 'park', stone(from)), { sim, c } = r, P = sim.track.park, where = () => { const p = P.near(c.x / 10.17, c.y / 10.17); return p.trail?.id === 'sandstone' ? p.s : 0; };
  if (c.low.range !== 'low') { sim.range(); r.go(0.2); }
  while (c.low.lockers < lockers) sim.locker();
  const feet = walk(r, () => { const [x, y] = P.placeAt('sandstone', where() + 3.5); return turnTo(Math.atan2(y - c.y, x - c.x) - c.a); });
  let far = from;
  for (let t = 0; t < seconds && far < to; t += DT) { r.go(DT, feet); far = Math.max(far, where()); }
  return { ...r, far };
}
test('24-inch alternating moguls stop the Bronco with open differentials and let it through with both locked', () => {
  const open = trail(BRONCO, 0, 21, 53, 30), locked = trail(BRONCO, 2, 21, 53, 40);
  assert.ok(open.far < 45 && open.said.some(s => /lock the differentials/.test(s)), `open: ${open.far.toFixed(0)} m`);
  assert.ok(locked.far >= 53, `locked: ${locked.far.toFixed(0)} m`);
});
test('the whole Sandstone Trail can be driven at walking pace', () => {
  const r = trail(RAPTOR, 1, 6, longest() - 12, 260);
  assert.ok(r.far > longest() - 13, `it got to ${r.far.toFixed(0)} of ${longest().toFixed(0)} m`);
  assert.ok(r.c.z / M > 26, `it stands ${(r.c.z / M).toFixed(1)} m high, the plain is at 9`);
  assert.ok(r.said.some(t => t === 'SANDSTONE TRAIL') && r.said.some(t => t.startsWith('Rated 5')), r.said.join(' | '));
});

test('the trail is one ground without breaks', () => {
  for (let s = 5; s < longest() - 5; s += 3.1) for (const y of [-7, -3, 0, 2, 6]) {
    const p = placeAt(s, y), q = onTrail(...p);
    assert.ok(Math.abs(q.s - s) < 0.1 && Math.abs(q.y - y) < 0.05, `${s.toFixed(1)}, ${y}: ${q.s.toFixed(2)}, ${q.y.toFixed(2)}`);
    const h = trailHeight(...p);
    for (const [dx, dy] of [[0.2, 0], [0, 0.2]]) assert.ok(Math.abs(trailHeight(p[0] + dx, p[1] + dy) - h) < 1, `a jump at ${s.toFixed(1)}, ${y}`);
  }
  assert.ok(BOULDERS.every(b => b.every(Number.isFinite)));
});

test('on level rock the brakes stop the truck with the grip there is, no more: the wheels weigh something too', () => {
  for (const grip of [0.95, 0.55]) {
    const s = createCrawler(CRAWLERS[BRONCO], M, () => 0);
    s.place(0, 0, 0, 0); s.grip = grip; s.range = 'low';
    for (let k = 0; k < 960; k++) s.step(1 / 960, 0, 1, 0);
    s.vx = 12; for (const h of s.hubs) h.turn = 12 / 0.42;
    let k = 0; while (s.speed() > 1 && k < 5000) { s.step(1 / 960, 0, 1, 0); k++; }
    const g = 11 / (k / 960) / 9.81;
    assert.ok(Math.abs(g / grip - 1) < 0.05, `${g.toFixed(2)} g with a grip of ${grip}`);
  }
});

test('a track keeps the heights of its ground for the next run, and nothing of the run itself', () => {
  const r = drive(RAPTOR, 'proving');
  r.go(2, { throttle: 0.6 });
  const T = r.sim.track, { tiles } = T.crawlGround, first = r.c, count = tiles.size;
  assert.ok(first.soil && count > 0);
  r.sim.start({ car: RAPTOR, track: 'proving', mode: 'ta' });
  Object.assign(r.sim.state, { cd: 0 });
  r.sim.range();
  for (let i = 0; i < 120; i++) r.sim.step(DT, { steer: 0, throttle: 0, brake: 0 });
  assert.ok(r.sim.state !== first && r.sim.state.crawl);
  assert.equal(T.crawlGround.tiles, tiles, 'worked out once');
  assert.deepEqual(Object.keys(T.crawlGround).sort(), ['elev', 'tiles'], 'a function here would hold on to the first run, 12 MB'); // elev is the track's own
  for (const t of tiles.values()) assert.ok(t instanceof Float32Array);
});
