// The driver: hands on the wheel of every car, outfits, and the files behind them.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { BoxGeometry, BufferAttribute, BufferGeometry, Group, Matrix4, Mesh, TorusGeometry, Vector3 } from 'three';
import { CARS } from '../src/core/choose.js';
import { cleanSave } from '../src/core/clean-save.js';
import { readPart } from '../src/core/model.js';
import { cushionOver } from '../src/driver/feet.js';
import { createFigure } from '../src/driver/figure.js';
import { interiorOf, planOf } from '../src/cockpit/interiors/index.js';
import { seatFor } from '../src/cockpit/seat.js';
import { findRim, rimOf } from '../src/driver/grip.js';
import { BRAKES, createHandbrake, looseBrake } from '../src/driver/handbrake.js';
import { LEVERS, createLever, looseLever } from '../src/driver/levers.js';
import { COLORS, HELMETS, START, SUITS, VISORS, outfit } from '../src/driver/look.js';
import { createShifting } from '../src/driver/shifting.js';
import { carFromPkg } from '../src/physics/cars.js';
import { carMaterials } from '../src/render/materials.js';

const at = f => new URL(`../data/driver/${f}`, import.meta.url), json = f => JSON.parse(fs.readFileSync(at(f), 'utf8'));
const meta = json('driver.json'), seats = json('seats.json'), kinds = carMaterials(null);
const unpacked = f => { const b = gunzipSync(fs.readFileSync(at(f))); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); };
const file = { meta, near: unpacked('driver-near.bin'), far: unpacked('driver.bin') };
const TURN = Math.PI * 2;

/** How a hand stands to its rim: far, from the middle of the grip to the rim's middle; bend, of the wrist in degrees; elbow, how far the arm is stretched (1: straight). */
function holdOf(figure, rim, side, psi) {
  const { body, where } = figure, s = figure.hands.sides.find(x => x.name === side), inCar = name => body.at(`${side} ${name}`).multiplyScalar(where.scale).add(where.position);
  const shoulder = inCar('UpperArm'), elbow = inCar('Forearm'), wrist = inCar('Hand'), knuckle = inCar('Finger2'), world = s.angle + psi, { out, along } = rim.at(s.angle);
  const middle = rim.axis.clone().multiplyScalar(along).addScaledVector(rim.across, Math.cos(world) * out).addScaledVector(rim.up, Math.sin(world) * out).applyMatrix4(rim.straight);
  const palm = wrist.clone().lerp(knuckle, 1);
  return { far: palm.distanceTo(middle), bend: wrist.clone().sub(elbow).angleTo(knuckle.sub(wrist)) * 360 / TURN, stretched: shoulder.distanceTo(wrist) / (shoulder.distanceTo(elbow) + elbow.distanceTo(wrist)) };
}

test('every car has a seat for the driver', () => {
  for (const id of Object.keys(CARS)) {
    const s = seats[id];
    assert.ok(s, `${id}: run node tools/driver/seats.mjs`);
    assert.equal(s.ring.length, 24, id);
    assert.ok([...s.eye, ...s.at, ...s.axis, ...s.ring.flat(), s.homes, s.turns, s.roof].every(Number.isFinite), id);
    assert.ok(s.ring.every(([out, , r]) => out > 1 && out < 3 && r >= 0.04 && r < 0.25), `${id}: a rim of 20 to 60 cm`);
  }
});

test('both hands hold the wheel of every car, whichever way it is turned, with arms that can do that', () => {
  for (const [id, seat] of Object.entries(seats)) {
    const figure = createFigure(file, kinds, { view: 'car' }), rim = rimOf(seat);
    figure.sit(rim, seat.eye, seat);
    for (let by = -1; by <= 1.001; by += 0.25) {
      figure.steer(by);
      for (const side of ['L', 'R']) {
        const { far, bend, stretched } = holdOf(figure, rim, side, by * rim.turns), who = `${id}, ${side} at ${by}`;
        assert.ok(far < 1.1, `${who}: the hand is ${(far * 10).toFixed(0)} cm from the rim`);
        assert.ok(bend < 100, `${who}: the wrist is bent by ${bend.toFixed(0)} degrees`);
        assert.ok(stretched > 0.3 && stretched <= 1.0001, `${who}: arm ${stretched.toFixed(2)}`);
      }
    }
    assert.ok(figure.body.bones.every(b => [b.q.x, b.q.y, b.q.z, b.q.w, b.p.x, b.p.y, b.p.z].every(Number.isFinite)), id);
  }
});

