// Parts from GARAGE, Parts: what is fitted to a car, what that changes on it, and which settings it opens. The parts themselves, with prices and sources, are in catalog.js, which is loaded when it is needed.
// A setting that no fitted part opens stays as the drive mode has it. The tune keeps what the player once set there, and it counts again as soon as the part is back.
import { soldOn } from './car-data.js';
import { SETUP_KEYS } from './chassis.js';
import { curCar, tuneOf } from './cars.js';
import { v4pInfo } from './drivetrain.js';
import { v38Find } from './presets.js';
import { clamp } from './util.js';

let shelf = () => ({}); // car => { part id: part }
/** What accessories do to a truck, as long as nobody has any: nothing. From accessories.js and winch.js, which come with the list of parts. */
export const gear = { equipped: truck => truck };
/** find: from catalog.js. */
export const openShelves = find => { shelf = find; Object.assign(gear, find.gear); };
export const partsFor = car => shelf(car);
/** At the start: the list of parts is only loaded if a car has some. */
export async function fillShelves(save) {
  if (!Object.values(save?.parts || {}).some(own => own && Object.values(own).some(Boolean))) return;
  try { openShelves((await import('./catalog.js')).find); } catch (e) { console.info(e); }
}

/** What can be set on every car: tyre pressures, Ackermann with the angle kit (setupDefs() only has it then), the handbrake and the split of a four-wheel drive. */
const ALWAYS = ['psiF', 'psiR', 'ack', 'hbGrip', 'awdF'];
/** v4.8's sliders that no real car has. They are gone (Adam, Dec 31): each drive mode has its own numbers for them, and what a tune holds there does not count. */
export const MADE_UP = ['oversteer', 'steerRate', 'yawResp', 'stability', 'offroad', 'grip'];
/** What the maker built to be set. Camber and caster: the suspension arms of these cars have shims or eccentric bolts. A formula car is all settings. */
const BUILT = {
  ford_mustang_gtd_2025: ['camF', 'camR', 'cast'], ford_gt_2017: ['camF', 'camR', 'cast'], chevrolet_corvette_c8: ['camF', 'camR', 'cast'],
  porsche_911_turbo_s_2021: ['camF', 'camR'],
  ford_shelby_gt500_2020: ['camF'], // the Track Pack's strut mounts turn
  ford_gt40_1968: ['camF', 'camR', 'cast', 'dmpF', 'dmpR', 'bbias'], // a race car: rod ends, Koni shocks and a balance bar
  porsche_911_gt3rs_992_2023: ['camF', 'camR', 'cast', 'dmpF', 'dmpR', 'lockP', 'lockC'], // shocks and differential on the steering wheel
  get redbull_rb22_2026() { return [...SETUP_KEYS, 'ride', 'bbias']; }, // read later: the modules of the physics import each other
};
/** Cars whose maker built lock on and off the gas to be set by themselves keep a slider for each. All others have a type and two sliders (diff-type.js). */
export const locksApart = car => !!BUILT[car.id]?.includes('lockC');
/** Nothing fitted. */
export const NONE = Object.freeze({ hp: 0, kg: 0, nose: 0, final: 1, grip: 1, air: 1, loose: 1, rolls: 1, tread: '', spr: [1, 1], arb: [1, 1], ride: 0, opens: [], range: {}, arbs: null, tall: 0, known: 0, wind: 0, on: [] });

