// Hands, wrists and seat of the driver beside real drivers (docs/driver.md): straight wrists, a race style that keeps its hold, a drift style that lets the wheel go and catches it, and a hand at the handbrake where the real car has a lever.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { Matrix4, Vector3 } from 'three';
import { CARS } from '../src/core/choose.js';
import { createFigure } from '../src/driver/figure.js';
import { rimOf, rimShape } from '../src/driver/grip.js';
import { BRAKES, createHandbrake } from '../src/driver/handbrake.js';
import { LEVERS, createLever } from '../src/driver/levers.js';
import { createPulling } from '../src/driver/pulling.js';
import { carMaterials } from '../src/render/materials.js';
import { LIVELY } from '../src/render/finer.js';
import { createSteeringWheel } from '../src/render/steering-wheel.js';

const at = f => new URL(`../data/driver/${f}`, import.meta.url), json = f => JSON.parse(fs.readFileSync(at(f), 'utf8'));
const meta = json('driver.json'), seats = json('seats.json'), kinds = carMaterials(null);
const unpacked = f => { const b = gunzipSync(fs.readFileSync(at(f))); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); };
const file = { meta, near: unpacked('driver-near.bin'), far: unpacked('driver.bin') };
const DEG = 180 / Math.PI, DT = 1 / 60, names = ['L', 'R'];
const { runs } = JSON.parse(fs.readFileSync(new URL('./drift-wheel.json', import.meta.url), 'utf8')), LOCK = 65 / DEG;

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

/** One recorded drift with this car: a line for each picture, { psi: how far the wheel is turned, speed: radians a second, hands: { L, R: { holds, loose, psi: where it is on the rim, wrist } } }. */
function driftOf(id, { wheel, hand }) {
  const bar = BRAKES[id] && createHandbrake(BRAKES[id]), { f, rim } = seated(id, 'seat', { bar }), pulling = createPulling(), turned = createSteeringWheel(), out = [];
  f.steer(turned.turn(wheel[0] / 1000, LOCK, undefined, id === 'redbull_rb22_2026'), undefined, { drift: true });
  wheel.forEach((x, i) => {
    const by = turned.turn(x / 1000, LOCK, DT, id === 'redbull_rb22_2026'), psi = by * rim.turns, now = pulling.update({ hand: hand[i] === '1' }, DT, f.hands.free);
    bar?.to(now.pull);
    f.steer(by, DT, { drift: true, bar: bar && { share: now.share, at: bar.at, up: bar.up, r: bar.r } });
    out.push({ psi, speed: i ? (psi - out[i - 1].psi) / DT : 0, pull: bar ? now.pull : 0, hands: Object.fromEntries(f.hands.sides.map(s => [s.name, { holds: !s.away && s.t >= 1 && s.loose < 0.5, away: s.away, loose: s.loose, moves: s.t < 1, psi: s.world, far: (s.angle + psi - s.home) * s.way, ...arm(f, s.name) }])) });
  });
  return out;
}

test('in a drift both hands hold the wheel and go with it, nothing jumps, and no arm goes through the other', () => {
  for (const id of Object.keys(CARS)) for (const [run, record] of Object.entries(runs)) {
    const all = driftOf(id, record), who = `${id}, ${run}`, share = f => all.filter(f).length / all.length, bends = [];
    let alone = 0, longest = 0;
    all.forEach(({ hands }, i) => {
      const holding = names.filter(n => hands[n].holds);
      alone = holding.length ? 0 : alone + DT; longest = Math.max(longest, alone);
      for (const n of names) {
        if (i) { const far = hands[n].wrist.distanceTo(all[i - 1].hands[n].wrist); assert.ok(far < 1, `${who}: the ${n} hand jumps by ${(far * 10).toFixed(0)} cm at ${(i * DT).toFixed(2)} s`); }
        if (hands[n].holds) { bends.push(Math.abs(hands[n].side)); assert.ok(hands[n].far > -1.9 && hands[n].far < 3.3, `${who}: the ${n} hand holds the wheel ${(hands[n].far * DEG).toFixed(0)} degrees from its place`); }
      }
      if (holding.length === 2) assert.ok(hands.L.wrist.distanceTo(hands.R.wrist) > 0.9, `${who}: the arms go through each other at ${(i * DT).toFixed(2)} s`);
    });
    bends.sort((a, b) => a - b);
    assert.ok(share(({ hands }) => names.every(n => hands[n].holds)) > (run.endsWith('7.0') ? 0.4 : 0.6), `${who}: both hands hold it for ${(share(({ hands }) => names.every(n => hands[n].holds)) * 100).toFixed(0)}% of the time`);
    assert.ok(longest < 0.6, `${who}: nobody holds the wheel for ${longest.toFixed(2)} s`);
    assert.ok(bends[Math.floor(bends.length * 0.98)] < 28, `${who}: a wrist is bent ${bends[Math.floor(bends.length * 0.98)].toFixed(0)} degrees`);
  }
});

