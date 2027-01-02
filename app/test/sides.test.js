// On-road and off-road: which cars, tracks and game types belong where, what each side remembers, and the slow shots before a run.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CARS, MOVED, PAIRS, TRACKS, cardFor, choose, isDirt, modesFor, oneCard } from '../src/core/choose.js';
import { TYPES, carFits, drifter, listedFor, newHome, newPlaces, newTypes, opening, pickOf, placeFor, remember, sideOf, suited, tidy, trackAfter, typeName, typeOf, withTrack, withType } from '../src/core/sides.js';
import { cleanSave } from '../src/core/clean-save.js';
import { PLACES } from '../src/physics/park-door.js';
import { createSim } from '../src/physics/sim.js';
import { ROUNDS, SHOT, SHOTS, filmed } from '../src/render/gimbal.js';
import { data } from './load.js';

const OFF = ['offroad', 'dirttest', 'proving', 'park', 'endlessdunes', 'endlesstrail', 'endlessrockies'], TRUCKS = ['f150_raptor_r', 'ford_bronco_4dr_2022'];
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

test('opponents on the road are road cars', () => {
  const sim = newSim({ gm: { botCars: 'mixed', bots: 7 } });
  for (let i = 0; i < 6; i++) { sim.start({ car: 'mustang', track: 'depot', mode: 'race' }); assert.ok(sim.state.bots.every(b => !TRUCKS.includes(b.car.id)), sim.state.bots.map(b => b.car.id).join()); }
});

test('each half has its few game types, and every track is in at least one of them', () => {
  assert.deepEqual(Object.values(TYPES.on), ['Drift', 'Race', 'Time trial', 'Cruise', 'Practice']);
  assert.deepEqual(Object.values(TYPES.off), ['Race', 'Free roam', 'Practice']);
  const list = (type, side) => Object.keys(TRACKS).filter(t => listedFor(t, type, side));
  assert.deepEqual(list('race', 'off'), ['offroad']);
  assert.deepEqual(list('roam', 'off').sort(), ['endlessdunes', 'endlessrockies', 'endlesstrail', 'park']);
  assert.deepEqual(list('practice', 'off').sort(), ['dirttest', 'offroad', 'proving']);
  assert.ok(list('race', 'on').includes('drag') && !list('ta', 'on').includes('drag') && !list('drift', 'on').includes('skid') && !list('practice', 'on').includes('haruna'));
  assert.ok(['skid', 'ddc', 'suzuka'].every(t => list('practice', 'on').includes(t)));
  for (const t of Object.keys(TRACKS)) {
    const side = sideOf(t), types = Object.keys(TYPES[side]).filter(x => listedFor(t, x, side));
    assert.ok(types.length, t);
    for (const x of Object.keys(TYPES[side === 'on' ? 'off' : 'on'])) assert.ok(!listedFor(t, x, side === 'on' ? 'off' : 'on'));
    for (const type of types) { // whatever is picked on it, the choice stays there and can be driven
      const now = withType({ car: 'x', track: t, mode: modesFor(t)[0] }, type), next = trackAfter(now);
      assert.deepEqual([now.track, typeOf(now)], [t, type]);
      assert.ok(modesFor(t).includes(now.mode), `${t} ${type}: ${now.mode}`);
      assert.deepEqual(tidy(now), now);
      if (next) assert.ok(listedFor(next, type, side), `${t} then ${next}`);
    }
  }
  assert.equal(listedFor('gone', 'drift', 'on'), false);
  assert.deepEqual([{ track: 'park', mode: 'ta' }, { track: 'offroad', mode: 'ta' }, { track: 'drag', mode: 'drag' }, { track: 'depot', mode: 'tandem' }, { track: 'depot', mode: 'ta', practice: true }].map(c => typeName(c)), ['Free roam', 'Against the clock', 'Drag race', 'Tandem drift', 'Practice']);
});

