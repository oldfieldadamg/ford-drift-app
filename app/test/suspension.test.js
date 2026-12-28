// Four wheels on their own springs: what each one carries, how the body leans, what hills do and how a car slides on dirt.
import test from 'node:test';
import assert from 'node:assert/strict';
import { DIRT } from '../src/physics/friction.js';
import { dirtGrip } from '../src/physics/grip.js';
import { createSim } from '../src/physics/sim.js';
import { data } from './load.js';

const DT = 1 / 120, G = 99.6, TRUCK = 'f150_raptor_r';

/** A car on endless dirt. height: of the ground, at this many units from the start. */
function onDirt({ car = TRUCK, mph = 0, height = () => 0, mode = 'ta', tune = {}, as48 = false, opts = {} }) {
  const sim = createSim({ ...data, anyCar: true, random: () => 0.5, as48, save: { opts }, onEvent: (type, d) => { if (type === 'error') throw d.error; } }), at = 5e5;
  sim.start({ car, track: 'offroad', mode });
  const T = sim.track, c = sim.state;
  Object.assign(T, { feat: [], elev: { f: (x, y) => height(x - at, y - at) + 1e4 }, surf: 'dirt', width: 2e6, ww: 1e6, wh: 1e6 });
  Object.assign(sim.params, tune);
  Object.assign(c, { x: at, y: at, a: 0, z: null, vx: mph / 0.22, vy: 0, av: 0, cd: 0, t: 1e6, ro: null, wheels: null, colliders: [], cones: [] });
  const drive = (seconds, input, each = () => {}, hold) => { for (let k = 0; k < seconds / DT; k++) {
    if (hold) { const s = hold / 0.22 / Math.hypot(c.vx, c.vy); c.vx *= s; c.vy *= s; }
    sim.step(DT, input);
    each(c, k * DT);
  } };
  return { c, T, drive, off: () => c.y - at, mph: () => Math.hypot(c.vx, c.vy) * 0.22 };
}
const bumps = (high, apart) => x => high / 2 * (1 - Math.cos(2 * Math.PI * x / apart));
const mean = (list, of) => list.reduce((sum, v) => sum + of(v), 0) / list.length;

test('in a right turn the left wheels carry more and the body leans to the left', () => {
  const { c, drive } = onDirt({ mph: 45 }), loads = [], lean = [];
  drive(3, { steer: 1, throttle: 0.3 }, (s, t) => { if (t > 1) { loads.push(s.wheels.map(w => w.load)); lean.push(s.bodyR); } }, 45);
  const [fr, fl, br, bl] = [0, 1, 2, 3].map(i => mean(loads, l => l[i]));
  assert.ok(fl > fr + 0.4 && bl > br + 0.4, [fr, fl, br, bl].map(v => v.toFixed(2)).join());
  assert.ok(Math.abs(fr + fl + br + bl - 4) < 0.1, 'together they carry the whole car');
  assert.ok(mean(lean, v => v) * 57.3 > 1.5, `leans ${(mean(lean, v => v) * 57.3).toFixed(1)} degrees`);
  assert.ok(c.y > 5e5, 'it did turn right');
});

test('a truck leans more than a sports car, and more with soft springs', () => {
  const lean = o => { const all = [], { drive } = onDirt({ mph: 45, ...o }); drive(3, { steer: 1, throttle: 0.3 }, (s, t) => { if (t > 1) all.push(s.bodyR); }, 45); return mean(all, v => v) * 57.3; };
  const truck = lean({}), soft = lean({ tune: { softD: 0.8 } }), car = lean({ car: 'mustang' });
  assert.ok(truck > car * 1.5 && soft > truck * 1.2, `truck ${truck.toFixed(1)}, soft ${soft.toFixed(1)}, Mustang ${car.toFixed(1)}`);
});

test('a bump under the right wheels presses only those together and turns the body', () => {
  const { drive } = onDirt({ mph: 30, height: (x, y) => (y > 0 ? bumps(2, 60)(x) : 0) }), right = [], left = [], turn = [];
  drive(2, { throttle: 0.2 }, s => { right.push(s.wheels[0].z); left.push(s.wheels[1].z); turn.push(Math.abs(s.wheels.body.r)); }, 30);
  const range = l => Math.max(...l) - Math.min(...l);
  assert.ok(range(right) > 1.5 && range(left) < 0.8, `${range(right).toFixed(2)} and ${range(left).toFixed(2)}`);
  assert.ok(Math.max(...turn) * 57.3 > 2);
});

