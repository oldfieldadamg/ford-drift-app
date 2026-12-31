// Springs, anti-roll bars, the load on each tyre and the differential, on asphalt outside Drift. docs/suspension.md has the figures.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AIR, balance, CAMBER, CHASSIS, chassisOf, DIFFS, gripFor, leaning, pressFor } from '../src/physics/chassis.js';
import { V4PU } from '../src/physics/drivetrain.js';
import { GRIP, skidpad } from '../src/physics/grip.js';
import { ROAD } from '../src/physics/road.js';
import { createSim } from '../src/physics/sim.js';
import { v46Geo } from '../src/physics/tyres-sim.js';
import { data, seeded } from './load.js';

const DT = 1 / 120, MPH = 0.22, ALL = ['mustang', ...Object.keys(data.cars)];
/** A car on an endless road, without driver aids unless asked for. tune: sliders. */
function drive(car, { mph, seconds, tune = {}, help = 0, driven, aids = { abs: 1, tcs: 0, esc: 0 }, input, see }) {
  const sim = createSim({ ...data, save: { opts: { time: 0, csHelp: help }, aidBy: { [car]: aids }, driveBy: driven && { [car]: driven }, wx: { sky: 'clear', tod: 'day' } }, random: seeded(5), onEvent(type, d) { if (type === 'error') throw d.error; } });
  sim.choose({ car, track: 'fair', mode: 'ta' });
  sim.start({ car, track: 'fair', mode: 'ta' });
  for (const k in tune) sim.tuning.set(k, tune[k]); // after the start, which puts the drive mode on
  const c = sim.state, { x, y } = c, v = mph / MPH;
  Object.assign(c, { cd: 0, vx: v * Math.cos(c.a), vy: v * Math.sin(c.a) });
  for (let t = 0; t < seconds; t += DT) { Object.assign(c, { x, y }); sim.step(DT, input(t, c)); if (see?.(c, t) === false) break; }
  return { c, P: { ...sim.params } };
}
const speed = c => Math.hypot(c.vx, c.vy) * MPH, hold = (c, mph) => Math.max(0, Math.min(1, (mph - speed(c)) * 0.4 + 0.25));
/** A steady bend: sideways pull in g, how much the rear tyres slip for each bit that the front ones do, lean in degrees and the loads. */
// The last tenth of the steering turns the front tyres past their best angle (road.js): at 90% they hold the most.
function bend(car, { mph = 60, steer = 0.9, ...how } = {}) {
  let n = 0, g = 0, front = 0, rear = 0, lean = 0, load = [0, 0, 0, 0];
  const { c } = drive(car, { mph, seconds: 5, ...how, input: (t, s) => ({ steer, throttle: hold(s, mph) }), see(s, t) { if (t < 3) return; n++; g += Math.abs(s.w46.ay) / 9.81; front += s.s46f; rear += s.s46r; lean += Math.abs(s.w46.lean.p) * 57.3; s.feel.load.forEach((v, i) => { load[i] += v; }); } });
  return { g: g / n, tail: rear / front, lean: lean / n, load: load.map(v => v / n), c };
}

test('a tyre with twice the load grips 13% less for each newton, and a standing wheel as published', () => {
  const ch = { wheel: [4000, 3500] };
  assert.equal(gripFor(ch, 0, 4000, 1), 1);
  assert.ok(Math.abs(gripFor(ch, 2, 7000, 1) - 0.871) < 0.001);
  assert.ok(Math.abs(gripFor(ch, 0, 8000, 2) - 1) < 1e-9, 'downforce does not count');
});

test('every car as it comes corners as published, whatever its springs, and the bars are really there', () => {
  for (const car of ALL) {
    const { c, P } = drive(car, { mph: 40, seconds: 0.1, input: () => ({}) }), ch = c.chassis, both = balance(ch, skidpad(c.car));
    assert.ok(Math.abs(ch.fit - 1) < 0.002 && both.every(v => Math.abs(v - 1) < 0.002), `${car}: ${both}`);
    assert.ok(ch.bar.every(k => k > 0.02 * ch.stiff), `${car}: bars ${ch.bar} of ${ch.stiff}`);
    assert.ok(ch === chassisOf({ P, save: { tuneBy: {} } }, c, c.car, ch.g), `${car}: worked out once`);
  }
});

