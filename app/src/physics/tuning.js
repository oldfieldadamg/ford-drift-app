// The Tuning Bay without a screen: sliders, drive modes, the player's own tunes, and which one each race type starts on.
import { aidLevels, aidList, aidWords, hasAids, setAid } from './aids.js';
import { CAR, PARAM_DEFS, TYRES } from './car-data.js';
import { DIFFS, diffOf, placeOf, setupDefs, setupOf, SETUP_KEYS, setupTune, trueAckermann } from './chassis.js';
import { curCar, lookOf, setTune, tuneOf, v27DriveOf, v47Base, v48Allowed } from './cars.js';
import { angleCounts, angleIn, angleOn } from './drift-mode.js';
import { gearboxOf, retuned, unused } from './garage.js';
import { isFree, isOpen, kitOf, partsFor, trial, tuneIn } from './parts.js';
import { V38_DEF, v26ApplyPreset, v38Find, v38Mode, v38Presets, v38State, v38Use, v48Key, v51Default, v51Next, v51Pick } from './presets.js';
import { v26Ensure } from './settings.js';
import { reads } from './units.js';
import { clamp } from './util.js';

/** Race types, plus the two kinds of loose ground: each has its own drive mode. */
export const TUNE_FOR = { drift: 'Drift', offroad: 'Off-road park', dirt: 'Dirt tracks', ta: 'Time trial', race: 'Race', drag: 'Drag strip' };
const NAMES = { drift: 'Drift', offroad: 'Off-road', dirt: 'Dirt', ta: 'Sport / Track', race: 'Sport / Track', drag: 'Drag' };
const MOST = 8, LONGEST = 24, DEFS = Object.fromEntries(PARAM_DEFS.map(d => [d.k, d]));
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
  /** A slider within the limits of the part that opens it. */
  const narrow = d => { const r = d && !isFree(sim, car()) && kitOf(sim, car()).range[d.k]; return r ? { ...d, min: r[0], max: r[1] } : d; };
  const label = (k, p) => (k[0] === 'u' ? `${p.n} (custom)` : p.n);

  return {
    /** [{ def: from PARAM_DEFS, value, text, back: the value "revert" gives, backText, changed, idle: why it changes nothing in this race type, or '' }] */
    sliders() {
      const { list, where, aids, setup: road } = unused(sim), base = values(), was = reference().values, now = { ...base, ...setup(base) }, ref = { ...was, ...setup(was) };
      const here = { awdF: () => v27DriveOf(sim, car()) === 'awd', stability: () => !aids && hasAids(car()), soft: () => !road }; // each spring and bar has a slider of its own, but for v4.8's older tyres in Drift
      return [...PARAM_DEFS.filter(d => !here[d.k] || here[d.k]()).map(narrow), ...(road ? setupDefs(sim, car(), v27DriveOf(sim, car())) : [])].filter(d => isOpen(sim, car(), d.k)).map(d => {
        const def = reads(d, sim.save.opts);
        const value = clamp(+now[def.k], def.min, def.max), back = +ref[def.k];
        return { def, value, text: paramText(def, value), back, backText: paramText(def, back), changed: differs(value, back), idle: list.includes(def.k) ? `Changes nothing in ${where}.` : '' };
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
    /** The parts that open more settings than there are now: [{ id, n: name, have, opens: [slider] }]. Of parts that open the same, the first one. */
    shut() {
      const { setup: road } = unused(sim), seen = new Set(), own = sim.save.parts?.[car().id] || {}, list = [];
      for (const [id, p] of Object.entries(partsFor(car()))) {
        const opens = (p.opens || []).filter(k => !seen.has(k) && !isOpen(sim, car(), k) && (road || !SETUP_KEYS.includes(k)));
        if (opens.length) list.push({ id, n: p.n, have: own[id] !== undefined, opens });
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
      tuneOf(sim, car().id)[k] = clamp(+v, d.min, d.max);
      retuned(sim);
    },
    revert(k) {
      const back = reference().values[k];
      if (!SETUP_KEYS.includes(k) || back != null) { this.set(k, back); return; }
      delete tuneOf(sim, car().id)[k]; // as the car comes, also after it got heavier
      retuned(sim);
    },
    /** The differential in use, where it can be set: { value: a name from DIFFS or '', kinds: { name: text } }, or null. */
    get diff() { return unused(sim).setup && isFree(sim, car()) ? { value: diffOf(setup(values())), kinds: Object.fromEntries(Object.entries(DIFFS).map(([k, d]) => [k, d.name])) } : null; },
    setDiff(kind) {
      const d = Object.hasOwn(DIFFS, kind) && DIFFS[kind];
      if (!d) return;
      Object.assign(tuneOf(sim, car().id), { lockP: d.power, lockC: d.coast, preload: d.preload });
      retuned(sim);
    },
    revertAll() { delete sim.save.edits?.[car().id]?.[tag()]; setTune(sim, car().id, { ...reference().preset?.t }); retuned(sim); },

    /** Drive modes the car comes with, then the player's own: [{ key, name, about, own, on }] */
    presets() {
      const now = tag();
      return v38Presets(sim, car()).map(([key, p]) => ({ key, name: p.n, own: key[0] === 'u', on: key === now, about: p.d || (TYRES[p.ty] ? `${TYRES[p.ty].n} tyres` : '') }));
    },
    /** The drive modes this car may use, for the next run: [{ key, name, about, own, on, isDefault }]. isDefault: the race type starts on it. */
    driveModes() {
      const c = car(), now = v51Next(sim, c), first = v51Default(sim, c), all = this.presets().filter(p => p.key !== 's:Stock' || p.key === first || p.key === now);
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

    /** What the next run will use: { race, name, edited, facts: [text], no } */
    next() {
      const c = car(), id = v38Mode(sim), race = TUNE_FOR[id], now = tag(), want = v51Next(sim, c);
      if (['offroad', 'dirt'].includes(id) && !v48Allowed(c)) return { race, facts: [], no: 'This car can\u2019t go off-road.' };
      const preset = want === 'mine' ? null : v38Find(sim, c, want), stays = now === want || (want !== 'mine' && !preset), kept = sim.save.myTune[c.id];
      const tune = stays ? tuneOf(sim, c.id) : preset ? preset.t : kept?.t || {}, tyre = stays ? lookOf(sim, c).tyre : preset ? preset.ty || lookOf(sim, c).tyre : kept?.ty || 'sport';
      const all = { ...stock(), ...counts(tune, want) }, using = stays ? (now === 'mine' ? null : v38Find(sim, c, now)) : preset, full = using && { ...stock(), ...counts(using.t, want) }, [set, was] = [all, full || all].map(setup);
      const edited = !!stays && !!full && (PARAM_DEFS.some(d => differs(+all[d.k], +full[d.k])) || SETUP_KEYS.some(k => differs(set[k], was[k])) || (!!using.ty && using.ty !== tyre));
      const ride = Math.round(+all.ride || 0), steady = +all.stability;
      return {
        race, edited, name: using ? using.n : 'My sliders',
        facts: [`${(TYRES[tyre] || TYRES.sport).n} tyres`, `grip ${(all.grip / 1.4).toFixed(1)}/10`, ['ta', 'race', 'drag'].includes(id) ? aidWords(sim, c) : `stability control ${steady <= 0.001 || !hasAids(c) ? 'off' : steady.toFixed(2)}`, ...(ride ? [`ride ${ride > 0 ? '+' : ''}${ride} mm`] : []), v27DriveOf(sim, c).toUpperCase(), gearboxOf(sim, c)],
      };
    },

    /** The tune as text, in the live game's format. */
    toText() { return JSON.stringify({ car: car().id === 'mustang' ? 'mustang_dark_horse_sc' : car().id, carName: car().name, tune: { ...values(), ...angleIn(tuneOf(sim, car().id)) } }, null, 1); },
    /** Says whether the text held a tune. */
    fromText(text) {
      let tune;
      try { ({ tune } = JSON.parse(text)); } catch { return false; }
      if (!tune || typeof tune !== 'object') return false;
      const t = Object.fromEntries(PARAM_DEFS.filter(d => Number.isFinite(tune[d.k])).map(d => [d.k, clamp(tune[d.k], d.min, d.max)]));
      Object.assign(t, setupTune(tune), angleIn(tune));
      if (!Object.keys(t).length) return false;
      setTune(sim, car().id, t);
      retuned(sim);
      return true;
    },
  };
}
