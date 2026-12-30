// Measured ground: what the tyres feel of slope, camber, crests and dips, and where the asphalt ends.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createSim } from '../src/physics/sim.js';
import { edgeAt } from '../src/physics/survey.js';
import { lineGround, lineShape } from '../src/physics/racing-line.js';
import { trackQuery } from '../src/physics/track.js';
import { elevAt } from '../src/physics/terrain.js';
import { data } from './load.js';

const DT = 1 / 120, METRE = 10.17, SIZE = 4000;
const pack = (Type, nx, nz, f) => { const a = new Type(nx * nz); for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) a[j * nx + i] = f(i, j); return Buffer.from(a.buffer).toString('base64'); };
const grid = (G, height, step = 0.01) => { const n = Math.round(SIZE / G) + 1; return { x0: 0, z0: 0, G, nx: n, nz: n, step, d: pack(Int16Array, n, n, (i, j) => Math.round(height(i * G, j * G) / step)) }; };

/** A car on a square of asphalt whose edge is 500 units from the border. */
function onGround(height, { car = 'mustang', mode = 'ta', mph = 0, a = 0, x = 2000, y = 2000 } = {}) {
  const n = 101, survey = { fine: grid(METRE, height), wide: grid(80, height), edge: { x0: 0, z0: 0, G: 40, nx: n, nz: n, d: pack(Int8Array, n, n, (i, j) => Math.max(-127, Math.min(127, Math.round((500 - Math.min(i * 40, j * 40, SIZE - i * 40, SIZE - j * 40)) / 1.017)))) } };
  const flat = { name: 'Test', desc: '', stars: 1, width: 100, theme: 'fair', ww: SIZE, wh: SIZE, survey, ctrl: Array.from({ length: 40 }, (_, k) => [2000 + 900 * Math.cos(k / 20 * Math.PI), 2000 + 900 * Math.sin(k / 20 * Math.PI)]) };
  const sim = createSim({ ...data, tracks: { ...data.tracks, real: { ...data.tracks.real, flat } }, random: () => 0.5, onEvent: (type, d) => { if (type === 'error') throw d.error; } });
  sim.start({ car, track: 'flat', mode });
  const c = sim.state, v = mph / 0.22;
  Object.assign(c, { x, y, a, z: null, wheels: null, vx: Math.cos(a) * v, vy: Math.sin(a) * v, av: 0, cd: 0, t: 1e6, ro: null, cones: [] });
  return { sim, c, T: sim.track, drive: (seconds, input, each = () => {}) => { for (let k = 0; k < seconds / DT; k++) { sim.step(DT, input); each(c); } } };
}

test('heights come back to the millimetre on a slope, without kinks between the points', () => {
  const { T } = onGround((x, y) => 0.05 * x - 0.03 * y);
  for (let k = 0; k < 400; k++) { const x = 600 + k * 6.7, y = 700 + k * 5.3; assert.ok(Math.abs(elevAt(T, x, y) - (0.05 * x - 0.03 * y)) < 0.01); }
  const bumpy = onGround(x => 3 * Math.sin(x / 60)).T, slope = x => (elevAt(bumpy, x + 0.5, 2000) - elevAt(bumpy, x - 0.5, 2000));
  for (let x = 1000; x < 1400; x++) assert.ok(Math.abs(slope(x + 1) - slope(x)) < 0.004, `kink at ${x}`);
});

test('the asphalt ends where the map says, not at a fixed width', () => {
  const { sim, T } = onGround(() => 0);
  assert.ok(Math.abs(edgeAt(T, 600, 2000) + 100) < 3 && Math.abs(edgeAt(T, 440, 2000) - 60) < 3);
  assert.ok(trackQuery(sim, T, 600, 2000).d < T.width / 2 && trackQuery(sim, T, 440, 2000).d > T.width / 2 + 50);
  assert.ok(trackQuery(sim, T, -900, 2000).d > T.width, 'far outside the map');
});

for (const mode of ['ta', 'drift']) test(`camber: a car rolls down to the low side, and corners harder where the road leans into the corner (${mode})`, () => {
  const tilt = 0.06, slide = onGround((x, y) => tilt * y, { mode, mph: 40, x: 700 });
  slide.drive(1, {});
  assert.ok(slide.c.y < 1999.7, `pulled down, to the lower side: ${slide.c.y}`);
  // the same steering, first across a plane that falls to the inside of the corner, then on flat ground, then across one that falls to the outside
  const pull = lean => { // sideways acceleration in g: how fast the path turns, times the speed
    const r = onGround((x, y) => 200 - lean * y, { mode, mph: 45, x: 1500, y: 1500 }), all = [];
    let was = [r.c.vx, r.c.vy];
    r.drive(0.6, { steer: 1, throttle: 0.5 }, c => { all.push((was[0] * c.vy - was[1] * c.vx) / Math.hypot(...was) / DT / 99.6); was = [c.vx, c.vy]; });
    return all.slice(36).reduce((a, b) => a + b, 0) / (all.length - 36);
  };
  const [inwards, level, outwards] = [0.08, 0, -0.08].map(pull);
  assert.ok([inwards - level, level - outwards].every(gain => gain > 0.03 && gain < 0.11), `${inwards.toFixed(3)}, ${level.toFixed(3)}, ${outwards.toFixed(3)} g`);
});

