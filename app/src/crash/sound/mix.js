// Puts the sound of a crash together, as a camera in the hall or in the car would record it. In pascals up to the microphone.
import { fft, roomFor } from './fft.js';
import { hall } from './hall.js';
import { BANDS, SR, noise } from './noise.js';
import { voice } from './voices.js';
export { SR };
const FAR = 5, NEAR = 1, SEAT = 0.5, RHO_C = 413, C = 343; // m from the car to the camera in the hall, from the metal and from the airbag to one in the cabin
/** Pascals of a sound of one joule, if it lasted a second, so far away; half of it goes into the floor's half of the room and comes back. */
const heard = far => Math.sqrt(2 * RHO_C / (4 * Math.PI * far * far));
/** Which voice each event has, and how loud it is beside its energy. */
const VOICES = { skin: 'skin', frame: 'frame', cover: 'cover', rub: 'rub', grit: 'grit', tyre: 'tyre', screen: 'screen', pane: 'pane', lens: 'lens', clip: 'clip', cube: 'cube', chip: 'chip', part: 'part' }, INSIDE = { belt: [['belt', 1]], bag: [['gas', 0.75], ['push', 0.25]], curtain: [['gas', 0.8], ['push', 0.2]], thud: [['thud', 1]], tap: [['tap', 1]] };
const SIZED = /skin|frame|cover|rub|screen|lens|clip|part/;
/** How much deeper it all is at a rate: far less than a slowed recording would be. */
const pitch = rate => rate < 1 ? rate ** 0.45 : 1;
/** How far apart in pitch two blows of the same strength are, octaves up and down: every fold is a plate of another size. Without it the few voices repeat and thousands of folds are heard as one note (docs/crash.md, "The recognizer"). */
const VARY = 0.5;
let steady = null;
/** Noise without an end, shaped by loud(f): for tires. */
const carpet = loud => { steady ??= noise(65536, 91); const out = new Float32Array(65536); BANDS.forEach((f, b) => { const a = loud(f); if (a > 1e-3) for (let i = 0; i < 65536; i++) out[i] += a * steady[b][i]; }); let e = 0; for (const v of out) e += v * v; const k = 1 / Math.sqrt(e / 65536); return out.map(v => v * k); };
let ROLL = null, SCRUB = null, SQUEAL = null;

/** The sound before any room: what comes from the car's metal and glass (out) and from inside the cabin (inn). */
function stems(score, rate, first, n) {
  const out = new Float32Array(n), inn = new Float32Array(n), deep = pitch(rate), at = t => Math.round(t / rate * SR) - first, loudest = score.events.reduce((m, e) => Math.max(m, e.E), 0); let chance = 0; const rnd = () => (chance = chance * 48271 % 2147483647) / 2147483647;
  const add = (l, t, g, a, vary = VARY) => { const q = deep * 2 ** (vary * (rnd() * 2 - 1)), i = at(t), skip = Math.max(0, -i), most = a < 0.02 ? 1900 : g.length, m = Math.min(Math.floor((Math.min(most, g.length) - 1) / q), n - i), end = most < g.length ? 400 : 0; a *= Math.sqrt(q) * (rnd() < 0.5 ? -1 : 1); for (let k = skip; k < m; k++) { const p = k * q, j = p | 0; l[i + k] += a * (g[j] + (g[j + 1] - g[j]) * (p - j)) * (end && k > m - end ? (m - k) / end : 1); } };
  let number = 0; for (const e of score.events) { chance = 1 + ++number * 69621 % 2147483646; if (e.E < loudest * 1e-8 || at(e.t) >= n || at(e.t) < -SR / deep) continue; rnd(); const a = Math.sqrt(e.E), which = Math.floor(rnd() * 3), own = INSIDE[e.what]; if (own) { for (const [v, part] of own) add(inn, e.t, voice(v, 0, which), a * Math.sqrt(part)); continue; } const size = SIZED.test(e.what) ? Math.max(0, Math.min(3, Math.floor(Math.log10(e.E) + 4.5 + rnd()))) : 0; add(out, e.t, voice(VOICES[e.what], size, which), a); }
  return { out, inn };
}
/** x through rooms a and b at once. */
function through(x, a, b) {
  const n = roomFor(x.length + a.length), re = new Float64Array(n), im = new Float64Array(n), hr = new Float64Array(n), hi = new Float64Array(n); re.set(x); hr.set(a); hi.set(b); fft(re, im); fft(hr, hi);
  for (let i = 0; i < n; i++) { const r = re[i] * hr[i] - im[i] * hi[i]; im[i] = re[i] * hi[i] + im[i] * hr[i]; re[i] = r; } fft(re, im, true); return [re, im];
}
const low = (l, f, times = 1) => { const k = 1 - Math.exp(-2 * Math.PI * f / SR); for (let t = 0; t < times; t++) { let y = 0; for (let i = 0; i < l.length; i++) l[i] = y += (l[i] - y) * k; } return l; };
const high = (l, f) => { const k = Math.exp(-2 * Math.PI * f / SR); let y = 0, x = 0; for (let i = 0; i < l.length; i++) { const v = l[i]; y = k * (y + v - x); x = v; l[i] = y; } return l; };
let room = null;
/** A car's cabin, 3 m³ (106 cu ft): it fades within a tenth of a second, and half a metre from a sound its echo is already twice as strong (0.057 √(V / T)); the deep tones have nowhere to go. After that one hears the hall through the windows. */
const cabin = () => { if (room) return room; const n = Math.round(0.12 * SR), outside = hall(), make = seed => { const set = noise(4096, seed), l = new Float32Array(n); BANDS.forEach((f, b) => { const T = f < 200 ? 0.12 : 0.07, down = 6.91 / T / SR, a = Math.sqrt((f < 200 ? 4 : 2) * 2 * down * 2 * f * (2 ** 0.25 - 2 ** -0.25) / SR); for (let i = 40; i < n; i++) l[i] += a * set[b][i] * Math.exp(-down * i); }); return outside[seed - 3].map((v, i) => 0.15 * v + (l[i] || 0)); }; return room = [make(3), make(4)]; };

