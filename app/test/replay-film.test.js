// The drone replay: what is remembered of a run, and how the drone flies round it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { data, seeded } from './load.js';
import { createDrifter } from './drifter.js';
import { createSim } from '../src/physics/sim.js';
import { createPlayback, createRecording, RATE } from '../src/replay/recording.js';
import { planFlight, viewAt } from '../src/replay/flight.js';
import { obstacles } from '../src/replay/obstacles.js';
import { readPose, rivalPose } from '../src/render/pose.js';

const DT = 1 / 120;
function drive(track, seconds, { tandem = false, mode = 'drift', knock = false } = {}) {
  const rec = createRecording(), sim = createSim({ ...data, random: seeded(5), save: { gm: { tandem }, opts: { time: 0 } }, onEvent: (type, d) => { if (type === 'error') throw d.error; if (type === 'mark') { rec.mark(type, d); count.marks++; } } }), count = { marks: 0 };
  sim.start({ car: 'mustang', track, mode });
  const at = [], driver = createDrifter(sim);
  let lead;
  for (let k = 0; k < seconds * 120; k++) {
    sim.step(DT, driver.input(DT));
    if (knock && k === 900) { const p = sim.state.props.find(q => q.D.tip); Object.assign(p, { vx: 80, tv: 2 }); }
    const { v39 } = sim.state;
    if (v39) lead = { pose: { ...rivalPose(v39.b, sim.state, sim.track, lead?.pose) }, braking: !!v39.b.brk };
    const pose = readPose(sim.state);
    rec.add(pose, sim.state, sim.clutch, lead);
    at.push(pose);
  }
  return { rec, sim, at, count, film: rec.film };
}
const depot = drive('depot', 45, { knock: true });
const distance = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);

test('a replay shows the car where it was', () => {
  const { film, at } = depot, show = createPlayback(film), first = at.findIndex(p => Math.abs(p.x - film.frames[0].x) + Math.abs(p.y - film.frames[0].y) < 1e-9);
  assert.ok(film.seconds > 35 && film.seconds < 45, `${film.seconds} s`);
  for (const t of [0, 3.21, 17.4, 30]) {
    const { pose } = show.show(t), was = at[first + Math.round(t * 120)];
    assert.ok(Math.hypot(pose.x - was.x, pose.y - was.y) < 3, `at ${t} s`);
    assert.ok(Math.abs(Math.sin(pose.a - was.a)) < 0.03);
  }
});

test('smoke, tyre marks and knocked over things come back, also after going back', () => {
  const { film, count, sim } = depot, seen = { marks: 0, starts: 0 };
  assert.ok(film.puffs.length > 200 && film.puffs.every(p => p.m < 5), `${film.puffs.length} puffs, the longest ${Math.max(...film.puffs.map(p => p.m))} s`);
  const show = createPlayback(film, { onMark() { seen.marks++; }, onStart() { seen.marks = 0; seen.starts++; } });
  let smoky = 0;
  for (let t = 0; t <= film.seconds; t += 1 / 60) smoky = Math.max(smoky, show.show(t).state.parts.length);
  assert.ok(smoky > 40 && smoky <= 640, `${smoky} puffs`);
  assert.ok(seen.marks > 100 && seen.marks <= count.marks, `${seen.marks} of ${count.marks} marks`);
  const lying = () => show.state.props.filter(p => p.tilt > 1).length, end = sim.state.props.filter(p => p.tilt > 1).length;
  assert.ok(end >= 1 && lying() === end, `${lying()} of ${end}`);
  show.show(1);
  assert.equal(lying(), 0, 'they stand again');
  assert.equal(seen.starts, 2);
  assert.equal(sim.state.props.filter(p => p.tilt > 1).length, end, 'the run itself is untouched');
});

