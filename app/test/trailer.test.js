// The adventure trailer: its weight and where it is, the ball, what it does behind both trucks, and its shape. Figures and sources: docs/trailer.md.
import assert from 'node:assert/strict';
import test from 'node:test';
import { CRAWLERS, createCrawler } from '../src/physics/crawler.js';
import { createSim } from '../src/physics/sim.js';
import { find } from '../src/physics/catalog.js';
import { openShelves } from '../src/physics/parts.js';
import { SIZE, layout, tow, trailerFor } from '../src/physics/trailer.js';
import { MOUNTS } from '../src/physics/truck-mounts.js';
import { UNFOLDS, shapeOf } from '../src/render/accessories/index.js';
import { armOf, roofOf, shapeOfTrailer, spareAt } from '../src/render/accessories/trailer.js';
import { CAMERAS, moveCamera } from '../src/render/camera.js';
import { data } from './load.js';

const M = 10.168, DT = 1 / 120, TRUCKS = Object.keys(CRAWLERS), LB = 2.2046;
openShelves(find);

/** A truck and its trailer on a ground of their own, without the game. */
function rig(id, ground = () => 0, { v = 0, grip = 0.68 } = {}) {
  const s = createCrawler(CRAWLERS[id], M, ground);
  s.place(0, 0, 0, v);
  s.range = 'high';
  const t = tow(s, id, ground, ground);
  s.grip = t.grip = grip;
  return {
    s, t,
    /** Returns the widest gap at the ball meanwhile, mm. */
    run(seconds, gas = 0, brake = 0, steer = 0) { let gap = 0; for (let i = 0; i < seconds * 960; i++) { s.step(1 / 960, gas, brake, steer); t.step(1 / 960, 0, brake, 0); gap = Math.max(gap, t.link.gap); } return gap * 1000; },
    fold() { const a = Math.atan2(s.X[1], s.X[0]) - Math.atan2(t.X[1], t.X[0]); return Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) * 180 / Math.PI; },
  };
}
/** A run in the game with the trailer fitted. */
function drive(car, track, mode = 'ta', parkStart = 'camp') {
  const said = [], sim = createSim({ ...data, anyCar: true, random: () => 0.5, save: { shop: 1, parkStart, parts: { [car]: { trailer: 1 } } }, onEvent: (type, d) => { if (type === 'error') throw d.error; if (d?.text) said.push(d.text); } });
  sim.start({ car, track, mode });
  sim.state.cd = 0;
  return { sim, c: sim.state, said, go(seconds, input = {}) { for (let i = 0; i < seconds / DT; i++) sim.step(DT, { steer: 0, throttle: 0, brake: 0, ...input }); } };
}

test('it weighs what is published, as little of it on the ball as was weighed on the real one, and no more than the Bronco may carry there', () => {
  for (const id of TRUCKS) {
    const t = trailerFor(CRAWLERS[id], id), tongue = t.front * t.mass * LB, bare = tongue - 90 * 700 / SIZE.reach * LB; // bare: without its 90 kg of gear, as rv.com weighed it: 150 lb
    assert.ok(t.mass * LB > 2500 && t.mass * LB < 3500, `${t.mass} kg: loaded, below the 3,500 lb of its axle and of the Bronco's hitch`);
    assert.ok(Math.abs(bare - 150) < 15, `${id}: ${bare.toFixed(0)} lb on the ball without gear`);
    assert.ok(tongue > 170 && tongue < 230, `${tongue.toFixed(0)} lb on the ball with it, 350 allowed`);
  }
  assert.ok(Math.abs((SIZE.reach - SIZE.tail) / 25.4 - 130) < 1.5, 'as long as the real one');
});

/** A truck alone, as in rig(). */
function alone(id, v = 0, grip = 0.68) {
  const s = createCrawler(CRAWLERS[id], M, () => 0);
  s.place(0, 0, 0, v); s.range = 'high'; s.grip = grip;
  return { s, run(seconds, gas = 0, brake = 0, steer = 0) { for (let i = 0; i < seconds * 960; i++) s.step(1 / 960, gas, brake, steer); } };
}
const axles = s => [s.hubs[0].load + s.hubs[1].load, s.hubs[2].load + s.hubs[3].load], sunk = (s, i) => (s.hubs[i].u + s.hubs[i + 1].u) / 2 * 1000;

