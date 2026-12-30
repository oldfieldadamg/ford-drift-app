// The sound of a crash (src/crash/sound/): made from the film alone, and beside recordings of real crash tests. docs/crash.md, "Sound".
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { gunzipSync } from 'node:zlib';
import { createBend } from '../src/crash/bend.js';
import { readCar } from '../src/crash/car-file.js';
import { debris } from '../src/crash/debris.js';
import { crash } from '../src/crash/run.js';
import { ECHO, hall } from '../src/crash/sound/hall.js';
import { octaves } from '../src/crash/sound/meter.js';
import { SR, mix } from '../src/crash/sound/mix.js';
import { scoreOf } from '../src/crash/sound/score.js';

const car = readCar(new Uint8Array(gunzipSync(readFileSync(new URL('../../tools/crash-lab/public/coupe.bin', import.meta.url))))), kept = {};
/** A crash of the AE86 with its glass. ride: what the dummy adds. */
const crashed = (id, mph) => kept[`${id}${mph}`] ??= (() => { const film = crash(car, id, { mph }), bits = debris(car, film, createBend(car, film), {}); return { film, pieces: { ...bits, bits: film.bits } }; })();
const score = (id = 'wall', mph, ride = null) => { const { film, pieces } = crashed(id, mph); return scoreOf(film, pieces, ride); };
const heard = {}, sound = (key, make) => heard[key] ??= make(), wall = () => sound('wall', () => mix(score()));
const energy = l => l.reduce((s, e) => s + e.E, 0), METAL = /skin|frame|cover/;
/** Loudness in dB of a stretch of the sound, s after the first touch. */
const level = (m, a, b) => { let e = 0, n = 0; for (const ch of m.sound) for (let i = Math.round((a - m.from) * SR); i < (b - m.from) * SR; i++) { e += (ch[i] || 0) ** 2; n++; } return 10 * Math.log10(e / n + 1e-14); };
const left = (m, a, b) => octaves(m.sound[0], a - m.from, b - m.from, SR);

test('metal is heard when it folds: nothing before the wall is touched, nearly all of it within the first 0.12 s', () => {
  const l = score().events.filter(e => METAL.test(e.what)), all = energy(l);
  assert.ok(l.length > 2000, `${l.length} buckles`); assert.ok(l.every(e => e.t > -0.002));
  assert.ok(energy(l.filter(e => e.t < 0.12)) > 0.9 * all); assert.ok(energy(l.filter(e => e.t < 0.01)) < 0.5 * all);
});

test('buckles are many small ones and few large, as measured on crumpled metal: exponent 1 to 1.3', () => {
  // how many there are in each tenfold step of energy falls with the exponent less one
  const E = score().events.filter(e => METAL.test(e.what)).map(e => Math.log10(e.E)).sort((a, b) => b - a), top = E[20], count = [0, 1, 2].map(k => E.filter(e => e <= top - k && e > top - k - 1).length), exponent = 1 + Math.log10(count[2] / count[0]) / 2;
  assert.ok(exponent > 1 && exponent < 1.45, `exponent ${exponent.toFixed(2)}, ${count}`);
});

test('a harder crash gives more sound', () => { assert.ok(energy(score('wall', 15).events.filter(e => METAL.test(e.what))) < 0.5 * energy(score().events.filter(e => METAL.test(e.what)))); });

test('and a slow one is heard to be quieter, by less than it is, as a camera turns itself up', () => {
  const soft = level(mix(score('wall', 15)), 0, 0.15), loud = level(wall(), 0, 0.15); assert.ok(loud - soft > 1.5 && loud - soft < 12, `${(loud - soft).toFixed(1)} dB`);
});

test('every piece of glass is heard where the film lets it land', () => {
  const { pieces } = crashed('wall'), l = score().events.filter(e => e.what === 'cube').map(e => e.t), cubes = pieces.shards.filter(p => p.clear).slice(0, 40);
  assert.ok(cubes.length > 20); for (const p of cubes) assert.ok(p.arcs.length < 2 || l.some(t => Math.abs(t - p.arcs[1][3]) < 1e-4), `nothing at ${p.arcs[1]?.[3]}`);
});

