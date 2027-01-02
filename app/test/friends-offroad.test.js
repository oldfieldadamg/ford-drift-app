// Driving with friends off the road: height, slopes, rollovers and wheel travel of their trucks, where trucks are put down, bumps between them, and the made-up friends. Without screen and network. docs/friends.md.
import test from 'node:test';
import assert from 'node:assert/strict';
import { data } from './load.js';
import { friendsRun } from './friends-run.js';
import { createSim } from '../src/physics/sim.js';
import { createAlone } from '../src/friends/alone.js';
import { createCars } from '../src/friends/cars.js';
import { comeIn, goTo, lineUp, stepBack } from '../src/friends/lineup.js';
import { packCar, readCar } from '../src/friends/packet.js';
import { PLACES } from '../src/physics/park-door.js';
import { readPose, rivalPose } from '../src/render/pose.js';

const METRE = 10.17, BRONCO = 'ford_bronco_4dr_2022', RAPTOR = 'f150_raptor_r', part = (l, k) => [...l].sort((a, b) => a - b)[Math.floor((l.length - 1) * k)], turn = a => Math.abs(a - 2 * Math.PI * Math.round(a / 2 / Math.PI)) * 180 / Math.PI;
const TRACKS = ['park', 'proving', 'offroad', 'dirttest'];
/** Somebody who follows the trail or the road at so many mph. */
const along = mph => g => ({ input() {
  const { c, sim: { track: T } } = g;
  let to;
  if (T.park) to = T.park.back(c.x + Math.cos(c.a) * 70, c.y + Math.sin(c.a) * 70, c.a);
  else { let best = Infinity, at = 0; T.pts.forEach((p, i) => { const d = (p[0] - c.x) ** 2 + (p[1] - c.y) ** 2; if (d < best) { best = d; at = i; } }); to = T.pts[(at + 6) % T.pts.length]; }
  const d = Math.atan2(to[1] - c.y, to[0] - c.x) - c.a;
  return { steer: Math.max(-1, Math.min(1, 2 * (d - 2 * Math.PI * Math.round(d / 2 / Math.PI)))), throttle: Math.hypot(c.vx, c.vy) * 0.22 < mph ? 1 : 0, brake: 0 };
} });
const begin = (track, car = BRONCO, from) => { const sim = createSim({ ...data, save: { opts: {}, gm: { plain: true } }, onEvent: (w, d) => { if (w === 'error') throw d.error; } }); sim.start({ car, track, mode: 'ta', practice: true }); sim.state.from = from; return sim; };

test('a truck is drawn at the height, slope and wheel travel that it really has, on rock, whoops and jumps', () => {
  for (const [track, from, car, mph, cm, most, degrees] of [['park', 'fins', RAPTOR, 8, 2, 5, 3], ['park', 'jumps', RAPTOR, 45, 3, 20, 9], ['offroad', undefined, BRONCO, 45, 3, 10, 4]]) {
    const high = [], nose = [], side = [], hub = []; let flown = 0;
    friendsRun({ players: [{ car }, { car }], track, mode: 'ta', from, go: 0.5, secs: 12, contact: false, delay: 0.06, input: along(mph), each(t, g) {
      if (t < 1) return;
      for (const [a, b] of [[0, 1], [1, 0]]) {
        const { rough } = g[a].friend(b), { c } = g[b];
        flown += rough.flies; high.push(Math.abs(rough.z - c.z) / METRE * 100); nose.push(turn(rough.gp - c.gp)); side.push(turn(rough.gr - c.gr));
        if (c.crawl) hub.push(Math.abs(rough.hub[0] - c.hub0) / METRE * 100);
      }
    } });
    const said = `${track} ${from || ''}: height ${part(high, 0.5).toFixed(1)}, 95% ${part(high, 0.95).toFixed(1)} cm, nose 95% ${part(nose, 0.95).toFixed(1)}, side ${part(side, 0.95).toFixed(1)} degrees`;
    assert.ok(part(high, 0.5) < cm && part(high, 0.95) < most && part(nose, 0.95) < degrees && part(side, 0.95) < degrees, said);
    if (hub.length) assert.ok(part(hub, 0.5) < 2, `wheels: ${part(hub, 0.5).toFixed(1)} cm`);
    if (from === 'jumps') assert.ok(flown > 20, 'it jumps at all');
  }
});