test('turning the wheel far, one hand always holds it while the other takes a new hold, and nothing jumps', () => {
  const seat = seats.mustang, figure = createFigure(file, kinds, { view: 'car' }), rim = rimOf(seat), dt = 1 / 60;
  figure.sit(rim, seat.eye, seat);
  let by = 0, moves = 0;
  const was = {};
  for (let i = 0; i < 600; i++) {
    by = 0.95 * Math.sin(i * dt * 1.3);
    figure.steer(by, dt);
    const busy = figure.hands.sides.filter(s => s.t < 1);
    assert.ok(busy.length < 2, `both hands are off the wheel at ${i}`);
    moves += busy.length;
    for (const side of ['L', 'R']) {
      const hand = figure.body.at(`${side} Hand`);
      if (was[side]) assert.ok(hand.distanceTo(was[side]) < 0.75, `${side} hand jumps by ${(hand.distanceTo(was[side]) * 10).toFixed(0)} cm at ${i}`);
      was[side] = hand.clone();
    }
  }
  assert.ok(moves > 20, 'the hands take new holds');
});

test('the hands start at exactly nine and three on every wheel, and stay there while the wheel hardly turns', () => {
  for (const [id, seat] of Object.entries(seats)) {
    assert.deepEqual(rimOf(seat).homes, { R: 0, L: Math.PI }, id);
    const figure = createFigure(file, kinds, { view: 'car' });
    figure.sit(rimOf(seat), seat.eye, seat);
    for (let i = 0; i < 120; i++) { figure.steer(0.35 / Math.abs(seat.turns) * Math.sin(i / 12), 1 / 60); assert.ok(figure.hands.free, `${id}: a hand lets go for nothing`); }
  }
});

test('after a bend both hands are back in their places, one after the other', () => {
  for (const id of ['ford_gt40_1968', 'mustang', 'ford_bronco_4dr_2022']) {
    const seat = seats[id], figure = createFigure(file, kinds, { view: 'car' }), rim = rimOf(seat), dt = 1 / 60;
    figure.sit(rim, seat.eye, seat);
    let by = 0;
    const turn = (to, seconds) => { const from = by, n = Math.round(seconds / dt); for (let i = 1; i <= n; i++) { by = from + (to - from) * i / n; figure.steer(by, dt); assert.ok(figure.hands.sides.some(s => s.t >= 1), `${id}: both off`); } };
    for (const far of [1.6, -1.6, 2.2, -2.2, 2.6, -2.6, 3.2, -3.2]) {
      turn(far / Math.abs(rim.turns), 0.9); turn(by, 0.6); turn(0, 0.8); turn(0, 1.2);
      for (const s of figure.hands.sides) assert.ok(Math.abs(s.angle - s.home) < 0.41, `${id}: the ${s.name} hand is ${((s.angle - s.home) * 360 / TURN).toFixed(0)} degrees from its place after a bend of ${far}`);
    }
    if (!LEVERS[id]) continue;
    const lever = createLever(LEVERS[id]), one = () => figure.hands.shifter, work = share => ({ share, knob: lever.knob, up: lever.up });
    figure.sit(rim, seat.eye, { ...seat, lever });
    for (const way of [1, -1]) { // it changes gear with the wheel turned, and takes the wheel again at its own place
      for (let i = 0; i <= 30; i++) figure.steer(by = 0.8 * way / Math.abs(rim.turns) * i / 30, dt);
      for (const share of [0.3, 0.6, 1, 1, 0.6, 0.3, 0]) figure.steer(by, dt, work(share));
      turn(0, 0.5); turn(0, 1);
      assert.ok(Math.abs(one().angle - one().home) < 0.41, `${id}: the hand from the lever is ${((one().angle - one().home) * 360 / TURN).toFixed(0)} degrees from its place`);
    }
  }
});

