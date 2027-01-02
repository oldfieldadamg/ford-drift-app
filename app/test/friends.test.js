// Driving with friends, without screen and network: several games joined by made-up connections (friends-run.js). How exact friends are drawn, that both sides feel the same hit, the line-up, and the made-up friends. docs/friends.md.
import test from 'node:test';
import assert from 'node:assert/strict';
import { data } from './load.js';
import { friendsRun } from './friends-run.js';
import { TRACKS, modesFor } from '../src/core/choose.js';
import { listedFor } from '../src/core/sides.js';
import { createSim } from '../src/physics/sim.js';
import { createAlone } from '../src/friends/alone.js';
import { createCars } from '../src/friends/cars.js';
import { APART, comeIn, freePlace, lineUp, placeIn, stepBack } from '../src/friends/lineup.js';

const METRE = 10.17, TAU = 2 * Math.PI, part = (l, k) => [...l].sort((a, b) => a - b)[Math.floor((l.length - 1) * k)];
const PAIR = [{ pace: 0.9, eager: 0.5 }, { pace: 0.97 }];

/** Two drive behind each other: how far off each sees the other, in cm and degrees, their gap in m, and the hits each side felt: [time, strongest mph]. */
function drive(more) {
  const off = [], turned = [], gap = [], hits = [[], []], last = [-9, -9];
  const games = friendsRun({ players: PAIR, ...more, each(t, g) {
    if (t < 1) return;
    for (const [a, b] of [[0, 1], [1, 0]]) {
      const o = g[a].friend(b), { c } = g[b], d = o.a - c.a, h = g[a].view(b).hit * 0.22;
      off.push(Math.hypot(o.x - c.x, o.y - c.y) / METRE * 100); turned.push(Math.abs(d - TAU * Math.round(d / TAU)) * 180 / Math.PI);
      if (h > 0) { if (t - last[a] > 0.5) hits[a].push([t, h]); else hits[a].at(-1)[1] = Math.max(hits[a].at(-1)[1], h); last[a] = t; }
    }
    gap.push(Math.hypot(g[0].c.x - g[1].c.x, g[0].c.y - g[1].c.y) / METRE);
  } });
  return { games, off, turned, gap, hits };
}

test('a friend is drawn within centimetres of where that car really is, also over a slow connection', () => {
  for (const [delay, cm, most, degrees] of [[0.05, 5, 15, 3], [0.1, 9, 25, 5], [0.15, 14, 40, 8]]) {
    const r = drive({ delay, jitter: 0.02, loss: 0.03, contact: false, secs: 25 });
    assert.ok(part(r.off, 0.5) < cm && part(r.off, 0.95) < most, `${delay * 1000} ms: ${part(r.off, 0.5).toFixed(1)} cm, 95% below ${part(r.off, 0.95).toFixed(1)}`);
    assert.ok(part(r.turned, 0.95) < degrees, `${delay * 1000} ms: 95% below ${part(r.turned, 0.95).toFixed(1)} degrees`);
  }
});

test('both sides feel the same hits at the same time, and the cars do not pass through each other', () => {
  for (const delay of [0.05, 0.15]) {
    const { hits: [a, b], gap } = drive({ delay, contact: true, secs: 30 }), strong = l => l.filter(h => h[1] > 3);
    assert.ok(a.length + b.length > 0, 'they touch at all in this drive');
    for (const [one, other] of [[a, b], [b, a]]) for (const [t, mph] of strong(one)) assert.ok(other.some(h => Math.abs(h[0] - t) < 0.6), `${delay * 1000} ms: a hit of ${mph.toFixed(0)} mph at ${t.toFixed(1)} s is felt by one side only`);
    assert.ok(Math.min(...gap) > 1.5, `${delay * 1000} ms: ${Math.min(...gap).toFixed(1)} m between their middles`);
  }
});

test('with contact off nobody is pushed', () => {
  const { hits } = drive({ contact: false, secs: 15 });
  assert.deepEqual(hits, [[], []]);
});

test('four cars stand behind each other on the road, apart and the same way around for everyone', () => {
  const games = friendsRun({ players: [{}, {}, {}, {}], secs: -3.5 }), { inner } = games[0].sim, T = inner.TRACK_DEFS.motorland;
  games.forEach(({ c }, k) => {
    const p = placeIn(T, k);
    assert.ok(Math.hypot(c.x - p.x, c.y - p.y) < 3, `car ${k} stands at its place`);
    if (k) assert.ok(Math.abs(Math.hypot(c.x - games[k - 1].c.x, c.y - games[k - 1].c.y) - APART) < 12, `car ${k} is ${APART / METRE} m behind`);
    for (let n = 0; n < 4; n++) if (n !== k) assert.ok(Math.hypot(games[n].friend(k).x - c.x, games[n].friend(k).y - c.y) < 3, `${n} sees ${k} there too`);
  });
});