test('its weight on the ball moves the truck’s axle loads and springs as a lever does', () => {
  for (const id of TRUCKS) {
    const r = rig(id), b = alone(id), { s, t } = r, truck = CRAWLERS[id], long = (truck.wheels.front - truck.wheels.back) / M;
    r.run(6); b.run(6);
    const [f0, b0] = axles(b.s), [f1, b1] = axles(s), over = -(t.link.ours[0] + long * truck.front), { down } = t.link; // over: from the back axle to the ball
    assert.ok(Math.abs(down / (t.truck.front * t.truck.mass * 9.81) - 1) < 0.12, `${id}: ${down.toFixed(0)} N`);
    assert.ok(Math.abs(b1 - b0 - down * (1 + over / long)) < 150, `${id}: back ${(b1 - b0).toFixed(0)} N more, by hand ${(down * (1 + over / long)).toFixed(0)}`);
    assert.ok(Math.abs(f0 - f1 - down * over / long) < 150, `${id}: front ${(f0 - f1).toFixed(0)} N less, by hand ${(down * over / long).toFixed(0)}`);
    const sag = sunk(s, 2) - sunk(b.s, 2);
    assert.ok(sag > 10 && sag < 25, `${id}: the back sinks ${sag.toFixed(0)} mm`); // Bronco: 1,150 N on two springs of about 38 N/mm, 225 to 250 lb/in on the real one
  }
});

test('with it the truck speeds up, stops and pulls as the weights say', () => {
  for (const id of TRUCKS) {
    const until = r => { let n = 0; while (r.s.speed() < 22.35 && n < 200) { r.run(0.1, 1); n++; } return n / 10; }, bare = alone(id), towing = rig(id), m = CRAWLERS[id].mass, all = m + towing.t.truck.mass;
    bare.run(1); towing.run(1);
    const slower = until(towing) / until(bare);
    assert.ok(slower > all / m * 0.93 && slower < all / m * 1.12, `${id}: to 50 mph ${slower.toFixed(2)} times as long, ${(all / m).toFixed(2)} times as heavy`);
    for (const r of [alone(id, 22.35), rig(id, () => 0, { v: 22.35 })]) { // from 50 mph
      r.s.gear = 6; r.s.rpm = 2500; r.run(0.3);
      const v = r.s.speed(), { x } = r.s, ideal = v * v / 2 / 0.68 / 9.81;
      let n = 0, turning = 0;
      while (r.s.speed() > 0.1 && n < 6000) { r.run(1 / 960, 0, 1); n++; if (r.s.speed() > 5 && r.s.hubs[0].turn * CRAWLERS[id].wheels.radius / M > r.s.speed() * 0.5) turning++; }
      assert.ok(Math.abs((r.s.x - x) / ideal - 1) < 0.06, `${id}: ${(r.s.x - x).toFixed(1)} m, by hand ${ideal.toFixed(1)}`);
      assert.ok(turning > n * 0.6, `${id}: ABS keeps the wheels turning, ${turning} of ${n}`);
    }
  }
});

test('the engine gives no more than its published power', () => {
  for (const id of TRUCKS) {
    const r = alone(id); let sum = 0, n = 0;
    r.run(3, 1);
    for (; n < 6 * 960; n++) { r.run(1 / 960, 1); sum += r.s.drive * r.s.hubs[0].turn; } // on average: at a gear change the engine gives back what it stored in its flywheel
    assert.ok(sum / n < CRAWLERS[id].power && sum / n > CRAWLERS[id].power * 0.65, `${id}: ${(sum / n / 1000).toFixed(0)} kW at the wheels of ${CRAWLERS[id].power / 1000}`);
  }
});

