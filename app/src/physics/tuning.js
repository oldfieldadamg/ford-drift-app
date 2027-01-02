// The Tuning Bay without a screen: sliders, drive modes, the player's own tunes, and which one each race type starts on.
import { aidLevels, aidList, setAid } from './aids.js';
import { CAR, PARAM_DEFS, TYRES } from './car-data.js';
import { DIFFS, diffFor, LOCKS, placeOf, setOf, setupDefs, setupOf, SETUP_KEYS, setupTune, soldWith, trueAckermann } from './chassis.js';
import { curCar, lookOf, setTune, tuneOf, v27DriveOf, v47Base, v48Allowed } from './cars.js';
import { inWords, moved, moves, ofType, pick, typeOf, TYPES } from './diff-type.js';
import { angleCounts, angleIn, angleOn } from './drift-mode.js';
import { retuned, unused } from './garage.js';
import { isFree, isOpen, kitOf, locksApart, MADE_UP, partsFor, trial, tuneIn } from './parts.js';
import { suitsGround, V38_DEF, v26ApplyPreset, v38Find, v38Mode, v38Presets, v38State, v38Use, v48Key, v51Default, v51Next, v51Pick } from './presets.js';
import { v26Ensure } from './settings.js';
import { reads } from './units.js';
import { clamp } from './util.js';

/** Race types, plus the two kinds of loose ground: each has its own drive mode. */
export const TUNE_FOR = { drift: 'Drift', offroad: 'Off-road park', dirt: 'Dirt tracks', ta: 'Time trial', race: 'Race', drag: 'Drag strip' };
const NAMES = { drift: 'Drift', offroad: 'Off-road', dirt: 'Dirt', ta: 'Grip', race: 'Grip', drag: 'Grip' };
const MOST = 8, LONGEST = 24, DEFS = Object.fromEntries(PARAM_DEFS.map(d => [d.k, d]));
/** What has a button for the value that the car left the factory with: wheels and suspension. */
export const SUSPENSION = ['psiF', 'psiR', 'camF', 'camR', 'cast', 'ack', 'sprF', 'sprR', 'arbF', 'arbR', 'dmpF', 'dmpR', 'ride'];
/** mm: every part that sets the ride height goes this low (Adam, Jan 1), and back up to stock. */
const LOW = -50;
const tidy = name => String(name || '').trim().slice(0, LONGEST), same = (a, b) => a.toLowerCase() === b.toLowerCase();
const differs = (a, b) => Math.abs(a - b) > Math.abs(b) * 1e-4 + 1e-9;

/** A slider's value as the player sees it, such as "580 hp". */
export function paramText(def, v) {
  const shown = v * (def.f || 1), step = def.dstep || def.step;
  return (step < 1 ? shown.toFixed(step < 0.1 ? 2 : 1) : String(Math.round(shown))) + (def.unit || '');
}