/** Pascals of the loudest moment, worked out from the energies alone, so that every stretch of a film is set to the same loudness. In the cabin the airbag counts little: it overloads the camera, as in the films of real tests. */
function loudest(score, rate, where) {
  const bin = 0.01, fade = Math.exp(-bin / (0.03 / pitch(rate))), n = Math.ceil(score.long / rate / bin) + 1, sum = new Float32Array(n), inside = where === 'cabin', open = score.open; let e = 0, most = 0;
  for (const v of score.events) { const i = Math.floor(v.t / rate / bin); if (i >= 0 && i < n) sum[i] += v.E * (INSIDE[v.what] ? inside ? (heard(SEAT) * 0.25) ** 2 : (0.25 * heard(FAR)) ** 2 : inside ? (heard(NEAR) * (v.t > open ? 0.55 : 0.4)) ** 2 : heard(FAR) ** 2); }
  for (const v of sum) { e = e * fade + v; most = Math.max(most, e); } return Math.sqrt(most / 0.03 * pitch(rate)) * LOUD[where];
}
const LOUD = { hall: 0.8, cabin: 3.2 }, USUAL = { hall: 18, cabin: 200 }, // how much louder the echo makes it, measured; pascals of most of our crashes at real speed
  BEFORE = 2.6, AFTER = 2.6; // s of sound that are worked out before a stretch, for the echo in it, and after the end of the film

/**
 * score: of scoreOf(). rate: 1 is real time, 0.05 a twentieth of it: every event comes later, sounds longer and deeper, but far less than a slowed recording would. where: 'hall' or 'cabin'. cut: from when to when, in seconds of the film; without it all of it, with the last echo. level: of another mix, to be as loud as that one.
 * Returns { sound: [left, right], from: s of its first sample, the touch being 0, level }.
 */