/** Everything that is fitted, in one: hp and kg more, nose: how much of those kg is in front, final: final drive against the car's own, grip of the tyres, loose: the same on dirt, rolls: their rolling resistance, tread: which tyre it is, from KINDS (tyre-kinds.js), air: downforce, stiffness of springs and bars front and rear, ride in mm, opens: settings, range: their limits, arbs: how far the bars can be set, against the car's own, diff: a name from DIFFS. on: accessories (acc), known: kg of theirs, tall: those times their height, wind: m2 more against the air. */
export function kitOf(sim, car) {
  const own = sim.save.parts?.[car.id];
  if (!own) return NONE;
  const all = shelf(car), kit = { ...NONE, spr: [1, 1], arb: [1, 1], opens: [], range: {}, on: [] };
  for (const [id, on] of Object.entries(own)) {
    const p = on && Object.hasOwn(all, id) && all[id];
    if (!p) continue;
    for (const k of ['hp', 'kg', 'ride']) kit[k] += p[k] || 0;
    if (p.more) kit.hp += p.more * v4pInfo(sim, car).sp.hp;
    for (const k of ['final', 'grip', 'air', 'loose', 'rolls']) kit[k] *= p[k] || 1;
    for (const k of ['spr', 'arb']) if (p[k]) kit[k] = kit[k].map((v, i) => v * p[k][i]);
    kit.nose += (p.kg || 0) * (p.nose ?? 0.5);
    if (p.acc) { kit.on.push(p.acc); kit.known += p.kg; kit.tall += p.kg * p.tall; kit.wind += p.wind; }
    kit.arbs = p.arbs || kit.arbs;
    kit.diff = p.diff || kit.diff;
    kit.tread = p.tread || kit.tread;
    kit.opens.push(...(p.opens || []));
    for (const [k, [min, max]] of Object.entries(p.range || {})) { const was = kit.range[k] || [min, max]; kit.range[k] = [Math.min(min, was[0]), Math.max(max, was[1])]; } // of two parts that set the same, the one that goes further
  }
  return kit;
}

/** Free build: every slider there is, is open, with or without parts. Such runs stay off the online boards. */
export const isFree = (sim, car = curCar(sim)) => !!(sim.anyPart || sim.save.free?.[car.id]);
export const isOpen = (sim, car, k, kit = kitOf(sim, car)) => !MADE_UP.includes(k) && (isFree(sim, car) || ALWAYS.includes(k) || !!BUILT[car.id]?.includes(k) || kit.opens.includes(k));

/** The drive mode under the tune in use, or under an own tune: { t, ty }. */
export function modeUnder(sim, car, key = sim.save.tuneTag?.[car.id] || 'mine') {
  const p = key === 'mine' ? null : v38Find(sim, car, key);
  return p && key[0] === 'u' ? modeUnder(sim, car, p.from?.[0] === 's' ? p.from : 'mine') : p || { t: {}, ty: soldOn(car) };
}
/** The tune as this car can wear it: what is not open comes from the drive mode. tune: another one than the car's. */
export function tuneIn(sim, car, tune = tuneOf(sim, car.id) || {}, key) {
  const kit = kitOf(sim, car), open = k => isOpen(sim, car, k, kit), some = (t, want) => Object.entries(t).filter(([k]) => open(k) === want);
  return Object.fromEntries([...some(modeUnder(sim, car, key).t, false), ...some(tune, true)]);
}
/** A setting within what its part allows, or back to what the car left the factory with (sold), which every slider reaches. bar: the stiffness of the car's own roll bar on that axle. */
export function within(kit, k, v, bar, sold) {
  const r = kit.range[k] || (kit.arbs && k.startsWith('arb') && kit.arbs[k === 'arbF' ? 0 : 1].map(x => x * bar));
  return r ? clamp(v, Math.min(r[0], sold ?? r[0]), Math.max(r[1], sold ?? r[1])) : v;
}

/** Can these two not be on a car together? */
export const against = (all, a, b) => a !== b && !!all[a] && !!all[b] && (!!all[a].slot && all[a].slot === all[b].slot || !!all[a].clash?.includes(b) || !!all[b].clash?.includes(a));
/** Puts a part on, and what cannot be on the car beside it comes off. What it is bolted to goes on with it. on: false takes it off, with what is bolted to it. */
export function fitted(parts, all, id, on = true) {
  let now = { ...parts };
  if (on && all[id].needs) now = fitted(now, all, all[id].needs);
  now[id] = on ? 1 : 0;
  if (on) for (const other of Object.keys(now)) if (against(all, id, other)) now[other] = 0;
  for (const other of Object.keys(now)) if (all[other]?.needs && !now[all[other].needs]) now[other] = 0;
  return now;
}
/** sim with other parts or another tune on a car, for looking at them: nothing of the player's changes. tune: as in tuneIn. */
export function trial(sim, car, { tune, parts, key }) {
  const save = { ...sim.save, tuneBy: { ...sim.save.tuneBy }, tuneTag: { ...sim.save.tuneTag }, parts: { ...sim.save.parts } };
  if (tune) { if (car.id === 'mustang') save.tune = tune; else save.tuneBy[car.id] = tune; }
  if (parts) save.parts[car.id] = parts;
  if (key) save.tuneTag[car.id] = key;
  return { ...sim, save };
}