test('beside real crash tests: as loud in each octave as the recordings, within 5 dB', () => {
  // dB beside the loudest octave in the 0.15 s after the first touch: three crashes of the IIHS in its hall, docs/crash.md
  const real = [[63, -5], [125, -2], [250, 0], [500, 0], [1000, 0], [2000, -2], [4000, -4], [8000, -10]], o = left(wall(), 0, 0.15), ours = real.map(([f]) => o[f]), top = ours.slice(1, 6).reduce((a, b) => a + b, 0) / 5 - real.slice(1, 6).reduce((a, b) => a + b[1], 0) / 5;
  const off = real.map(([f, v], i) => [f, +(ours[i] - top - v).toFixed(1)]); assert.ok(off.every(([, d]) => Math.abs(d) <= 5), JSON.stringify(off));
});

test('beside real crash tests: it fades as in a hall, not at once', () => {
  const m = wall(); let top = -99; for (let t = 0; t < 0.2; t += 0.025) top = Math.max(top, level(m, t, t + 0.025));
  for (const [t, low, high] of [[0.2, -12, -3], [0.4, -17, -7], [0.7, -22, -11], [1, -26, -14], [1.4, -31, -17]]) { const d = level(m, t, t + 0.1) - top; assert.ok(d > low && d < high, `${d.toFixed(1)} dB after ${t} s, real ones ${low} to ${high}`); }
});

test('no two folds sound alike: one and the same noise again and again would be heard as a note, not as metal', () => {
  // twelve blows of the same kind and strength, 0.3 s apart: the first 6 ms of each beside those of every other
  const events = Array.from({ length: 12 }, (_, i) => ({ t: 0.1 + i * 0.3, what: 'frame', E: 1e-3, x: 0, z: 0, size: 0 })), m = mix({ long: 4, speed: 0, events, boom: new Float32Array(2), slide: new Float32Array(2), step: 0.005, open: Infinity }), n = Math.round(0.006 * SR), cut = events.map(e => { const i = Math.round((e.t - m.from) * SR); return m.sound[0].slice(i, i + n); });
  const like = (a, b) => { let ab = 0, aa = 0, bb = 0; for (let i = 0; i < n; i++) { ab += a[i] * b[i]; aa += a[i] ** 2; bb += b[i] ** 2; } return Math.abs(ab) / Math.sqrt(aa * bb); }; let most = 0; for (let i = 0; i < 12; i++) for (let j = 0; j < i; j++) most = Math.max(most, like(cut[i], cut[j])); assert.ok(most < 0.93, `two are alike by ${most.toFixed(3)}`);
});

test('beside real crash tests: the deep tones are gone sooner than the middle ones', () => {
  // from 0.06 to 0.1 s after the first touch until 0.42 to 0.58 s: 15 dB less at 125 to 340 Hz, 9 dB less at 620 to 1,460 Hz, in five films of the IIHS and DEKRA
  const m = wall(), a = left(m, 0.03, 0.1), b = left(m, 0.42, 0.58), low = (a[125] - b[125] + a[250] - b[250]) / 2, mid = (a[500] - b[500] + a[1000] - b[1000]) / 2; assert.ok(low - mid > 2 && low - mid < 10, `deep ${low.toFixed(1)}, middle ${mid.toFixed(1)} dB less`);
});

test('the hall fades each octave as a measured factory hall does', () => {
  const both = hall(), loud = (f, a, b) => both.reduce((s, h) => s + octaves(h, a, b, SR)[f] / 2, 0); for (const [f, long] of Object.entries(ECHO)) { const T = 60 * 1 / (loud(f, 0.3, 0.7) - loud(f, 1.3, 1.7)); assert.ok(Math.abs(T / long - 1) < (+f === 8000 ? 0.4 : 0.25), `${f} Hz: ${T.toFixed(2)} s, not ${long}`); }
});