test('from one side to the other in a drift the hands let go, the wheel spins through them, and they catch it', () => {
  let changes = 0;
  for (const id of ['bmw_525i_e34_1990', 'mustang', 'porsche_911_gt3rs_992_2023']) for (const [run, record] of Object.entries(runs)) {
    const all = driftOf(id, record), who = (i, text) => `${id}, ${run}, ${(i * DT).toFixed(2)} s: ${text}`;
    let from = 0;
    for (let i = 1; i < all.length; i++) {
      if (i < all.length - 1 && all[i].speed * all[i + 1].speed > 0) continue;
      const way = all.slice(from, i + 1), turned = Math.abs(way.at(-1).psi - way[0].psi), quickest = Math.max(...way.map(w => Math.abs(w.speed)));
      if (turned > 2.4 && quickest > 7) { // 140 degrees and more, faster than 400 a second
        changes++;
        const open = way.filter(w => names.some(n => w.hands[n].loose > 0.8)), after = all.slice(i, i + 24);
        assert.ok(open.length > 3, who(from, 'nobody lets go'));
        for (const n of names) { const w = open.filter(o => o.hands[n].loose > 0.95); if (w.length > 4) assert.ok(Math.abs(w.at(-1).hands[n].psi - w[0].hands[n].psi) < 0.6 * Math.abs(w.at(-1).psi - w[0].psi), who(from, `the ${n} hand goes with the wheel though it is open`)); }
        if (after.length === 24 && after.every(w => Math.abs(w.speed) < 4)) assert.ok(names.some(n => after.at(-1).hands[n].holds), who(i, 'nobody catches it'));
      }
      from = i;
    }
    all.forEach((w, i) => { if (all.slice(Math.max(0, i - 20), i + 1).every(o => Math.abs(o.speed) < 3)) for (const n of names) assert.ok(w.hands[n].loose < 0.1, who(i, `the ${n} hand is open though the wheel is calm`)); });
  }
  assert.ok(changes > 20, `only ${changes} changes`);
});

test('in every other mode somebody always holds the wheel, however fast it turns', () => {
  const { f, rim } = seated('mustang', 'seat');
  for (let i = 0; i < 900; i++) { f.steer(1.6 / Math.abs(rim.turns) * Math.sin(i * DT * 5), DT); assert.ok(f.hands.sides.some(s => s.t >= 1 && s.loose < 0.1), `${i}`); }
});

test('the hand from the handbrake comes back without a jump, also when it turns round halfway or a gear is changed', () => {
  const id = 'nissan_silvia_s13_1992', bar = createHandbrake(BRAKES[id]), lever = createLever(LEVERS[id]), { f, rim } = seated(id, 'seat', { bar, lever }), was = {};
  const shares = [];
  for (const [bars, gears, n] of [[0.5, 0, 6], [0, 0, 12], [1, 0, 12], [1, 0, 20], [1, 1, 12], [1, 1, 10], [1, 0, 12], [0, 0, 18], [0, 0, 60]]) { const [b, g] = shares.at(-1) || [0, 0]; for (let i = 1; i <= n; i++) shares.push([b + (bars - b) * i / n, g + (gears - g) * i / n]); }
  shares.forEach(([share, gear], i) => {
    f.steer(1.2 / rim.turns * Math.sin(i * DT * 4), DT, { drift: true, share: gear, knob: lever.knob, up: lever.up, bar: { share, at: bar.at, up: bar.up, r: bar.r } });
    for (const s of names) { const w = f.body.at(`${s} Hand`, new Vector3()); if (was[s]) assert.ok(w.distanceTo(was[s]) < 1.2, `the ${s} hand jumps by ${(w.distanceTo(was[s]) * 10).toFixed(0)} cm at ${i}`); was[s] = w; }
  });
  assert.ok(f.hands.sides.every(s => !s.away), 'both hands are back at the wheel');
});

