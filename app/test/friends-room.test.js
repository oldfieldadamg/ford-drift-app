// A room without a network: the made-up server of online-server.js and made-up connections.
import assert from 'node:assert/strict';
import test from 'node:test';
import { createMeeting, roomIn } from '../src/friends/meet.js';
import { packCar, readCar } from '../src/friends/packet.js';
import { createRoom } from '../src/friends/room.js';
import { createClock } from '../src/friends/clock.js';
import { createStore } from '../src/online/store.js';
import { createServer } from './online-server.js';

const sleep = ms => new Promise(r => { setTimeout(r, ms); });
/** Connections in memory. lag: ms one way. blocked(a, b): no way between these two. */
function network(lag = 5, blocked = () => false) {
  const ends = new Map();
  let count = 0;
  return owner => on => {
    const id = `${++count}`, end = { owner, on, other: undefined, shut: false };
    ends.set(id, end);
    const send = way => data => { const o = end.other; if (o && !end.shut) setTimeout(() => { if (!o.shut) o.on[way](data); }, lag); };
    const close = () => { if (end.shut) return; end.shut = true; const o = end.other; setTimeout(() => on.closed(), 0); if (o) setTimeout(() => o.close(), lag); };
    end.close = close;
    return {
      get open() { return !!end.other && !end.shut; }, offer: async () => `offer ${id} ..........`, answer: async sdp => { end.for = sdp.split(' ')[1]; return `answer ${id} .........`; },
      async accept(sdp) { const o = ends.get(sdp.split(' ')[1]); if (blocked(owner, o.owner)) return; end.other = o; o.other = end; setTimeout(() => { on.hears(o.mic || 'silence'); o.on.hears(end.mic || 'silence'); on.open(); o.on.open(); }, lag); },
      fast: send('fast'), sure: send('sure'), close, talk(track) { end.mic = track; if (end.other) end.other.on.hears(track || 'silence'); }, way: async () => 'same network',
    };
  };
}
function world(lag, blocked) {
  const server = createServer(), net = network(lag, blocked), rooms = [];
  const player = (name, ver = '7.2') => {
    const kept = {}, store = createStore({ server: server.address, fetch: server.fetch, storage: { getItem: k => kept[k] ?? null, setItem: (k, v) => { kept[k] = v; } } }), got = { cars: [], lines: [], over: '' };
    const offset = rooms.length * 1000, room = createRoom({ meeting: createMeeting({ store, ver }), link: net(name), ver, today: () => 1.7e12, now: () => performance.now() / 1000 + offset, who: { name, car: 'mustang', paint: '#ff0000', kg: 1800, at: 'drives' }, rules: { track: 'motorland' }, on: { players(p) { got.players = p; }, car(b) { got.cars.push(readCar(b)); }, line(l) { got.lines.push(l); }, rules(r) { got.rules = r; }, over(w) { got.over = w; } } });
    rooms.push(room);
    return { room, got };
  };
  const beat = setInterval(() => rooms.forEach(r => r.tick()), 10);
  return { server, player, end() { clearInterval(beat); rooms.forEach(r => r.close()); } };
}
const names = p => Object.values(p.got.players).map(w => w.name).join();

