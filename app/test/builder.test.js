// The new Track Builder beside v4.8's: the same taps, files and picture give the same track (app/test/live/tracks.json, made by node tools/golden.mjs tracks).
import test from 'node:test';
import assert from 'node:assert/strict';
import { live } from './load.js';
import { EDITS, TEXTS, TRACES, TRACKS, picture } from './own-tracks.js';
import { readTrack } from '../src/builder/read.js';
import { fileName, findCode, openCode, trackCode, trackFile } from '../src/builder/share.js';
import { createSketch } from '../src/builder/sketch.js';
import { traceRoad } from '../src/builder/trace.js';
import { ownCards } from '../src/core/track-card.js';
import { createSim } from '../src/physics/sim.js';

const { tracks, edits, texts, traces } = live.tracks;
function same(a, b, what, by = 1e-9) {
  if (typeof b === 'number') assert.ok(Math.abs(a - b) <= by, `${what}: ${a}, v4.8 ${b}`);
  else if (b && typeof b === 'object') { assert.deepEqual(Object.keys(a).sort(), Object.keys(b).sort(), what); for (const k in b) same(a[k], b[k], `${what} ${k}`, by); } else assert.equal(a, typeof b === 'string' ? american(b) : b, what);
}
const american = text => text.replace(/centre/g, 'center').replace(/kerb/g, 'curb'); // the spelling since 7.2
/** Runs the steps of own-tracks.js. */
function play(steps, each = () => {}) {
  const s = createSketch();
  let now = 0;
  s.setMode('click');
  const DO = {
    mode: m => s.setMode(m), type: t => s.setType(t === 'stage'), set: (k, v) => s.set(k, v), down(x, y, k = 1, touch = false, wait = 1000) { now += wait; s.down([x, y], (touch ? 22 : 13) * k, now); },
    move: (x, y) => s.move([x, y]), up: () => s.up(), brush: (tool, size, str) => Object.assign(s.brush, { tool, size, str }), paint(x, y, first) { if (first) s.down([x, y], 1, now); else s.move([x, y]); },
    undo: () => s.undo(), del: () => s.removePoint(), close: () => s.close(), regen: () => s.regen(),
  };
  steps.forEach(([what, ...args], i) => { DO[what](...args); each(s, i); });
  return s;
}

for (const [name, steps] of Object.entries(EDITS)) test(`editing: ${name}`, () => {
  play(steps, (s, i) => same(JSON.parse(s.snapshot()), edits[name][i], `step ${i} ${steps[i]}`));
});

for (const [id, t] of Object.entries(TRACKS)) test(`${id}: drawn, saved, opened and shared like in v4.8`, async () => {
  const s = play(t.steps), want = tracks[id];
  Object.assign(s, { name: t.name, theme: t.theme, stars: t.stars });
  s.regen();
  same(s.gen, want.gen, 'road', 1e-6);
  same(s.spec(), want.spec, 'track');
  const again = createSketch();
  again.open(want.spec, id);
  assert.deepEqual(again.spec(), want.spec, 'unchanged after opening and saving');
  assert.deepEqual(trackFile(want.spec), want.exported);
  const theirs = await openCode(want.code), ours = await openCode(await trackCode(want.spec));
  assert.equal(theirs.kind, 'T');
  assert.deepEqual(JSON.parse(ours.text), JSON.parse(theirs.text));
  again.take(readTrack(JSON.stringify(want.exported)));
  assert.equal(again.id, null);
  assert.ok(again.gen.ok);
  same(again.spec().hm, want.spec.hm, 'hills');
});

test('an older track without points to drag keeps its road until it is changed', () => {
  const { handles, bh, hm, jmp, ...old } = structuredClone(tracks.owncircuit.spec), s = createSketch();
  Object.assign(old, { theme: 'dirt', comm: { author: 'Ann' } });
  delete old.opts.surf;
  delete old.opts.jumps;
  s.open(old, 'c1');
  assert.deepEqual([s.spec().raw, s.spec().branches, s.spec().comm, s.o.surf], [old.raw, old.branches, { author: 'Ann' }, 'dirt']);
  s.down(s.pts[2], 13, 1);
  s.move([500, 500]);
  s.up();
  assert.notDeepEqual(s.spec().raw, old.raw);
});