test('turning on an even slope does not change how hard the wheels press', () => {
  const r = onGround((x, y) => 200 - 0.08 * y, { mode: 'drift', mph: 45, x: 1500, y: 1500 }), all = [];
  r.drive(0.8, { steer: 1, throttle: 0.5 }, c => all.push(c.wheels.reduce((s, w) => s + w.load, 0) / 4));
  assert.ok(all.slice(12).every(p => p > 0.96 && p < 1.04), `${Math.min(...all)} to ${Math.max(...all)}`);
});

test('the wheels press less on the way over a crest, more in a dip, and as when standing on an even slope', () => {
  const press = (height, from, to, mph) => { const r = onGround(height, { mph, x: from }), all = []; r.drive(4, { throttle: 0.3 }, c => { if (c.x > to && c.x < to + 60) all.push(c.wheels.reduce((s, w) => s + w.load, 0) / 4); }); return all.reduce((a, b) => a + b, 0) / all.length; };
  const hill = sign => x => sign * 10 * Math.cos(Math.max(-1, Math.min(1, (x - 2000) / 300)) * Math.PI);
  assert.ok(press(hill(1), 1500, 1970, 40) < 0.9, 'crest');
  assert.ok(press(hill(-1), 1500, 1970, 40) > 1.1, 'dip');
  assert.ok(Math.abs(press(x => 0.05 * x, 1000, 1400, 40) - 1) < 0.05, 'even slope');
});

test('Ebisu Minami: heights, walls and kinds of run', () => {
  const sim = createSim(data);
  sim.start({ car: 'mustang', track: 'ebisuminami', mode: 'race' });
  const T = sim.track, high = T.pts.map(([x, y]) => elevAt(T, x, y) / METRE), tilt = T.pts.map(([x, y], i) => (elevAt(T, x + T.nrm[i][0] * 8, y + T.nrm[i][1] * 8) - elevAt(T, x - T.nrm[i][0] * 8, y - T.nrm[i][1] * 8)) / 16);
  assert.ok(Math.abs(T.len / METRE - 880) < 10, `lap of ${T.len / METRE} m`);
  assert.ok(Math.abs(Math.max(...high) - Math.min(...high) - 27) < 1, 'about 27 m from top to bottom');
  assert.ok(Math.max(...tilt) > 0.04 && Math.min(...tilt) < -0.04, 'leans both ways');
  assert.ok(T.pts.every(([x, y]) => edgeAt(T, x, y) < -25), 'the lap stays on the asphalt');
  assert.ok(data.colliders.ebisuminami.b.every(([x, z, hx]) => T.colL.some(o => o.t === 1 && Math.hypot(o.x - x, o.z - z) < Math.max(1, hx - o.hx + 1))), 'no wall is left out'); // walls of tires are solid piece by piece
  const limit = lineGround(T), { kap } = lineShape(T), gain = [...kap.keys()].map(i => limit.side(i, 0, 100) - 100);
  assert.ok(Math.max(...gain) > 3 && Math.min(...gain) < -3 && Math.max(...gain) < 20, 'opponents know the camber');
  const jump = limit.side([...kap.keys()].reduce((a, b) => (limit.side(b, 270, 100) < limit.side(a, 270, 100) ? b : a)), 270, 100);
  assert.ok(jump < 60, `at 60 mph the car is light over the jump: ${jump}`);
});

test('Ebisu Minami: at the speed of a D1 driver (107 km/h) all tyres leave the ground at the jump, at 40 mph none', () => {
  const sim = createSim({ ...data, random: () => 0.5 }), P = (x, y) => [(x - 1205) * 9.61835, (y - 865) * 9.61835], [from, to] = [P(1400, 1034), P(1409, 1062)], a = Math.atan2(to[1] - from[1], to[0] - from[0]);
  const highest = mph => {
    sim.start({ car: 'mustang', track: 'ebisuminami', mode: 'drift' });
    const c = Object.assign(sim.state, { x: from[0], y: from[1], a, vx: Math.cos(a) * mph / 0.22, vy: Math.sin(a) * mph / 0.22, av: 0, cd: 0, z: null, wheels: null });
    let up = 0;
    for (let k = 0; k < 120; k++) { sim.step(1 / 120, { throttle: 0.5 }); up = Math.max(up, Math.min(...c.wheels.map(w => w.gap)) / METRE * 100); }
    return up;
  };
  const fast = highest(66.5), slow = highest(40);
  assert.ok(fast > 2 && fast < 15 && slow < 0.5, `lowest tyre ${fast} cm up at 66 mph, ${slow} cm at 40 mph`);
});