/** sim: from createState(). Everything is about the car in use. */
export function createTuning(sim) {
  const car = () => curCar(sim), tag = () => { v38State(sim); return sim.save.tuneTag[car().id] || 'mine'; };
  const stock = () => { v47Base(car()); return { ...CAR.base, ...car().base }; };
  const own = () => { v26Ensure(sim); const p = sim.save.presets; return Array.isArray(p[car().id]) ? p[car().id] : (p[car().id] = []); };
  const counts = (tune, key) => tuneIn(sim, car(), tune, key); // without what the car has no part for
  /** What "revert" goes back to: the drive mode in use, or the car as it came. */
  function reference() {
    const t = tag(), preset = t === 'mine' ? null : v38Find(sim, car(), t);
    return { name: preset ? preset.n : 'Stock', preset, values: { ...stock(), ...counts(preset?.t || {}, t) } };
  }
  const values = () => ({ ...stock(), ...counts() });
  const setup = tune => setupOf(sim, car(), tune, v27DriveOf(sim, car())); // springs, bars, pressures and differential
  /** A slider within the limits of the part that opens it. Ride height is counted from the car as it came, parts and limits from where the part puts it. */
  const narrow = d => {
    const kit = kitOf(sim, car()), r = d && !isFree(sim, car()) && kit.range[d.k];
    if (!r) return d;
    return d.k === 'ride' ? { ...d, min: clamp(d.step * Math.floor((kit.ride + r[0]) / d.step), d.min, LOW), max: clamp(d.step * Math.ceil((kit.ride + r[1]) / d.step), 0, d.max) } : { ...d, min: r[0], max: r[1] };
  };
  const lifted = k => (k === 'ride' ? kitOf(sim, car()).ride : 0); // mm that the parts alone make
  /** Wheels and suspension as the car left the factory. */
  const sold = () => ({ ...soldWith(sim, car(), v27DriveOf(sim, car())), ride: +stock().ride || 0 });
  /** Is the differential set by type (diff-type.js) here? */
  const typed = () => unused(sim).setup && isOpen(sim, car(), 'lockP') && !locksApart(car());
  /** The differential with these values, from values() or reference(): { lockP, lockC, preload, value: its type }. */
  const diffIn = all => { const now = pick(setup(all)); return { ...now, value: typeOf(now, !kitOf(sim, car()).diff && LOCKS.every(k => all[k] == null)) }; };
  const stockDiff = () => DIFFS[setOf(car()).diff].name;
  /** now: { lockP, lockC, preload }, or nothing for what "revert" goes back to. What is as it was is not kept, so that it follows the game type. */
  function setLocks(now) {
    const was = reference().values, ref = diffIn(was), tune = tuneOf(sim, car().id), same = now && typeOf(now) === ref.value && LOCKS.every(k => !differs(now[k], ref[k]));
    for (const k of LOCKS) { const v = now && !same ? now[k] : was[k]; if (v == null) delete tune[k]; else tune[k] = v; }
    retuned(sim);
  }
  const label = (k, p) => (k[0] === 'u' ? `${p.n} (custom)` : p.n);

  return {
    /** [{ def: from PARAM_DEFS, value, text, back: the value "revert" gives, backText, changed, sold: what the car left the factory with, soldText, asSold: it is there, all three only for SUSPENSION, idle: why it changes nothing in this race type, or '' }] */
    sliders() {
      const { list, where, setup: road } = unused(sim), base = values(), was = reference().values, now = { ...base, ...setup(base) }, ref = { ...was, ...setup(was) }, first = sold();
      const diff = typed() && diffIn(base), wasDiff = diff && diffIn(was), fixed = diff && !moves(diff.value), wide = d => (diff && LOCKS.includes(d.k) ? { ...d, min: Math.min(d.min, diff[d.k]), max: Math.max(d.max, diff[d.k]) } : d); // an older tune may lie outside
      const here = { awdF: () => v27DriveOf(sim, car()) === 'awd', soft: () => !road }; // each spring and bar has a slider of its own, except with the older tyres in Drift (Settings, Developer)
      return [...PARAM_DEFS.filter(d => !here[d.k] || here[d.k]()).map(narrow), ...(road ? setupDefs(sim, car(), v27DriveOf(sim, car())) : [])].filter(d => isOpen(sim, car(), d.k) && !(fixed && LOCKS.includes(d.k))).map(d => {
        const def = reads(wide(d), sim.save.opts);
        const value = clamp(+now[def.k] + lifted(def.k), def.min, def.max), back = +ref[def.k] + lifted(def.k), was = first[def.k];
        return { def, value, text: paramText(def, value), back, backText: diff && LOCKS.includes(def.k) && !moves(wasDiff.value) ? inWords(wasDiff, wasDiff.value, stockDiff()) : paramText(def, back), changed: differs(value, back), ...(SUSPENSION.includes(def.k) && { sold: was, soldText: paramText(def, was), asSold: !differs(value, was) }), idle: list.includes(def.k) ? `Changes nothing in ${where}.` : '' };
      });
    },
    /** ABS, traction and stability control, as in aids.js, each with idle, why it changes nothing in this race type, or ''. Null for an old car, which has none. They stay with the car in every drive mode and tune. */
    aids() {
      const { aids, where } = unused(sim);
      return aidList(sim, car())?.map(a => ({ ...a, idle: aids ? '' : `Changes nothing in ${where}.` })) || null;
    },
    setAid(k, v) { setAid(sim, car(), k, v); retuned(sim); },
    /** The switch "Angle kit", kept with each drive mode and tune: { on, changed: not as the tune came, counts: it does something where the car drives now or next, drift: that is the Drift game type, where only the steering angle depends on it }. */
    angle() {
      const c = sim.mode === 'play' ? sim.G : null, was = angleIn(reference().preset?.t).angle, now = angleIn(tuneOf(sim, car().id)).angle;
      return { on: angleOn(sim, c), changed: was !== now, counts: angleCounts(sim, c), drift: (c ? c.gm : sim.save.gm?.mode || 'drift') === 'drift' };
    },
    /** The car's own Ackermann, which it has without the kit, in the degrees of the kit's slider (ackermann.js). */
    get ackermann() { return setupOf(sim, car(), {}, v27DriveOf(sim, car()), { ...placeOf(sim), kit: false }).ack; },
    get trueAckermann() { return trueAckermann(sim, car(), v27DriveOf(sim, car())); },
    setAngle(on) {
      const t = tuneOf(sim, car().id);
      delete t.angle;
      if (angleOn(sim) !== !!on) t.angle = on ? 1 : 0; // as usual here: nothing to keep, so it follows the game type
      retuned(sim);
    },
    /** The parts that open more settings than there are now: [{ id, n: name, opens: [slider] }]. Of parts that open the same, the first one. */
    shut() {
      const { setup: road } = unused(sim), seen = new Set(), list = [];
      for (const [id, p] of Object.entries(partsFor(car()))) {
        const opens = (p.opens || []).filter(k => !seen.has(k) && !isOpen(sim, car(), k) && (road || !SETUP_KEYS.includes(k)));
        if (opens.length) list.push({ id, n: p.n, opens });
        opens.forEach(k => seen.add(k));
      }
      return list;
    },
    /** For the silent test drive (test-drive.js): the tune as it is now, or was: what "revert" goes back to. parts: with these instead of those on the car. { car: its id, key: the same for the same car and tune, on: 'road', 'dirt' or 'drift', start: starts the drive it is given, testDrive(), which is loaded with the page }. Null where the set-up counts for nothing. */
    test(was, parts) {
      if (!unused(sim).setup) return null;
      const c = car(), { drift, dirt } = placeOf(sim), on = drift ? 'drift' : dirt ? 'dirt' : 'road', tune = was ? { ...reference().preset?.t } : { ...tuneOf(sim, c.id) }, { save } = sim, fits = parts || save.parts?.[c.id] || {};
      return { car: c.id, on, key: JSON.stringify([c.id, on, dirt, save.opts.csHelp, tune, aidLevels(sim, c), lookOf(sim, c).tyre, v27DriveOf(sim, c), Object.keys(fits).filter(k => fits[k]).sort(), isFree(sim, c), save.gm?.mode]), start: drive => drive(trial(sim, c, { tune, parts: fits })) };
    },
    get reference() { return reference().name; },
    set(k, v) {
      const d = narrow(DEFS[k]) || (SETUP_KEYS.includes(k) && setupDefs(sim, car(), v27DriveOf(sim, car())).find(s => s.k === k));
      if (!d || !Number.isFinite(+v) || !isOpen(sim, car(), k)) return;
      if (LOCKS.includes(k) && typed()) { setLocks(moved(diffIn(values()), k, +v)); return; }
      tuneOf(sim, car().id)[k] = clamp(+v, d.min, d.max) - lifted(k);
      retuned(sim);
    },
    revert(k) {
      if (LOCKS.includes(k) && typed()) {
        const now = diffIn(values()), ref = diffIn(reference().values);
        setLocks(Object.hasOwn(TYPES, ref.value) && moves(now.value) && k !== 'lockC' ? moved(now, k, ref[k]) : null); // else there is no slider to go back to, only the whole differential
        return;
      }
      const back = reference().values[k];
      if (!SETUP_KEYS.includes(k) || back != null) { this.set(k, back + lifted(k)); return; }
      delete tuneOf(sim, car().id)[k]; // as the car comes, also after it got heavier
      retuned(sim);
    },
    /** One setting of wheels or suspension as the car left the factory, whatever part or drive mode it has. */
    toStock(k) {
      if (!SUSPENSION.includes(k) || !isOpen(sim, car(), k)) return;
      const tune = tuneOf(sim, car().id), was = sold()[k];
      delete tune[k];
      if (k === 'ride' || differs(setup(values())[k], was)) tune[k] = was - lifted(k); // else the car comes with it, also after it got heavier
      retuned(sim);
    },
    /** The differential, where a part or Free build opens it and the car has no sliders of its own for it: { value: its type ('1-way', '1.5-way', '2-way', 'locked', 'stock' for the car's own, '' for an older tune that is none of them), kinds: { value: name } to choose from, text: in a few words, changed }, or null. The sliders lockP and preload are only there when it can be moved. */
    get diff() {
      if (!typed()) return null;
      const now = diffIn(values()), was = diffIn(reference().values), own = !kitOf(sim, car()).diff && diffFor(car(), placeOf(sim)) !== DIFFS.welded;
      return { value: now.value, text: inWords(now, now.value, stockDiff()), changed: now.value !== was.value || LOCKS.some(k => differs(now[k], was[k])), kinds: { ...(!now.value && { '': inWords(now, '') }), ...(own && { stock: inWords(now, 'stock', stockDiff()) }), ...Object.fromEntries(Object.keys(TYPES).map(t => [t, t])), locked: 'Locked' } };
    },
    setDiff(value) {
      if (!typed() || !value || !Object.hasOwn(this.diff.kinds, value)) return;
      const now = diffIn(values());
      if (value !== 'stock') { setLocks(ofType(value, now, now.value, diffFor(car(), placeOf(sim)) === DIFFS.welded)); return; }
      for (const k of LOCKS) delete tuneOf(sim, car().id)[k];
      retuned(sim);
    },
    /** Is anything not as "revert all" would make it? */
    get changed() { return this.sliders().some(s => s.changed) || !!this.diff?.changed || this.angle().changed; },
    revertAll() { delete sim.save.edits?.[car().id]?.[tag()]; setTune(sim, car().id, { ...reference().preset?.t }); retuned(sim); },

    /** Drive modes the car comes with, those for the ground that is picked, then the player's own: [{ key, name, about, own, on }] */
    presets() {
      const now = tag();
      return v38Presets(sim, car()).filter(([key]) => key === now || suitsGround(sim, key)).map(([key, p]) => ({ key, name: p.n, own: key[0] === 'u', on: key === now, about: p.d || (TYRES[p.ty] ? `${TYRES[p.ty].n} tires` : '') }));
    },
    /** The drive modes this car may use, for the next run: [{ key, name, about, own, on, isDefault }]. isDefault: the race type starts on it. */
    driveModes() {
      const c = car(), now = v51Next(sim, c), first = v51Default(sim, c), all = this.presets().filter(p => suitsGround(sim, p.key));
      const mine = isFree(sim, c) || now === 'mine' || !!Object.keys(sim.save.myTune[c.id]?.t || {}).length;
      return [...all, mine && { key: 'mine', name: 'My sliders', about: 'The sliders under TUNING, as you last left them without a drive mode.', own: true }].filter(Boolean).map(({ key, name, about, own }) => ({ key, name, about, own, on: key === now, isDefault: key === first }));
    },
    /** Chooses one for the next run. It counts until the car, the track or the race type changes. */
    pickMode(key) { if (this.driveModes().some(m => m.key === key)) { v51Pick(sim, car(), key); v38Use(sim, car(), key); retuned(sim); } },
    /** Puts the car on the drive mode of the next run, so that what is set here is what drives then. */
    ready() { if (sim.mode === 'play') return; const key = v51Next(sim, car()); if (key !== tag()) { v38Use(sim, car(), key); retuned(sim); } },
    get mine() { return tag() === 'mine'; },
    /** Puts the car on a drive mode or an own tune, for the next run too. The sliders as they were come back with 'mine'. */
    use(key) { v38Use(sim, car(), key, true); v51Pick(sim, car(), tag()); retuned(sim); },
    suggestName() {
      const base = NAMES[v38Mode(sim)] || 'Custom', used = own();
      let n = 1;
      while (used.some(q => same(q.n, `Custom (${base} ${n})`))) n++;
      return tidy(`Custom (${base} ${n})`);
    },
    has: name => own().some(q => same(q.n, tidy(name))),
    /** Keeps the sliders and tyres under a name, over an own tune of the same name. Returns undefined, or why not. */
    save(name) {
      const n = tidy(name), list = own(), at = list.findIndex(q => same(q.n, n));
      if (!n) return 'Give the tune a name.';
      if (at < 0 && list.length >= MOST) return `Up to ${MOST} custom tunes per car. Delete one first.`;
      const tune = { n: at < 0 ? n : list[at].n, t: { ...tuneOf(sim, car().id) }, ty: lookOf(sim, car()).tyre || 'sport', from: tag()[0] === 'u' ? v38Find(sim, car(), tag())?.from : tag() };
      if (at < 0) list.push(tune); else list[at] = tune;
      tag();
      sim.save.tuneTag[car().id] = `u:${tune.n}`;
      v51Pick(sim, car(), tag());
      retuned(sim);
      return undefined;
    },
    rename(key, name) {
      const n = tidy(name), list = own(), p = list.find(q => `u:${q.n}` === key);
      if (!p || !n || n === p.n) return undefined;
      if (list.some(q => q !== p && same(q.n, n))) return `You already have a tune called "${n}".`;
      p.n = n;
      this.moved(key, `u:${n}`, `u:${n}`);
      return undefined;
    },
    remove(key) {
      const list = own(), at = list.findIndex(q => `u:${q.n}` === key);
      if (at < 0) return;
      list.splice(at, 1);
      this.moved(key, 'mine');
    },
    /** After an own tune got another name or went away. */
    moved(key, now, then) {
      tag();
      const { gmTune, tuneTag } = sim.save, elsewhere = Object.entries(sim.save.presets).some(([id, l]) => id !== car().id && Array.isArray(l) && l.some(q => `u:${q.n}` === key)); // another car has a tune of the same name
      if (!elsewhere) for (const g of Object.keys(gmTune)) if (gmTune[g] === key) gmTune[g] = then || V38_DEF[g] || 'mine';
      if (tuneTag[car().id] === key) tuneTag[car().id] = now;
      if (sim.save.gmPick?.key === key) sim.save.gmPick.key = now;
      retuned(sim);
    },

    /** Which drive mode a race type starts on: [{ id, name, chosen, choices: { key: name }, no: why it cannot be chosen }] */
    starts() {
      v38State(sim);
      const list = v38Presets(sim, car()), choices = { mine: 'My sliders', ...Object.fromEntries(list.map(([k, p]) => [k, label(k, p)])) };
      return Object.entries(TUNE_FOR).map(([id, name]) => {
        const want = v48Key(car(), sim.save.gmTune[id] || V38_DEF[id]);
        return { id, name, choices, chosen: Object.hasOwn(choices, want) ? want : 'mine', no: ['offroad', 'dirt'].includes(id) && !v48Allowed(car()) ? 'Not allowed off-road' : '' };
      });
    },
    setStart(id, key) {
      v38State(sim);
      if (!Object.hasOwn(TUNE_FOR, id)) return;
      sim.save.gmTune[id] = key;
      if (id === v38Mode(sim)) { delete sim.save.gmPick; v38Use(sim, car(), key, true); }
      retuned(sim);
    },

    /** The tune as text, in the live game's format. */
    toText() { return JSON.stringify({ car: car().id === 'mustang' ? 'mustang_dark_horse_sc' : car().id, carName: car().name, tune: { ...values(), ...angleIn(tuneOf(sim, car().id)) } }, null, 1); },
    /** Says whether the text held a tune. */
    fromText(text) {
      let tune;
      try { ({ tune } = JSON.parse(text)); } catch { return false; }
      if (!tune || typeof tune !== 'object') return false;
      const t = Object.fromEntries(PARAM_DEFS.filter(d => Number.isFinite(tune[d.k]) && !MADE_UP.includes(d.k)).map(d => [d.k, clamp(tune[d.k], d.min, d.max)]));
      Object.assign(t, setupTune(tune), angleIn(tune));
      if (!Object.keys(t).length) return false;
      setTune(sim, car().id, t);
      retuned(sim);
      return true;
    },
  };
}