/** A run up through the gears and down again, as { gear, revs, gas } for each picture. */
function* run(dt, top, { each = 1.6 } = {}) {
  for (let t = 0; t < 1; t += dt) yield { t, gear: 1, revs: 0.4, gas: 0, waiting: true, steady: true };
  for (let gear = 1; gear <= top; gear++) for (let t = 0; t < each; t += dt) yield { gear, revs: gear === top ? 0.8 : 0.62 + 0.35 * t / each, gas: 1, steady: true };
  for (let gear = top - 1; gear > 0; gear--) for (let t = 0; t < 0.9; t += dt) yield { gear, revs: 0.8 - 0.2 * t, gas: 0, braking: true, steady: true };
  for (let t = 0; t < 1.5; t += dt) yield { gear: 1, revs: 0.5, gas: 0.3, steady: true };
}

test('a gear goes in with the hand at the lever and the clutch down, right after the game shifts, and the hand goes back to the wheel', () => {
  for (const [id, { gate }] of Object.entries(LEVERS)) {
    const top = Math.max(...Object.keys(gate)), shifting = createShifting(gate), { now } = shifting, dt = 1 / 60, was = {};
    let late = 0, back = 0, away = 0;
    for (const d of run(dt, top)) {
      shifting.update(d, dt);
      const moved = Math.hypot(now.lane - (was.lane ?? now.lane), now.row - (was.row ?? now.row)), [lane, row] = gate[d.gear], there = Math.hypot(lane - now.lane, row - now.row) < 0.02;
      if (moved > 1e-6) assert.ok(now.share > 0.9 && now.clutch > 0.3, `${id}: the lever moves by itself (hand ${now.share.toFixed(2)}, clutch ${now.clutch.toFixed(2)})`);
      assert.ok(moved < 0.35, `${id}: the lever jumps by ${moved.toFixed(2)}`);
      if (Math.abs(now.row) > 0.4 && was.lane !== undefined) assert.ok(Math.abs(now.lane - was.lane) < 0.02, `${id}: it changes lanes outside of neutral`);
      late = there ? 0 : late + dt; back = now.share > 0 && there && !d.waiting ? back + dt : 0; away += now.share > 0.5;
      assert.ok(late < 0.6, `${id}: gear ${d.gear} is not in after ${late.toFixed(2)} s`);
      assert.ok(back < 0.95, `${id}: the hand stays at the lever for ${back.toFixed(2)} s`);
      Object.assign(was, now);
    }
    assert.equal(now.share, 0, id);
    assert.ok(away > 30, `${id}: it was there`);
  }
});

test('the hand keeps the wheel while the other one has let go, in a slide at the limiter, and when a gear is not followed by another', () => {
  const { gate } = LEVERS.bmw_525i_e34_1990, dt = 1 / 60, go = (d, seconds, free) => { const s = createShifting(gate); let most = 0, last; s.update({ gear: 2, revs: 0.8, gas: 1, steady: true }, dt); for (let t = 0; t < seconds; t += dt) { s.update({ gear: 2, revs: 0.8, gas: 1, steady: true, ...d(t) }, dt, free); most = Math.max(most, s.now.share); last = s.now.share; } return { most, last }; };
  assert.equal(go(() => ({ gear: 3 }), 1, false).most, 0, 'the other hand is off the wheel');
  assert.equal(go(t => ({ revs: 0.96 + 0.04 * Math.sin(t * 40), steady: false }), 4).most, 0, 'drifting');
  const waits = go(() => ({ revs: 1 }), 4);
  assert.ok(waits.most === 1 && waits.last === 0, 'it waits for the next gear, and gives up');
  assert.equal(go(() => ({ gear: 7 }), 1).most, 0, 'a gear the lever does not have');
});

