// The drivers of tools/drive-all.mjs and what they watch for. Every run is repeatable: same names, same seed, same drive.
import { PARAM_DEFS } from '../src/physics/car-data.js';
import { createSim } from '../src/physics/sim.js';
import { v39Ok } from '../src/modes/tandem.js';
import { CRAWLERS } from '../src/physics/crawler.js';
import { trackCum, trackQuery } from '../src/physics/track.js';
import { jumpG, terrainAt } from '../src/physics/terrain.js';
import { BRAKE } from '../src/physics/braking-zones.js';
import { V4PU } from '../src/physics/drivetrain.js';
import { latLimit } from '../src/physics/grip.js';
import { createDrifter } from './drifter.js';
import { buildOwn } from '../src/world/solid.js';
import { data, live, seeded } from './load.js';
import { SETUP_KEYS } from '../src/physics/chassis.js';
import { MADE_UP } from '../src/physics/parts.js';

export const DT = 1 / 120;
export const DRIVES = ['lap', 'race', 'slide', 'tandem', 'thumb', 'wild', 'strip', 'odd'];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const CARS = ['mustang', ...Object.keys(data.cars)], DRAWN = Object.fromEntries(Object.entries(live.tracks.tracks).map(([id, t]) => [id, t.spec])); // DRAWN: from the Track Builder
const files = { ...data, colliders: { ...data.colliders, ...Object.fromEntries(Object.entries(DRAWN).map(([id, spec]) => [id, buildOwn(id, spec).colliders])) } };
const ENDLESS = ['endlessdunes', 'endlesstrail', 'endlessrockies'], TRACKS = [...Object.keys(files.colliders).filter(t => t !== 'fair'), ...ENDLESS], OFFROAD = ['offroad', 'dirttest', 'proving', 'park', 'owndirt', ...ENDLESS];

const MODES = { lap: 'ta', race: 'race', slide: 'drift', tandem: 'tandem', strip: 'drag' };
export function listRuns({ drives = DRIVES, only = [] } = {}) {
  const cars = CARS.filter(c => only.includes(c)), tracks = TRACKS.filter(t => only.includes(t)), runs = [];
  const missing = only.filter(n => !cars.includes(n) && !tracks.includes(n));
  if (missing.length) throw new Error(`Unknown: ${missing.join(', ')}. Cars: ${CARS.join(', ')}. Tracks: ${TRACKS.join(', ')}`);
  for (const drive of drives) for (const track of tracks.length ? tracks : TRACKS) for (const car of cars.length ? cars : CARS) {
    if ((drive === 'strip' && track !== 'drag') || (track === 'drag' && !['strip', 'thumb', 'wild', 'odd'].includes(drive)) || (drive === 'tandem' && !v39Ok(track))) continue;
    if (track === 'skid' && ['lap', 'race', 'slide'].includes(drive)) continue; // no way round: only thumb and wild
    if (OFFROAD.includes(track) && !['f150_raptor_r', 'ford_bronco_4dr_2022'].includes(car)) continue; // dirt is for trucks and SUVs only
    if (track === 'park' && !CRAWLERS[car]) continue; // only trucks with a low range
    if (track === 'park' && ['lap', 'race'].includes(drive)) continue; // 2 miles at a truck's pace take longer than a run here; park.test.js drives them
    if (ENDLESS.includes(track) && !(CRAWLERS[car] && ['thumb', 'wild', 'odd'].includes(drive))) continue; // only trucks with a low range, and no driver here knows how to crawl
    for (const mode of MODES[drive] ? [MODES[drive]] : track === 'drag' ? ['drag'] : ['park', ...ENDLESS].includes(track) ? ['ta'] : ['wild', 'odd'].includes(drive) ? ['drift', 'race', 'ta'] : ['drift', 'race']) if (!(track === 'skid' && mode !== 'drift')) runs.push({ drive, car, track, mode });
  }
  return runs;
}

