// The sound without a speaker: engine, limiter, loops, the built-in music and the stations do what v4.8 does (app/test/live/sound.json, made by golden.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ENGINES, engineOf, readSound } from '../src/audio/engines.js';
import { engineLoop, seamless } from '../src/audio/loops.js';
import { advance, play, songStart, SONGS } from '../src/audio/melody.js';
import { createCrowd, createRevs, revTest, squeal } from '../src/audio/revs.js';
import { createQueue, nameFromFile, songList, songsOf, stationFor } from '../src/audio/stations.js';

const live = JSON.parse(fs.readFileSync(new URL('./live/sound.json', import.meta.url), 'utf8'));
const near = (a, b, what, most = 1.01e-4) => assert.ok(Math.abs(a - b) <= most * Math.max(1, Math.abs(b) / 100), `${what}: ${a} instead of ${b}`);

test('the engine revs, crackles and mixes its loops as in v4.8', () => {
  for (const { sound, settings, bank, samples, bursts } of live.engines) {
    let seed = 7, k = 0;
    const mine = [], random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const revs = createRevs({ random, burst: (freq, q, secs, gain, delay) => mine.push([k, freq, q, secs, gain, delay]) }), engine = engineOf(readSound(sound));
    for (const f of ['ind', 'indVol', 'pops', 'lim']) assert.equal(engine.settings[f], settings[f], `${sound.preset} ${f}`);
    assert.deepEqual([engine.idle, engine.red, engine.on, engine.off], [bank.idle, bank.red, bank.points, bank.points]);
    revs.engine = { ...engine, offQuiet: bank.offQuiet };
    let now = { a: 0, vy: 0 };
    for (const [secs, change] of live.drive) {
      now = { ...now, ...change };
      for (let i = 0; i < secs * 120; i++, k++) {
        const c = { ...now, vx: now.vf || 0, gas: now.thr };
        revs.step(1 / 120, c, 800, now.held ? now.thr : undefined);
        if (k % 20 !== 19 || c.boosting) continue; // nitrous is gone from the game
        const [rpm, load, boost, v] = samples[(k - 19) / 20], at = `${sound.preset} after ${(k / 120).toFixed(2)} s`, m = revs.mix();
        near(revs.rpm, rpm, `${at}, revs`); near(revs.load, load, `${at}, load`); near(revs.boost, boost, `${at}, boost`);
        for (const side of ['on', 'off']) m[side].forEach(([gain, rate], n) => { near(gain, v[`${side}${n} gain`], `${at}, ${side}${n}`); near(rate, v[`${side}${n} rate`], `${at}, rate of ${side}${n}`); });
        near(m.tone, v.tone, `${at}, tone`); near(m.bus, v.bus, `${at}, bus`); near(m.whine.hz, v.whine, `${at}, whine`); near(m.whine.gain, v['whine gain'], `${at}, whine`);
        near(m.turbo.gain, v['turbo gain'], `${at}, turbo`); if (engine.settings.ind === 'turbo') near(m.turbo.hz, v.turbo, `${at}, turbo`);
        if (!now.held) near(squeal({ ...c, hand: !!c.hand }), v.skid, `${at}, tyres`); // v4.8 lost the squeal with the clutch in, so in most handbrake turns; the new game keeps it
      }
    }
    assert.equal(mine.length, bursts.length, `${sound.preset}: short noises`);
    mine.forEach((b, i) => b.forEach((v, n) => near(v, bursts[i][n], `${sound.preset}: noise ${i}`)));
  }
});

test('the engine loops are v4.8\u2019s', () => {
  for (const { id, rpm, load, length, points, total } of live.loops) {
    const ears = engineLoop(ENGINES[id], rpm, load, 24000);
    assert.equal(ears[0].length, length);
    [0, 500, 1111].forEach((i, n) => ears.forEach((e, c) => near(e[i], points[n][c], `${id} at ${rpm}`)));
    ears.forEach((e, c) => near(e.reduce((t, v) => t + Math.abs(v), 0), total[c], `${id} at ${rpm}`, 0.02));
  }
});

test('a recording repeats without a step', () => {
  const wave = Float32Array.from({ length: 24000 }, (_, i) => Math.sin(i * 0.0531)), [out] = seamless([wave], 24000);
  assert.ok(out.length < wave.length);
  assert.ok(Math.abs(out[0] - out[out.length - 1]) < 0.06, `${out[out.length - 1]} then ${out[0]}`);
});