/** The points of a car's inside as one mesh, from the file of its cabin or of the car, or as it is drawn by hand. */
function insideOf(id) {
  const from = ['cabins', 'models'].find(f => fs.existsSync(at(`../${f}/${id}.json`))), read = json(`../${from}/${id}.json`), buffer = unpacked(`../${from}/${id}.bin`);
  if (planOf(id)) {
    const { cab } = interiorOf(planOf(id), { meta: read, buffer }, seatFor(carFromPkg(json(`../cars/${id}.json`), id))), pos = Float32Array.from({ length: cab.length / 4 }, (_, i) => cab[Math.floor(i / 3) * 12 + i % 3]);
    return { group: new Group().add(new Mesh(new BufferGeometry().setAttribute('position', new BufferAttribute(pos, 3)))), pos };
  }
  const part = readPart(buffer, read.parts.find(p => p.name === (from === 'cabins' ? 'cabin' : 'body')));
  const pos = Float32Array.from(part.pos, (n, i) => n * part.sc + part.c[i % 3]), g = new BufferGeometry().setAttribute('position', new BufferAttribute(pos, 3)).setIndex(new BufferAttribute(part.idx, 1));
  return { group: new Group().add(new Mesh(g)), pos };
}

test('the lever in each cabin moves with the hand, whole, and nothing beside it', () => {
  const here = Object.keys(LEVERS).filter(id => CARS[id]);
  assert.ok(here.length >= 6, here.join());
  for (const id of here) {
    const spec = LEVERS[id], { group, pos } = insideOf(id), lever = createLever(spec), move = looseLever(spec, group, () => true), [mesh] = group.children, foot = new Vector3(...spec.foot), axis = new Vector3(...spec.knob).sub(foot).normalize(), a = new Vector3(), b = new Vector3();
    assert.ok(move, `${id}: no such lever`);
    for (const [gear, place] of Object.entries(spec.gate)) {
      lever.to(...place); move(lever);
      const now = mesh.geometry.getAttribute('position'), gone = lever.knob.clone().sub(new Vector3(...spec.knob));
      assert.ok(gone.length() > 0.3 && gone.length() < 1, `${id}, ${gear}: the knob goes ${(gone.length() * 10).toFixed(1)} cm`);
      assert.ok(Math.sign(gone.x) === Math.sign(place[1]) && (!place[0] || Math.sign(gone.z) === Math.sign(place[0])), `${id}, ${gear}: the wrong way`);
      let knob = 0, still = 0, moved = 0;
      for (let i = 0; i < pos.length / 3; i++) {
        a.fromArray(pos, i * 3); b.fromBufferAttribute(now, i);
        const far = a.distanceTo(b), h = a.clone().sub(foot).dot(axis), out = a.distanceTo(foot.clone().addScaledVector(axis, h));
        if (a.distanceTo(new Vector3(...spec.knob)) < 0.3) { knob++; assert.ok(far > gone.length() * 0.6, `${id}, ${gear}: a piece of the knob stays behind`); }
        if (far > 1e-4) moved++; else if (a.distanceTo(foot) < 3) still++;
        if (far > 1e-4) assert.ok(out < spec.boot + 0.01 && h > spec.from - 0.01, `${id}, ${gear}: something beside the lever moves`);
      }
      assert.ok(knob > 20 && moved > knob && still > 50, `${id}, ${gear}: ${knob} points of the knob, ${moved} that move, ${still} of the console`);
    }
  }
});

test('the handbrake in a cabin comes up with the hand, whole, and nothing beside it; the gear lever goes on moving', () => {
  assert.deepEqual(Object.keys(BRAKES).sort(), ['bmw_525i_e34_1990', 'ford_mustang_dark_horse_2024', 'nissan_silvia_s13_1992', 'toyota_ae86_trueno', 'toyota_ae86_trueno_coupe_beams'], 'only cars whose real one has a lever to pull: a new one needs a look at the real car');
  for (const [id, spec] of Object.entries(BRAKES)) {
    const { group, pos } = insideOf(id), bar = createHandbrake(spec), raise = looseLever(looseBrake(spec), group, () => true), lever = createLever(LEVERS[id]), move = looseLever(LEVERS[id], group, () => true), [mesh] = group.children;
    assert.ok(raise && move, `${id}: no such lever`);
    const hinge = new Vector3(...spec.hinge), tip = new Vector3(...spec.tip), axis = tip.clone().sub(hinge).normalize(), long = tip.distanceTo(hinge), a = new Vector3(), b = new Vector3();
    const now = () => mesh.geometry.getAttribute('position'), gone = test => { let n = 0; for (let i = 0; i < pos.length / 3; i++) { a.fromArray(pos, i * 3); b.fromBufferAttribute(now(), i); if (a.distanceTo(b) > 1e-3) { n++; test?.(); } } return n; };
    bar.to(1); raise(bar);
    let grip = 0;
    const all = gone(() => {
      const h = a.clone().sub(hinge).dot(axis), out = a.distanceTo(hinge.clone().addScaledVector(axis, h));
      assert.ok(h > -0.01 && h < long + 0.11 && out < Math.max(...spec.wide) + 0.01, `${id}: something beside the lever moves`);
      if (h > long * 0.6) { grip++; assert.ok(b.y - a.y > 0.4 && b.y - a.y < 1.6, `${id}: the grip comes up ${((b.y - a.y) * 10).toFixed(1)} cm`); }
    });
    assert.ok(grip > 20 && all < pos.length / 3 * 0.2, `${id}: ${grip} points of the grip, ${all} that move`);
    lever.to(...LEVERS[id].gate[1]); move(lever);
    assert.ok(gone() > all + 20, `${id}: one lever holds the other one still`);
    bar.to(0); raise(bar); lever.to(0, 0); move(lever);
    assert.equal(gone(), 0, `${id}: both are back`);
  }
});