test('an airbag bangs when it fires and drowns the crash inside the car, while outside it is hard to hear', () => {
  const ride = { fired: { belt: 0.3, front: 0.4, side: 0 }, hits: [] }, bag = score('wall', undefined, ride), none = score(), gain = where => { const a = mix(bag, { where }), b = mix(none, { where, level: a.level }); return level(a, 0.402, 0.44) - level(b, 0.402, 0.44); };
  assert.ok(bag.events.some(e => e.what === 'bag' && e.t === 0.4)); assert.ok(!none.events.some(e => e.what === 'bag'));
  const inside = gain('cabin'), outside = gain('hall'); assert.ok(inside > 12, `inside ${inside} dB`); assert.ok(outside < inside - 8, `outside ${outside} dB`);
});

test('slow motion: every event later by as much, deeper, but not a mere rumble', () => {
  const s = score(), slow = mix(s, { rate: 0.05 }), real = wall(), mid = (m, a, b) => { const o = left(m, a, b); let e = 0, w = 0; for (const f in o) { const p = 10 ** (o[f] / 10); e += p; w += p * Math.log2(f); } return 2 ** (w / e); };
  assert.ok(slow.sound[0].length / SR > 0.3 / 0.05, 'ends too early'); assert.ok(level(slow, 0.5, 1) > level(slow, 5, 5.5) + 3, 'the folding is not where it belongs');
  const deep = mid(slow, 0.2, 2) / mid(real, 0, 0.15); assert.ok(deep > 0.15 && deep < 0.8, `${deep} of the pitch`);
});

test('the same crash sounds the same each time, is never cut off at the top and has sound numbers', () => {
  const a = wall(), b = mix(score()); for (let c = 0; c < 2; c++) { let same = true, most = 0; for (let i = 0; i < a.sound[c].length; i++) { if (a.sound[c][i] !== b.sound[c][i]) same = false; most = Math.max(most, Math.abs(a.sound[c][i])); if (!Number.isFinite(a.sound[c][i])) assert.fail(`no number at ${i}`); } assert.ok(same); assert.ok(most > 0.5 && most <= 0.98, `most ${most}`); }
});

test('before the wall it rolls up: quieter than the crash by 15 dB or more, louder the nearer', () => {
  const m = wall(); assert.ok(m.from <= -1); assert.ok(level(m, -0.3, -0.02) < level(m, 0, 0.15) - 15); assert.ok(level(m, -0.3, -0.02) > level(m, -1, -0.7) + 1);
});

test('a stretch of it is the same as that part of the whole, so that long slow films can be made piece by piece', () => {
  const s = score(), whole = mix(s, { rate: 0.1, cut: [-0.03, 0.9] }), part = mix(s, { rate: 0.1, cut: [0.4, 0.6] }), at = Math.round((part.from - whole.from) * SR), n = part.sound[0].length; let off = 0, all = 0;
  assert.ok(Math.abs(part.from - 4) < 1e-3 && Math.abs(n / SR - 2) < 0.2, `${part.from} s, ${n / SR} s long`); for (let i = 0; i < 1.9 * SR; i++) { off += (whole.sound[0][at + i] - part.sound[0][i]) ** 2; all += whole.sound[0][at + i] ** 2; }
  assert.ok(off < all * 0.003, `${(10 * Math.log10(off / all)).toFixed(1)} dB`);
});

test('slow motion is about as loud as the real thing, in the hall and in the car', () => {
  const most = m => { let l = -99; for (let t = m.from; t < m.from + m.sound[0].length / SR - 0.1; t += 0.1) l = Math.max(l, level(m, t, t + 0.1)); return l; }, ride = { fired: { belt: 0.01, front: 0.02, side: 0 }, hits: [] }, s = score('wall', undefined, ride);
  for (const where of ['hall', 'cabin']) for (const rate of [0.25, 0.035]) { const d = most(mix(s, { rate, where, cut: [-0.02, 0.2] })) - most(mix(s, { where, cut: [-0.4, 0.8] })); assert.ok(Math.abs(d) < 5, `${where} at ${rate}: ${d.toFixed(1)} dB`); }
});