test('hills pull with real gravity, down the road and to the side', () => {
  const after = slope => { const r = onDirt({ mph: 30, height: x => slope * x }); r.drive(1, {}); return r.mph() / 0.22; };
  const pull = (after(-0.1) - after(0.1)) / 2 / G;
  assert.ok(pull > 0.07 && pull < 0.11, `a 10% hill pulls with ${pull.toFixed(3)} g`);
  const across = onDirt({ mph: 35, height: (x, y) => -0.3 * y }); // down to the right
  across.drive(3, { throttle: 0.4 });
  assert.ok(across.off() > 40, `went ${across.off().toFixed(0)} units down the slope`);
  const parked = onDirt({ height: (x, y) => -0.3 * y });
  parked.drive(3, {});
  assert.ok(Math.abs(parked.off()) < 1, 'a parked car stays');
});

test('on dirt a truck slides when pushed and does not spin', () => {
  for (const [input, least, most] of [[{ steer: 1, throttle: 1 }, 12, 28], [{ steer: 0.3, throttle: 0.3 }, 0, 12]]) {
    const slips = [];
    onDirt({ mph: 45 }).drive(4, input, s => slips.push(s.slip));
    const top = Math.max(...slips);
    assert.ok(top >= least && top <= most, `${JSON.stringify(input)}: ${top.toFixed(0)} degrees`);
  }
});

test('with full steering the front wheels point into the corner, but for a power slide', () => {
  for (const mph of [25, 45]) for (const throttle of [0, 0.3]) {
    const { c, drive } = onDirt({ mph });
    let least = 90;
    drive(3, { steer: 1, throttle }, (s, t) => { if (t > 0.3) least = Math.min(least, s.d46 * 57.3); });
    assert.ok(least > 2, `${mph} mph, gas ${throttle}: down to ${least.toFixed(0)} degrees, sliding ${c.slip.toFixed(0)}`);
  }
});

test('counter-steer help does the same in every vehicle: into the corner at first, then against the slide, which it holds', () => {
  for (const car of ['f150_raptor_r', 'ford_bronco_4dr_2022', 'mustang', 'ford_gt_2017', 'porsche_911_gt3rs_992_2023', 'toyota_ae86_trueno']) {
    const { c, drive } = onDirt({ car, mph: 60 });
    let slide = 0, first = null, into = 0;
    drive(3, { steer: 1, throttle: 1 }, (s, t) => { slide = Math.max(slide, s.slip); into = Math.max(into, s.d46 * 57.3); if (first == null && t > 0.1 && s.d46 < 0) first = s.slip; });
    assert.ok(into > 15, `${car}: only ${into.toFixed(0)} degrees into the corner`);
    assert.ok(first > 9 && first < 20, `${car}: steers against a slide of ${first?.toFixed(0)} degrees`);
    assert.ok(slide > 15 && slide < 30 && c.slip < 28, `${car}: slides ${slide.toFixed(0)} degrees`);
  }
});

// 20% less gas would slow the back wheels by 0.4% in the truck and 1% in the Mustang. In the truck steered front wheels turn faster, and the coupling in the middle passes some of that on to the back.
test('counter-steer help never touches the gas', () => {
  for (const car of ['f150_raptor_r', 'mustang']) {
    const [off, on] = [0, 1].map(csHelp => { const { c, drive } = onDirt({ car, mph: 45, opts: { csHelp }, mode: 'ta' }), a = 0.35; Object.assign(c, { vx: 45 / 0.22 * Math.cos(a), vy: 45 / 0.22 * Math.sin(a), av: -0.5 }); drive(DT, { steer: -1, throttle: 1 }); return c; });
    assert.ok(Math.abs(on.d46 - off.d46) > 0.1, `${car}: it does steer`);
    assert.ok(off.wr > 45 / 0.22 * Math.cos(0.35) && on.wr > off.wr * 0.9995 && on.wr < off.wr * 1.01, `${car}: back wheels at ${on.wr.toFixed(2)} with it and ${off.wr.toFixed(2)} without`);
  }
});

test('floored in a corner the nose keeps turning, without a pendulum and without slowing down', () => {
  for (const car of ['f150_raptor_r', 'ford_bronco_4dr_2022']) for (const mph of [30, 45, 60]) {
    const { c, drive } = onDirt({ car, mph }), turn = [];
    let slide = 0;
    drive(4, { steer: 1, throttle: 1 }, s => { turn.push(Math.abs(s.av)); slide = Math.max(slide, s.slip); });
    const at = t => turn[Math.round(t / 4 * (turn.length - 1))], least = Math.min(...turn.slice(turn.length >> 3)), settled = at(4);
    assert.ok(least > settled * 0.6, `${car} ${mph} mph: turns ${(least * 57.3).toFixed(0)} degrees a second on the way to ${(settled * 57.3).toFixed(0)}`);
    assert.ok(slide < 35, `${car} ${mph} mph: slides ${slide.toFixed(0)} degrees`);
    assert.ok(Math.hypot(c.vx, c.vy) * 0.22 > mph * 0.55, `${car} ${mph} mph: down to ${(Math.hypot(c.vx, c.vy) * 0.22).toFixed(0)}`);
  }
});