/** Along the middle of the road at about 0.8 g: Drift has no racing line to follow. */
function middle(sim, v) {
  const c = sim.state, T = sim.track, n = T.pts.length, spc = T.len / n;
  if (T.pad) return { steer: Math.sin(c.odo / 300), throttle: 0.6, brake: 0 };
  const { mi } = trackQuery({ SKID: sim.pad }, T, c.x, c.y), at = d => { const i = mi + Math.round(d / spc); return T.open ? Math.min(n - 1, i) : i % n; };
  const p = T.pts[at(45 + v * 0.35)], err = wrap(Math.atan2(p[1] - c.y, p[0] - c.x) - (v > 60 ? Math.atan2(c.vy, c.vx) : c.a));
  let most = 900; for (let d = 0; d < 500; d += 25) most = Math.min(most, Math.sqrt(80 / Math.max(1e-5, Math.abs(T.kap[at(d)])) + 2 * 60 * d));
  return { steer: clamp(err * 2.5 - c.av * 0.15, -1, 1), throttle: v < most ? 0.8 : 0, brake: v > most * 1.1 ? 1 : 0 };
}

/** A careful driver on the racing line: full gas, the brakes where the line says so. */
function careful(sim) {
  const c = sim.state;
  let back = 0, still = 0, off = 0;
  return () => {
    const v = Math.hypot(c.vx, c.vy), a = sim.guide.ahead(60 + v * 0.2);
    if (!a) return middle(sim, v);
    const { line, at, far, zone } = a, start = at[0], { steerRate, maxSpeed, grip } = sim.params;
    let k = 0; while (k < a.count - 1 && far[k] < v * 0.1) k++;
    const j = at[Math.min(1, a.count - 1)], way = Math.atan2(line.y[j] - line.y[start], line.x[j] - line.x[start]), reach = Math.max(120, v * 0.45);
    const beside = (c.y - line.y[start]) * Math.cos(way) - (c.x - line.x[start]) * Math.sin(way), astray = wrap((v > 60 ? Math.atan2(c.vy, c.vx) : c.a) - way);
    const bend = line.kap[at[k]] - 1.8 * astray / reach - clamp(beside, -60, 60) / reach ** 2;
    let brake = false; for (let q = 0; q < a.count && far[q] <= Math.max(12, v * 0.05); q++) brake ||= zone[q] >= BRAKE;
    brake &&= v > 60;
    const share = 35 / 45 - (35 / 45 - 10 / 45) * clamp((v * 0.22 - 20) / 130, 0, 1);
    const full = steerRate * (c.v48off ? 35 / 45 : share) * clamp(v / 200, 0.1, 1) * (1 - 0.45 * clamp(v / maxSpeed, 0, 1)) * Math.max(v, 30), most = latLimit(c.car, sim.params, grip, v * V4PU) / V4PU;
    const steer = clamp(bend * Math.max(v, 30) ** 2 / Math.min(full, most * 1.1), -1, 1);
    // Nose against something: backwards for a moment, with the wheels the other way, as anybody would.
    still = v < 12 && !(c.cd > 0) && back <= 0 && !(c.ro && c.ro.full) ? still + DT : 0;
    if (still > 1) back = 1.5;
    off = c.on ? 0 : off + DT;
    if (off > 5) { off = 0; sim.reset(); }
    if (back > 0) { back -= DT; return { steer: -Math.sign(steer) || 1, throttle: 0, brake: 1 }; }
    return { steer, throttle: brake ? 0 : clamp(1 - (c.slip - 9) / 8, Math.abs(astray) > 1 ? 0.4 : 0, 1), brake: brake ? 1 : 0 };
  };
}

/** Rough thumbs on a phone: late, too much, on or off, and sometimes the wrong thing. */
function thumbs(sim, dice) {
  const aim = careful(sim), hist = [];
  let steer = 0, gas = 1, until = 0, t = 0, odd = null, oddUntil = 0;
  return () => {
    t += DT;
    hist.push(aim());
    const late = hist.length > 20 ? hist.shift() : hist[0]; // a sixth of a second late
    if (t > until) { until = t + 0.08 + dice() * 0.2; steer = Math.abs(late.steer) < 0.12 ? 0 : clamp(late.steer * (1.2 + dice() * 1.6), -1, 1); gas = late.brake ? (dice() < 0.8 ? -1 : 0) : dice() < 0.88 ? 1 : 0; }
    if (t > oddUntil) { odd = dice() < 0.12 ? ['hand', 'both', 'full', 'let go', 'clutch'][Math.floor(dice() * 5)] : null; oddUntil = t + 0.3 + dice(); }
    const out = { steer, throttle: gas > 0 ? 1 : 0, brake: gas < 0 ? 1 : 0, hand: odd === 'hand', clutch: odd === 'clutch', boost: odd === 'full' };
    if (odd === 'both') out.brake = out.throttle = 1;
    if (odd === 'let go') out.steer = out.throttle = out.brake = 0;
    if (odd === 'full') out.steer = Math.sign(out.steer) || 1;
    return out;
  };
}

