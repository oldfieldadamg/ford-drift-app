// Compares every car of the game with the published data of the real one (app/data/real-cars.json). Used by vehicle-specs.test.js and tools/vehicle-specs.mjs.
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createSim } from '../src/physics/sim.js';
import { AT, FACTORY, factoryShare, gapOf } from '../src/physics/ackermann.js';
import { setOf } from '../src/physics/chassis.js';
import { V4P_MPH, v4pRun } from '../src/physics/drivetrain.js';
import { v4pStop } from '../src/physics/brakes.js';
import { TESTED } from '../src/physics/grip.js';
import { STOCK, sizeName, sizesOf, tall } from '../src/physics/tyre-size.js';
import { HUBS, USUAL } from '../src/physics/wheel-offset.js';
import { TYRES, tyreIn } from '../src/render/tyre-fit.js';
import { SIMULATED } from '../src/audio/simulated.js';
import { data } from './load.js';

export const real = JSON.parse(fs.readFileSync(new URL('../data/real-cars.json', import.meta.url), 'utf8'));

const AXLES = [['front', 'Front'], ['back', 'Back']];

const ROLLING = 0.97; // a tire on the road against its height: 305/30R20 is 27.2 in tall and turns 764 times a mile (tiresize.com)
/** Speed in each gear at the redline, mph. */
export const gearSpeeds = (gears, final, size, rpm) => gears.map(g => rpm / 60 * Math.PI * ROLLING * tall(size) / 1000 / (g * final) / V4P_MPH);

/** What the game counts with and draws, in the units of the file: mm, kg, hp. */
export function inGame(id) {
  const sim = createSim({ ...data, save: { opts: {} } });
  sim.start({ car: id, track: 'fair', mode: 'ta' });
  const M = sim.state.v4pM, model = data.models[id], { wheels, dims } = model;
  const { stock, unit } = sizesOf(id, wheels), hub = { ...USUAL, ...HUBS[id] }, mm = v => v / unit.front;
  const bin = gunzipSync(fs.readFileSync(new URL(`../data/models/${id}.bin`, import.meta.url))), buffer = bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.length);
  const middle = i => wheels[i].z + (TYRES[id] ? tyreIn({ meta: model, buffer }, i, TYRES[id]).middle : 0); // some models have parts of the axle on the wheel, so its own place says little
  const track = back => { const z = wheels.map((w, i) => ((w.x <= 0) === back ? middle(i) : undefined)).filter(v => v != null); return mm(Math.max(...z) - Math.min(...z)); };
  const g = { length: mm(dims.len), width: mm(dims.wid), height: mm(dims.h), wheelbase: mm(Math.max(...wheels.map(w => w.x)) - Math.min(...wheels.map(w => w.x))), trackFront: track(false), trackBack: track(true),
    mass: sim.params.mass, front: sim.params.front, power: M.hp, redline: M.rpm, drive: M.drive, gearCount: M.N, gears: M.vr.map(v => v / V4P_MPH), sound: SIMULATED[id]?.red, lugs: hub.lugs, boltCircle: hub.pcd };
  AXLES.forEach(([axle, End], i) => {
    const s = stock[axle];
    Object.assign(g, { [`tire${End}`]: STOCK[id].name || sizeName(s), [`rim${End}`]: `${s[2]}x${s[3]}`, [`offset${End}`]: hub.et[i] });
  });
  const { psi, camber, caster } = setOf(sim.state.car);
  sim.step(1 / 120, {}); // works out the chassis
  const ch = sim.state.chassis;
  AXLES.forEach(([, End], i) => Object.assign(g, { [`rate${End}`]: ch.spring[i] * 2 / ch.g.tw ** 2 / 1000, [`camber${End}`]: camber[i], [`psi${End}`]: psi[i] }));
  g.caster = caster;
  [g.wheelIn, g.wheelOut] = FACTORY[id]?.lock || [];
  g.ackermann = gapOf(factoryShare(sim.state.car, ch.g), ch.g.tw / ch.g.L);
  return { game: g, M, sp: M.sp, stock };
}

/** Published test results against what the game's car does. */
export function tests(id) {
  const { M, sp } = inGame(id), run = v4pRun(M, 60), stop = [60, 70].find(v => M.bd[`b${v}`]), out = [];
  const row = (what, unit, published, game) => published && out.push({ what, unit, published, game });
  row('0 to 60 mph', 's', sp.t60, run.t60);
  row('0 to 100 mph', 's', sp.t100, run.t100);
  row('Quarter mile', 's', sp.q, run.q);
  row('Speed at its end', 'mph', sp.trap, run.trap);
  row('Top speed', 'mph', sp.vmax, v4pRun(M, 200, { full: true }).vmax);
  if (stop) row(`${stop} to 0 mph`, 'ft', M.bd[`b${stop}`], v4pStop(M, stop, M.mub));
  row('Sideways grip', 'g', TESTED[id]?.g, TESTED[id]?.g);
  return { rows: out, sources: [M.info.src, M.bd.src] };
}