test('only Drift is for the drone, waiting is left out, and a long run keeps its last five minutes', () => {
  assert.equal(drive('depot', 8, { mode: 'ta' }).rec.whole, false);
  const rec = createRecording(), state = { gm: 'drift', cones: [], props: [{ x: 0, y: 0 }], parts: [], sp: 300, gas: 1, cd: 0, on: true };
  const go = (seconds, more) => { for (let k = 0; k < seconds * 120; k++) { Object.assign(state, more); state.props[0].x += 0.001; rec.add({ x: 0, y: 0, a: 0, sp: 300 }, state); } };
  go(3, { cd: 1 });
  assert.equal(rec.seconds, 0);
  go(10, { cd: 0 });
  go(60, { sp: 0, gas: 0 });
  assert.ok(Math.abs(rec.seconds - 10) < 0.1);
  go(330, { sp: 300, gas: 1 });
  const film = rec.film;
  assert.ok(film.seconds <= 300 && film.seconds >= 270, `${film.seconds} s`);
  assert.ok(film.moves[0].t >= 0 && film.things[0].x > 1, 'things start where they had been moved to');
});

const angleOff = (view, p) => { // degrees between the middle of the picture and a point
  const f = view.target.map((v, i) => v - view.eye[i]), g = p.map((v, i) => v - view.eye[i]);
  return Math.acos(Math.min(1, (f[0] * g[0] + f[1] * g[1] + f[2] * g[2]) / Math.hypot(...f) / Math.hypot(...g))) * 180 / Math.PI;
};
function inspect({ film, sim }, len = 52) {
  const hills = obstacles(sim.track, sim.state.props), t0 = performance.now(), flight = planFlight(film.frames, { len, ...hills }), took = performance.now() - t0;
  const out = { took, least: Infinity, most: 0, off: 0, low: Infinity, speed: 0, blocked: 0, sides: new Set(), n: flight.length, lead: Infinity, rate: 0, banner: 0 };
  flight.forEach((v, i) => {
    const f = film.frames[i], car = [f.x, f.z + 6, f.y], d = distance(v.eye, car);
    assert.ok([...v.eye, ...v.target, v.fov, v.roll].every(Number.isFinite), `picture ${i}`);
    out.least = Math.min(out.least, d);
    out.most = Math.max(out.most, d);
    out.off = Math.max(out.off, angleOff(v, car));
    out.low = Math.min(out.low, v.eye[1] - hills.ground(v.eye[0], v.eye[2]));
    if (!hills.free([f.x, f.z + 10, f.y], v.eye)) out.blocked++;
    if (Math.hypot(sim.track.pts?.[0][0] - f.x, sim.track.pts?.[0][1] - f.y) < 130 && v.eye[1] - hills.ground(f.x, f.y) > 50) out.banner++;
    if (f.lead) out.lead = Math.min(out.lead, distance(v.eye, [f.lead.x, f.lead.z + 6, f.lead.y]));
    if (f.sp > 60) out.sides.add(Math.floor((Math.atan2(v.eye[2] - f.y, v.eye[0] - f.x) - Math.atan2(f.vy, f.vx) + 20) / (Math.PI / 4)) % 8);
    if (i) out.speed = Math.max(out.speed, Math.abs(distance(v.eye, flight[i - 1].eye)) * RATE);
    if (i) { const g = flight[i - 1], turn = w => Math.atan2(w.target[2] - w.eye[2], w.target[0] - w.eye[0]); out.rate = Math.max(out.rate, Math.abs(Math.asin(Math.sin(turn(v) - turn(g)))) * RATE * 180 / Math.PI); }
  });
  return out;
}