/** Anything at all, for as long as it likes: a child, a cat, a bag on the keyboard. */
function wild(sim, dice) {
  let until = 0, t = 0, held = {};
  return () => {
    t += DT;
    if (t > until) {
      until = t + (dice() < 0.3 ? 0.02 : dice() < 0.7 ? 0.4 : 3) * (0.3 + dice());
      const how = dice();
      held = { steer: how < 0.3 ? 0 : how < 0.75 ? Math.sign(dice() - 0.5) : dice() * 2 - 1, throttle: dice() < 0.72 ? 1 : dice() < 0.5 ? dice() : 0, brake: dice() < 0.2 ? 1 : 0, hand: dice() < 0.12, boost: dice() < 0.3, clutch: dice() < 0.08 };
      if (dice() < 0.12) Object.assign(held, { throttle: 0, brake: 1, hand: false }); // backwards
      if (dice() < 0.1) sim.shift(dice() < 0.6 ? 1 : -1);
      if (dice() < 0.015) sim.reset();
    }
    return held;
  };
}

function dragging(sim, dice) { // stages, leaves at some moment, keeps the lane roughly
  const c = sim.state, late = 0.05 + dice() * 0.5, red = dice() < 0.15, hot = dice() < 0.3 ? 0 : dice() * 12; let burnt = 0; // s of burnout, far too long at times
  return () => {
    const d = c.dg;
    if (d.phase === 'box') { burnt += 1 / 120; return { steer: 0, throttle: burnt < hot || !hot ? 1 : 0, brake: burnt < hot ? 1 : 0 }; }
    if (d.phase === 'roll') return { steer: 0, throttle: 0, brake: 0 };
    const go = red ? d.clk > d.stageT + 0.3 : d.green != null && d.clk > d.green + late;
    if (sim.manual && d.left != null && c.v4pS.x > 0.93) sim.shift(1);
    return { steer: clamp((d.y0 - c.y) * 0.01 - c.a * 3, -1, 1), throttle: 1, brake: go ? 0 : 1, boost: go && dice() < 0.5 };
  };
}

const finite = (o, keys) => keys.find(k => o[k] != null && !Number.isFinite(o[k]));
const NUMBERS = ['x', 'y', 'a', 'vx', 'vy', 'av', 'z', 'vz', 'gh', 'gp', 'gr', 'bodyZ', 'bodyP', 'bodyR', 'roll', 'pitch', 'heave', 'steer', 'vsteer', 'sp', 'slip', 'score', 'chain', 'mult', 'boost', 't', 'rt', 'spin', 'spinR', 'maxAir', 'bestChain', 'odo', 'wr', 'gear', 'lean', 'maxAngle'];
const BOT = ['x', 'y', 'a', 'vx', 'vy', 'av', 'dist', 'spin', 'steer', 'v', 's', 'lat', 'beta'];

export const seedOf = (run, seed = 1) => { let h = seed * 7919; for (const ch of Object.values(run).join(' ')) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0; return h; };

/** Settings and weather for a run: mostly as they come, sometimes something else. */
export function setupOf(run, seed = 1) {
  const dice = seeded(seedOf(run, seed)), pick = (...l) => l[Math.floor(dice() * l.length)], odd = ['wild', 'thumb', 'odd'].includes(run.drive);
  const opts = { time: run.drive === 'slide' && dice() < 0.5 ? 60 : 0 };
  if (odd) Object.assign(opts, { gears: pick('auto', 'auto', 'manual'), roll: pick('on', 'on', 'more', 'off'), csHelp: pick(0.9, 0.9, 0, 0.3, 1), tyreSim: dice() < 0.3, sss: dice() < 0.8, dirtGrip: pick(1, 1, 0.7, 1.5) });
  if (run.drive === 'odd') Object.assign(opts, { tyreModel: pick('sim', 'new', 'classic'), acc: pick('auto', 'all', 'arcade'), airG: pick(1, 0.4, 2.5), jLand: pick(1, 0.3, 2.5), wfeel: pick(1, 1.3, 1.8), roll: 'more' });
  if (run.drive === 'strip') opts.gears = pick('auto', 'manual');
  const up = odd ? Object.fromEntries(['engine', 'tires', 'susp', 'steer', 'turbo', 'kit'].map(k => [k, Math.floor(dice() * 4)])) : {};
  return { dice, save: { custom: structuredClone(DRAWN), opts, up, wx: { sky: pick('clear', 'clear', 'cloudy', 'rain'), tod: pick('day', 'night') }, gm: { taLaps: 1, rLaps: 1, bots: pick(3, 5, 7), diff: pick('easy', 'med', 'hard', 'pro'), grid: pick('front', 'middle', 'back', 'random'), botCars: pick('mine', 'mixed'), dDist: pick('eighth', 'quarter'), dGear: pick('auto', 'manual'), dOpp: pick('none', 'same', 'mustang'), dTree: pick('sport', 'pro') } } };
}