test('a friend\u2019s truck that lies on its side or roof is seen that way, in both driving models', () => {
  for (const [track, phi] of [['park', 1.4], ['offroad', 2.9]]) {
    const games = friendsRun({ players: [{ car: BRONCO }, { car: BRONCO }], track, mode: 'ta', go: 0.3, secs: 4, contact: false, input: g => ({ input: () => ({ throttle: 0, brake: 1 }) }), each(t, [, b]) {
      const { c } = b;
      if (track === 'offroad' && t > 1 && !c.ro && !c.done) { c.done = true; c.ro = { s: 1, phi: 0.9, w: 3, pv: 0, full: false, ph: 'tip', calm: 0, t: 0, why: 'hit', cg: 0, pg: 0, yc: 8, quarter: 0, maxPhi: 0 }; }
      if (track === 'park' && t > 1 && c.crawl && !c.done) { c.done = true; const s = c.crawl, [Y, Z] = [s.Y, s.Z].map(v => [...v]), k = Math.cos(phi), q = Math.sin(phi); s.turnTo([...s.X], Y.map((y, i) => y * k + Z[i] * q), Z.map((z, i) => z * k - Y[i] * q)); s.z += 0.6; }
      if (track === 'offroad' && c.ro?.phi > 1.3) return false; // in the middle of it
      return true;
    } }), [a, b] = games, o = a.friend(1), seen = rivalPose(o, a.c, a.sim.track), own = readPose(b.c);
    if (track === 'park') assert.ok(turn(own.gr) > 50 && turn(seen.gr - own.gr) < 6, `lies at ${turn(own.gr).toFixed(0)} degrees, seen at ${turn(seen.gr).toFixed(0)}`);
    else assert.ok(seen.rolling && own.rolling && turn(seen.phi - own.phi) < 30 && seen.yc > 0, `rolls: ${turn(own.phi).toFixed(0)}, seen ${turn(seen.phi).toFixed(0)}`);
  }
});

test('the message with height and wheels survives the way, a road car\u2019s stays as small as before, and a cut one is refused', () => {
  const s = { from: 1, n: 7, t: 12.5, a: 1, x: 5, y: 6, rough: true, own: true, flies: true, z: 123.4, vz: -20, gp: 0.3, gr: -2.9, phi: 0, yc: 0, cg: 7, heave: 1, lean: 0.3, dive: -0.2, hub0: 3, hub1: -2.5, hub2: 0, hub3: 1, touch: { 0: [1, 2, 3, 4] } }, b = packCar(s), r = readCar(b);
  for (const k of ['z', 'vz', 'gp', 'gr', 'cg', 'heave', 'lean', 'dive', 'hub0', 'hub1', 'hub3']) assert.ok(Math.abs(r[k] - s[k]) < 0.06, `${k}: ${r[k]}`);
  assert.ok(r.own && r.flies && r.touch[0][3] === 4);
  assert.equal(packCar({ from: 1, n: 1, t: 1, a: 0 }).byteLength, 44);
  assert.equal(readCar(b.slice(0, b.byteLength - 3)), undefined);
  assert.equal(readCar(packCar({ ...s, z: NaN })) === undefined || Number.isFinite(readCar(packCar({ ...s, z: NaN })).z), true);
});

test('four trucks find room at every start of every off-road track, level, dry and free of everything', () => {
  for (const track of TRACKS) for (const from of track === 'park' ? PLACES.map(p => p.id) : [undefined]) {
    const sim = begin(track, BRONCO, from), at = [0, 1, 2, 3].map(k => { lineUp(sim.inner, k, 0.3); for (let i = 0; i < 90; i++) sim.step(1 / 120, { brake: 1 }); const { x, y, gp, gr, z } = sim.state; return { x, y, gp, gr, z }; });
    at.forEach((a, i) => {
      assert.ok(Math.abs(a.gp) < 0.45 && Math.abs(a.gr) < 0.4, `${track} ${from}: truck ${i + 1} leans ${turn(a.gp).toFixed(0)} and ${turn(a.gr).toFixed(0)} degrees`);
      for (const b of at.slice(i + 1)) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 6.4 * METRE && Math.hypot(a.x - b.x, a.y - b.y) < 65 * METRE, `${track} ${from}: ${(Math.hypot(a.x - b.x, a.y - b.y) / METRE).toFixed(1)} m`);
    });
  }
});

test('the button to a friend puts us near them, on the ground and on top of nobody', () => {
  for (const [track, from] of [['park', 'fins'], ['park', 'steps'], ['proving'], ['offroad'], ['dirttest']]) {
    const sim = begin(track, RAPTOR), there = begin(track, RAPTOR, from), c = sim.state;
    lineUp(there.inner, 0, 0.1);
    const drives = along(12)({ c: there.state, sim: there });
    for (let i = 0; i < 120 * 6; i++) there.step(1 / 120, drives.input());
    const friend = there.state, other = { x: friend.x - 95, y: friend.y };
    goTo(sim.inner, friend, [friend, other]);
    for (let i = 0; i < 60; i++) sim.step(1 / 120, { brake: 1 });
    const far = Math.hypot(c.x - friend.x, c.y - friend.y) / METRE;
    assert.ok(far > 6 && far < 40 && Math.hypot(c.x - other.x, c.y - other.y) > 6 * METRE, `${track} ${from || ''}: ${far.toFixed(1)} m away`);
    assert.ok(Math.abs(c.gr) < 0.6 && Number.isFinite(c.z), `${track}: leans ${turn(c.gr).toFixed(0)} degrees`);
  }
});