test('cars lean as far as they are meant to at the pull of their test, and the loads add up', () => {
  for (const [car, roll] of [['mustang', 1.8], ['ford_mustang_gtd_2025', 1.2], ['toyota_ae86_trueno', 3.3], ['f150_raptor_r', 5]]) {
    const b = bend(car, { mph: 45, steer: 0.4 });
    assert.ok(Math.abs(b.lean / b.g * GRIP / roll - 1) < 0.12, `${car}: ${b.lean / b.g * GRIP} degrees for each g`);
    const outer = Math.max(b.load[0] + b.load[2], b.load[1] + b.load[3]), all = b.load.reduce((x, y) => x + y), { m, h, g } = b.c.chassis;
    assert.ok(Math.abs((outer * 2 - all) / 2 * g.tw / (m * b.g / GRIP * 9.81 * h) - 1) < 0.15, `${car}: ${outer} of ${all} N outside`);
  }
});

test('more weight in front makes the nose run wide, more behind makes the tail loose', () => {
  for (const car of ['mustang', 'ford_mustang_gtd_2025', 'chevrolet_corvette_c8', 'porsche_911_gt3rs_992_2023', 'toyota_ae86_trueno']) { // at 80% of the limit: closer to it a light car without any help goes round
    const usual = data.cars[car]?.base.front ?? 53, [less, more] = [-5, 5].map(d => bend(car, { steer: 0.7, tune: { front: usual + d } }));
    assert.ok(more.tail < less.tail * 0.99, `${car}: tail against nose ${less.tail} with less in front, ${more.tail} with more`);
  }
});

test('the rear tyres hold what their width and load give them, and the nose of every car still lets go first', () => {
  const rear = Object.fromEntries(ALL.map(car => [car, drive(car, { mph: 40, seconds: 0.1, input: () => ({}) }).c.chassis.rear]));
  for (const car of ALL) assert.ok(rear[car] >= CHASSIS.settled && rear[car] < 1.13, `${car}: ${rear[car]}`); // 1.13 to 1.17 on every car up to 7.0
  assert.ok(rear.ford_bronco_4dr_2022 > rear.nissan_silvia_s13_1992 && rear.nissan_silvia_s13_1992 > rear.chevrolet_corvette_c8, JSON.stringify(rear)); // least behind on a car with its engine there
});

test('a phone tilted all the way does not spin a car without stability control: the counter-steer help eases the steering when the tail slides', () => {
  for (const car of ['bmw_525i_e34_1990', 'ford_gt40_1968', 'toyota_ae86_trueno']) {
    const far = help => { let most = 0; drive(car, { mph: 70, seconds: 3, help, input: () => ({ steer: 1 }), see(c) { const b = Math.atan2(c.vy, c.vx) - c.a; most = Math.max(most, Math.abs(Math.atan2(Math.sin(b), Math.cos(b))) * 57.3); return most < 60; } }); return most; };
    const helped = far(0.9), alone = far(0);
    assert.ok(helped > 5 && helped < 15, `${car}: ${helped} degrees`); // a four-wheel drift
    if (car !== 'toyota_ae86_trueno') assert.ok(alone > 30, `${car} without help: ${alone} degrees`); // as on a road. The AE86 only goes round with the gas on
  }
});

test('a higher or heavier car corners less, and the racing line knows it', () => {
  for (const tune of [{ cgh: 0.65 }, { mass: 2300 }]) {
    const usual = bend('mustang'), now = bend('mustang', { tune });
    assert.ok(now.g < usual.g * 0.99 && now.c.chassis.fit < 0.985, `${JSON.stringify(tune)}: ${usual.g} to ${now.g} g, expected ${now.c.chassis.fit}`);
  }
});

/** Out of a bend with this much gas: how much faster the inner rear wheel gets than the outer one, m/s, and mph at the end. */
const exit = (car, gas, how = {}) => { let apart = 0; const { c } = drive(car, { mph: 45, seconds: 3, ...how, input: (t, s) => (t < 1.5 ? { steer: 0.8, throttle: hold(s, 45) } : { steer: 0.8, throttle: gas }), see(s, t) { if (t > 1.5) apart = Math.max(apart, Math.abs(s.w46.w[2] - s.w46.w[3])); } }); return { apart, mph: speed(c) }; };
const using = (changes, f) => { const was = { ...DIFFS.torsen }; Object.assign(DIFFS.torsen, changes); try { return f(); } finally { Object.assign(DIFFS.torsen, was); } };