test('the hand reaches the handbrake of a car that has a lever, down and pulled; in every other car both stay at the wheel', () => {
  for (const id of Object.keys(CARS)) {
    const bar = BRAKES[id] && createHandbrake(BRAKES[id]), { f } = seated(id, 'seat', { bar });
    if (!bar) {
      assert.equal(f.hands.puller, undefined, id);
      const all = driftOf(id, { wheel: runs['tilt, new'].wheel.slice(0, 200), hand: '1'.repeat(200) });
      assert.ok(all.every(({ hands }) => names.every(n => !hands[n].away)), `${id}: a hand leaves the wheel for a lever that is not there`);
      continue;
    }
    assert.equal(f.hands.puller.name, seats[id].at[2] > 0 ? 'L' : 'R', id);
    for (const pull of [0, 1]) { bar.to(pull); const gap = f.hands.gap({ drift: true, bar: { share: 1, at: bar.at, up: bar.up, r: bar.r } }, true); assert.ok(gap < 0.05, `${id}: ${(gap * 10).toFixed(1)} cm short of the lever`); }
    const all = driftOf(id, runs['robot, 7.0']);
    assert.ok(all.filter(w => w.pull > 0.9).length > 60, `${id}: the handbrake is hardly pulled`);
    for (const w of all) if (w.pull > 0.05) assert.ok(names.some(n => w.hands[n].away > 0.7), `${id}: the lever moves by itself`);
  }
});

test('the handbrake is pulled only with the hand there, a short tap in full', () => {
  const p = createPulling(), run = (d, seconds, free) => { let most = 0; for (let t = 0; t < seconds; t += DT) { const before = p.now.share; p.update(d, DT, free); if (before < 0.8) assert.ok(p.now.pull < 0.2, 'pulled without the hand'); most = Math.max(most, p.now.pull); } return most; };
  run({}, 0.2); assert.deepEqual(p.now, { share: 0, pull: 0 });
  assert.ok(run({ hand: true }, 0.05) < 0.1, 'the hand is still on its way');
  assert.ok(run({}, 0.4) > 0.9, 'a tap is pulled in full');
  run({}, 1.5); assert.deepEqual(p.now, { share: 0, pull: 0 }, 'and goes back');
  assert.equal(run({ hand: true }, 0.5, false), 0, 'not while the other hand is off the wheel');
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

test('for the gathered picture: hands that hold the wheel move with it, an arm that lets go is new', () => {
  const { f, rim } = seated('nissan_silvia_s13_1992', 'seat', {}), matrix = new Matrix4(), wheel = { matrix, from: new Vector3(-9, -9, -9), to: new Vector3(9, 9, 9) }, far = { ...wheel, from: new Vector3(90, 90, 90) }; // far: nothing is in the wheel's box
  LIVELY.on = true;
  try {
    matrix.copy(rim.straight); f.steer(0); f.freshen(wheel); f.freshen(wheel);
    assert.deepEqual(Object.values(f.freshen(wheel)).map(v => v.value), [0, 0, 0], 'nothing moves');
    f.steer(0.3); assert.ok(f.freshen(far).gloves.value > 0.7, 'the hands have moved over what stands still');
    LIVELY.on = false; assert.equal(f.freshen(wheel).gloves.value, 0);
    LIVELY.on = true; f.steer(0); assert.equal(f.freshen(wheel).gloves.value, 0, 'the first picture has nothing before it');
  } finally { LIVELY.on = false; }
});
