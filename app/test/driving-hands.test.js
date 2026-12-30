// Hands, wrists and seat of the driver beside real drivers (docs/driver.md): straight wrists, a race style that keeps its hold, a drift style with long strokes over the top and a hand at the handbrake.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { Vector3 } from 'three';
import { CARS } from '../src/core/choose.js';
import { createFigure } from '../src/driver/figure.js';
import { rimOf, rimShape } from '../src/driver/grip.js';
import { CONSOLES, createHandbrake, drawHandbrake } from '../src/driver/handbrake.js';
import { LEVERS, createLever } from '../src/driver/levers.js';
import { createPulling } from '../src/driver/pulling.js';
import { carMaterials } from '../src/render/materials.js';

const at = f => new URL(`../data/driver/${f}`, import.meta.url), json = f => JSON.parse(fs.readFileSync(at(f), 'utf8'));
const meta = json('driver.json'), seats = json('seats.json'), kinds = carMaterials(null);
const unpacked = f => { const b = gunzipSync(fs.readFileSync(at(f))); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); };
const file = { meta, near: unpacked('driver-near.bin'), far: unpacked('driver.bin') };
const DEG = 180 / Math.PI, DT = 1 / 60, names = ['L', 'R'];
const drift = JSON.parse(fs.readFileSync(new URL('./drift-steering.json', import.meta.url), 'utf8'));

/** One driver for all cars of a test: view 'seat' is the cockpit, 'car' the driver behind the windows. */
const drivers = {}, driverOf = view => drivers[view] ||= createFigure(file, kinds, { view });
const seated = (id, view, more) => { const f = driverOf(view), rim = rimOf(seats[id]); f.sit(rim, seats[id].eye, view === 'car' ? { ...seats[id], ...more } : more); return { f, rim }; };

/** A wrist in degrees: back (+) or in, towards the little finger (+) or the thumb; and how the elbow is bent (180: straight). */
function arm(f, name) {
  const p = n => f.body.at(`${name} ${n}`, new Vector3()), shoulder = p('UpperArm'), elbow = p('Forearm'), wrist = p('Hand'), { q } = f.body.bones[f.body.index.get(`${name} Hand`)];
  const [x, y, z] = meta.hand.axes.map(a => { const v = new Vector3(...a); if (name === 'R') v.z = -v.z; return v.applyQuaternion(q); }), fore = wrist.clone().sub(elbow).normalize();
  return { back: Math.asin(-fore.dot(y)) * DEG, side: Math.atan2(fore.dot(z), fore.dot(x)) * DEG, elbow: shoulder.sub(elbow).angleTo(wrist.clone().sub(elbow)) * DEG, wrist };
}

test('the wrists are straight at the wheel of every car', () => {
  for (const id of Object.keys(CARS)) for (const view of ['seat', 'car']) {
    const { f } = seated(id, view);
    for (const name of names) {
      const { back, side } = arm(f, name);
      assert.ok(Math.abs(side) < 17 && back > -8 && back < 17, `${id}, ${view}, ${name}: bent ${side.toFixed(0)} degrees sideways, ${back.toFixed(0)} back`);
    }
  }
});

test('a race driver keeps the hold with crossed arms, and no wrist is bent far', () => {
  for (const id of Object.keys(CARS).filter(i => i !== 'ford_bronco_4dr_2022')) for (const way of [1, -1]) { // the Bronco's wheel is too high for that: there one hand takes a new hold
    const { f, rim } = seated(id, 'seat'), full = way * 1.55 / Math.abs(rim.turns);
    for (let i = 0; i < 180; i++) { // into the bend in half a second, then held for two and a half
      f.steer(full * Math.min(1, i / 30), DT);
      assert.ok(f.hands.free, `${id}: a hand lets go in the bend`);
    }
    for (const name of names) { const { side } = arm(f, name); assert.ok(side > -22 && side < 25, `${id}, ${name}: the wrist is bent ${side.toFixed(0)} degrees`); }
  }
});