test('a differential does the same however finely the time is cut', () => {
  const was = ROAD.sub, [rough, fine] = [1 / 480, 1 / 1920].map(sub => { ROAD.sub = sub; try { return exit('mustang', 0.6); } finally { ROAD.sub = was; } });
  assert.ok(Math.abs(rough.apart / fine.apart - 1) < 0.25 && Math.abs(rough.mph - fine.mph) < 1.5, JSON.stringify({ rough, fine }));
});

test('the more it locks, the closer the wheels stay together, up to a welded one', () => {
  const [open, some, welded] = [{ power: 0.06, coast: 0.06, preload: 0 }, {}, { power: 30, coast: 30, preload: 20000 }].map(d => using(d, () => exit('mustang', 0.5)));
  assert.ok(open.apart > some.apart * 1.1 && some.apart > welded.apart && welded.apart < 0.5, JSON.stringify([open, some, welded]));
});

test('each kind of drive has a differential where its engine pulls', () => {
  const kinds = (car, driven) => drive(car, { mph: 40, seconds: 0.05, driven, input: () => ({}) }).c.chassis.diff.map(d => (d.power > 0.1 ? 'locks' : 'open')).join();
  assert.equal(kinds('mustang'), 'open,locks');
  assert.equal(kinds('mustang', 'fwd'), 'locks,locks');
  assert.equal(kinds('mustang', 'awd'), 'open,locks');
  assert.equal(kinds('ford_bronco_4dr_2022'), 'open,open');
});

test('softer suspension leans more, in the middle of a run too', () => {
  const b = [0.1, 0.6].map(soft => bend('mustang', { mph: 45, steer: 0.4, tune: { soft } }));
  assert.ok(b[1].lean / b[1].g > b[0].lean / b[0].g * 1.3, b.map(v => v.lean / v.g).join());
});

test('numbers stay sane on stiff springs, high up and with a slow picture', () => {
  for (const tune of [{ soft: 0, cgh: 0.9, mass: 700 }, { soft: 1, cgh: 1.2, mass: 4000 }]) {
    const { c } = drive('mustang', { mph: 90, seconds: 4, tune, input: t => ({ steer: Math.sin(t * 5) > 0 ? 1 : -1, throttle: 1 }) });
    assert.ok(Number.isFinite(c.vx + c.vy + c.av) && Math.abs(c.w46.lean.p) < 0.6, JSON.stringify(c.w46.lean));
  }
  assert.ok(CHASSIS.sense > 0 && V4PU > 0);
});

test('tyre pressure: as measured at the standing load, and the best one rises with the load', () => {
  const ch = r => ({ wheel: [4000, 4000], air: [r, 1] }), best = x => { let top = 0, at = 0; for (let r = 0.4; r < 2.5; r += 0.01) { const v = pressFor(ch(r), 0, 4000 * x, 1); if (v > top) { top = v; at = r; } } return at; };
  const published = d => (1 - 0.16666 * d - 0.2811 * d * d); // 205/60R15: PPY3 and PPY4
  for (const d of [-0.15, 0, 0.15]) assert.ok(Math.abs(pressFor(ch(1 + d), 0, 4000, 1) - published(d)) < 0.003, `${d}`);
  assert.ok(best(1) < 0.75 && best(1.6) > 0.95 && best(1.6) < 1.1, [best(1), best(1.6)].join());
  assert.equal(pressFor(ch(1), 0, 6000, 1), 1, 'the usual pressure changes nothing');
  assert.ok(AIR.best > 0);
});

test('too much and too little pressure in front make the nose run wide', () => {
  const at = psiF => { const { c } = drive('mustang', { mph: 40, seconds: 0.1, tune: { psiF }, input: () => ({}) }); return balance(c.chassis, skidpad(c.car))[0]; };
  assert.ok(at(22) < 0.99 && at(46) < 0.97 && Math.abs(at(33) - 1) < 0.002, [22, 33, 46].map(at).join());
});