test('full steering and full gas make a donut, from a standstill and from a slow roll', () => {
  for (const car of ['f150_raptor_r', 'ford_bronco_4dr_2022', 'mustang']) for (const mph of [0, 12]) {
    const { c, drive } = onDirt({ car, mph });
    let turned = 0;
    drive(8, { steer: 1, throttle: 1 }, (s, t, dt) => { turned += Math.abs(s.av) * DT; });
    assert.ok(turned * 57.3 > 450, `${car} from ${mph} mph: ${(turned * 57.3).toFixed(0)} degrees in 8 s`);
    assert.ok(Math.hypot(c.vx, c.vy) * 0.22 < 20, `${car}: ${(Math.hypot(c.vx, c.vy) * 0.22).toFixed(0)} mph`);
  }
});

test('on dirt the settings for steering and grip count', () => {
  const turn = (opts, throttle = 0.3) => { let wheels = 0, slide = 0; const r = onDirt({ mph: 45, opts }); let way = 0, last = 0; r.drive(2, { steer: 1, throttle }, (s, t) => {
    slide = Math.max(slide, s.slip);
    const a = Math.atan2(s.vy, s.vx);
    way += Math.atan2(Math.sin(a - last), Math.cos(a - last));
    last = a;
    if (t > 0.3 && t < 0.5) wheels = Math.max(wheels, s.d46 * 57.3);
  }, 45); return { way: way * 57.3, wheels, slide }; };
  const usual = turn({}), full = turn({ sss: false }), loose = turn({ dirtGrip: 0.6 }), helped = turn({}, 1), own = turn({ csHelp: 0 }, 1);
  assert.ok(usual.way > 30, `turned ${usual.way.toFixed(0)} degrees in 2 s`);
  assert.ok(full.wheels > usual.wheels + 3, `front wheels ${full.wheels.toFixed(0)} and ${usual.wheels.toFixed(0)} degrees`);
  assert.ok(loose.way < usual.way * 0.75, `${loose.way.toFixed(0)} with less grip`);
  assert.ok(own.slide > helped.slide + 5, `slides ${own.slide.toFixed(0)} degrees without help and ${helped.slide.toFixed(0)} with it`);
});

test('bumps cost grip, because the wheels leave the ground', () => {
  const grip = height => { let turned = 0, n = 0, last; onDirt({ mph: 60, height }).drive(4, { steer: 1, throttle: 0.3 }, (s, t) => {
    const way = Math.atan2(s.vy, s.vx);
    if (t > 1) { turned += Math.abs(Math.atan2(Math.sin(way - last), Math.cos(way - last))); n++; }
    last = way;
  }, 60); return turned / n / DT * 60 / 0.22 / G; };
  const flat = grip(() => 0), rough = grip(bumps(3, 60));
  assert.ok(flat > 0.56 && flat < 0.74, `${flat.toFixed(2)} g on flat dirt`);
  assert.ok(rough < flat * 0.93, `${rough.toFixed(2)} g on bumps`);
});

test('desert shocks: over uneven 12-inch bumps the body of a truck or SUV does not build up a bounce', () => {
  const apart = [62, 74, 55, 68, 80, 58, 71, 52, 65, 77, 60, 70, 54, 66], all = apart.reduce((a, b) => a + b);
  const row = x => { let d = ((x % all) + all) % all, i = 0; while (d >= apart[i]) d -= apart[i++]; return bumps(3.05, apart[i])(d); };
  for (const [car, mph, most] of [[TRUCK, 45, 7], [TRUCK, 60, 5], ['ford_bronco_4dr_2022', 30, 12], ['ford_bronco_4dr_2022', 45, 7], ['ford_bronco_4dr_2022', 60, 5]]) {
    const heights = [];
    onDirt({ car, mph, height: row }).drive(8, { throttle: 0.3 }, (s, t) => { if (t > 2) heights.push(s.wheels.body.z); }, mph);
    const moves = (Math.max(...heights) - Math.min(...heights)) / 10.17 / 0.0254;
    assert.ok(moves < most, `${car} at ${mph} mph: ${moves.toFixed(1)} inches`);
  }
});

