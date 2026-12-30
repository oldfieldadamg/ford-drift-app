// The crash test dummy: its size and weight, the lab checks of the rule for the real one (49 CFR 572, Subpart E), its belt, airbag and injury figures.
import test from 'node:test';
import assert from 'node:assert/strict';
import { chestHit, headDrop, hipLift, kneeHit, neckSwing, weight } from './dummy-lab.js';
import { PARTS, createFigure } from '../src/crash/dummy/figure.js';
import { createSolver } from '../src/crash/dummy/solver.js';
import { hic, lasting, risks } from '../src/crash/dummy/injury.js';

const within = (v, least, most, what) => assert.ok(v >= least && v <= most, `${what}: ${v.toFixed(2)}, should be ${least} to ${most}`);
const INCH = 0.0254, LBF = 4.44822, LBFT = 1.35582, LB = 0.45359237;

test('the dummy weighs what the Hybrid III 50th male weighs, part by part', () => {
  within(weight(), 171.3 - 0.3, 171.3 + 0.3, 'all of it, lb');
  const lb = (...names) => names.reduce((s, n) => s + PARTS[n].mass, 0) / LB;
  within(lb('head'), 9.9, 10.1, 'head'); within(lb('neck1', 'neck2', 'neck3'), 3.3, 3.5, 'neck'); within(lb('thorax', 'sternum'), 37.6, 38.2, 'upper torso'); within(lb('pelvis', 'abdomen'), 50.5, 51.1, 'lower torso');
  for (const s of ['L', 'R']) { within(lb('upperarm' + s), 4.3, 4.5, 'upper arm'); within(lb('forearm' + s, 'hand' + s), 4.9, 5.1, 'lower arm and hand'); within(lb('thigh' + s), 13.1, 13.3, 'upper leg'); within(lb('shin' + s, 'foot' + s), 11.9, 12.1, 'lower leg and foot'); }
});

test('sitting upright it has the sizes of the Hybrid III 50th male', () => {
  const m = createFigure(createSolver({ dt: 1e-4 }), {}).sizes(), check = (k, inches, tol) => within(m[k] / INCH, inches - tol, inches + tol, k + ', in');
  check('sitting', 34.8, 0.3); check('shoulder', 20.2, 0.3); check('buttockKnee', 23.3, 0.4); check('kneeFloor', 19.4, 0.4); check('chestDeep', 8.7, 0.3); check('hipWide', 14.3, 0.4); check('foot', 10.2, 0.4);
});

test('lab check, head: dropped 14.8 in onto steel it reads 225 to 275 g, less than 15 g sideways', () => { const r = headDrop(); within(r.peak, 225, 275, 'g'); within(r.side, 0, 15, 'g sideways'); });

test('lab check, neck bending forward: 64 to 78 degrees and 65 to 80 lb-ft, and back in time', () => { const r = neckSwing('flexion'); within(r.angle, 64, 78, 'degrees'); within(r.at, 57, 64, 'ms'); within(r.moment / LBFT, 65, 80, 'lb-ft'); within(r.when, 47, 58, 'ms'); within(r.home, 113, 128, 'back at 0 degrees, ms'); within(r.calm, 97, 107, 'no moment any more, ms'); });

test('lab check, neck bending back: 81 to 106 degrees and 39 to 59 lb-ft, and back in time', () => { const r = neckSwing('extension'); within(r.angle, 81, 106, 'degrees'); within(r.at, 72, 82, 'ms'); within(r.moment / LBFT, 39, 59, 'lb-ft'); within(r.when, 65, 79, 'ms'); within(r.home, 147, 174, 'back at 0 degrees, ms'); within(r.calm, 120, 148, 'no moment any more, ms'); });

test('lab check, chest: a 51.5 lb probe at 22 ft/s meets 1,160 to 1,325 lb and pushes it in by 2.50 to 2.86 in', () => { const r = chestHit(); within(r.force / LBF, 1160, 1325, 'lb'); within(r.sink / 25.4, 2.5, 2.86, 'in'); within(r.spring, 0.69, 0.85, 'share of the work that stays'); });

test('lab check, knee: an 11 lb probe at 6.9 ft/s meets 1,060 to 1,300 lb', () => { within(kneeHit().force / LBF, 1060, 1300, 'lb'); });

test('lab check, hip: no more than 70 lb-ft at 30 degrees, 150 lb-ft between 40 and 50', () => { within(hipLift(30) / LBFT, 5, 70, 'lb-ft at 30'); assert.ok(hipLift(40) / LBFT < 150 && hipLift(50) / LBFT > 150, `${hipLift(40) / LBFT} at 40, ${hipLift(50) / LBFT} at 50`); });

test('head injury figure: 60 g for 20 ms gives 418, counted over at most 15 ms; a short spike of 200 g for 1 ms gives 566', () => {
  const flat = Array.from({ length: 1000 }, (_, i) => (i >= 100 && i < 300 ? 60 : 0)); within(hic(flat, 1e-4).value, 410, 420, 'HIC15');
  const spike = Array.from({ length: 1000 }, (_, i) => (i >= 100 && i < 110 ? 200 : 0)); within(hic(spike, 1e-4).value, 500, 570, 'HIC15');
});

test('chest: what counts is what lasts for 3 ms', () => { const l = Array.from({ length: 1000 }, (_, i) => (i > 100 && i < 110 ? 90 : i > 200 && i < 260 ? 50 : 5)); within(lasting(l, 1e-4), 49, 51, 'g'); });

test('risks and stars: with NHTSA\'s own readings the driver of a 2015 Mustang gets five stars, a 1989 Excel one', () => {
  const now = risks({ hic: 138, nij: 0.19, tension: 585, compression: 258, sink: 13, femur: 2603 }), old = risks({ hic: 1058, nij: 1.1, tension: 3300, compression: 500, sink: 55, femur: 11460 });
  within(now.joint, 0, 0.1, 'risk'); assert.equal(now.stars, 5); within(old.joint, 0.4, 1, 'risk'); assert.equal(old.stars, 1);
});