test('four players meet by one code, see each other\u2019s cars, have one time and line up together', async () => {
  const w = world(), a = w.player('Ann'), code = await a.room.open(), guests = ['Bo', 'Cy', 'Di'].map(n => w.player(n));
  assert.equal(roomIn(`https://x/y/#room=${code.toLowerCase()}`), code);
  for (const g of guests) await g.room.join(code);
  await sleep(1300);
  const all = [a, ...guests];
  for (const p of all) assert.equal(names(p), 'Ann,Bo,Cy,Di');
  assert.deepEqual(all.map(p => p.room.me), [0, 1, 2, 3]);
  const times = all.map(p => p.room.time);
  assert.ok(Math.max(...times) - Math.min(...times) < 0.02, `one time for all: ${times}`);
  assert.ok(guests[0].room.to(2).direct && guests[2].room.to(1).direct, 'guests are connected to each other');
  guests[1].room.car(packCar({ from: 2, n: 1, t: 5, x: 10, y: 20, a: 1 }));
  await sleep(40);
  for (const p of [a, guests[0], guests[2]]) assert.equal(p.got.cars.at(-1).from, 2);
  guests[0].room.line(); // a guest may ask for it too
  await sleep(40);
  a.room.line();
  await sleep(40);
  for (const p of all) assert.deepEqual(p.got.lines.map(l => l.order), [[0, 1, 2, 3], [1, 2, 3, 0]]);
  a.room.line(4, true); // somebody has come in: the same order again
  await sleep(40);
  assert.deepEqual(a.got.lines.at(-1).order, [1, 2, 3, 0]);
  a.room.rule({ contact: false });
  guests[2].room.close();
  await sleep(600);
  assert.equal(names(a), 'Ann,Bo,Cy'); assert.equal(guests[0].got.rules.contact, false);
  assert.deepEqual(w.server.paths().filter(p => p.split('/').length > 2), [], 'nothing that they said at the door is left');
  a.room.close();
  await sleep(600);
  assert.equal(guests[0].got.over, 'closed');
  assert.deepEqual(w.server.paths(), [], 'the room is gone too');
  w.end();
});
test('the host picks track and start, and only who has come onto that track is lined up', async () => {
  const w = world(), a = w.player('Ann'), code = await a.room.open(), guests = ['Bo', 'Cy'].map(n => w.player(n)), [b, c] = guests, is = (p, name, at, run) => p.room.am({ name, car: 'gt500', paint: '#00ff00', kg: 1900, at, run });
  for (const g of guests) await g.room.join(code);
  is(c, 'Cy', 'garage', 0);
  await sleep(40);
  assert.equal(a.room.players[2].at, 'garage'); assert.equal(b.room.players[2].car, 'gt500', 'everybody sees who takes which car');
  b.room.rule({ track: 'depot' }); b.room.start({ track: 'depot' });
  await sleep(40);
  assert.equal(a.room.rules.track, 'motorland', 'a guest decides nothing');
  a.room.start({ track: 'depot', place: 'rockies', weather: { sky: 'rain', tod: 'night' } });
  await sleep(40);
  for (const p of [a, b, c]) assert.deepEqual(p.got.rules, { contact: true, track: 'depot', place: 'rockies', weather: { sky: 'rain', tod: 'night' }, run: 1 });
  a.room.line(4, true);
  assert.equal(a.got.lines.length, 0, 'nobody is there yet');
  is(a, 'Ann', 'drives', 1); is(b, 'Bo', 'loads', 1);
  await sleep(40);
  a.room.line(4, true);
  is(b, 'Bo', 'drives', 1);
  await sleep(40);
  a.room.line(4, true); a.room.line();
  await sleep(40);
  assert.deepEqual(b.got.lines.map(l => l.order), [[0], [0, 1], [1, 0]]); assert.equal(b.got.lines[0].run, 1);
  const late = w.player('Di'); await late.room.join(code);
  assert.equal(late.room.rules.run, 1); assert.equal(late.room.rules.track, 'depot');
  w.end();
});
test('a guest sends nothing about its car before it knows the room\u2019s time', async () => {
  const w = world(30), a = w.player('Ann'), code = await a.room.open(), g = w.player('Bo'), send = t => g.room.car(packCar({ from: 1, n: 1, t, x: 1, y: 2, a: 0 }));
  await g.room.join(code);
  send(g.room.time);
  await sleep(60);
  assert.equal(a.got.cars.length, 0);
  await sleep(600);
  send(g.room.time);
  await sleep(60);
  assert.ok(Math.abs(a.got.cars.at(-1).t - a.room.time) < 0.5);
  w.end();
});

