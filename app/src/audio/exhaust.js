// Exhaust parts for the simulated engines: from parts with real sizes to the pipes that firing.wasm hangs on the engine (refit() in tools/engine-sound/src/firing/glue.cpp). No browser here.
// What each part does to the sound comes out of the pipes: the pulses run through them, are thrown back wherever the width changes, and lose treble to walls and packing. Figures, sources and estimates: docs/exhaust-bench.md.
import { clamp } from '../physics/util.js';

/** What each pipe of an engine's own exhaust is, in the order of cars.h. */
const ROLES = {
  coyote: 'front cat mid resonator rear muffler tail', itb: 'front cat mid resonator rear muffler tail', flat6: 'front cat mid resonator rear muffler tail', predator: 'front cat mid resonator rear muffler tail',
  ecoboost: 'turbo cat mid muffler tail', f1: 'turbo mid tail', gt40: 'front tail', lt2: 'front cat mid muffler tail', turbos: 'turbo cat mid muffler tail',
  m50: 'front cat mid resonator rear muffler tail', sr20: 'turbo cat mid resonator rear muffler tail', beams: 'front cat mid muffler tail',
};
const PLAIN = ['front', 'mid', 'rear'], V8 = ['coyote', 'predator', 'lt2', 'gt40'], FOURS = ['itb', 'sr20', 'beams'];
/** By the order in which they fire, for a V8 with a cross-plane crank: which bank a cylinder is in, and which pipe it goes to when the headers cross over. */
const BANKS = { coyote: [0, 1, 0, 1, 1, 0, 1, 0], predator: [0, 1, 0, 1, 1, 0, 1, 0], lt2: [0, 1, 0, 1, 1, 0, 1, 0], gt40: [0, 1, 0, 0, 1, 0, 1, 1] }, TURNS = [0, 1, 0, 1, 0, 1, 0, 1];
/** Fours fire 1-3-4-2. even: 1 with 4, 2 with 3, a pulse every 360 degrees in each pipe. uneven: 1 with 2, 3 with 4, after 180 and then 540. */
const DUAL = { even: [0, 1, 0, 1], uneven: [0, 1, 1, 0] };

/** Which headers an engine can have. */
export const headersFor = motor => ['stock', 'equal', ...(FOURS.includes(motor) ? ['pairs', 'dual'] : V8.includes(motor) ? ['pairs', motor === 'gt40' ? 'banks' : 'crossed'] : motor === 'm50' ? ['single'] : [])];
/** Two pipes that can be joined on their way: a V engine, a flat one, or a four with a pipe for each pair. */
export const canCross = (motor, parts) => (FOURS.includes(motor) ? parts?.header === 'dual' : motor !== 'f1' && !(motor === 'm50' && parts?.header === 'single'));

export const SOUND = 530; // m/s in the pipes of a warm exhaust, as in the simulation
/** A closed pipe on the side swallows the note whose wave is four times as long. */
export const sideLength = hz => SOUND / 4 / hz;

const mean = list => list.reduce((a, b) => a + b, 0) / list.length, round = (v, n = 3) => +v.toFixed(n);
function read(sheet, motor) {
  const n = sheet[0], roles = ROLES[motor].split(' ');
  return { lens: sheet.slice(14, 14 + n), banks: sheet.slice(22, 22 + n), pipes: roles.map((role, i) => { const [len, dia, loss, gain, resist] = sheet.slice(30 + 5 * i, 35 + 5 * i); return { role, len, dia, loss, gain, resist }; }) };
}

/** The sizes of an engine's own exhaust, in metres and millimetres, for the sliders. sheet: what the simulation says. */
export function stockSizes(motor, sheet) {
  const { lens, pipes } = read(sheet, motor), at = role => pipes.find(p => p.role === role), mid = at('mid') || at('front'), box = role => at(role) || {};
  return {
    primary: round(mean(lens)), bore: round(sheet[1] * 1000, 1), spread: round(Math.max(...lens) - Math.min(...lens)), second: 0.45,
    pipe: round(pipes.filter(p => PLAIN.includes(p.role)).reduce((t, p) => t + p.len, 0)), dia: round(mid.dia * 1000, 1),
    resLen: box('resonator').len ?? 0.4, resDia: round((box('resonator').dia ?? 0.1) * 1000, 1), mufLen: box('muffler').len ?? 0.45, mufDia: round((box('muffler').dia ?? 0.13) * 1000, 1),
    tail: at('tail').len, tip: round(at('tail').dia * 1000, 1), pops: sheet[9], side: 0,
    has: { cat: !!at('cat'), resonator: !!at('resonator'), muffler: !!at('muffler'), turbo: !!at('turbo') },
  };
}