const share = part => (g, r) => Math.abs(g - r) <= part * r, within = by => (g, r) => Math.abs(g - r) <= by, same = (g, r) => g === r;
/** Every figure: its name, unit, and how close the game has to be. Without a rule: listed only, the game does not use it. */
export const FIGURES = {
  length: ['Length', 'mm', share(0.02)], width: ['Width without mirrors', 'mm', (g, r) => g > r * 0.97 && g < r * 1.16], height: ['Height', 'mm', share(0.05)], wheelbase: ['Wheelbase', 'mm', share(0.02)],
  trackFront: ['Track, front', 'mm', share(0.02)], trackBack: ['Track, back', 'mm', share(0.02)],
  mass: ['Weight, ready to drive', 'kg', share(0.02)], dry: ['Weight, dry', 'kg'], front: ['Weight on the front wheels', '%', within(1.5)],
  power: ['Power', 'hp', share(0.01)], powerAt: ['at', 'rpm'], torque: ['Torque', 'lb-ft'], torqueAt: ['at', 'rpm'], redline: ['Redline', 'rpm', share(0.02)],
  drive: ['Driven wheels', '', same], gearCount: ['Gears', '', same], gears: ['Speed in each gear at the redline', 'mph', share(0.05)], final: ['Final drive', ''], low: ['Low range', ''],
  tireFront: ['Tire, front', '', same], tireBack: ['Tire, back', '', same], rimFront: ['Rim, front', 'in', same], rimBack: ['Rim, back', 'in', same],
  offsetFront: ['Offset, front', 'mm', within(1)], offsetBack: ['Offset, back', 'mm', within(1)], lugs: ['Lug nuts', '', same], boltCircle: ['Bolt circle', 'mm', within(0.1)],
  discFront: ['Brake disc, front', 'mm'], discBack: ['Brake disc, back', 'mm'], steering: ['Steering ratio', ': 1'],
  springFront: ['Spring, front', 'N/mm'], springBack: ['Spring, back', 'N/mm'], leverFront: ['Travel of that spring for each mm of the wheel, front', 'mm'], leverBack: ['Travel of that spring for each mm of the wheel, back', 'mm'],
  rateFront: ['Stiffness at the wheel, front', 'N/mm', share(0.03)], rateBack: ['Stiffness at the wheel, back', 'N/mm', share(0.03)], barFront: ['Anti-roll bar, front', 'mm'], barBack: ['Anti-roll bar, back', 'mm'],
  camberFront: ['Camber, front', '\u00b0', within(0.051)], camberBack: ['Camber, back', '\u00b0', within(0.051)], caster: ['Caster', '\u00b0', within(0.051)], wheelIn: ['Inner front wheel, steering all the way over', '\u00b0', within(0.5)], wheelOut: ['Outer front wheel, steering all the way over', '\u00b0', within(0.5)], ackermann: [`Ackermann: between the front wheels at ${AT}\u00b0 of steering`, '\u00b0', within(0.3)], toeFront: ['Toe-in of both wheels, front', '\u00b0'], toeBack: ['Toe-in of both wheels, back', '\u00b0'],
  psiFront: ['Tire pressure, front, cold', 'psi', within(0.3)], psiBack: ['Tire pressure, back, cold', 'psi', within(0.3)],
  clearance: ['Ground clearance', 'mm'], travelFront: ['Wheel travel, front', 'mm'], travelBack: ['Wheel travel, back', 'mm'], angles: ['Approach, breakover and departure angle', 'degrees'],
};

/** One row for each figure: { key, name, unit, real, game, state }. state: 'ok', 'known' (off, for the reason in why), 'off', 'listed' (the game has no such figure) or 'missing' (nothing published was found). */
export function compare(id) {
  const { real: r, known = {}, notes = {} } = real.cars[id], { game, stock, M } = inGame(id), want = { ...r };
  if (r.gears) { want.gearCount = r.gears.length; if (r.final) want.gears = gearSpeeds(r.gears, r.final, stock[M.drive === 'fwd' ? 'front' : 'back'], M.rpm); else { delete want.gears; want.ratios = r.gears; } }
  for (const End of ['Front', 'Back']) if (r[`lever${End}`]) want[`rate${End}`] = r[`spring${End}`] * r[`lever${End}`] ** 2; // the wheel has the longer lever: it moves further and pushes less
  return Object.entries(FIGURES).flatMap(([key, [name, unit, rule]]) => {
    const a = want[key], g = game[key];
    if (a == null) return rule && g != null && key !== 'gears' ? [{ key, name, unit, game: g, state: 'missing', note: notes[key] }] : [];
    const good = rule && (Array.isArray(a) ? a.length === g.length && a.every((v, i) => rule(g[i], v)) : rule(g, a));
    return [{ key, name, unit, real: a, game: rule && g, state: !rule ? 'listed' : good ? 'ok' : known[key] ? 'known' : 'off', why: known[key], note: notes[key] }];
  });
}