test('the ball holds: standing, pulling, braking, over whoops and off a ledge', () => {
  for (const id of TRUCKS) {
    const r = rig(id), { s, t } = r, T = t.truck;
    r.run(3);
    assert.ok(r.run(1) < 3, 'standing');
    assert.ok(Math.abs(t.link.down / (T.front * T.mass * 9.81) - 1) < 0.1, `${id}: ${t.link.down.toFixed(0)} N on the ball`);
    assert.ok(r.run(8, 0.6) < 12 && s.speed() > 8, `${id}: pulls`);
    assert.ok(r.fold() < 1);
    assert.ok(r.run(5, 0, 1) < 15 && Math.abs(s.speed()) < 0.1 && r.fold() < 3, `${id}: stops straight, ${r.fold()}`);
    assert.ok(rig(id, x => (x > 6 ? 0.15 * Math.max(0, Math.sin(x * 1.1)) : 0), { v: 8 }).run(4, 0.3) < 25, 'whoops');
    const down = rig(id, x => (x > 8 ? -1 : 0), { v: 7 });
    assert.ok(down.run(4, 0.1) < 40 && down.t.Z[2] > 0.9 && down.s.Z[2] > 0.9, 'a ledge of 1 m');
  }
});

test('it slows the truck, cuts the corner, and folds in reverse until metal meets metal', () => {
  for (const id of TRUCKS) {
    const r = rig(id), bare = createCrawler(CRAWLERS[id], M, () => 0);
    bare.place(0, 0, 0); bare.range = 'high'; bare.grip = 0.68;
    for (let i = 0; i < 8 * 960; i++) bare.step(1 / 960, 0.6, 0, 0);
    r.run(8, 0.6);
    assert.ok(r.s.speed() < bare.speed() * 0.95, `${id}: ${r.s.speed().toFixed(1)} with, ${bare.speed().toFixed(1)} m/s without`);
    // a slow circle: the trailer's axle runs inside the truck's back axle
    const c = rig(id); c.run(1, 0, 1); c.run(9, 0.12, 0, 0.45);
    const turn = Math.sign(c.s.wz), far = b => Math.hypot(b.x - c.s.x + turn * c.s.vy / Math.abs(c.s.wz), b.y - c.s.y - turn * c.s.vx / Math.abs(c.s.wz));
    assert.ok(far(c.t) < far(c.s) - 0.05, `${id}: ${far(c.t).toFixed(2)} inside ${far(c.s).toFixed(2)} m`);
    const back = rig(id); back.run(1, 0, 1); back.s.back = true; back.s.gear = 0;
    let knock = 0, most = 0;
    for (let k = 0; k < 14; k++) { back.run(1, 0.35, 0, 0.05); knock = Math.max(knock, back.t.link.knock); most = Math.max(most, back.fold()); }
    assert.ok(most > 60 && most < 100 && knock > 0, `${id}: folds to ${most.toFixed(0)} degrees`);
  }
});

test('it sways out at 60 mph, and lies down on a slope before the truck does', () => {
  for (const id of TRUCKS) {
    const r = rig(id, () => 0, { v: 27 });
    r.run(0.5, 0.3); r.run(0.5, 0.3, 0, 0.03); r.run(2, 0.3);
    assert.ok(r.fold() < 1, `${id}: ${r.fold()}`);
    const slope = deg => { const q = rig(id, (x, y) => y * Math.tan(deg * Math.PI / 180), { grip: 2 }); q.run(3, 0, 1); return [q.t.Z[2], q.s.Z[2]].map(z => z > Math.cos((deg + 20) * Math.PI / 180)); };
    assert.deepEqual(slope(30), [true, true], `${id}: stands at 30 degrees, as the real one did`);
    assert.equal(slope(42)[0], false, `${id}: not at 42`);
    const q = rig(id, (x, y) => y * Math.tan(Math.PI / 6), { grip: 2 }); q.run(3, 0, 1);
    const light = Math.min(...q.t.hubs.map(h => h.load)) / Math.max(...q.t.hubs.map(h => h.load));
    assert.ok(light < 0.3, `${id}: at 30 degrees its upper wheel carries ${(light * 100).toFixed(0)}% of the lower one's load: testers could push the real one's off the ground`);
  }
});

test('its brakes help: on a 60% grade both stand still', () => {
  for (const id of TRUCKS) {
    const r = rig(id, x => 0.6 * x); r.run(4, 0, 1);
    const { x } = r.t; r.run(4, 0, 1);
    assert.ok(Math.abs(r.t.x - x) < 0.01, `${id}: ${((r.t.x - x) * 1000).toFixed(1)} mm`);
  }
});