test('the hand has the knob in every gear, the other one steers, no arm is wrung, and nothing jumps', () => {
  for (const id of Object.keys(LEVERS).filter(i => seats[i])) {
    const seat = seats[id], figure = createFigure(file, kinds, { view: 'car' }), lever = createLever(LEVERS[id]), { gate } = LEVERS[id], shifting = createShifting(gate), dt = 1 / 60, was = {};
    figure.sit(rimOf(seat), seat.eye, { ...seat, lever });
    const one = figure.hands.shifter, other = figure.hands.sides.find(s => s !== one);
    assert.equal(one.name, id === 'ford_gt40_1968' ? 'R' : seat.eye[2] < lever.knob.z ? 'R' : 'L', id);
    const inside = createFigure(file, kinds, { view: 'seat' }); // sits as far from the wheel as its arms like it, the one behind the windows where the seat is
    inside.sit(rimOf(seat), seat.eye, { lever });
    for (const [gear, place] of Object.entries(gate)) {
      lever.to(...place);
      const [near, far] = [inside, figure].map(f => f.hands.gap({ share: 1, knob: lever.knob, up: lever.up }));
      assert.ok(near < 0.02 && far < 0.25, `${id}: the hand is ${(near * 10).toFixed(1)} cm from gear ${gear}, ${(far * 10).toFixed(1)} cm behind the windows`);
    }
    let i = 0;
    for (const d of run(dt, Math.max(...Object.keys(gate)), { each: 1.1 })) {
      const now = shifting.update(d, dt, figure.hands.free);
      lever.to(now.lane, now.row);
      figure.steer(0.3 * Math.sin(i++ * dt * 1.5), dt, { ...d, share: now.share, clutch: now.clutch, knob: lever.knob, up: lever.up });
      if (now.share > 0) assert.ok(other.t >= 1, `${id}: both hands are off the wheel`);
      for (const name of ['L Hand', 'R Hand', 'L Forearm', 'R Forearm', 'L Foot', 'R Foot']) {
        const at = figure.body.at(name);
        if (was[name]) assert.ok(at.distanceTo(was[name]) < 0.75, `${id}: ${name} jumps by ${(at.distanceTo(was[name]) * 10).toFixed(0)} cm at ${i}`);
        was[name] = at.clone();
      }
    }
  }
});