test('the built-in songs have v4.8\u2019s notes', () => {
  const want = [...live.music];
  for (let song = 0; song < SONGS.length; song++) {
    const at = songStart(song);
    let t = 0, over = false, part = -1, sums;
    const check = () => { if (part < 0) return; const w = want.shift(); assert.equal(w.song, SONGS[song].name); for (const [name, s] of Object.entries(w.sums)) { assert.equal(sums[name]?.n, s.n, `${w.song}, ${w.part}: ${name}`); near(sums[name].total, s.total, `${w.song}, ${w.part}: ${name}`, 0.002); } assert.equal(Object.keys(sums).length, Object.keys(w.sums).length); };
    const band = new Proxy({}, { get: (_, name) => (...a) => { const s = (sums[name] ||= { n: 0, total: 0 }); s.n++; for (const v of a.flatMap(x => (x && typeof x === 'object' ? Object.values(x).flat() : x))) if (Number.isFinite(+v)) s.total += +v; } });
    while (!over) {
      if (at.part !== part) { check(); part = at.part; sums = {}; }
      play(at, t, band);
      t += 60 / SONGS[song].bpm / 4;
      over = advance(at);
    }
    check();
    assert.equal(at.song, (song + 1) % SONGS.length);
  }
  assert.equal(want.length, 0);
});

test('eurobeat is for the downhill touge, country for nobody, the other songs for every other run', () => {
  const songs = songList(['drift/Eu - A.mp3', 'race/Jazz - C.mp3', 'offroad/D.mp3', 'lobby/E.mp3', 'F.mp3']), heard = (station, list = songs) => songsOf(station, list).map(s => s.file).join();
  assert.ok(!songs.some(s => s.file.startsWith('offroad/')));
  for (const track of ['haruna', 'irohadown']) assert.equal(stationFor({ track }, songs), 'drift');
  for (const track of ['irohaup', 'motorland', 'suzuka', 'drag', 'offroad', 'park', 'own1']) assert.equal(stationFor({ track }, songs), 'race', track);
  assert.equal(stationFor(undefined, songs), 'lobby');
  assert.equal(stationFor(undefined, songList(['race/a.mp3'])), 'race');
  assert.deepEqual([heard('drift'), heard('race'), heard('lobby')], ['drift/Eu - A.mp3,F.mp3', 'F.mp3,race/Jazz - C.mp3', 'F.mp3,lobby/E.mp3']);
  assert.equal(heard('race', songList(['drift/A.mp3', 'lobby/E.mp3'])), 'lobby/E.mp3'); // no eurobeat either when its own songs are missing
});

test('song names, odd files and odd car sounds', () => {
  for (const [file, name] of live.names) assert.deepEqual(nameFromFile(file), name);
  assert.equal(nameFromFile('100% live.mp3').title, '100% live');
  assert.deepEqual(songList(['CREDITS.md', 'other/x.mp3', 'race/a/b.mp3', 'race/y.OGG']).map(s => s.file), ['race/y.OGG']);
  for (const [i, s] of [null, { type: 'samples' }, { preset: 'nope', ind: 'sc', pops: 9, lim: 'x' }, { preset: 'i4t', fx: { pop: { b64: 'x' } } }].entries()) assert.deepEqual(readSound(s), live.odd[i]);
  const b64 = 'A'.repeat(200), own = engineOf(readSound({ type: 'samples', files: [{ rpm: 6000, load: 1, b64 }, { rpm: 2000, load: 1, b64 }, { b64: 'x' }] }));
  assert.deepEqual([own.idle, own.red, own.on, own.off, own.offQuiet, own.settings.ind], [2000, 6000, [2000, 6000], [2000, 6000], true, 'na']);
});

test('the queue plays every song once, skips broken ones and never repeats one at once', () => {
  const songs = songList(['a.mp3', 'b.mp3', 'c.mp3', 'd.mp3']), q = createQueue(), names = (n, o = {}) => { let now = o.now; return Array.from({ length: n }, () => (now = q.next(songs, { ...o, now })).file[0]).join(''); };
  for (let i = 0; i < 20; i++) { const s = names(12); for (let k = 0; k < 12; k += 4) assert.equal(new Set(s.slice(k, k + 4)).size, 4, s); assert.ok(!/(.)\1/.test(s), s); q.clear(); }
  assert.equal(names(6, { shuffle: false }), 'abcdab');
  q.clear();
  assert.equal(names(2, { shuffle: false, now: songs[2] }), 'da');
  songs[1].bad = songs[3].bad = true;
  assert.match(names(4), /^(acac|caca)$/);
  for (const s of songs) s.bad = true;
  assert.equal(q.next(songs), undefined);
  assert.equal(q.next([]), undefined);
});

test('the crowd is louder nearby, in a slide and after a hit, and the engine test ends', () => {
  const crowd = createCrowd(), c = { x: 0, y: 0, sp: 300, slip: 40, drifting: false }, near = [[100, 0]];
  assert.equal(crowd.volume(c, []), 0);
  assert.equal(crowd.volume(c, [[5000, 0]]), 0);
  const calm = crowd.volume(c, near);
  for (let i = 0; i < 120; i++) crowd.step(1 / 60, { ...c, drifting: true });
  assert.ok(crowd.volume(c, near) > calm * 5);
  const other = createCrowd();
  other.hit();
  other.step(1 / 60, c);
  assert.equal(other.mood, 0.7);
  assert.equal(revTest(1, { idle: 800, red: 7000 }).gas, 1);
  assert.equal(revTest(5, { idle: 800, red: 7000 }), undefined);
});