export function mix(score, { rate = 1, where = 'hall', level = null, cut = null } = {}) {
  const begin = rate < 1 ? -0.3 : -1.4, end = score.long / rate + AFTER, want = cut ? [Math.max(begin, cut[0] / rate), Math.min(end, cut[1] / rate)] : [begin, end], first = Math.round(Math.max(begin, want[0] - BEFORE) * SR), from = first / SR, n = Math.max(1, Math.round(want[1] * SR) - first), { out, inn } = stems(score, rate, first, n), t = i => (i + first) / SR * rate;
  // what the whole car does to the air as it is stopped: it pushes the air it stands in, p = 1.5 ρ V a' / (4 π r c)
  { const k = heard(FAR), push = 1.5 * 1.2 * 10 * 9810 / (4 * Math.PI * FAR * C) / k * (rate < 1 ? rate ** 0.5 : 1) * 0.4; for (let i = Math.max(0, Math.round(-from * SR)); i < n; i++) { const m = t(i) * 1000, j = Math.floor(m); if (j + 1 >= score.boom.length) break; out[i] += push * (score.boom[j] + (score.boom[j + 1] - score.boom[j]) * (m - j)); } }
  // tires: rolling up to the crash, and dragged over the floor after it
  { ROLL ??= carpet(f => f < 100 ? 0.4 : 1 / (1 + Math.abs(Math.log2(f / 900)) * 0.35)); SCRUB ??= carpet(f => 1 / (1 + (Math.log2(f / 700)) ** 2 * 0.5)); SQUEAL ??= carpet(f => Math.abs(Math.log2(f / 890)) < 0.3 ? 1 : Math.abs(Math.log2(f / 1780)) < 0.3 ? 0.35 : 0);
    const k = 1 / heard(FAR), v = score.speed, q = pitch(rate); for (let i = 0; i < n; i++) { const s = t(i), p = Math.floor((i + first) * q) & 65535; let a = 0; if (s < 0.4) a = 0.2 * (v / 15.6) ** 1.5 * (s < 0 ? FAR / Math.hypot(FAR, v * s) : Math.exp(-s / 0.08)) * Math.min(1, ((i + first) / SR - begin) * 4); let y = a * ROLL[p]; if (s > 0) { const j = s / score.step, m = Math.floor(j); if (m + 1 < score.slide.length) { const w = score.slide[m] + (score.slide[m + 1] - score.slide[m]) * (j - m); if (w > 0.05) y += 0.22 * w ** 0.7 * (SCRUB[p] + 0.5 * SQUEAL[(p * 3) & 65535] * Math.min(1, w / 4)); } } out[i] += y * k; } }
  let L, R; const open = score.open / rate - from; // s of the sound at which the first window is gone
  if (where === 'cabin') { // metal carries the crash to the seat; the bright part of it comes in through the window that is gone
    const k = heard(NEAR), dull = low(Float32Array.from(out), 700), s = heard(SEAT); const x = new Float32Array(n); for (let i = 0; i < n; i++) { const w = Math.min(1, Math.max(0, (i / SR - open) * 50)); x[i] = k * (dull[i] * 0.9 + out[i] * (0.45 + 0.35 * w)) + s * inn[i]; } const [a, b] = through(x, ...cabin()); L = new Float32Array(n); R = new Float32Array(n); for (let i = 0; i < n; i++) { L[i] = x[i] + 0.6 * a[i]; R[i] = x[i] + 0.6 * b[i]; }
  } else { const k = heard(FAR), muffled = low(Float32Array.from(inn), 420), x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = k * (out[i] + muffled[i] * (i / SR > open ? 0.5 : 0.35)); const [a, b] = through(x, ...hall()); L = new Float32Array(n); R = new Float32Array(n); for (let i = 0; i < n; i++) { L[i] = x[i] * 0.7 + a[i]; R[i] = x[i] * 0.7 + b[i]; } }
  // the camera: deaf to the deepest tones, and it turns itself down when it gets too loud
  for (const l of [L, R]) { high(l, 85); high(l, 85); low(l, 9500, 1); }
  level ??= loudest(score, rate, where) ** 0.15 * (USUAL[where] * rate ** 0.33) ** 0.85; // most of what a crash is louder or quieter than usual is still heard
  const thr = level * 0.4, back = Math.exp(-1 / (0.14 * SR)), ahead = 48; let env = 0; const sound = [new Float32Array(n), new Float32Array(n)];
  for (let i = 0; i < n; i++) { const j = Math.min(n - 1, i + ahead), p = Math.max(Math.abs(L[j]), Math.abs(R[j])); env = p > env ? env + (p - env) * 0.12 : env * back + p * (1 - back); const g = env > thr ? (thr / env) ** 0.35 : 1; for (const [c, l] of [[0, L], [1, R]]) { const y = Math.tanh(l[i] * g / thr * 0.6) * 0.97; sound[c][i] = y; } }
  const lead = Math.round(want[0] * SR) - first; if (want[1] >= end) for (const l of sound) for (let i = 0; i < 3200 && i < n; i++) l[n - 1 - i] *= i / 3200;
  return { sound: sound.map(l => lead ? l.slice(lead) : l), from: from + lead / SR, level };
}
/** Works out once what every crash needs, the rooms above all: the first piece of sound is then there sooner. */
export function warm() { hall(); cabin(); for (const v of Object.values(VOICES)) for (let k = 0; k < 4; k++) voice(v, k); for (const l of Object.values(INSIDE)) for (const [v] of l) voice(v); }
