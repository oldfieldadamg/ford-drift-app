// On-road and off-road: which cars go where, what each side remembers, and the shots behind the start screen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CARS, TRACKS, choose, isDirt, modesFor, trackAfter } from '../src/core/choose.js';
import { TYPES, listedFor, pickOf, placeFor, remember, sideOf, typeName, withType } from '../src/core/sides.js';
import { cleanSave } from '../src/core/clean-save.js';
import { createSim } from '../src/physics/sim.js';
import { ROUNDS, SHOT, SHOTS, filmed } from '../src/render/gimbal.js';
import { data } from './load.js';

const OFF = ['offroad', 'dirttest', 'proving', 'rocktrail', 'river', 'park', 'endlessdunes', 'endlesstrail', 'endlessrockies'], TRUCKS = ['f150_raptor_r', 'ford_bronco_4dr_2022'];
const dirt = { raw: [[0, 0], [600, 0], [600, 400], [0, 400]], opts: { surf: 'dirt' } }, newSim = (save = {}, over = {}) => createSim({ save, ...data, ...over });

test('only trucks and SUVs drive on dirt, and every car on the road', () => {
  const sim = newSim();
  for (const car of Object.keys(CARS)) for (const track of Object.keys(TRACKS)) assert.equal(sim.garage.allowed(track, car) === 'yes', !OFF.includes(track) || TRUCKS.includes(car), `${car} on ${track}`);
  assert.deepEqual(Object.keys(TRACKS).filter(t => isDirt(t)).sort(), [...OFF].sort());
  assert.throws(() => { sim.start({ car: 'ford_mustang_gtd_2025', track: 'offroad', mode: 'ta' }); if (sim.state?.track !== 'offroad') throw new Error('refused'); });
});

test('the park says who may drive it before its file is loaded', () => {
  const { park, ...real } = data.tracks.real, sim = newSim({}, { tracks: { ...data.tracks, real } });
  assert.ok(park && !sim.TRACK_DEFS);
  assert.deepEqual(['mustang', ...TRUCKS].map(c => sim.garage.allowed('park', c)), ['low', 'yes', 'yes']);
});

test('opponents off-road are trucks and SUVs too', () => {
  const sim = newSim({ gm: { botCars: 'mixed', bots: 7 } });
  sim.start({ car: TRUCKS[0], track: 'offroad', mode: 'race' });
  assert.equal(sim.state.bots.length, 7);
  assert.ok(sim.state.bots.every(b => TRUCKS.includes(b.car.id)), sim.state.bots.map(b => b.car.id).join());
});

test('every track is on one side, under at least one race type', () => {
  for (const t of Object.keys(TRACKS)) {
    const side = sideOf(t), types = Object.keys(TYPES[side]).filter(x => listedFor(t, x, side));
    assert.ok(types.length, t);
    for (const x of Object.keys(TYPES[side === 'on' ? 'off' : 'on'])) assert.ok(!listedFor(t, x, side === 'on' ? 'off' : 'on'));
    assert.equal(types.includes('trail'), ['rocktrail', 'river', 'park'].includes(t));
    const next = trackAfter(t, modesFor(t)[0]);
    if (next) assert.equal(sideOf(next), side, `${t} then ${next}`);
  }
  assert.equal(listedFor('gone', 'drift', 'on'), false);
  assert.equal(typeName({ track: 'park', mode: 'ta' }), 'Trails');
  assert.equal(typeName({ track: 'offroad', mode: 'ta' }), 'Time attack');
});

test('another race type stays on its side', () => {
  const now = { car: TRUCKS[1], track: 'park', mode: 'ta' };
  assert.deepEqual(withType(now, 'race', ['suzuka', 'fair']), { ...now, track: 'offroad', mode: 'race' });
  assert.equal(sideOf(withType(now, 'ta', ['suzuka']).track), 'off');
  assert.deepEqual(withType({ ...now, track: 'offroad', mode: 'race' }, 'trail', ['suzuka', 'river']), { ...now, track: 'river' });
});