test('in the game it rides along on trails and in time attack, not in drifts and races', () => {
  for (const [car, track] of [[TRUCKS[0], 'endlesstrail'], [TRUCKS[1], 'offroad']]) {
    const r = drive(car, track);
    r.go(6, { throttle: 0.5 });
    assert.ok(r.c.tow && r.c.crawl && r.c.tow.link.gap < 0.03 && r.c.sp > 20, `${car} on ${track}`);
    assert.equal(r.c.soil.wheels.length, 6, 'its wheels leave ruts too');
    r.sim.recover?.();
    r.go(1);
    assert.ok(r.c.tow && r.c.tow.Z[2] > 0.8, 'also after RECOVER');
  }
  for (const mode of ['drift', 'race']) { const r = drive(TRUCKS[0], 'offroad', mode); r.go(1, { throttle: 1 }); assert.ok(!r.c.tow, mode); }
});

test('its shape fits every truck: level on the hitch, wheels free, nothing below the ground, few triangles', () => {
  for (const id of TRUCKS) {
    const truck = CRAWLERS[id], o = layout(truck, id), s = shapeOfTrailer(o), xs = s.positions.filter((_, k) => k % 3 === 0), ys = s.positions.filter((_, k) => k % 3 === 1);
    assert.ok(Math.min(...ys) > 200 && Math.max(...ys) < 2300, `${id}: from ${Math.min(...ys).toFixed(0)} to ${Math.max(...ys).toFixed(0)} mm`);
    assert.ok(Math.max(...xs) < SIZE.reach + 160 && Math.min(...xs) > SIZE.tail - 260);
    assert.ok(o.shelf >= 2 * o.R + SIZE.up, 'the wheels can rise');
    assert.ok(o.box < o.track - o.wide / 2, 'the box stands between them');
    assert.ok(o.ballAt < (MOUNTS[id].back.spare?.[0] ?? 0), 'the ball is behind the spare wheel');
    assert.ok(spareAt(o).y - o.R > o.floor - 10, 'its spare hangs above the bumper');
    const roof = [0, 1].map(open => shapeOf(roofOf(o), UNFOLDS, open)), all = (s.index.length + armOf(o, 1).index.length * 2 + roof[0].index.length) / 3;
    const highest = roof.map(r => Math.max(...r.positions.filter((_, k) => k % 3 === 1))), lowest = Math.min(...roof[1].positions.filter((_, k) => k % 3 === 1));
    assert.ok(highest[0] < 2300 && highest[1] > highest[0] + 700 && Math.abs(lowest) < 40, `${highest} ${lowest}: the tent opens upwards, its ladder and the awning's legs stand on the ground`);
    assert.ok(all < 20000 && s.positions.every(Number.isFinite), `${all} triangles`);
  }
});

test('every camera behind the truck stands further back with it', () => {
  const pose = { x: 0, y: 0, z: 0, gh: 0, a: 0, vx: 0, vy: 0, sp: 0, len: 48, h: 20, maxSpeed: 600 };
  for (const camera of CAMERAS.filter(c => !c.cockpit && !c.top)) {
    const [without, withIt] = [null, {}].map(tow => { const cam = { yaw: 0, shake: 0 }; return moveCamera(cam, { ...pose, tow }, { camera }, 0.02).eye; });
    assert.ok(withIt[0] < without[0] - 20, `${camera.name}: ${without[0].toFixed(0)}, ${withIt[0].toFixed(0)}`);
  }
});

test('mud from its own wheels and the truck’s lands on it, and on the truck alone what its own wheels throw', () => {
  const { sim, c, go } = drive('ford_bronco_4dr_2022', 'park', 'ta', 'river');

  go(6, { throttle: 0.6 });
  assert.ok(sim.hasCamp, 'its tent and awning open');
  const { grime } = c.tow.dirt, mean = part => { let sum = 0; for (let i = 0; i < 32 * 128; i++) sum += Math.max(grime.data[(part * 32 * 128 + i) * 4], grime.data[(part * 32 * 128 + i) * 4 + 1]); return sum / 32 / 128; };
  assert.ok(grime.any && c.grime.any && grime !== c.grime);
  assert.ok(mean(0) > 1 && mean(3) > 1, `${mean(0)} ${mean(3)}`);
  assert.ok(Math.abs(c.tow.dirt.x - c.x) < 90 && Math.hypot(c.tow.dirt.x - c.x, c.tow.dirt.y - c.y) > 40, 'its map lies on the trailer');
});
