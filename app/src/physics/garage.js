// What the garage shows and changes: figures, paint, looks, tyres and upgrades. No screen here.
import { TYRES } from './car-data.js';
import { colorOf, curCar, effParams, lookOf, mayDrive, refreshParams, setLook, upLevel, v27DriveOf, v27DriveOfDefault, v48HasOffMode, v48NoKit } from './cars.js';
import { v4pStop } from './brakes.js';
import { placeOf } from './chassis.js';
import { V42_DCAP, V4P_TPL, v4pAutoCls, v4pEnv, v4pInfo, v4pModelOf, v4pRun } from './drivetrain.js';
import { persist } from './events.js';
import { v26Ensure } from './settings.js';
import { sizesOf } from './tyre-size.js';
import { clamp } from './util.js';

export const COLORS = [['Race Red', '#b3090b'], ['Oxford White', '#f1f1f1'], ['Shadow Black', '#17181a'], ['Grabber Blue', '#1d8fe0'], ['Yellow Splash', '#f2cc00'], ['Code Orange', '#ff6a13'], ['Carbonized Gray', '#6b7078'], ['Eruption Green', '#6fbf1d']];
export const STRIPE_COLS = [['White', '#f4f4f4'], ['Black', '#141416'], ['Silver', '#a9adb3'], ['Gunmetal', '#4a4e55'], ['Race Red', '#c10d10'], ['Grabber Blue', '#1d8fe0'], ['Ford Blue', '#0a2a8a'], ['Gold', '#c8a23a'], ['Orange', '#ff6a13'], ['Yellow', '#f2cc00']];
export const DRIVES = { rwd: 'RWD (rear-wheel drive)', fwd: 'FWD (front-wheel drive)', awd: 'AWD (all-wheel drive)' };
const UPGRADES = [
  { k: 'engine', name: 'Supercharger Package', desc: '+8% power and +4% top speed per level' },
  { k: 'tires', name: 'Performance Tyres', desc: '+6% grip per level (more control)' },
  { k: 'susp', name: 'MagneRide Dampers', desc: '+12% stability, +5% response per level' },
  { k: 'steer', name: 'Steering Rack', desc: '+5% steering rate per level' },
  { k: 'turbo', name: 'Nitrous Boost', desc: 'Level 1 unlocks a nitrous boost (Shift) in time attack, race and drag. More levels: stronger, faster recharge. Not used in Drift mode' },
  { k: 'kit', name: 'Drift Kit', desc: '+10% drift score per level' },
];
export const MAX_LEVEL = 5;
export const upCost = level => Math.round(150 * Math.pow(level + 1, 1.8) / 10) * 10;
const GEARBOX = {
  mustang: '7-speed dual-clutch', chevrolet_corvette_c8: '8-speed dual-clutch', ford_gt_2017: '7-speed dual-clutch', ford_gt40_1968: '5-speed manual', f150_raptor_r: '10-speed automatic',
  toyota_ae86_trueno: '5-speed manual', bmw_525i_e34_1990: '5-speed manual', nissan_silvia_s13_1992: '5-speed manual', redbull_rb22_2026: '8-speed sequential', porsche_911_gt3rs_992_2023: '7-speed PDK (dual-clutch)', porsche_911_turbo_s_2021: '8-speed PDK (dual-clutch)', ford_mustang_gtd_2025: '8-speed dual-clutch',
  ford_shelby_gt500_2020: '7-speed dual-clutch', ford_mustang_mach1_2021: '6-speed manual', ford_bronco_4dr_2022: '10-speed automatic',
};
const isObject = v => !!v && typeof v === 'object' && !Array.isArray(v);

/** The gearbox in words, such as "7-speed dual-clutch". */
export function gearboxOf(sim, car) {
  const own = car.pkg?.perf?.tx;
  if (typeof own === 'string' && own) return own.slice(0, 40);
  if (GEARBOX[car.id]) return GEARBOX[car.id];
  const M = v4pModelOf(sim, car), shift = +(M.info.sp.shift || 0.12);
  return `${M.N}-speed ${shift <= 0.07 ? 'dual-clutch' : shift >= 0.3 ? 'manual' : 'automatic'}`;
}

/** After a change to the car in use, also in the middle of a run. */
export function retuned(sim) {
  refit(sim);
  persist(sim);
}
/** Brings the run that is going on up to date with the tune and the upgrades: its engine and brakes keep numbers of their own. */
export function refit(sim) {
  refreshParams(sim);
  const c = sim.G;
  if (!c || c.car !== curCar(sim)) return;
  if (c.v4p && c.v4pE) c.v4pE = v4pEnv(sim, c.car, c);
  if (c.v4pB) c.v4pB.E = v4pEnv(sim, c.car, c);
}
/** What the car does not use where it drives now, or would drive next: [slider], and where that is, in words. aids: ABS, traction and stability control work there. setup: springs, bars, tyre pressures and differential do. */
export function unused(sim) {
  const c = sim.mode === 'play' && sim.G, { save, P } = sim, mode = c ? c.gm : save.gm?.mode || 'drift', { drift, dirt } = placeOf(sim);
  const model = save.opts.tyreModel, tyres = drift ? model !== 'new' && model !== 'classic' : dirt && mode !== 'drag'; // the four tyres of tyres-sim.js drive the car
  const list = tyres ? ['oversteer', 'steerRate', 'yawResp'] : []; // there the tyres and the weight decide how the car turns
  if (tyres && drift && P.drive === 'awd') list.push('awdF');
  if (tyres && drift && dirt) list.push('grip');
  return { list, aids: !drift && (!dirt || mode === 'drag'), setup: tyres || (!dirt && !drift), where: `${drift ? 'Drift' : 'this race type'}${dirt ? ' on dirt' : ''}` };
}