test('made-up friends drive the course by themselves, near us, and nothing breaks', () => {
  const sim = createSim({ ...data, save: { opts: { time: 0 }, gm: { plain: true } }, onEvent: (w, d) => { if (w === 'error') throw d.error; } });
  sim.start({ car: 'mustang', track: 'motorland', mode: 'drift', practice: true });
  let t = 0;
  const cars = createCars(0), room = createAlone({ count: 2, who: { name: 'Me', car: 'mustang', kg: sim.params.mass, look: {} }, now: () => t, on: { players: r => cars.set(sim.inner, r), car: b => cars.take(b, room.time), line() {}, rules() {}, over() {} } });
  cars.set(sim.inner, room.players); cars.join(sim.inner);
  const start = [...cars.friends.values()].map(f => ({ x: f.o.x, y: f.o.y }));
  let far = [0, 0];
  for (let i = 0; i < 120 * 15; i++) {
    t += 1 / 120;
    sim.step(1 / 120, {});
    room.tick(); room.step(sim.inner, 1 / 120, t, sim.lock);
    cars.step(sim.inner, 1 / 120, t, { lock: sim.lock, contact: true });
    far = [...cars.friends.values()].map((f, k) => Math.max(far[k], Math.hypot(f.o.x - start[k].x, f.o.y - start[k].y)));
  }
  assert.ok([...cars.friends.values()].every(f => Number.isFinite(f.o.x + f.o.y + f.o.a)), 'numbers');
  assert.ok(Math.max(...far) > 20 * METRE, `they drive: ${far.map(f => Math.round(f / METRE))} m`);
});

test('nobody is put down where another car stands: coming in, lining up, or after RECOVER', () => {
  const sims = [0, 1, 2, 3].map(() => { const sim = createSim({ ...data, save: { opts: { time: 0 }, gm: { plain: true } } }); sim.start({ car: 'mustang', track: 'motorland', mode: 'drift', practice: true }); return sim; });
  const at = sims.map(s => s.state), apart = (list, what) => list.forEach((a, i) => list.slice(i + 1).forEach(b => assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 8 * METRE, `${what}: ${(Math.hypot(a.x - b.x, a.y - b.y) / METRE).toFixed(1)} m`)));
  assert.equal(at[0].x, at[3].x, 'the track itself starts every car at the same spot, which is why they overlapped');
  sims.forEach((s, k) => comeIn(s.inner, k, at.slice(0, k)));
  apart(at, 'coming in by their numbers');
  sims.forEach((s, k) => comeIn(s.inner, 1, at.slice(0, k)));
  apart(at, 'all at the same place');
  sims.forEach((s, k) => lineUp(s.inner, (k + 2) % 4, k ? 4 : -3)); // the first one hears of it late
  apart(at, 'lined up');
  assert.ok(at[0].cd > 0 && at[0].cd < 0.1, 'who is late may drive at once');
  Object.assign(at[0], { x: at[1].x + 10, y: at[1].y });
  stepBack(sims[0].inner, at.slice(1));
  apart(at, 'after RECOVER');
  const { x, y } = at[0]; stepBack(sims[0].inner, at.slice(1));
  assert.deepEqual([at[0].x, at[0].y], [x, y], 'with room around it a car stays where it is');
  assert.ok(freePlace(sims[0].inner.TRACK_DEFS.motorland, [], { k: 3 }).x === placeIn(sims[0].inner.TRACK_DEFS.motorland, 3).x);
});
test('hits between players move both cars and damage neither', () => {
  let told = 0, hits = 0;
  friendsRun({ players: PAIR, delay: 0.05, secs: 30, each(t, g) { for (const x of g) { if (x.c.struck) told++; hits += x.hits.length; } } });
  assert.ok(hits > 0); assert.equal(told, 0);
});

test('on every course that the host can pick, four cars have room behind each other on the asphalt', () => {
  const sim = createSim({ ...data, save: { opts: { time: 0 }, gm: { plain: true } } }), tracks = Object.keys(TRACKS).filter(t => modesFor(t).includes('tandem') && listedFor(t, 'practice', 'on'));
  assert.ok(tracks.length > 20);
  for (const track of tracks) {
    sim.start({ car: 'mustang', track, mode: 'drift', practice: true });
    const at = [0, 1, 2, 3].map(k => { lineUp(sim.inner, k, 4); for (let i = 0; i < 24; i++) sim.step(1 / 120, { throttle: 0, brake: 0, steer: 0 }); const { x, y, on } = sim.state; return { x, y, on }; });
    for (const [i, a] of at.entries()) { assert.ok(a.on, `${track}: car ${i + 1} stands beside the road`); for (const b of at.slice(i + 1)) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 10 * METRE, `${track}: ${(Math.hypot(a.x - b.x, a.y - b.y) / METRE).toFixed(1)} m`); }
  }
});
