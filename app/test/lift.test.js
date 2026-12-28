// The lift in the tuner shop: it takes the car by its sills, the wheels hang down before they leave the floor, and it goes up for parts that sit under the car.
import assert from 'node:assert/strict';
import test from 'node:test';
import { BoxGeometry, Mesh } from 'three';
import { place } from '../src/render/car-mesh.js';
import { createLift, LIFT } from '../src/shop/lift.js';

const METRE = 10.17, DT = 1 / 60;
/** A box on four wheels, its floor so many units above the ground: in the large numbers of a car file and not drawn yet, like a car that was just chosen. */
const box = (floor, x = [13, -13], ride = 0) => ({ shell: place(new Mesh(new BoxGeometry(46000, 8000, 20000)), { sc: 0.001, c: [0, floor + 4, 0] }), wheels: x.flatMap(v => [{ x: v }, { x: v }]), ride });
const sim = bodyK => ({ params: { bodyK, ride: 0, softD: 0 } });

/** Rides until it stands still. Returns what happened on the way: [{ t, high, off, give }]. */
function ride(lift, car, part, { bodyK = 1, calm = false } = {}) {
  const pose = {}, way = [];
  for (let t = 0; t < 10; t += DT) {
    const high = lift.step(DT, car, sim(bodyK), pose, part, calm);
    way.push({ t, high, off: lift.off, give: pose.give0, x: pose.x, rise: pose.rise, lift: pose.lift0 });
    if (!lift.moving && t > 0.1) break;
  }
  return way;
}

test('the sills go up first, then the wheels hang, then they leave the floor', () => {
  for (const [floor, bodyK] of [[2.5, 1], [6, 2.7]]) {
    const lift = createLift(METRE), way = ride(lift, box(floor), 'body', { bodyK }), end = way.at(-1);
    assert.equal(way[0].high, 0);
    for (let i = 1; i < way.length; i++) assert.ok(way[i].high >= way[i - 1].high && way[i].off >= way[i - 1].off && way[i].high - way[i - 1].high < 0.7 * METRE * DT, 'steadily, without a jerk');
    const hangs = way.filter(w => w.high > 0.01 && w.off < 1e-9);
    assert.ok(hangs.length > 5 && hangs.at(-1).give < hangs[0].give, 'the tyres round out while the springs let go');
    assert.ok(end.high - end.off > 0.07 * METRE && end.high - end.off < 0.2 * METRE, `${end.high - end.off}`);
    assert.equal(end.give, 0);
assert.ok(Math.abs(end.off - LIFT.clear * METRE) < 0.05, `the wheels just clear the floor: ${end.off / METRE} m`);
    assert.ok(end.t > 1.5 && end.t < 5, `${end.t} s`);
  }
});

test('up and down take the same steady way, without a jump when it is called back halfway', () => {
  const lift = createLift(METRE), car = box(3), pose = {}, way = [];
  for (const [part, steps] of [['body', 70], ['engine', 400], ['body', 400]]) for (let i = 0; i < steps; i++) { lift.step(DT, car, sim(1), pose, part, false); way.push(lift.high); }
  for (let i = 2; i < way.length; i++) assert.ok(Math.abs(way[i] - way[i - 1]) < 0.4 * METRE * DT && (i % 5 || Math.abs(way[i] - 2 * way[i - 1] + way[i - 2]) < 0.4), `step ${i}`);
  lift.up = false;
  lift.step(0, car, sim(1), pose, 'body', false);
  assert.equal(lift.high, way.at(-1)); // a picture without time moves nothing
  assert.equal(way[469], 0);
  assert.ok(way[869] > 3);
});

test('it goes up for parts under the car, and the button has the last word until another kind is opened', () => {
  const lift = createLift(METRE), car = box(3);
  const up = part => ride(lift, car, part).at(-1).off > 2;
  assert.deepEqual([undefined, 'engine', 'body', 'drive', 'brakes'].map(up), [false, false, true, true, false]);
  lift.up = true;
  assert.equal(up('brakes'), true);
  assert.equal(up('tyres'), false);
  assert.equal(up('body'), true);
  lift.up = false;
  assert.equal(up('body'), false);
  assert.equal(ride(lift, car, 'body').at(-1).off, 0);
});

test('the car stands with the middle of its wheels over the lift, lowered ones too, and without a ride for those who asked for less movement', () => {
  const lift = createLift(METRE), way = ride(lift, box(2, [22, -18], -0.5), 'body', { calm: true });
  assert.equal(way[0].x, -2);
  assert.ok(Math.abs(way[0].off - LIFT.clear * METRE) < 1e-9);
  assert.ok(Math.abs(way[0].rise - way[0].high - 0.3) < 1e-9 && Math.abs(way[0].lift - way[0].off - 0.3) < 1e-9);
  assert.equal(ride(lift, { ...box(2), wheels: [] }, 'body').at(-1).x, 0); // a model without wheels
});