test('the rim is found on any wheel, whatever way round its axis is, with parts of the column on it', () => {
  for (const flip of [1, -1]) {
    const wheel = new Group(), place = [1.7, 8.3, -3.7];
    wheel.matrixAutoUpdate = false;
    wheel.add(new Mesh(new TorusGeometry(1.75, 0.15, 12, 48).rotateY(Math.PI / 2)), new Mesh(new BoxGeometry(0.2, 0.3, 3.4)), new Mesh(new BoxGeometry(3, 0.4, 0.4).translate(1.6, 0, 0)));
    const steer = by => wheel.matrix.makeTranslation(...place).multiply(new Matrix4().makeRotationZ(0.35)).multiply(new Matrix4().makeRotationX(by * 2.5 * flip));
    const rim = findRim(wheel, steer), { out, along, r } = rim.at(0.6);
    assert.ok(Math.abs(out - 1.75) < 0.03 && Math.abs(along) < 0.03 && Math.abs(r - 0.15) < 0.03, `${out} ${along} ${r}`);
    assert.ok(rim.axis.clone().transformDirection(rim.straight).x < -0.9, 'the axis looks to the driver');
    assert.ok(Math.abs(Math.abs(rim.turns) - 2.5) < 0.02);
    // a point of the rim goes where the wheel really takes it
    const angle = 0.6 + 0.3 * rim.turns, here = new Vector3().addScaledVector(rim.across, Math.cos(0.6)).addScaledVector(rim.up, Math.sin(0.6)), there = new Vector3().addScaledVector(rim.across, Math.cos(angle)).addScaledVector(rim.up, Math.sin(angle));
    steer(0.3);
    assert.ok(here.transformDirection(wheel.matrix).distanceTo(there.transformDirection(rim.straight)) < 0.01);
  }
});

test('fingers lie behind the spokes of a wheel, around its rim everywhere else', () => {
  const wheel = new Group(), figure = createFigure(file, kinds, { view: 'seat' }), seat = seats.mustang;
  wheel.matrixAutoUpdate = false;
  wheel.add(new Mesh(new TorusGeometry(1.75, 0.15, 12, 48).rotateY(Math.PI / 2)), new Mesh(new BoxGeometry(0.16, 0.6, 3.4))); // one spoke from nine to three, 6 cm wide
  const steer = by => wheel.matrix.makeTranslation(...seat.at).multiply(new Matrix4().makeRotationZ(0.35)).multiply(new Matrix4().makeRotationX(by * 4.2)), rim = findRim(wheel, steer);
  assert.ok(Math.abs(rim.spoke(0) + 0.08) < 0.03 && Math.abs(rim.spoke(Math.PI) + 0.08) < 0.03 && rim.spoke(0.6) === undefined && rim.spoke(-Math.PI / 2) === undefined, `${rim.spoke(0)} ${rim.spoke(0.6)}`);
  figure.sit(rim, seat.eye, {});
  const inverse = rim.straight.clone().invert(), { position, scale } = figure.where;
  const tips = () => ['L', 'R'].map(side => [2, 3].map(k => { // the end of the middle and the ring finger, before or behind the middle of the rim
    const [a, b] = [1, 2].map(i => figure.body.at(`${side} Finger${k}${i}`, new Vector3()).multiplyScalar(scale).add(position).applyMatrix4(inverse));
    return b.addScaledVector(b.clone().sub(a).normalize(), 0.2).dot(rim.axis);
  }));
  for (const [middle, ring] of tips()) assert.ok(middle < -0.12 && ring < -0.12, `they go through the spoke: ${middle.toFixed(2)} ${ring.toFixed(2)}`);
  const s = figure.hands.sides[0]; s.angle = s.home + 0.8; figure.steer(-0.8 / rim.turns, 1); // with the wheel turned, the same hand holds it beside the spoke
  assert.ok(s.flat.every(f => !f), s.flat.join());
});

test('the thighs lie on a cushion that would hide them, and stay where they are on a low one', () => {
  const seat = seats.ford_bronco_4dr_2022, figure = createFigure(file, kinds, { view: 'seat' }), rim = rimOf(seat);
  figure.sit(rim, seat.eye, {});
  const tops = figure.thighs(), middle = tops.reduce((a, p) => a.add(p), new Vector3()).divideScalar(tops.length);
  const lift = by => { const cushion = new Mesh(new BoxGeometry(8, 1, 6)); cushion.position.copy(middle); cushion.position.y += by - 0.5; const over = cushionOver(new Group().add(cushion), tops); figure.sit(rim, seat.eye, {}); figure.cushion(over); return figure.thighs()[0].y - tops[0].y; };
  assert.ok(Math.abs(lift(-0.6)) < 1e-9, 'they lie on it already');
  const up = lift(0.3);
  assert.ok(up > 0.5 && up < 1.1, `up by ${(up * 10).toFixed(0)} cm`);
});