test('in Drift a truck has no more grip than dirt gives', () => {
  let last, most = [];
  onDirt({ mph: 50, mode: 'drift' }).drive(3, { steer: 0.6, throttle: 0.6 }, (s, t) => {
    const way = Math.atan2(s.vy, s.vx);
    if (t > 0.5) most.push(Math.abs(Math.atan2(Math.sin(way - last), Math.cos(way - last))) / DT * s.sp / G);
    last = way;
  });
  assert.ok(mean(most, v => v) < 1.6, `${mean(most, v => v).toFixed(2)} g`);
});

test('dirt holds a truck with the real 0.68, under the brakes and on the gas', () => {
  for (const car of [TRUCK, 'ford_bronco_4dr_2022']) {
    const { drive, mph } = onDirt({ car, mph: 60 });
    drive(1, { brake: 1 });
    const from = mph();
    drive(1, { brake: 1 });
    const stops = (from - mph()) / 0.22 / G;
    assert.ok(stops > 0.6 && stops < 0.75, `${car} brakes with ${stops.toFixed(2)} g`);
    const go = onDirt({ car, mph: 3 });
    go.drive(1.5, { throttle: 1 });
    assert.ok(go.mph() / 0.22 / G / 1.5 < 0.75, `${car} pulls away with ${(go.mph() / 0.22 / G / 1.5).toFixed(2)} g`);
    const sim = createSim({ ...data, save: { opts: {} } });
    sim.choose({ car, track: 'offroad', mode: 'ta' });
    sim.start({ car, track: 'offroad', mode: 'ta' });
    const mu = x => dirtGrip(sim, sim.state.car, { ...sim.params, grip: sim.params.grip * x }, sim.params.grip * x * 0.92);
    assert.ok(Math.abs(mu(1) - DIRT) < 0.03, `${car}: ${mu(1).toFixed(2)} with grip ${sim.params.grip}`);
    assert.ok(mu(2) < DIRT * 1.3 && mu(0.25) > DIRT * 0.6, 'sticky or hard rubber changes little on loose ground');
  }
});

/** Thrown exactly sideways, without gas: how hard the earth in front of the tyres pushes, as a share of the weight, every 1/120 s. */
function broadside(mph, loose, of = c => c.w46.shoves.reduce((a, b) => a + b)) {
  const { c, T, drive } = onDirt({}), sum = [];
  T.loose = () => loose;
  Object.assign(c, { vx: 0, vy: mph / 0.22 });
  drive(0.5, {}, s => { sum.push(of(s)); s.a = s.av = 0; });
  return sum;
}
test('earth piles up in front of tyres that slide sideways: with speed and depth it pushes more than in proportion, and it takes time to build up', () => {
  const most = (mph, loose) => Math.max(...broadside(mph, loose));
  const road = [20, 40].map(v => most(v, 0.015)), field = [20, 40].map(v => most(v, 0.25));
  assert.ok(road[1] < 0.25, `a packed road has little to pile up: ${road[1].toFixed(2)} g at 40 mph`);
  assert.ok(road[1] > road[0] * 2.5 && field[1] > field[0] * 2.5, `twice the speed: ${road.concat(field).map(v => v.toFixed(2))}`);
  assert.ok(field[0] > road[0] * 2 && field[1] > 0.3 && field[1] < 1, `beside the road: ${field.map(v => v.toFixed(2))}`);
  const push = broadside(40, 0.25, c => c.w46.shoves[0]), peak = push.indexOf(Math.max(...push)); // the front tyre that goes ahead: it digs in and its wave grows. The one behind it soon runs in its furrow
  assert.ok(peak * DT > 0.15 && push[peak] > push[2] * 1.35, `from ${push[2].toFixed(2)} to ${push[peak].toFixed(2)} g after ${(peak * DT).toFixed(2)} s`);
});
test('in a corner on the road the piled up earth is only a little help, and on asphalt and in the recordings there is none', () => {
  const { c, drive } = onDirt({ mph: 45 });
  let most = 0;
  drive(3, { steer: 1, throttle: 0.4 }, s => { most = Math.max(most, s.w46.shoves.reduce((a, b) => a + b)); });
  assert.ok(most > 0 && most < 0.1, `${most.toFixed(3)} g`);
  const old = onDirt({ mph: 45, as48: true });
  old.drive(0.5, { steer: 1, throttle: 0.4 });
  assert.ok(!old.c.w46?.shoves?.some(v => v), 'v4.8');
});