test('another game type stays on its side, and keeps the track if it can', () => {
  const now = { car: TRUCKS[1], track: 'park', mode: 'ta', practice: false };
  assert.deepEqual(withType(now, 'race', ['suzuka', 'depot']), { ...now, track: 'offroad', mode: 'race' });
  assert.deepEqual(withType(now, 'practice', ['suzuka']), { ...now, track: 'dirttest', practice: true });
  assert.deepEqual(withType({ ...now, track: 'offroad', mode: 'race' }, 'roam', ['suzuka', 'endlesstrail']), { ...now, track: 'endlesstrail' });
  const road = { car: 'mustang', track: 'skid', mode: 'drift', practice: true };
  assert.deepEqual(withType(road, 'race', ['gone', 'fair', 'drag', 'spa', 'depot']), { ...road, track: 'spa', mode: 'race', practice: false });
  assert.deepEqual(withType({ ...road, track: 'drag', mode: 'drag', practice: false }, 'drift', ['drag', 'depot']), { ...road, track: 'depot', practice: false });
  assert.equal(withType({ ...road, track: 'depot', mode: 'tandem', practice: false }, 'practice').mode, 'drift');
});

test('the nine racing circuits are drifted in Practice only', () => {
  const nine = ['suzuka', 'spa', 'nurb', 'brands', 'zandvoort', 'rbring', 'tsukuba', 'laguna', 'roadatlanta'];
  for (const track of nine) {
    assert.deepEqual(['drift', 'race', 'ta', 'practice'].map(t => listedFor(track, t, 'on')), [false, true, true, true], track);
    assert.ok(!modesFor(track).includes('tandem'));
    assert.deepEqual(tidy({ track, mode: 'drift', practice: true }), { track, mode: 'drift', practice: true });
    for (const mode of ['drift', 'tandem']) assert.deepEqual(opening('', { car: 'mustang', track, gm: { mode: 'drift', tandem: mode === 'tandem' } }, {}).practice, true, `${track}: a save that drifts there goes on in Practice`);
    assert.equal(choose(`?track=${track}&mode=drift`, {}).mode, 'drift', 'an address may still ask for it');
  }
  for (const track of ['mcentral', 'mctoday', 'burnyard']) assert.deepEqual(['drift', 'race', 'ta'].map(t => listedFor(track, t, 'on')), [true, false, true], track);
});

test('a track or car that is gone is replaced', () => {
  for (const track of ['fair', 'ridge', 'motorlandsp']) assert.deepEqual([opening('', { car: 'cartoon_sports_car_orig', track, gm: { mode: 'drift' } }, {})].map(o => [o.car, o.track, o.mode]), [['mustang', 'motorland', 'drift']]);
  const sim = newSim({ sides: { on: { car: 'cartoon_sports_car_orig', track: 'fair', mode: 'race' } }, recentT: ['ridge', 'spa'] });
  assert.deepEqual(pickOf(sim, { car: TRUCKS[0], track: 'offroad', mode: 'race' }, 'on'), { car: 'mustang', track: 'spa', mode: 'race', practice: false });
});

test('River Crossing and Sandstone Trail are places of the off-road park now', () => {
  const after = (search, save) => { const s = structuredClone(save); newPlaces(search, s); return s; }, off = { car: TRUCKS[0], mode: 'ta', practice: false };
  assert.deepEqual(after('', { track: 'river', sides: { off: { ...off, track: 'river' } } }), { track: 'park', parkStart: 'river', sides: { off: { ...off, track: 'park' } } });
  assert.deepEqual(after('', { track: 'depot', parkStart: 'gate', sides: { off: { ...off, track: 'rocktrail' } } }), { track: 'depot', parkStart: 'sandstone', sides: { off: { ...off, track: 'park' } } });
  assert.deepEqual(after('?track=rocktrail', { track: 'park', parkStart: 'river' }), { track: 'park', parkStart: 'sandstone' }, 'an old address');
  for (const save of [{ track: 'park', parkStart: 'gate' }, { track: 'depot' }]) assert.deepEqual(after('?fps', save), save);
  newPlaces('?track=river', undefined);
  assert.equal(choose('?track=river', {}).track, 'park');
  const known = PLACES.map(p => p.id); for (const place of Object.values(MOVED)) assert.ok(known.includes(place));
});