for (const [name, run] of [['Dearborn Depot', () => depot], ['tandem on Tsukuba', () => drive('tsukuba', 40, { tandem: true })], ['Mt. Haruna', () => drive('haruna', 40)], ['Ebisu North', () => drive('ebisukita', 40)]]) {
  test(`the drone stays close, off the ground and on the car: ${name}`, () => {
    const o = inspect(run());
    console.log(name, JSON.stringify({ ...o, sides: o.sides.size }));
    assert.ok(o.least > 34 && o.most < 230, `${o.least} to ${o.most} from the car`);
    assert.ok(o.off < 16, `the car is up to ${o.off} degrees from the middle`);
    assert.ok(o.low > 5, `${o.low} over the ground`);
    assert.ok(o.lead > 26, `${o.lead} from the lead car`);
    assert.ok(o.banner === 0, `${o.banner} pictures over or in the banner`);
    assert.ok(o.blocked < o.n * 0.07, `${o.blocked} of ${o.n} pictures with something in the way`);
    assert.ok(o.sides.size >= 5, 'it films from many sides');
    assert.ok(o.took < 1500, `${o.took} ms`);
  });
}

test('two cars side by side: the drone goes over the other one', () => {
  const { film, sim } = depot, frames = film.frames.map((f, i) => { const l = film.frames[Math.min(film.frames.length - 1, i + 9)]; return { ...f, lead: { ...l, x: l.x + 12 } }; });
  const o = inspect({ film: { frames }, sim });
  console.log('close tandem', JSON.stringify({ ...o, sides: o.sides.size }));
  assert.ok(o.lead > 26, `${o.lead} from the lead car`);
  assert.ok(o.off < 16, `${o.off} degrees`);
});

test('a car that is hit hard stays in the picture', () => {
  let x = 0, y = 0;
  const frames = Array.from({ length: 240 }, (_, k) => { const [vx, vy] = k < 120 ? [330, 0] : [-300, 580]; x += vx / RATE; y += vy / RATE; return { x, y, z: 0, a: 0.5, vx, vy, sp: Math.hypot(vx, vy) }; });
  const o = inspect({ film: { frames }, sim: { track: {}, state: {} } });
  assert.ok(o.least > 37 && o.off < 16 && o.rate < 400, `${o.least} away, ${o.off} degrees off, turns ${o.rate} degrees per second`);
});

test('in donuts the drone circles slowly', () => {
  const frames = Array.from({ length: 600 }, (_, k) => { const a = k / RATE * 2.5; return { x: 1000 + 60 * Math.sin(a), y: 1000 - 60 * Math.cos(a), z: 0, a: a + 0.6, vx: 150 * Math.cos(a), vy: 150 * Math.sin(a), sp: 150 }; });
  const o = inspect({ film: { frames }, sim: { track: {}, state: {} } });
  console.log('donuts', JSON.stringify({ ...o, sides: o.sides.size }));
  assert.ok(o.rate < 150 && o.least > 34, `${o.rate} degrees per second`);
});

test('a car that was put back on the road is a cut, not a flight across the map', () => {
  const at = (x, k) => ({ x: x + k * 5, y: 0, z: 0, a: 0, vx: 150, vy: 0, sp: 150 }), frames = [...Array.from({ length: 90 }, (_, k) => at(0, k)), ...Array.from({ length: 90 }, (_, k) => at(5000, k))];
  const flight = planFlight(frames);
  assert.equal(flight.length, 180);
  flight.forEach((v, i) => assert.ok(Math.hypot(v.eye[0] - frames[i].x, v.eye[2]) < 230));
  const v = viewAt(flight, frames, 89.5 / 30);
  assert.ok(v.eye[0] > 4000 || v.eye[0] < 800, 'nothing in between');
});

test('an upright phone gets a wider lens, and nobody has to see the picture lean', () => {
  const { film } = depot, flight = planFlight(film.frames), wide = viewAt(flight, film.frames, 10, 1.8), tall = viewAt(flight, film.frames, 10, 0.46);
  assert.ok(tall.fov > wide.fov + 15 && tall.fov < 115, `${wide.fov} and ${tall.fov}`);
  assert.equal(viewAt(flight, film.frames, 10, 1.8, true).roll, 0);
});