test('the standing driver shows the gloves without the hands going through the chest', () => {
  const figure = createFigure(file, kinds, { view: 'stand' });
  for (const show of [0, 0.25, 0.5, 0.75, 1]) {
    figure.stand(3, show);
    const spine = figure.body.at('Spine2', new Vector3());
    for (const side of ['L', 'R']) {
      const hand = figure.body.at(`${side} Hand`, new Vector3());
      assert.ok(Math.hypot(hand.x - spine.x, hand.z - spine.z) > 1.9, `${side} at ${show}`);
      if (show === 1) assert.ok(hand.x - spine.x > 2 && hand.y > spine.y - 4, `${side} is up front`);
    }
  }
});

test('an outfit survives the save, and whatever is wrong in it is replaced', () => {
  const mine = { helmet: { design: 'wings', visor: 'gold', colors: ['#112233', '#445566', '#778899'] }, suit: { design: 'sash', colors: ['#112233', '#445566', '#778899'] }, gloves: { colors: ['#112233', '#445566', '#778899'] }, shoes: { colors: ['#112233', '#445566', '#778899'] } };
  assert.deepEqual(cleanSave({ outfit: mine }).outfit, mine);
  assert.deepEqual(outfit(undefined), START);
  assert.deepEqual(outfit({ helmet: { design: '../x', visor: 7, colors: ['red', null] }, suit: 'none', gloves: [] }), START);
  assert.equal(cleanSave({ outfit: 'x' }).outfit, undefined);
});

test('every design has its picture, and what a driver costs stays small', () => {
  const size = f => fs.statSync(at(f)).size;
  for (const [id] of HELMETS) assert.ok(size(`helmet-${id}.webp`) < 50e3, id);
  for (const [id] of SUITS) assert.ok(size(`suit-${id}.webp`) < 130e3, id);
  assert.ok(size('driver-near.bin') < 700e3);
  // what every player gets after the first picture, for the driver behind the windows
  const all = ['driver.bin', 'driver.json', 'seat-relief-small.webp', 'glove-relief-small.webp', 'glove.webp', 'suit-stripes.webp', 'helmet-stripes.webp', 'helmet-surface.webp'].reduce((n, f) => n + size(f), 0);
  assert.ok(all < 0.7e6, `${(all / 1e6).toFixed(2)} MB`);
  assert.equal(new Set(COLORS.map(c => c[1])).size, COLORS.length);
  assert.equal(new Set(VISORS.map(v => v[2])).size, VISORS.length, 'the garage finds a visor by its glass');
  const count = view => { let n = 0, draws = 0; createFigure(file, kinds, { view }).group.traverse(m => { if (m.geometry) { const g = m.geometry; n += Math.min((g.index || g.attributes.position).count, g.drawRange.count) / 3; draws++; } }); return { n, draws }; };
  const car = count('car'), seat = count('seat'); // in this order, because they share shapes
  assert.ok(seat.n < 24000 && seat.draws <= 6, JSON.stringify(seat));
  assert.ok(car.n < 11000 && car.draws <= 9, JSON.stringify(car));
});

test('under a roof that a crash pushed down the driver leans to the middle of the car, just as far as the helmet needs', () => {
  for (const id of ['mustang', 'ford_mustang_dark_horse_2024', 'ford_gt_2017', 'f150_raptor_r']) {
    const figure = createFigure(file, kinds, { view: 'car' }), s = seats[id], rim = rimOf(s), high = s.eye[1] + s.roof + 0.5; figure.sit(rim, s.eye, s);
    const head = () => figure.body.carry('Head', new Vector3(...meta.eye)).multiplyScalar(figure.where.scale).add(figure.where.position), before = head(), under = down => ({ whole: () => high, now: () => high - down });
    const lean = down => { const fits = figure.duck(under(down)); figure.steer(0); const p = head(); return { fits, down: before.y - p.y, over: p.z - before.z }; };
    assert.deepEqual(lean(0), { fits: true, down: 0, over: 0 }, id);
    const some = lean(2.5), more = lean(4), flat = lean(9);
    assert.ok(some.fits && some.over > 0 && more.fits && more.down > some.down && more.over > some.over, `${id}: ${JSON.stringify([some, more])}`);
    assert.ok(!flat.fits, `${id}: room under a flat roof`);
    figure.duck(); figure.steer(0); assert.ok(head().distanceTo(before) < 1e-6, `${id}: does not sit up again`); figure.dispose();
  }
});