test('two courses at one place share a card', () => {
  assert.deepEqual([cardFor('mctoday'), cardFor('irohaup'), cardFor('spa')], ['mcentral', 'irohadown', 'spa']);
  for (const [id, { of }] of Object.entries(PAIRS)) for (const t of Object.keys(of)) if (!/^(usair|grange)pad/.test(t)) for (const type of Object.keys(TYPES.on)) assert.equal(listedFor(t, type, 'on'), listedFor(id, type, 'on'), `${t} ${type}: the switch must not change the game type`); // the skid pad has no races, and is not on the switch then
  const seen = new Set();
  for (let t = 'depot', i = 0; i < 40; i++) { t = trackAfter({ track: t, mode: 'drift' }); assert.equal(cardFor(t), t); seen.add(t); }
  assert.equal(trackAfter({ track: 'mctoday', mode: 'drift' }), trackAfter({ track: 'mcentral', mode: 'drift' }));
  assert.ok(seen.has('mcentral') && seen.has('irohadown') && seen.size > 8);
  const all = ['depot', 'mcentral', 'mctoday', 'irohadown', 'irohaup'];
  assert.deepEqual(oneCard(all), ['depot', 'mcentral', 'irohadown']);
  assert.deepEqual(oneCard(all, ['mctoday', 'irohadown']), ['depot', 'mctoday', 'irohadown'], 'the one that is picked or was driven last');
  assert.deepEqual(oneCard(all, ['spa', 'irohaup', 'mcentral', 'mctoday']), ['depot', 'mcentral', 'irohaup']);
  assert.deepEqual(oneCard(['depot', 'irohaup']), ['depot', 'irohaup'], 'or found by the search');
});

test('another track keeps the game type and what was picked in it', () => {
  const race = { car: 'mustang', track: 'depot', mode: 'race', practice: false };
  assert.deepEqual(withTrack(race, 'drag'), { ...race, track: 'drag', mode: 'drag' });
  assert.deepEqual(withTrack({ ...race, track: 'drag', mode: 'drag' }, 'spa'), { ...race, track: 'spa' });
  assert.deepEqual(withTrack({ ...race, mode: 'tandem' }, 'spa').mode, 'drift', 'no lead car there');
  assert.deepEqual(withTrack({ ...race, mode: 'ta', practice: true }, 'suzuka'), { ...race, track: 'suzuka', mode: 'ta', practice: true });
});

test('practice has no clock and no last lap', () => {
  const sim = newSim({ opts: { time: 90 }, gm: { taLaps: 3 } });
  sim.start({ car: 'mustang', track: 'depot', mode: 'drift', practice: true });
  assert.deepEqual([sim.state.unl, sim.state.secs, sim.save.opts.time], [true, 0, 90]);
  sim.start({ car: 'mustang', track: 'depot', mode: 'ta', practice: true });
  assert.equal(sim.state.laps, 0);
  sim.start({ car: 'mustang', track: 'depot', mode: 'ta' });
  assert.equal(sim.state.laps, 3);
});

test('cars: trucks off-road, all others on the road', () => {
  const { garage } = newSim();
  for (const car of Object.keys(CARS)) assert.deepEqual([carFits(garage, car, 'on'), carFits(garage, car, 'off')], [!TRUCKS.includes(car), TRUCKS.includes(car)], car);
});

test('each side comes back with what was picked there last', () => {
  const sim = newSim(), road = { car: 'porsche_911_gt3rs_992_2023', track: 'suzuka', mode: 'race', practice: false }, first = { car: 'ford_bronco_4dr_2022', track: 'park', mode: 'ta', practice: false };
  assert.deepEqual(pickOf(sim, road, 'on'), road);
  assert.deepEqual(pickOf(sim, road, 'off'), first);
  remember(sim, road);
  const truck = { car: 'f150_raptor_r', track: 'offroad', mode: 'race', practice: false };
  assert.deepEqual(pickOf(sim, truck, 'on'), road);
  remember(sim, truck);
  assert.deepEqual(pickOf(sim, road, 'off'), truck);
  sim.save.sides = { on: { car: 'gone', track: 'offroad', mode: 'x' }, off: { car: 'mustang', track: 'gone', mode: 3 } };
  assert.deepEqual(pickOf(sim, truck, 'on'), { car: 'mustang', track: 'motorland', mode: 'drift', practice: false }, 'no truck on the road');
  assert.deepEqual(pickOf(sim, road, 'off'), first);
  sim.save.sides = { off: { car: 'f150_raptor_r', track: 'offroad', mode: 'drift' } }; // from before 6.7
  assert.deepEqual(pickOf(sim, road, 'off'), { car: 'f150_raptor_r', track: 'offroad', mode: 'drift', practice: true });
  assert.deepEqual(cleanSave({ sides: { on: { car: 3, track: 'depot', practice: 'x' }, off: 7 }, gm: { practice: 1 } }), { sides: { on: { track: 'depot' } }, gm: {} });
});