/** Drives one run. Returns { problems: [{ kind, text, t, times }], stats }. onStep(sim, t, input) sees every step. */
export function runOne(run, { seed = 1, long = 1, angle, onStep } = {}) {
  const { dice, save } = setupOf(run, seed), problems = new Map(), stats = { time: 0, resets: 0, off: 0 };
  let t = 0, ended = null, sim;
  const say = (kind, text) => { const p = problems.get(kind); if (p) p.times++; else problems.set(kind, { kind, text, t, times: 1 }); };
  const words = d => { const s = `${d.text}`; if (/NaN|undefined|null|Infinity|\[object/.test(s)) say('bad words', s); };
  const onEvent = (type, d) => {
    if (type === 'error') say('error', (d.error.stack || String(d.error)).split('\n').slice(0, 3).join(' | '));
    if (type === 'toast' || type === 'note') words(d);
    if (type === 'finish') { if (ended) say('ends twice', ''); ended = d; }
    if (type === 'hit' && !Number.isFinite(d.impact)) say('not a number', 'hit');
    if (type === 'mark' && ![d.x0, d.y0, d.x1, d.y1, d.alpha].every(Number.isFinite)) say('not a number', 'tyre mark');
  };
  try {
    sim = createSim({ ...files, anyCar: true, save, random: seeded(seedOf(run, seed) ^ 77), onEvent });
    sim.choose({ car: run.car, track: run.track, mode: run.mode });
    if (run.drive === 'odd') { // every slider at one end or somewhere between, and any wheels driven
      sim.save.driveBy = { [run.car]: ['rwd', 'fwd', 'awd'][Math.floor(dice() * 3)] };
      const here = sim.tuning.sliders().map(x => x.def.k);
      for (const d of PARAM_DEFS) if (here.includes(d.k) || MADE_UP.includes(d.k)) { /* those are gone, but keep the dice in step */ const how = dice(); sim.tuning.set(d.k, how < 0.35 ? d.min : how < 0.7 ? d.max : d.min + dice() * (d.max - d.min)); }
      const set = seeded(seedOf(run, seed) ^ 4321); // the set-up sliders of road cars have dice of their own, as the aids below
      for (const d of sim.tuning.sliders().map(x => x.def).filter(d => SETUP_KEYS.includes(d.k))) { const how = set(); sim.tuning.set(d.k, how < 0.35 ? d.min : how < 0.7 ? d.max : d.min + set() * (d.max - d.min)); }
      sim.tuning.save('Odd');
    }
    const other = seeded(seedOf(run, seed) ^ 1234); // the driver aids have dice of their own, so that the rest of a drive stays as it was
    if (['wild', 'thumb', 'odd'].includes(run.drive)) for (const a of sim.tuning.aids() || []) if (other() < 0.6) sim.tuning.setAid(a.k, Math.floor(other() * (a.tick ? 2 : 11)));
    sim.start({ car: run.car, track: run.track, mode: run.mode === 'tandem' ? 'drift' : run.mode });
    if (angle || (['wild', 'odd'].includes(run.drive) && seeded(seedOf(run, seed) ^ 99)() < 0.4)) sim.tuning.setAngle(!sim.tuning.angle().on || !!angle); // the switch that makes a drift car of it, or takes the 65 degrees away
  } catch (e) { say('error', `start: ${e.stack.split('\n').slice(0, 3).join(' | ')}`); return { problems: [...problems.values()], stats }; }
  const c = sim.state, T = sim.track, n = T.pts.length, lap = trackCum(T).at(-1);
  if (run.drive === 'lap') c.laps = 1;
  const slider = run.drive === 'slide' || run.drive === 'tandem' ? (T.open ? null : createDrifter(sim)) : null;
  const drive = slider ? () => slider.input(DT) : run.drive === 'lap' || run.drive === 'race' || slider === null && ['slide', 'tandem'].includes(run.drive) ? careful(sim) : run.drive === 'thumb' ? thumbs(sim, dice) : run.drive === 'strip' ? dragging(sim, dice) : wild(sim, dice);
  const most = { lap: 90 + lap / 110, race: 90 + lap / 110, slide: 90, tandem: 90, thumb: 100, wild: 100, strip: 90, odd: 60 }[run.drive] * long;
  let slow = 0, freed = 0, from, x = c.x, y = c.y, score = 0, seen = trackQuery({ SKID: sim.pad }, T, c.x, c.y).mi, went = 0, under = 0, spun = 0, left = null;
  const botStill = c.bots.map(() => 0), botAt = c.bots.map(b => [b.x, b.y]);
  let known = c.resetT; // the last RECOVER up to the step before
  while (t < most && sim.mode === 'play') {
    const resetT = c.resetT, input = freed > 0 ? { steer: 0, throttle: 1, brake: 0 } : drive(), sp = Math.hypot(c.vx, c.vy), before = c.bots.map(b => [b.x, b.y]);
    try { sim.step(DT, input); } catch (e) { say('error', e.stack.split('\n').slice(0, 3).join(' | ')); break; }
    t += DT;
    onStep?.(sim, t, input);
    const bad = finite(c, NUMBERS);
    if (bad) { say('not a number', `${bad} = ${c[bad]}`); break; }
    for (const b of c.bots) { const k = finite(b, BOT); if (k) say('not a number', `opponent ${b.name}: ${k} = ${b[k]}`); }
    const moved = Math.hypot(c.x - x, c.y - y), now = Math.hypot(c.vx, c.vy);
    const again = c.resetT !== known; known = c.resetT; // the player pressed RECOVER: a tandem car then lines up with them again (partner.js)
    if (c.resetT !== resetT) stats.recovered = (stats.recovered || 0) + 1;
    else if (moved > Math.max(sp, now) * DT + 14) say('jumps sideways', `${moved.toFixed(0)} units in one step at ${(now * 0.22).toFixed(0)} mph`);
    [x, y] = [c.x, c.y];
    if (now * 0.22 > 330 || now > sim.params.maxSpeed * 1.6 + 60) say('too fast', `${(now * 0.22).toFixed(0)} mph, top speed ${(sim.params.maxSpeed * 0.22).toFixed(0)}`);
    spun = Math.abs(c.av) > 20 ? spun + DT : 0; // a corner that hits a wall at 200 mph gives 30 rad/s for a moment: 120 mph lost, a metre beside the middle of the car
    if (spun > 0.1) say('spins like a top', `${c.av.toFixed(1)} rad/s`);
    if (x < 30 || y < 30 || x > T.ww - 30 || y > T.wh - 30) say('off the map', `${x.toFixed(0)}, ${y.toFixed(0)} of ${T.ww} x ${T.wh}`);
    if (c.z != null) {
      const g = terrainAt(T, c.x, c.y, c.gi).h, low = Math.min(c.z, c.z + (c.bodyZ || 0)) - g;
      if (low < -9) { under += DT; if (under > 0.1) say('under the ground', `${low.toFixed(1)} units at ${(now * 0.22).toFixed(0)} mph, ${x.toFixed(0)}, ${y.toFixed(0)}`); } else under = 0;
      const less = Math.max(1, 1 / (sim.save.opts.airG || 1)); // with half the gravity a jump goes twice as high and takes twice as long
      if (!c.air) left = null; else left ||= { z: c.z, vz: c.vz, t, pace: now }; // where it took off
      const G = jumpG(sim), thrown = left && left.vz < 0.75 * left.pace && c.z < left.z + left.vz ** 2 / 2 / G + 20 && c.vz < left.vz - G * (t - left.t) + 20; // off a real hill beside the road, up to 49 degrees steep, and falling as it should: fences do not hold cars back any more
      if (c.z - g > 160 * less && !thrown) say('too high', `${(c.z - g).toFixed(0)} units up`);
      if (c.airT > 4 * less && c.air && !thrown) say('floats', `${c.airT.toFixed(1)} s in the air`);
      if (!c.ro && !c.crawl && (Math.abs(c.gp) > 1.25 || Math.abs(c.gr) > 1.25)) say('stands on end', `nose ${c.gp.toFixed(2)}, side ${c.gr.toFixed(2)}`);
    }
    if (c.score < score - 1e-6) say('loses score', `${score} to ${c.score}`);
    score = c.score;
    stats.maxChain = Math.max(stats.maxChain || 0, c.chain);
    if (c.chain < 0 || c.mult < 1 || c.mult > 10) say('bad chain', `${c.chain} x${c.mult}`);
    if (c.parts.length > 700) say('too much smoke', String(c.parts.length));
    if (!c.on) stats.off += DT;
    // Full gas, and nothing happens. Then RECOVER, which has to help.
    const pushing = input.throttle > 0.3 && !input.brake && !input.hand && !input.clutch && !(c.cd > 0) && !(c.dg && c.dg.left == null) && !(c.ro && c.ro.full);
    if (freed > 0) { // straight on for two seconds after RECOVER: that has to get the car away from there
      freed -= DT;
      if (freed <= 0 && Math.hypot(x - from[0], y - from[1]) < 40 && now < 4) say('RECOVER does not help', `${x.toFixed(0)}, ${y.toFixed(0)}`);
    }
    slow = pushing && now < 12 ? slow + DT : now > 30 ? 0 : slow;
    if (slow > 4 && run.drive !== 'strip') { slow = 0; stats.resets++; sim.reset(); [x, y] = [c.x, c.y]; from = [x, y]; freed = 2; }
    if (!T.pad) { const { mi } = trackQuery({ SKID: sim.pad }, T, c.x, c.y); let d = mi - seen; if (!T.open) { if (d > n / 2) d -= n; if (d < -n / 2) d += n; } went += d; seen = mi; }
    c.bots.forEach((b, i) => {
      if (b.gone) return;
      const step = Math.hypot(b.x - before[i][0], b.y - before[i][1]), v = Math.hypot(b.vx, b.vy);
      if (step > v * DT + 20 && !(again && c.v39)) (stats.botJumps ??= []).push([+t.toFixed(1), b.name, Math.round(step), Math.round(b.x), Math.round(b.y)]);
      if (v * 0.22 > 330) say('opponent too fast', `${b.name} ${(v * 0.22).toFixed(0)} mph`);
      if (Math.abs(b.av || 0) > 40) say('opponent spins', `${b.name} ${b.av.toFixed(0)} rad/s`);
      if (b.x < 0 || b.y < 0 || b.x > T.ww || b.y > T.wh) say('opponent off the map', b.name);
      if (Math.hypot(b.x - botAt[i][0], b.y - botAt[i][1]) > 60) { botAt[i] = [b.x, b.y]; botStill[i] = 0; } else if (!(c.cd > 0) && b.state !== 'wait' && !b.ro) { botStill[i] += DT; if (botStill[i] > (run.drive === 'odd' ? 40 : 8)) { say('opponent stands still', `${b.name} at ${b.x.toFixed(0)}, ${b.y.toFixed(0)}`); botStill[i] = 0; } }
    });
  }
  Object.assign(stats, { time: t, score: Math.round(c.score), went: +(went / n).toFixed(2), over: sim.mode, laps: c.lap?.laps?.map(v => +v.toFixed(1)), fin: c.fin, max: Math.round(c.maxAngle), rolls: c.rolls || 0, dg: c.dg && { et: c.dg.et, trap: c.dg.trap } });
  if (stats.botJumps) say('opponent put back', `${stats.botJumps.length}x: ${stats.botJumps[0]}`);
  if (['lap', 'race'].includes(run.drive) && sim.mode === 'play' && !sim.track.cruise) say('never finishes', `${(went / n * 100).toFixed(0)}% of the way in ${t.toFixed(0)} s, ${stats.resets} resets`);
  if (run.drive === 'strip' && sim.mode === 'play') say('never finishes', `at ${c.x.toFixed(0)}`);
  if (sim.mode === 'over' && !ended) say('no end', '');
  if (stats.resets > 2 && ['lap', 'race', 'slide', 'tandem'].includes(run.drive)) say('gets stuck often', `${stats.resets} resets`);
  if (run.drive === 'slide' && !T.open && sim.params.drive === 'rwd' && stats.time > 40 && stats.maxChain <= 0 && c.score <= 0) say('no score', '');
  try { JSON.stringify(sim.save); } catch (e) { say('error', `save: ${e.message}`); }
  if (/null/.test(JSON.stringify([sim.save.laps, sim.save.best, c.zres]))) say('bad save', JSON.stringify(sim.save.laps).slice(0, 80));
  return { problems: [...problems.values()], stats };
}