for (const [name, text] of Object.entries(TEXTS)) test(`import: ${name}`, () => {
  const want = texts[name], s = createSketch();
  s.setMode('click');
  if (want.failed) { assert.throws(() => readTrack(text), e => !/undefined|null|token/i.test(e.message)); return; }
  s.take(readTrack(text));
  const { pts, branches, closed, o, jumps: jmp, mpp, name: called, theme, stars } = s;
  same({ pts, branches, closed, o, jmp, hills: !!s.hills, mpp, name: called, theme, stars }, want, name, 1e-6);
});

test('damaged files never break the drawing', async () => {
  const s = createSketch(), files = [JSON.stringify(tracks.owndirt.exported), TEXTS.gpx, TEXTS.kml, TEXTS.geojson];
  s.open(tracks.owncircuit.spec, 'c1');
  for (const f of files) for (let n = 0; n < f.length; n += Math.ceil(f.length / 40)) {
    let read;
    try { read = readTrack(f.slice(0, n)); } catch (e) { assert.ok(e.message.length > 20 && e.constructor === Error, String(e)); continue; }
    s.take(read);
    assert.ok(s.gen);
  }
  for (const odd of [{ jmp: [null, { p: [1] }, { ty: 'table', p: ['x', 1] }], hm: { w: 3 }, stars: {}, theme: {}, name: 5, width: null }, { branches: [null, [null, 3, [1, 2]]] }]) {
    s.take(readTrack(JSON.stringify({ canvas: true, points: tracks.owncircuit.spec.raw, ...odd })));
    assert.ok(s.gen.ok);
    assert.equal(createSim({ save: { custom: { c1: s.spec() } } }).tracks.broken.c1, undefined);
  }
  const { code } = tracks.owncircuit;
  for (const c of ['', 'FRD1:T:Z:', code.slice(0, 200), `FRD1:T:Z:${'A'.repeat(50)}`]) await assert.rejects(openCode(c), e => /share code/.test(e.message));
});

test('a share code is found in a link and in pasted text', () => {
  const { code } = tracks.owncircuit;
  assert.equal(findCode(`https://example.org/next/#frd=${code}`), code);
  assert.equal(findCode(`https://example.org/#frd=${encodeURIComponent(code)}`), code);
  assert.equal(findCode(` ${code}\n`), code);
  assert.equal(findCode('{"points":[]}'), '');
  assert.equal(fileName('M\u00fcll & <b>/Sand'), 'M\u00fcll_b_Sand.json');
});

test('tracing a road from a picture', () => {
  const pixels = picture();
  traces.forEach((want, i) => {
    const [x, y, tolerance] = TRACES[i];
    if (!want.pts.length) { assert.throws(() => traceRoad(pixels, [x, y], tolerance), /tolerance/); return; }
    const s = createSketch();
    s.drawn(traceRoad(pixels, [x, y], tolerance).pts, 5);
    same(s.pts, want.pts, 'points');
    assert.equal(s.o.smooth, want.smooth);
  });
});

test('cards for the menu, also of a broken track', () => {
  const sim = createSim({ save: { custom: { a: tracks.ownstage.spec, b: { name: 'Broken' }, c: tracks.owndirt.spec } } }), cards = ownCards(sim);
  assert.deepEqual(Object.keys(cards), ['a', 'c', 'b']);
  assert.ok(cards.a.open && cards.a.end && cards.a.metres === 650 && cards.c.tags.join() === 'off');
  assert.match(cards.b.broken, /at least 4 points/);
  assert.equal(ownCards(sim).a, cards.a, 'drawn once');
});

test('UNDO after clearing, importing or drawing over a saved track brings back that track, not a copy', () => {
  const [name] = Object.keys(TRACKS), spec = { ...tracks[name].spec, comm: { id: 'x', uid: 'u', author: 'Someone' } };
  for (const replace of [s => s.clear(), s => s.take({ pts: spec.raw }), s => s.drawn(spec.raw.map(([x, y]) => [x * 0.9, y]))]) {
    const s = createSketch();
    s.open(spec, 'c1');
    const was = s.spec();
    replace(s);
    s.undo();
    assert.equal(s.id, 'c1');
    assert.deepEqual(s.spec(), was);
  }
});