test('a save from before 6.7 opens with a car, a track and a game type of one side', () => {
  const at = save => { const s = structuredClone(save); newTypes(s); const { car, track, mode, practice } = opening('', s, {}); return [car, track, mode, practice, s.opts?.time, s.gm?.taLaps]; };
  assert.deepEqual(at({ car: 'mustang', track: 'depot', gm: { mode: 'drift' }, opts: { time: 0, timePrev: 180 } }), ['mustang', 'depot', 'drift', true, 180, undefined]);
  assert.deepEqual(at({ car: 'mustang', track: 'suzuka', gm: { mode: 'ta', taLaps: 0 }, opts: { time: 90 } }), ['mustang', 'suzuka', 'ta', true, 90, 3]);
  assert.deepEqual(at({ car: 'mustang', track: 'suzuka', gm: { mode: 'ta', taLaps: 5 }, opts: { time: 60 } }), ['mustang', 'suzuka', 'ta', false, 60, 5]);
  assert.deepEqual(at({ car: 'f150_raptor_r', track: 'spa', gm: { mode: 'race' }, recentC: ['f150_raptor_r', 'ford_gt_2017'] }).slice(0, 4), ['ford_gt_2017', 'spa', 'race', false]);
  assert.deepEqual(at({ car: 'f150_raptor_r', track: 'proving', gm: { mode: 'ta' } }).slice(0, 4), ['f150_raptor_r', 'proving', 'ta', true]);
  assert.deepEqual(at({ car: 'mustang', track: 'depot', gm: { mode: 'drift', tandem: true } }).slice(0, 4), ['mustang', 'depot', 'tandem', false]);
  assert.deepEqual(at({}).slice(0, 4), ['mustang', 'motorland', 'drift', false]);
  const { car, practice } = opening('?car=f150_raptor_r&track=fair', {}, {});
  assert.deepEqual([car, practice], ['f150_raptor_r', false], 'an address may still ask for a truck on the road');
});

test('whoever drifts finds MotorLand picked, once', () => {
  const after = save => { const s = structuredClone(save); newHome(s); return [s.track, s.sides?.on?.track, s.home]; };
  assert.deepEqual(after({ track: 'depot', gm: { mode: 'drift' }, sides: { on: { track: 'depot', mode: 'drift' } } }), ['motorland', 'motorland', 'motorland']);
  assert.deepEqual(after({ track: 'lydden', gm: { mode: 'drift', tandem: true } }), ['motorland', undefined, 'motorland']);
  assert.deepEqual(after({ track: 'park', gm: { mode: 'ta' }, sides: { on: { track: 'depot', mode: 'tandem' } } }), ['park', 'motorland', 'motorland'], 'also on the half that is not open now');
  for (const [track, mode, practice] of [['suzuka', 'race'], ['skid', 'drift'], ['depot', 'drift', true], ['dirttest', 'drift'], ['mine', 'drift']]) assert.equal(after({ track, gm: { mode, practice }, custom: { mine: dirt } })[0], track, track);
  assert.deepEqual(after({ track: 'depot', gm: { mode: 'drift' }, home: 'motorland' }), ['depot', undefined, 'motorland'], 'only once');
  assert.deepEqual(after({ track: 'mine', gm: { mode: 'drift' }, custom: { mine: { name: 'Mine' } } }), ['mine', undefined, 'motorland'], 'whoever drives a track of their own stays there');
  assert.deepEqual(after({}), [undefined, undefined, 'motorland']);
  assert.equal(withType({ car: 'mustang', track: 'woodward', mode: 'ta' }, 'drift').track, 'motorland');
});

