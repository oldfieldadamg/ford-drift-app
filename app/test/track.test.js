// Choosing a track, its weather, the camera on hills, and objects that are knocked over.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Matrix4, Vector3 } from 'three';
import { isEndless } from '../src/physics/endless-door.js';
import { data } from './load.js';
import { createSim } from '../src/physics/sim.js';
import { TRACKS, choose, filesFor, namesRun, withMode } from '../src/core/choose.js';
import { CAMERAS, moveCamera } from '../src/render/camera.js';
import { placeObject } from '../src/world/objects.js';
import { THEMES } from '../src/world/themes.js';
import { lampPower, skyFor } from '../src/world/weather.js';

const close = (a, b, by = 1e-6) => a.forEach((v, i) => assert.ok(Math.abs(v - b[i]) <= by, `${a} is not ${b}`));

test('the page address picks the track, and nonsense falls back', () => {
  const day = { sky: 'clear', tod: 'day' };
  assert.deepEqual(choose('', undefined), { car: 'mustang', track: 'fair', mode: 'drift', weather: day });
  assert.deepEqual(choose('?track=nope&mode=fly&sky=lava&tod=', undefined), { car: 'mustang', track: 'skid', mode: 'drift', weather: day });
  assert.deepEqual(choose('?track=__proto__', { wx: { sky: 'toString' } }), { car: 'mustang', track: 'skid', mode: 'drift', weather: day });
  assert.deepEqual(choose('?track=haruna&mode=ta&sky=rain&tod=night', undefined), { car: 'mustang', track: 'haruna', mode: 'ta', weather: { sky: 'rain', tod: 'night' } });
  assert.equal(choose('?track=drag&mode=ta', undefined).mode, 'drag');
  assert.equal(choose('?track=offroad', undefined).mode, 'ta');
  assert.deepEqual(choose('?tod=dusk', { wx: { sky: 'rain', tod: 'night' } }).weather, { sky: 'rain', tod: 'dusk' });
});

test('without an address, what was driven last comes back', () => {
  const save = { car: 'ford_gt_2017', track: 'depot', gm: { mode: 'drift', tandem: true }, wx: { sky: 'rain', tod: 'dusk' } };
  assert.deepEqual(choose('', save), { car: 'ford_gt_2017', track: 'depot', mode: 'tandem', weather: { sky: 'rain', tod: 'dusk' } });
  assert.deepEqual(choose('?fps', { ...save, track: 'custom:1', car: 'gone', gm: { mode: 'race' } }), { car: 'mustang', track: 'fair', mode: 'race', weather: save.wx });
  assert.equal(namesRun('?fps&sky=rain'), false);
  assert.equal(namesRun('?car=mustang'), true);
});

test('another race type keeps the track if it can, else takes the last one driven', () => {
  const now = { car: 'mustang', track: 'skid', mode: 'drift', weather: {} };
  assert.equal(withMode(now, 'ta').track, 'skid');
  assert.equal(withMode(now, 'race', ['gone', 'motorlandsp', 'spa', 'fair']).track, 'spa');
  assert.equal(withMode(now, 'race').track, 'fair');
  assert.equal(withMode(now, 'drag').track, 'drag');
  assert.equal(withMode({ ...now, track: 'drag' }, 'drift', ['drag', 'depot']).track, 'depot');
});

test('every track in the list has its data files', () => {
  const files = Object.keys(TRACKS).filter(t => !isEndless(t)); // the ground of the others is made while driving
  assert.deepEqual(files.sort(), Object.keys(data.colliders).sort());
  for (const t of files) {
    const { touge, survey } = filesFor(t);
    assert.equal(survey, t in data.tracks.real, t);
    assert.ok(!survey || data.tracks.real[t].survey, t);
    assert.equal(touge, data.tracks.touge.tracks[t]?.dem);
  }
});

test('weather changes the sky and leaves the theme alone', () => {
  const before = JSON.stringify(THEMES);
  const { cover, night, ...fair } = skyFor(THEMES.fair, { sky: 'clear', tod: 'day' });
  assert.deepEqual(fair, THEMES.fair);
  assert.equal(night, 0, 'no stars by day');
  assert.ok(cover < skyFor(THEMES.fair, { sky: 'rain', tod: 'day' }).cover, 'more clouds when it rains');
  for (const theme of Object.values(THEMES)) for (const tod of ['day', 'golden', 'dusk', 'night']) for (const sky of ['clear', 'overcast', 'rain']) {
    const s = skyFor(theme, { sky, tod });
    assert.ok([...s.skyTop, ...s.skyHor, ...s.fog, ...s.sunCol, ...s.ambSky, ...s.ambGnd, s.fogDen].every(v => v >= 0 && v < 3));
  }
  assert.equal(JSON.stringify(THEMES), before);
  assert.deepEqual([lampPower({ sky: 'clear', tod: 'day' }), lampPower({ sky: 'rain', tod: 'day' }), lampPower({ sky: 'clear', tod: 'night' })], [0, 0.45, 1]);
});

test('the camera comes closer when a hill or a wall hides the car, and never goes underground', () => {
  const car = { x: 0, y: 0, a: 0, z: 0, gh: 0, vx: 0, vy: 0, sp: 0, len: 52, maxSpeed: 800 };
  const settle = hills => { const cam = { yaw: 0, shake: 0 }; let v; for (let i = 0; i < 200; i++) v = moveCamera(cam, car, { camera: CAMERAS[0], hills }, 1 / 60); return v.eye; };
  close(settle(null), [-142, 106, 0]);
  close(settle({ height: () => 0, wall: () => false }), [-142, 106, 0], 1e-3);
  assert.ok(settle({ height: () => 0, wall: x => x < -80 })[0] > -90);
  const slope = x => Math.max(0, -x * 3), eye = settle({ height: slope, wall: () => false });
  assert.ok(eye[0] > -50 && eye[1] >= slope(eye[0]) + 30 - 1e-6);
});

test('a sign falls over its own edge and a cone lies on the ground', () => {
  const m = new Matrix4(), at = (x, y, z) => new Vector3(x, y, z).applyMatrix4(m).toArray();
  placeObject(m, { x: 100, y: 50, D: { shape: 'b' }, yb: 0 }, 7);
  close(at(0, 10, 0), [100, 17, 50]);
  placeObject(m, { x: 100, y: 50, D: { shape: 'b' }, yb: 0, tilt: Math.PI / 2, dir: 0, piv: 2 }, 7);
  close(at(2, 0, 0), [102, 7, 50]); // the edge stays put
  close(at(2, 10, 0), [112, 7, 50]); // the top lands ahead of it
  placeObject(m, { x: 0, y: 0, tilt: Math.PI / 2, dir: Math.PI / 2 }, 0);
  close(at(0, 10, 0), [0, 3.6, 10]);
});

test('without drift zones their flags are not there to hit either', () => {
  const flags = zones => { const sim = createSim({ ...data, save: { opts: { zones } } }); sim.start({ car: 'mustang', track: 'fair', mode: 'drift' }); return sim.state.props.filter(p => p.t === 'cap' && p.D?.t0 === 2.5).length; };
  assert.ok(flags(true) > 0);
  assert.equal(flags(false), 0);
});