test('in a drift one hand steers in long strokes over the top, the other one pulls the handbrake, and nothing jumps', () => {
  for (const id of Object.keys(CONSOLES).filter(i => seats[i])) {
    const seat = seats[id], bar = createHandbrake(rimOf(seat), seat.at[2] > 0 ? -1 : 1, CONSOLES[id]), { f, rim } = seated(id, 'seat', { bar }), pulling = createPulling(), was = {}, bends = [];
    let over = 0, alone = 0, longest = 0, still = 0, n = 0, pulls = 0, close = 9;
    for (let t = 0; t < (drift.wheel.length - 1) * drift.every; t += DT, n++) {
      const k = t / drift.every, j = Math.floor(k), by = drift.wheel[j] + (drift.wheel[j + 1] - drift.wheel[j]) * (k - j), psi = by * rim.turns;
      const now = pulling.update({ drift: true, hand: drift.handbrake[j] === '1', wheel: psi }, DT, f.hands.free);
      bar.to(now.pull);
      f.steer(by, DT, { drift: true, bar: { share: now.share, at: bar.at, up: bar.up, r: bar.r } });
      const holding = f.hands.sides.filter(s => !s.away && s.t >= 1);
      if (holding.length) alone = 0; else { alone += DT; still++; }
      longest = Math.max(longest, alone); pulls += now.pull > 0.9;
      for (const s of f.hands.sides) {
        const a = arm(f, s.name);
        if (was[s.name]) assert.ok(a.wrist.distanceTo(was[s.name]) < 1, `${id}: the ${s.name} hand jumps by ${(a.wrist.distanceTo(was[s.name]) * 10).toFixed(0)} cm at ${t.toFixed(2)} s`);
        was[s.name] = a.wrist;
        if (holding.includes(s)) { bends.push(Math.abs(a.side)); over = Math.max(over, (s.angle + psi - s.home) * s.way); }
      }
      if (holding.length === 2) close = Math.min(close, was.L.distanceTo(was.R));
    }
    bends.sort((a, b) => a - b);
    assert.ok(over > 2.6, `${id}: the longest stroke is ${(over * DEG).toFixed(0)} degrees`);
    assert.ok(pulls > 60, `${id}: the handbrake is hardly pulled`);
    assert.ok(longest < 0.35 && still / n < 0.08, `${id}: nobody holds the wheel for ${longest.toFixed(2)} s, ${(still / n * 100).toFixed(0)}% of the time`);
    assert.ok(close > 0.7, `${id}: the arms go through each other, ${(close * 10).toFixed(0)} cm`);
    assert.ok(bends[Math.floor(bends.length * 0.98)] < 25, `${id}: a wrist is bent ${bends[Math.floor(bends.length * 0.98)].toFixed(0)} degrees`);
  }
});

test('the hand from the handbrake comes back without a jump, also when it turns round halfway or a gear is changed', () => {
  const id = 'nissan_silvia_s13_1992', seat = seats[id], bar = createHandbrake(rimOf(seat), seat.at[2] > 0 ? -1 : 1, CONSOLES[id]), lever = createLever(LEVERS[id]), { f, rim } = seated(id, 'seat', { bar, lever }), was = {};
  const shares = [];
  for (const [bars, gears, n] of [[0.5, 0, 6], [0, 0, 12], [1, 0, 12], [1, 0, 20], [1, 1, 12], [1, 1, 10], [1, 0, 12], [0, 0, 18], [0, 0, 60]]) { const [b, g] = shares.at(-1) || [0, 0]; for (let i = 1; i <= n; i++) shares.push([b + (bars - b) * i / n, g + (gears - g) * i / n]); }
  shares.forEach(([share, gear], i) => {
    f.steer(1.2 / rim.turns * Math.sin(i * DT * 4), DT, { drift: true, share: gear, knob: lever.knob, up: lever.up, bar: { share, at: bar.at, up: bar.up, r: bar.r } });
    for (const s of names) { const w = f.body.at(`${s} Hand`, new Vector3()); if (was[s]) assert.ok(w.distanceTo(was[s]) < 1.2, `the ${s} hand jumps by ${(w.distanceTo(was[s]) * 10).toFixed(0)} cm at ${i}`); was[s] = w; }
  });
  assert.ok(f.hands.sides.every(s => !s.away), 'both hands are back at the wheel');
});