/** A pipe of another size: the wall takes more treble the longer and the narrower it is, and so does the packing of a longer box. */
const sized = (p, len = p.len, dia = p.dia, wall = dia / p.dia) => ({ ...p, len, dia, loss: clamp(p.loss * p.len / len * wall, 150, 16000), gain: p.gain ** (len / p.len) });
/** Boxes, as pipes one after another. d: the pipe that goes in and out. */
const BOXES = {
  packed: (len, dia) => [{ len, dia, loss: 1600 * 0.45 / len, gain: 0.965 }], // straight through: a pipe with holes, wool around it
  chambers: (len, dia, d) => [{ len: len * 0.42, dia, loss: 8000, gain: 0.975 }, { len: 0.04, dia: d * 0.85, loss: 12000, gain: 0.99 }, { len: len * 0.58, dia, loss: 8000, gain: 0.975 }], // two empty rooms with a narrow way between them
  quiet: (len, dia, d) => [{ len: len * 0.45, dia, loss: 1500, gain: 0.95 }, { len: len * 1.3, dia: d * 0.75, loss: 5000, gain: 0.96 }, { len: len * 0.55, dia, loss: 1500, gain: 0.95 }], // three times to and fro, as in a family car
};
const RESONATOR = (len, dia) => ({ len, dia, loss: 1100 * 0.4 / len, gain: 0.97 });

/**
 * The exhaust for the simulation. sheet: the engine's own, as the simulation gives it. parts, all optional, whatever is missing stays the engine's own:
 * header: one of headersFor(); pairs: 'even' or 'uneven' (DUAL); primary, second (m), bore (mm): its pipes; spread (m): the longest pipe less the shortest
 * cat: 'sport' or 'none'; pipe (m), dia (mm): the pipe under the car; cross: 'none', 'h' or 'x'; side (Hz): a closed pipe that swallows this note
 * res: 'none' or 'packed', resLen (m), resDia (mm); muf: 'none' or one of BOXES, mufLen, mufDia; tail (m), tip (mm); pops: 0 to 1.5
 */
