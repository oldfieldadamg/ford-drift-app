// The kinds of engine and what a car file may say about its sound. No browser here.
import { clamp } from '../physics/util.js';

// cyl, banks: cylinders and the exhaust each one uses. res: [Hz, Q, gain] of the exhaust. det: how much the banks differ. rough: how uneven it runs.
export const ENGINES = {
  v8sc: { name: 'Supercharged cross-plane V8', cyl: 8, banks: [0, 1, 0, 1, 1, 0, 1, 0], idle: 800, red: 7500, res: [[92, 3.5, 1], [300, 3, 0.8], [1150, 2.2, 0.35]], det: 1.08, rough: 0.14, whine: 1, drive: 1.6 },
  v8fp: { name: 'Flat-plane V8', cyl: 8, banks: [0, 1, 0, 1, 0, 1, 0, 1], idle: 950, red: 8400, res: [[140, 3, 1], [480, 3, 0.8], [1750, 2, 0.45]], det: 1.03, rough: 0.05, drive: 1.9 },
  v6tt: { name: 'Twin-turbo V6', cyl: 6, banks: [0, 1, 0, 1, 0, 1], idle: 750, red: 6900, res: [[118, 3, 1], [420, 2.5, 0.7], [1400, 2, 0.35]], det: 1.05, rough: 0.07, turbo: 1, drive: 1.4 },
  i4t: { name: 'Turbo inline-4', cyl: 4, banks: [0, 0, 0, 0], idle: 900, red: 7000, res: [[165, 3, 1], [620, 2.5, 0.75], [2100, 2, 0.4]], det: 1, rough: 0.05, turbo: 1, drive: 1.5 },
  v10: { name: 'Naturally aspirated V10', cyl: 10, banks: [0, 1, 0, 1, 0, 1, 0, 1, 0, 1], idle: 1000, red: 8700, res: [[175, 3, 1], [560, 3, 0.8], [2050, 2, 0.5]], det: 1.04, rough: 0.04, drive: 1.9 },
};
export const INDUCTION = { na: 'Naturally aspirated', turbo: 'Turbocharged', sc: 'Supercharged' };
export const LIMITERS = { hard: 'Hard cut (bang bang)', soft: 'Soft cut (smooth bounce)', pops: 'Crackle and pop' };
export const CLIPS = { start: 'Engine start', shift: 'Gear change', bov: 'Turbo blow-off', pop: 'Backfire / pop', limiter: 'Rev limiter hit' }; // short sounds a car can bring

const known = (list, k) => Object.hasOwn(list, k), number = v => Number.isFinite(+v), listOf = v => (Array.isArray(v) ? v : []);
const recording = (f, least) => typeof f?.b64 === 'string' && f.b64.length > least;

/** The `sound` of a car file with everything odd replaced: { type: 'synth', preset } or { type: 'samples', idle, red, files }, with ind, indVol, pops, lim and fx if given. */
export function readSound(s) {
  s = s && typeof s === 'object' ? s : {};
  let out;
  if (s.type === 'samples') {
    const files = listOf(s.files).filter(f => recording(f, 100)).slice(0, 24).map(f => ({ name: String(f.name || 'sample').slice(0, 60), rpm: clamp(Math.round(+f.rpm || 1000), 300, 20000), load: f.load ? 1 : 0, mime: String(f.mime || 'audio/wav').slice(0, 40), b64: f.b64 }));
    const all = files.map(f => f.rpm);
    if (files.length) out = { type: 'samples', idle: clamp(Math.round(+s.idle || Math.min(...all)), 300, 5000), red: clamp(Math.round(+s.red || Math.max(...all)), 1500, 20000), files };
  }
  out ||= { type: 'synth', preset: known(ENGINES, s.preset) ? s.preset : 'v8sc' };
  if (known(INDUCTION, s.ind)) out.ind = s.ind;
  for (const k of ['indVol', 'pops']) if (number(s[k])) out[k] = clamp(+s[k], 0, 2);
  if (known(LIMITERS, s.lim)) out.lim = s.lim;
  const fx = Object.fromEntries(Object.keys(CLIPS).filter(k => recording(s.fx?.[k], 100) && s.fx[k].b64.length < 3e6).map(k => [k, { name: String(s.fx[k].name || k).slice(0, 60), mime: String(s.fx[k].mime || 'audio/wav').slice(0, 40), b64: s.fx[k].b64 }]));
  if (Object.keys(fx).length) out.fx = fx;
  return out;
}

/** What the rev model needs to know. s: from readSound(). points: revs of the loops, on and off the gas. offQuiet: there are no recordings off the gas. */
export function engineOf(s) {
  const own = s.type === 'samples', E = ENGINES[s.preset] || ENGINES.v8sc;
  const settings = { ind: s.ind || (own ? 'na' : E.whine ? 'sc' : E.turbo ? 'turbo' : 'na'), indVol: s.indVol ?? 1, pops: s.pops ?? 1, lim: s.lim || 'hard' };
  if (!own) return { idle: E.idle, red: E.red, on: rpmPoints(E), off: rpmPoints(E), offQuiet: false, settings };
  const revs = load => s.files.filter(f => f.load === load).map(f => f.rpm).sort((a, b) => a - b), on = revs(1), off = revs(0);
  return { idle: s.idle, red: s.red, on: on.length ? on : off, off: off.length ? off : on, offQuiet: !off.length, settings };
}

export const rpmPoints = E => Array.from({ length: 7 }, (_, i) => Math.round(E.idle * (E.red * 1.02 / E.idle) ** (i / 6)));