test('camber: as published at small angles, more on a loaded tyre, and it ends at its best angle', () => {
  const each = x => (leaning(0.001, x) - 1) / 0.001, published = d => (0.32931 + 0.69553 * d) / (1.0489 - 0.18033 * d); // 245/40R18: PVY3, PVY4, PDY1 and PDY2, for each radian
  for (const x of [1, 1.5, 1.8]) assert.ok(Math.abs(each(x) / published(x - 1) - 1) < 0.02, `${x}: ${each(x)}`);
  assert.equal(leaning(0.05, 0.3), 1, 'a wheel that hardly touches gets nothing');
  const top = CAMBER.most; assert.ok(leaning(top, 1.5) > leaning(top * 0.5, 1.5) && leaning(top, 1.5) > leaning(top * 1.5, 1.5));
  assert.ok(leaning(-0.05, 1.5) < 1, 'leaning out of the bend costs grip');
});

const still = (car, tune) => { const { c } = drive(car, { mph: 40, seconds: 0.1, tune, input: () => ({}) }); return balance(c.chassis, skidpad(c.car)); };
test('more camber in front lets the nose hold on longer, more behind the tail, and stiff axles have none', () => {
  const [f0, r0] = still('mustang', {}), [f1, r1] = still('mustang', { camF: -3 }), [f2, r2] = still('mustang', { camR: -3 });
  assert.ok(f1 > f0 + 0.01 && Math.abs(r1 - r0) < 0.002 && r2 > r0 + 0.01 && Math.abs(f2 - f0) < 0.002, [f0, r0, f1, r1, f2, r2].join());
  assert.ok(still('mustang', { camF: 1 })[0] < f0 - 0.01);
  for (const car of ['toyota_ae86_trueno', 'f150_raptor_r', 'ford_bronco_4dr_2022']) {
    const sim = createSim({ ...data, save: {} }); sim.choose({ car, track: 'fair', mode: 'ta' });
    const has = sim.tuning.sliders().map(s => s.def.k);
    assert.ok(has.includes('camF') && !has.includes('camR'), car);
  }
});

test('shocks do nothing in a steady bend, but firm ones behind let the tail swing out further at first, and firm ones in front less', () => {
  const slide = s => { const b = Math.atan2(s.vy, s.vx) - s.a; return Math.abs(Math.atan2(Math.sin(b), Math.cos(b))) * 57.3; };
  const swing = tune => { let most = 0; const { c } = drive('mustang', { mph: 60, seconds: 4, tune, input: (t, s) => ({ steer: 1, throttle: hold(s, 60) }), see: (s, t) => { if (t < 1.2) most = Math.max(most, slide(s)); } }); return [most, Math.abs(c.av)]; };
  const [usual, end] = swing({}), [front, endF] = swing({ dmpF: 1 }), [rear, endR] = swing({ dmpR: 1 });
  assert.ok(front < usual * 0.98 && rear > usual * 1.03, [usual, front, rear].join());
  assert.ok(Math.abs(endF / end - 1) < 0.01 && Math.abs(endR / end - 1) < 0.01, [end, endF, endR].join());
});

test('softer shocks let the nose swing longer after the brakes', () => {
  const left = dmp => { let swing = 0; drive('mustang', { mph: 70, seconds: 3, tune: { dmpF: dmp, dmpR: dmp }, input: t => ({ brake: t < 1.5 ? 0.6 : 0 }), see: (s, t) => { if (t > 2) swing = Math.max(swing, Math.abs(s.sq.a - s.sq.now)); } }); return swing; };
  assert.ok(left(0.1) > 3 * left(0.6), [left(0.1), left(0.6)].join());
});

test('on a road with hills the wheels carry less over crests and more in dips', () => {
  const sim = createSim({ ...data, save: { opts: { time: 0 }, wx: { sky: 'clear', tod: 'day' } }, random: seeded(5) });
  sim.start({ car: 'mustang', track: 'haruna', mode: 'ta' });
  const c = sim.state; c.cd = 0; let least = 9, most = 0;
  for (let t = 0; t < 8; t += DT) { sim.step(DT, { throttle: 0.6 }); if (t > 3 && c.feel && c.wheels) { const l = c.feel.load.reduce((a, b) => a + b) / (sim.params.mass * 9.81); least = Math.min(least, l); most = Math.max(most, l); } }
  assert.ok(least < 0.99 && most > 1.01, `${least} ${most}`);
});