test('guests without a direct way get each other\u2019s cars through the host', async () => {
  const w = world(5, (x, y) => x !== 'Ann' && y !== 'Ann'), a = w.player('Ann'), code = await a.room.open(), b = w.player('Bo'), c = w.player('Cy');
  await b.room.join(code); await c.room.join(code);
  await sleep(300);
  assert.equal(b.room.to(2).direct, false);
  b.room.car(packCar({ from: 1, n: 1, t: 5, x: 1, y: 2, a: 1 }));
  c.room.car(packCar({ from: 1, n: 2, t: 5, x: 1, y: 2, a: 1 })); // nobody drives for somebody else
  await sleep(60);
  assert.equal(c.got.cars.length, 1); assert.equal(a.got.cars.length, 1); assert.equal(b.got.cars.length, 0);
  w.end();
});
test('a microphone is heard by everybody with a direct way, also by who comes later, and is off until then', async () => {
  const w = world(5, (x, y) => [x, y].sort().join() === 'Bo,Cy'), a = w.player('Ann'), code = await a.room.open(), [b, c] = ['Bo', 'Cy'].map(n => w.player(n)), heard = p => p.room.voices.map(v => v.join(':')).join();
  await b.room.join(code);
  await sleep(100);
  assert.equal(heard(a), '1:silence'); assert.equal(heard(b), '0:silence');
  b.room.talk('Bo speaks');
  a.room.talk('Ann speaks');
  await c.room.join(code);
  await sleep(200);
  assert.equal(heard(a), '1:Bo speaks,2:silence'); assert.equal(heard(b), '0:Ann speaks'); assert.equal(heard(c), '0:Ann speaks', 'the host passes on cars, not voices');
  a.room.talk(null);
  assert.equal(heard(c), '0:silence');
  b.room.am({ name: 'Bo', car: 'gt500', paint: '#00ff00', kg: 1900, at: 'lobby', run: 0, mic: true });
  await sleep(40);
  assert.equal(c.room.players[1].mic, true, 'everybody sees whose microphone is on');
  w.end();
});
test('a wrong code, another version and a full room are said in words', async () => {
  const w = world(), a = w.player('Ann'), code = await a.room.open();
  await assert.rejects(w.player('Bo').room.join('000000'), { why: 'none' });
  await assert.rejects(w.player('Bo', '7.1').room.join(code), { why: 'version' });
  for (const n of ['Bo', 'Cy', 'Di']) await w.player(n).room.join(code);
  await assert.rejects(w.player('Ed').room.join(code), { why: 'full' });
  w.end();
  assert.equal(roomIn('not a code'), '');
});
test('a message about a car survives the way, and a broken one is refused', () => {
  const s = { from: 3, n: 65540, t: 1234.5678, x: 1234.5, y: -3.25, a: -1, vx: 300.5, vy: -20, av: 1.5, ax: 50, ay: -90, aa: 3, front: 250, back: 900, turned: -0.9, roll: 0.05, pitch: -0.02, smoke0: 0.1, smoke1: 1.5, fps: 60, run: 7, brake: true, hand: false, waits: false, touch: { 0: [5000, -200, 0.5, -0.25] } };
  const b = packCar(s), r = readCar(b);
  for (const [k, v] of Object.entries(s)) if (typeof v === 'number' && !['n', 'a'].includes(k)) assert.ok(Math.abs(r[k] - v) < 0.07, `${k}: ${r[k]} for ${v}`);
  assert.equal(r.n, 4); assert.ok(Math.abs(r.a - 2 * Math.PI + 1) < 1e-3); assert.equal(r.brake, true); assert.deepEqual(r.touch[0], [5000, -200, 0.5, -0.25]);
  assert.equal(b.byteLength, 61);
  assert.equal(readCar(b.slice(0, 50)), undefined); assert.equal(readCar(new ArrayBuffer(61)), undefined); assert.equal(readCar('x'), undefined);
  assert.equal(readCar(packCar({ ...s, x: Infinity })), undefined);
});
test('the clock finds the host\u2019s time through uneven delays', () => {
  let t = 100;
  const c = createClock(() => t, false), there = () => t + 50;
  for (let i = 0; i < 20; i++) { const asked = t; t += 0.02 + (i % 3) * 0.03; const at = there(); t += 0.02; c.heard(asked, at); t += 0.5; for (let k = 0; k < 20; k++) { c.time; t += 0.016; } } // eslint-disable-line no-unused-expressions
  assert.ok(Math.abs(c.time - there()) < 0.005, `${c.time - there()}`);
});