test('a car that may not stay goes back on the road', () => {
  const sim = newSim();
  remember(sim, { car: 'mustang', track: 'depot', mode: 'tandem' });
  assert.deepEqual(placeFor(sim, { car: TRUCKS[0], track: 'offroad', mode: 'race' }, 'ford_gt_2017'), { track: 'depot', mode: 'tandem', practice: false });
});

test('the F1 car does not drift, and has every other game type', () => {
  const f1 = 'redbull_rb22_2026', sim = newSim({ recentC: [f1, 'f150_raptor_r', 'ford_gt_2017'] }), { garage } = sim;
  assert.deepEqual(Object.keys(CARS).filter(c => !garage.drifts(c)), [f1]);
  const now = (track, mode, practice = false) => ({ car: f1, track, mode, practice });
  for (const mode of ['drift', 'tandem']) assert.deepEqual(suited(garage, now('depot', mode)), now('depot', 'ta'), mode);
  for (const track of ['suzuka', 'skid']) assert.deepEqual(suited(garage, now(track, 'drift', true)), now(track, 'ta', true), 'Practice goes on with grip');
  for (const c of [now('spa', 'race'), now('depot', 'ta'), now('drag', 'drag'), now('woodward', 'ta', true), { ...now('depot', 'tandem'), car: 'mustang' }]) assert.equal(suited(garage, c), c);
  assert.equal(drifter(sim), 'ford_gt_2017', 'who picks Drift with it gets the last road car that drifts');
  assert.equal(drifter(newSim()), 'mustang');
  assert.deepEqual(pickOf(sim, now('depot', 'tandem'), 'on'), now('depot', 'ta'));
  sim.save.sides = { on: now('motorland', 'drift') }; // from before it was so
  const truck = { car: TRUCKS[0], track: 'offroad', mode: 'race', practice: false };
  assert.deepEqual(pickOf(sim, truck, 'on'), now('motorland', 'ta'));
  sim.save.sides = { on: { ...now('motorland', 'drift'), car: 'mustang' } };
  assert.deepEqual(placeFor(sim, truck, f1), { track: 'motorland', mode: 'ta', practice: false });
  for (const gm of [{ mode: 'drift' }, { mode: 'drift', tandem: true }]) assert.deepEqual([opening('', { car: f1, track: 'depot', gm }, {})].map(o => [o.car, o.track, o.mode, o.practice]), [[f1, 'depot', 'ta', false]]);
  for (const mode of ['drift', 'tandem']) assert.equal(choose(`?car=${f1}&track=depot&mode=${mode}`, {}).mode, 'ta', 'nor by its address');
  for (const track of Object.keys(TRACKS)) assert.ok(isDirt(track) || choose(`?car=${f1}&track=${track}`, {}).mode, track);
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
  assert.deepEqual([old.car, old.track, old.mode], ['ford_mustang_gtd_2025', 'motorland', 'race']);
  const suv = { own1: { kind: 'suv', base: { offroad: 0.8 } } };
  assert.equal(choose('?track=offroad&car=own1', {}, suv).car, 'own1');
  assert.equal(choose('?track=park&car=own1', {}, suv).car, 'ford_bronco_4dr_2022');
});

test('the slow shots before a run keep the car in the free part of the screen, from above the ground', () => {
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

test('those shots move enough to be seen on a phone, and calmly', () => {
  const pose = { x: 0, y: 0, z: 0, a: 0 }, size = { len: 52, h: 14 }, screen = { width: 393, height: 852 }, box = { left: 12, top: 60, width: 369, height: 360 };
  const turn = (shot, k) => { const { eye } = filmed(shot, k, pose, size, box, screen); return Math.atan2(eye[2], eye[0]) * 180 / Math.PI; };
  for (const shot of ROUNDS) for (let t = 0.5; t < SHOT - 1; t++) {
    const second = Math.abs(((turn(shot, (t + 1) / SHOT) - turn(shot, t / SHOT)) % 360 + 540) % 360 - 180);
    assert.ok(second > 6 && second < 12, `${second} degrees in a second`);
  }
});