test('each side comes back with what was picked there last', () => {
  const sim = newSim(), road = { car: 'porsche_911_gt3rs_992_2023', track: 'suzuka', mode: 'race' };
  assert.deepEqual(pickOf(sim, road, 'on'), road);
  assert.deepEqual(pickOf(sim, road, 'off'), { car: 'ford_bronco_4dr_2022', track: 'park', mode: 'ta' });
  remember(sim, road);
  const truck = { car: 'f150_raptor_r', track: 'offroad', mode: 'race' };
  assert.deepEqual(pickOf(sim, truck, 'on'), road);
  remember(sim, truck);
  assert.deepEqual(pickOf(sim, road, 'off'), truck);
  sim.save.sides = { on: { car: 'gone', track: 'offroad', mode: 'x' }, off: { car: 'mustang', track: 'gone', mode: 3 } };
  assert.deepEqual(pickOf(sim, truck, 'on'), { car: 'f150_raptor_r', track: 'fair', mode: 'drift' }, 'trucks may drive on the road');
  assert.deepEqual(pickOf(sim, road, 'off'), { car: 'ford_bronco_4dr_2022', track: 'park', mode: 'ta' });
  assert.deepEqual(cleanSave({ sides: { on: { car: 3, track: 'fair' }, off: 7 } }), { sides: { on: { track: 'fair' } } });
});

test('a car that may not stay goes back on the road', () => {
  const sim = newSim();
  remember(sim, { car: 'mustang', track: 'depot', mode: 'tandem' });
  assert.deepEqual(placeFor(sim, { car: TRUCKS[0], track: 'offroad', mode: 'race' }, 'ford_gt_2017'), { track: 'depot', mode: 'tandem' });
});

test('own dirt tracks are for trucks and SUVs as well', () => {
  const own = { mine: dirt }, sim = newSim({ custom: own });
  assert.equal(sideOf('mine', own), 'off');
  assert.ok(sim.tracks.good.mine);
  assert.deepEqual(['mustang', ...TRUCKS].map(c => sim.garage.allowed('mine', c)), ['trucks', 'yes', 'yes']);
  assert.equal(listedFor('mine', 'race', 'off', own), true);
});

test('an address or an old save never puts a road car on dirt', () => {
  assert.equal(choose('?track=offroad&car=ford_mustang_gtd_2025', {}).car, 'ford_bronco_4dr_2022');
  assert.equal(choose('?track=proving', { car: 'ford_bronco_4dr_2022' }).car, 'ford_bronco_4dr_2022');
  const old = choose('', { car: 'ford_mustang_gtd_2025', track: 'offroad', gm: { mode: 'race' } });
  assert.deepEqual([old.car, old.track, old.mode], ['ford_mustang_gtd_2025', 'fair', 'race']);
  const suv = { own1: { kind: 'suv', base: { offroad: 0.8 } } };
  assert.equal(choose('?track=offroad&car=own1', {}, suv).car, 'own1');
  assert.equal(choose('?track=park&car=own1', {}, suv).car, 'ford_bronco_4dr_2022');
});

test('the shots behind the start screen keep the car in the free part of the screen, from above the ground', () => {
  const pose = { x: 100, y: -40, z: 5, a: 0.7 }, size = { len: 48, h: 14 };
  for (const [w, h, box] of [[1280, 720, { left: 22, top: 60, width: 1236, height: 380 }], [393, 852, { left: 12, top: 60, width: 369, height: 360 }]]) for (const shot of [...ROUNDS, ...SHOTS]) {
    let last;
    for (let k = 0; k <= 80; k++) {
      const v = filmed(shot, k / 80, pose, size, box, { width: w, height: h });
      assert.ok(v.eye[1] > pose.z + 4 && v.fov >= 12 && v.fov < 100, `${v.fov}`);
      assert.ok(Math.hypot(v.eye[0] - pose.x, v.eye[2] - pose.y) > size.len * 0.62, 'outside the car');
      if (last) assert.ok(Math.hypot(...v.eye.map((e, i) => e - last[i])) < 1.4, 'smooth');
      last = v.eye;
    }
  }
});

test('the shots behind the start screen move enough to be seen on a phone, and calmly', () => {
  const pose = { x: 0, y: 0, z: 0, a: 0 }, size = { len: 52, h: 14 }, screen = { width: 393, height: 852 }, box = { left: 12, top: 60, width: 369, height: 360 };
  const turn = (shot, k) => { const { eye } = filmed(shot, k, pose, size, box, screen); return Math.atan2(eye[2], eye[0]) * 180 / Math.PI; };
  for (const shot of ROUNDS) for (let t = 0.5; t < SHOT - 1; t++) {
    const second = Math.abs(((turn(shot, (t + 1) / SHOT) - turn(shot, t / SHOT)) % 360 + 540) % 360 - 180);
    assert.ok(second > 6 && second < 12, `${second} degrees in a second`);
  }
});