test('every car that drifts on the road has a handbrake where its driver reaches it, pulled or not', () => {
  for (const id of Object.keys(CARS)) {
    if (['f150_raptor_r', 'ford_bronco_4dr_2022', 'redbull_rb22_2026'].includes(id)) { assert.ok(!CONSOLES[id], id); continue; } // trucks do not drift there, and a Formula 1 car has no room for one
    assert.ok(CONSOLES[id], `${id}: a line in CONSOLES`);
    const bar = createHandbrake(rimOf(seats[id]), seats[id].at[2] > 0 ? -1 : 1, CONSOLES[id]), { f } = seated(id, 'seat', { bar });
    assert.equal(f.hands.puller.name, seats[id].at[2] > 0 ? 'L' : 'R', id);
    for (const pull of [0, 1]) { bar.to(pull); const gap = f.hands.gap({ drift: true, bar: { share: 1, at: bar.at, up: bar.up, r: bar.r } }, true); assert.ok(gap < 0.05, `${id}: ${(gap * 10).toFixed(1)} cm short of the lever`); }
    const { group, update } = drawHandbrake(bar, kinds); bar.to(0); update();
    assert.ok(group.children.length === 2 && bar.long > 1.4 && bar.long < 5.5, `${id}: the lever is ${(bar.long * 10).toFixed(0)} cm long`);
  }
});

test('the handbrake is pulled only with the hand there, a short tap in full, and outside Drift never', () => {
  const p = createPulling(), run = (d, seconds, free) => { let most = 0; for (let t = 0; t < seconds; t += DT) { const before = p.now.share; p.update({ drift: true, wheel: 0, ...d }, DT, free); if (before < 0.8) assert.ok(p.now.pull < 0.2, 'pulled without the hand'); most = Math.max(most, p.now.pull); } return most; };
  run({}, 0.2); assert.deepEqual(p.now, { share: 0, pull: 0 });
  assert.ok(run({ hand: true }, 0.05) < 0.1, 'the hand is still on its way');
  assert.ok(run({}, 0.4) > 0.9, 'a tap is pulled in full');
  assert.ok(p.now.share === 1 && run({}, 0.2) < 0.9, 'it stays a moment');
  run({}, 1.5); assert.deepEqual(p.now, { share: 0, pull: 0 }, 'and goes back');
  assert.equal(run({ hand: true }, 0.5, false), 0, 'not while the other hand is off the wheel');
  for (const drives of [false, undefined]) { p.update({ drift: drives, hand: true, wheel: 0 }, DT, true); assert.deepEqual(p.now, { share: 0, pull: 0 }); }
});

test('the driver sits as in a race car: bent elbows, eyes over the wheel, the helmet under the roof', () => {
  for (const id of Object.keys(CARS)) {
    const { f, rim } = seated(id, 'car'), { position: { x, y }, scale } = f.where, eye = f.body.carry('Head', new Vector3(...meta.eye), new Vector3()).multiplyScalar(scale), top = rim.at(Math.PI / 2), wheel = rim.axis.clone().multiplyScalar(top.along).addScaledVector(rim.up, top.out + top.r).applyMatrix4(rim.straight).y;
    for (const name of names) { const { elbow } = arm(f, name); assert.ok(elbow > 90 && elbow < 128, `${id}: the ${name} elbow is bent to ${elbow.toFixed(0)} degrees`); }
    assert.ok(Number.isFinite(x + eye.x) && eye.y + y > wheel + 0.1, `${id}: the eyes are ${((eye.y + y - wheel) * 10).toFixed(0)} cm over the wheel`);
    const room = seats[id].roof - (eye.y + y - seats[id].eye[1]); // from the eyes to the roof: the helmet's top is 14 cm above them
    assert.ok(room > 1.35, `${id}: ${(room * 10).toFixed(0)} cm between the eyes and the roof`);
  }
});

test('a wheel that has no rim in the car\'s own model gets one', () => {
  assert.deepEqual(Object.keys(seats).filter(id => seats[id].rimless), ['ford_gt_2017']);
  const rim = rimOf(seats.ford_gt_2017), shape = rimShape(rim); shape.computeBoundingSphere();
  assert.ok(shape.boundingSphere.radius > 1.4 && shape.boundingSphere.radius < 2.2, `${shape.boundingSphere.radius}`);
  assert.ok(shape.attributes.position.array.every(Number.isFinite));
});