test('coming in late and RECOVER put nobody onto another truck', () => {
  const sims = [0, 1, 2, 3].map(() => begin('park')), at = sims.map(s => s.state), apart = what => at.forEach((a, i) => at.slice(i + 1).forEach(b => assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 6.4 * METRE, what)));
  sims.forEach((s, k) => comeIn(s.inner, 1, at.slice(0, k)));
  apart('coming in');
  Object.assign(at[0], { x: at[1].x + 10, y: at[1].y });
  stepBack(sims[0].inner, at.slice(1));
  apart('after RECOVER');
});

test('a truck that is driven into moves, in the crawling model too, both sides feel it, and nobody climbs onto anybody', () => {
  for (const track of ['park', 'offroad']) {
    const from = {}, high = []; let hits = [0, 0], close = Infinity, late;
    const games = friendsRun({ players: [{ car: RAPTOR }, { car: BRONCO }], track, mode: 'ta', go: 0.3, secs: 7, delay: 0.05, input: (g, n) => ({ input: () => (n ? { throttle: late ? 0 : 0.7, brake: late ? 1 : 0, steer: 0 } : {}) }), each(t, g) {
      if (t < 0.6) { const [a, b] = g.map(x => x.c); if (!from.set && b.crawl !== undefined) { from.set = true; Object.assign(from, { x: a.x, y: a.y, z: a.z }); } return; }
      g.forEach((x, n) => { if (x.view(1 - n).hit * 0.22 > 1) { hits[n]++; late = true; } });
      close = Math.min(close, Math.hypot(g[0].c.x - g[1].c.x, g[0].c.y - g[1].c.y)); high.push(Math.max(...g.map(x => Math.abs(x.c.gp))));
    } }), moved = Math.hypot(games[0].c.x - from.x, games[0].c.y - from.y) / METRE;
    assert.ok(hits[0] && hits[1], `${track}: both feel it, ${hits}`);
    assert.ok(moved > 0.2 && moved < 40, `${track}: pushed ${moved.toFixed(1)} m`);
    assert.ok(close > 3.5 * METRE, `${track}: ${(close / METRE).toFixed(1)} m between their middles`);
    assert.ok(Math.max(...high) < 0.6, `${track}: nose at most ${turn(Math.max(...high)).toFixed(0)} degrees`);
  }
});

test('a truck that flies over another one does not push it', () => {
  const games = friendsRun({ players: [{ car: RAPTOR }, { car: BRONCO }], track: 'offroad', mode: 'ta', go: 0.2, secs: 1.5, input: () => ({ input: () => ({ brake: 1 }) }) }), [a] = games, o = a.friend(1), f = a.view(1), { c } = a;
  Object.assign(o, { x: c.x + 20, y: c.y }); o.rough = { ...o.rough, z: c.z + 30 };
  const was = [c.x, c.y, c.vx]; f.touch.step(a.sim.inner, c, o, f.ahead, { me: 0, now: f.ahead.last.t + 0.05, on: true, run: 0, dt: 1 / 120 });
  assert.deepEqual([c.x, c.y, c.vx], was);
});

test('made-up friends follow the player over the trail, and no trailer comes along', () => {
  for (const [track, from] of [['park', 'camp'], ['offroad']]) {
    const sim = begin(track, BRONCO, from);
    let t = 0;
    const cars = createCars(0), room = createAlone({ count: 2, rules: { track }, who: { name: 'Me', car: BRONCO, kg: sim.params.mass, look: {} }, now: () => t, on: { players: r => cars.set(sim.inner, r), car: b => cars.take(b, room.time), line() {}, rules() {}, over() {} } });
    cars.set(sim.inner, room.players); cars.join(sim.inner); lineUp(sim.inner, 0, 0.3);
    const drives = along(18)({ c: sim.state, sim }), gaps = [];
    for (let i = 0; i < 120 * 15; i++) {
      t += 1 / 120;
      sim.step(1 / 120, drives.input());
      room.tick(); room.step(sim.inner, 1 / 120, t, sim.lock);
      cars.step(sim.inner, 1 / 120, t, { lock: sim.lock, contact: true });
      if (i > 600 && i % 60 === 0) gaps.push([...cars.friends.values()].map(f => Math.hypot(f.o.x - sim.state.x, f.o.y - sim.state.y) / METRE));
    }
    assert.ok(gaps.every(g => g.every(m => m > 5 && m < 90)), `${track}: ${gaps.at(-1).map(m => m.toFixed(0))} m`);
    assert.ok(!sim.state.tow, 'no trailer');
  }
});