/** sim: from createState(). Everything is about the car in use unless a car id is given. */
export function createGarage(sim) {
  const save = () => sim.save, cur = () => curCar(sim), car = id => sim.CARS[id] || cur(), part = name => (isObject(save()[name]) ? save()[name] : (save()[name] = {}));
  const pay = cost => {
    const have = Math.max(0, Math.floor(+save().credits || 0));
    if (have < cost) return false;
    save().credits = have - cost;
    return true;
  };

  return {
    get credits() { return Math.max(0, Math.floor(+save().credits || 0)); },
    /** [{ id, name, desc, author, credit, builtin, line: "795 hp · RWD · Hypercar" }] */
    cars() {
      return Object.values(sim.CARS).map(c => {
        const info = v4pInfo(sim, c), hp = info.real && info.sp.hp ? info.sp.hp : effParams(sim, c).power * 1.25;
        const kind = v48NoKit(c) ? 'Formula' : v48HasOffMode(c) ? 'Off-roader' : V4P_TPL[v4pAutoCls(c)].n;
        return { id: c.id, name: c.name, desc: c.desc || '', author: c.author || '', credit: c.pkg?.credit || '', builtin: !!c.builtin, line: `${Math.round(hp)} hp · ${v27DriveOf(sim, c).toUpperCase()} · ${kind}` };
      });
    },
    get car() { const { id, name, desc = '', author = '', len, h } = cur(); return { id, name, desc, author, len, h }; },
    /** The car itself, for its sound. */
    get raw() { return cur(); },
    /** The car's figures with its tune and upgrades: [[text, share of the bar]]. */
    figures() {
      const b = effParams(sim), bars = [[`Power ${Math.round(b.power * 1.25)} hp`, b.power / 800], [`Top speed ${Math.round(b.maxSpeed * 0.22)} mph`, b.maxSpeed / 1000], [`Grip ${(b.grip / 1.4).toFixed(1)}/10`, b.grip / 14], ['Agility', b.steerRate / 4], ['Off-road', b.offroad]];
      return bars.map(([text, share]) => [text, clamp(share, 0, 1)]);
    },

    get paint() { return colorOf(sim).toLowerCase(); },
    paints() {
      const own = cur().color?.toLowerCase(), list = COLORS.slice();
      if (!cur().builtin && own && !list.some(p => p[1] === own)) list.unshift(['The car\u2019s own', own]);
      return list;
    },
    setPaint(hex) {
      if (!/^#[0-9a-f]{6}$/i.test(hex)) return;
      if (cur().id === 'mustang') save().color = hex.toLowerCase(); else part('colorBy')[cur().id] = hex.toLowerCase();
      persist(sim);
    },
    get look() { return lookOf(sim); },
    /** patch: any of stripe, sCol, sW, pin, wStyle, wFin, fit with the sizes of the wheels, and et with their offsets. */
    setLook(patch) { setLook(sim, cur(), patch); retuned(sim); },
    /** Its tyres and rims, as tyre-size.js writes them: { stock: { front, back }, now: { front, back } }. */
    wheelSizes() { return sizesOf(cur().id, cur().pkg?.mesh?.wheels || [], lookOf(sim)); },
    /** sizes: { front, back }, or null for the ones it came with. more: what changes with them, such as et or wStyle. */
    setWheelSizes(fit, more) { setLook(sim, cur(), { fit, rim: null, side: null, wWid: 1, ...(fit ? {} : { et: null }), ...more }); retuned(sim); },
    get tyre() { return lookOf(sim).tyre; },
    setTyre(tyre) { if (Object.hasOwn(TYRES, tyre)) { setLook(sim, cur(), { tyre }); retuned(sim); } },
    /** The player's choice of driven wheels ('' for the car's own), what is used now, and the car's own. */
    get drive() { return { chosen: save().driveBy?.[cur().id] || '', now: v27DriveOf(sim, cur()), own: v27DriveOfDefault(cur()) }; },
    setDrive(drive) {
      if (Object.hasOwn(DRIVES, drive)) part('driveBy')[cur().id] = drive; else delete part('driveBy')[cur().id];
      retuned(sim);
    },

    /** on: it counts now. false when there is none yet, or when the player has taken it off. idle: why it changes nothing in the race type picked, or ''. */
    upgrades() {
      const { list, where } = unused(sim), drift = (sim.save.gm?.mode || 'drift') === 'drift';
      const idle = { steer: list.includes('steerRate'), susp: list.includes('yawResp') && !(sim.P.stability > 0), turbo: drift, kit: !drift };
      return UPGRADES.map(u => { const level = clamp(Math.floor(+part('up')[u.k] || 0), 0, MAX_LEVEL); return { ...u, level, on: upLevel(sim, u.k) > 0, cost: level < MAX_LEVEL ? upCost(level) : null, idle: idle[u.k] ? `Changes nothing in ${where} with this tune.` : '' }; });
    },
    /** Buys one level. Says whether it worked: never without the credits, never past the last level. */
    buy(k) {
      const u = this.upgrades().find(x => x.k === k);
      if (!u || u.cost == null || !pay(u.cost)) return false;
      part('up')[k] = u.level + 1;
      delete part('upOff')[k];
      retuned(sim);
      return true;
    },
    /** Takes an upgrade off the cars, or puts it back. Its levels stay bought. */
    fit(k, on) {
      if (!this.upgrades().some(u => u.k === k && u.level)) return;
      if (on) delete part('upOff')[k]; else part('upOff')[k] = 1;
      retuned(sim);
    },
    /** May the car in use, or the one with this id, drive this track? See mayDrive in cars.js. */
    allowed(track, id) { return !id || sim.CARS[id] ? mayDrive(sim, id ? sim.CARS[id] : cur(), track) : 'never'; },

    /** kind: 'c' for a car, 't' for a track. */
    isFavourite(kind, id) { return !!part('fav')[`${kind}:${id}`]; },
    toggleFavourite(kind, id) { const f = part('fav'), k = `${kind}:${id}`; if (f[k]) delete f[k]; else f[k] = 1; persist(sim); },
    /** Ids, the last one first. */
    recent(kind) { v26Ensure(sim); return kind === 'c' ? save().recentC : save().recentT; },

    /** Published figures beside what the game does: { name, real, source, brakes, about, rows: [[what, published, in the game]] }. Takes some 50 ms. */
    performance() {
      const c = cur(), M = v4pModelOf(sim, c), I = M.info, sp = I.sp, stock = v4pRun(M, 40, { full: false }), drift = v4pRun(M, 25, { muCap: V42_DCAP }), secs = v => (v == null ? '-' : `${v.toFixed(1)} s`);
      const rows = [
        ['0-60 mph', sp.t60 ? `${sp.t60} s` : '-', secs(stock.t60)], ['0-100 mph', sp.t100 ? `${sp.t100} s` : '-', secs(stock.t100)],
        ['1/4 mile', sp.q ? `${sp.q} s${sp.trap ? ` @ ${sp.trap}` : ''}` : '-', stock.q ? `${stock.q.toFixed(2)} s @ ${stock.trap.toFixed(0)}` : '-'],
        ['0-60 on drift tyres', '-', secs(drift.t60)], ['0-100 on drift tyres', '-', secs(drift.t100)],
        ['Top speed', sp.vmax ? `${Math.round(sp.vmax)} mph${sp.lim ? ' (limited)' : ''}` : '-', `${Math.round(v4pRun(M, 90, { full: true }).vmax)} mph`],
      ];
      if (M.bd) for (const mph of [70, 60]) rows.push([`${mph}-0 mph`, M.bd[`b${mph}`] ? `${M.bd[`b${mph}`]} ft` : '-', `${Math.round(v4pStop(M, mph, M.mub))} ft`]);
      return { name: c.name, real: !!I.real, source: I.src, brakes: M.bd?.src || '', about: `${sp.hp} hp · ${Math.round(sp.kg)} kg · ${String(sp.drive || 'rwd').toUpperCase()} · ${gearboxOf(sim, c)}`, rows };
    },
    /** Performance class, for cars without published figures: undefined for the others. */
    get perfClass() {
      const c = cur();
      if (v4pInfo(sim, c).real) return undefined;
      const chosen = save().perfCls?.[c.id];
      return { chosen: Object.hasOwn(V4P_TPL, chosen) ? chosen : '', auto: V4P_TPL[v4pAutoCls(c)].n, all: Object.fromEntries(Object.entries(V4P_TPL).map(([k, t]) => [k, t.n])) };
    },
    setPerfClass(k) { if (Object.hasOwn(V4P_TPL, k)) part('perfCls')[cur().id] = k; else delete part('perfCls')[cur().id]; persist(sim); },
    carName: id => car(id).name,
    /** The published figures of a car, as a car file holds them (`perf`), if there are any. */
    published(id) {
      const { real, sp, src } = v4pInfo(sim, car(id));
      return real ? Object.fromEntries(Object.entries({ ...sp, src }).filter(([k, v]) => !['n', 'drive', 'cls'].includes(k) && v != null)) : undefined;
    },
  };
}
