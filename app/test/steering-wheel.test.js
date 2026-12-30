// The steering wheel one sees: as smooth as a real one in a drift, turned as far as the front wheels need, and never far behind them.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { GEAR, createSteeringWheel } from '../src/render/steering-wheel.js';

const { runs, film } = JSON.parse(fs.readFileSync(new URL('./drift-wheel.json', import.meta.url), 'utf8'));
const DT = 1 / 60, DEG = 180 / Math.PI, FULL = 4.2 * DEG, DRIFT = 65 / DEG; // FULL: what the cockpits turn a wheel for each 1, in degrees
const share = (list, part) => [...list].sort((a, b) => a - b)[Math.floor(part * (list.length - 1))];
/** How suddenly a wheel moves: how much its speed changes from one picture to the next, degrees a second, in the middle and in the worst twentieth. */
function kicks(degrees) {
  const speed = degrees.slice(1).map((d, i) => (d - degrees[i]) / DT), all = speed.slice(1).map((s, i) => Math.abs(s - speed[i]));
  return { usual: share(all, 0.5), worst: share(all, 0.95), quickest: Math.max(...speed.map(Math.abs)) };
}
const seen = wheel => { const w = createSteeringWheel(); return wheel.map(x => w.turn(x / 1000, DRIFT, DT) * FULL); };

test('in a drift the wheel moves as evenly as in the film of a real one', () => {
  const real = kicks(film);
  for (const [name, { wheel }] of Object.entries(runs)) {
    const now = kicks(seen(wheel)), keys = name.startsWith('keys') ? 2.5 : 1.35; // keys go from one side to the other at once
    assert.ok(now.usual < real.usual * 1.35 && now.worst < real.worst * keys, `${name}: ${now.usual.toFixed(0)} and ${now.worst.toFixed(0)} degrees a second from one picture to the next, the real one ${real.usual.toFixed(0)} and ${real.worst.toFixed(0)}`);
    assert.ok(now.quickest < 900, `${name}: ${now.quickest.toFixed(0)} degrees a second`);
  }
});

test('it stays with the front wheels: about a tenth of a second behind, and nothing of the way is lost', () => {
  for (const [name, { wheel }] of Object.entries(runs)) {
    const now = seen(wheel), to = wheel.map(x => x / 1000 * DRIFT / GEAR * FULL), late = 7, off = now.slice(late).map((d, i) => Math.abs(d - to[i]));
    assert.ok(share(off, 0.5) < 6 && share(off, 0.95) < (name.startsWith('keys') ? 40 : 25), `${name}: ${share(off, 0.5).toFixed(0)} degrees off, at times ${share(off, 0.95).toFixed(0)}`);
  }
  const w = createSteeringWheel(); w.turn(0, DRIFT, DT);
  let most = 0; for (let i = 0; i < 60; i++) most = Math.max(most, w.turn(0.5, DRIFT, DT));
  assert.ok(Math.abs(w.now - 0.5 * DRIFT / GEAR) < 1e-3 && most < 0.5 * DRIFT / GEAR + 1e-9, 'it comes to rest where it should, without swinging over');
});

test('one gearing for all modes: about 7 to 1, as in a quick rack', () => {
  const at = (share, lock, open) => createSteeringWheel().turn(share, lock, undefined, open) * FULL, front = 30;
  for (const lock of [35, 65]) assert.ok(Math.abs(at(front / lock, lock / DEG) / front - 6.9) < 0.1, `${lock}: ${at(front / lock, lock / DEG) / front}`);
  assert.equal(createSteeringWheel().turn(1, DRIFT, undefined, true), 1, 'the wheel of a Formula 1 car goes no further than its driver can hold it');
});

test('the same at every frame rate, still while the game waits', () => {
  const { wheel } = runs['tilt, new'], ends = [1, 2].map(n => { const w = createSteeringWheel(), out = []; for (let i = 0; i < 600; i += n) { w.turn(wheel[i] / 1000, DRIFT, DT * n); if (i % 60 === 0) out.push(w.now * FULL); } return out; });
  ends[0].forEach((d, i) => assert.ok(Math.abs(d - ends[1][i]) < 15, `${d.toFixed(0)} and ${ends[1][i].toFixed(0)} degrees`));
  const w = createSteeringWheel(); w.turn(0.2, DRIFT, DT); w.turn(0.8, DRIFT, DT);
  const was = w.now; assert.equal(w.turn(0.8, DRIFT, 0), was);
});