export function fit(motor, sheet, parts = {}) {
  const out = Array.from(sheet), own = stockSizes(motor, sheet), { lens, banks, pipes } = read(sheet, motor), get = key => parts[key] ?? own[key], n = lens.length, header = headersFor(motor).includes(parts.header) ? parts.header : 'stock';
  // Header
  const primary = get('primary'), middle = own.primary, spread = parts.spread ?? (header === 'stock' ? own.spread : 0), before = own.spread || 1;
  const shape = own.spread ? lens.map(l => (l - middle) / before) : lens.map((_, i) => ((i * 5 % n) / (n - 1) - 0.5)); // who is long and who is short stays
  lens.forEach((_, i) => { out[14 + i] = clamp(primary + shape[i] * spread, 0.08, 2.5); });
  out[1] = get('bore') / 1000;
  const uneven = parts.pairs === 'uneven' ? 'uneven' : 'even';
  const to = { crossed: TURNS, banks: BANKS[motor], single: lens.map(() => 0), dual: DUAL[uneven] }[header] || banks;
  lens.forEach((_, i) => { out[22 + i] = to[i]; });
  out[2] = header === 'pairs' ? (uneven === 'uneven' ? 2 : 1) : 0;
  out[3] = get('second');
  out[4] = out[1] * 1.15; // a little wider than the first pipes, as on real ones
  // The pipes under the car
  const wide = get('dia') / own.dia, longer = get('pipe') / (own.pipe || 1), d = get('dia') / 1000;
  let list = pipes.map(p => (PLAIN.includes(p.role) ? sized(p, p.len * longer, p.dia * wide) : p.role === 'tail' ? sized(p, get('tail'), parts.tip ? parts.tip / 1000 : p.dia * wide) : p));
  const swap = (role, make) => { list = list.flatMap(p => (p.role === role ? make(p) : [p])); };
  const empty = p => [{ role: 'mid', len: p.len, dia: d, loss: 9000, gain: 0.98 }];
  if (parts.cat === 'sport') swap('cat', p => [{ ...p, resist: p.resist * 0.5, loss: 9000 }]);
  if (parts.cat === 'none') swap('cat', empty);
  const box = (role, kind, len, dia, make) => {
    if (kind === 'none') swap(role, empty);
    else if (kind) swap(role, () => make().map(p => ({ ...p, role })));
    else if (own.has[role]) swap(role, p => [sized(p, len, dia, 1)]);
  };
  if (parts.res === 'packed' && !own.has.resonator) { // it takes the place of a piece of the pipe
    const at = list.findLastIndex(p => PLAIN.includes(p.role)), p = list[at], len = Math.min(get('resLen'), p.len * 0.6 || 0.3), rest = (p.len - len) / 2;
    list.splice(at, 1, sized(p, Math.max(0.1, rest)), { ...p, role: 'resonator', len }, { ...sized(p, Math.max(0.1, rest)), role: 'rear' });
  }
  const { res, muf } = parts;
  box('resonator', res, get('resLen'), get('resDia') / 1000, () => [RESONATOR(get('resLen'), get('resDia') / 1000)]);
  if (muf && muf !== 'none' && !own.has.muffler) list.splice(list.findIndex(p => p.role === 'tail'), 0, { role: 'muffler' });
  box('muffler', muf, get('mufLen'), get('mufDia') / 1000, () => (BOXES[muf] || BOXES.packed)(get('mufLen'), get('mufDia') / 1000, d));
  // Where the two sides meet: behind the same part as before
  const after = role => list.findLastIndex(p => p.role === role), last = list.findLastIndex(p => p.role !== 'tail' && p.role !== 'muffler'), was = sheet[5];
  out[5] = was >= 0 && after(pipes[was].role) >= 0 ? after(pipes[was].role) : last;
  if (parts.cross && ((list[out[5]].resist || 0) > 0 || (list[out[5] + 1]?.resist || 0) > 0)) out[5] = last; // the simulation can't join pipes right at a catalyst
  out[6] = !canCross(motor, parts) ? 0 : parts.cross ? { none: 0, h: 0.35, x: 0.85 }[parts.cross] ?? 0 : header === 'dual' ? 0 : sheet[6];
  out[9] = get('pops');
  if (parts.side > 0) { out[10] = last; out[11] = clamp(sideLength(parts.side), 0.1, 3); out[12] = d; } else out[10] = -1; // before the muffler, where nothing resists the flow
  if (parts.side > 0 && ((list[last].resist || 0) > 0 || (list[last + 1].resist || 0) > 0)) out[10] = -1;
  out[13] = list.length;
  list.forEach((p, i) => { [p.len, p.dia, p.loss, p.gain, p.resist || 0].forEach((v, k) => { out[30 + 5 * i + k] = v; }); });
  out.pipes = list;
  return out;
}

const NUMBERS = { primary: [0.1, 1.5], second: [0.1, 1.2], bore: [25, 65], spread: [0, 0.6], pipe: [0.2, 5], dia: [35, 110], side: [40, 400], resLen: [0.15, 1], resDia: [60, 200], mufLen: [0.15, 1], mufDia: [70, 260], tail: [0.1, 2], tip: [35, 160], pops: [0, 1.5] };
const WORDS = { header: ['equal', 'pairs', 'dual', 'crossed', 'banks', 'single'], pairs: ['uneven'], cat: ['sport', 'none'], cross: ['none', 'h', 'x'], res: ['none', 'packed'], muf: ['none', 'packed', 'chambers', 'quiet'] };
export const LIMITS = NUMBERS;
/** Parts from a link or a saved list: only what is known and possible. */
export function readParts(raw) {
  const parts = {};
  for (const [key, all] of Object.entries(WORDS)) if (all.includes(raw?.[key])) parts[key] = raw[key];
  for (const [key, [low, high]] of Object.entries(NUMBERS)) if (raw?.[key] != null && raw[key] !== '' && Number.isFinite(+raw[key])) parts[key] = clamp(+raw[key], low, high);
  if (parts.side === undefined) delete parts.side;
  return parts;
}
