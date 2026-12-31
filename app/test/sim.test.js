// The copied driving model must do exactly what the live game did (see tools/golden.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import { chromium } from 'playwright';
import { data48, recordings, replay, spread } from './load.js';

/** Numbers may differ by 0.000001, or by a rounding step where the recording has fewer decimals. Everything else must be the same. */
function same(got, want, what, slack = 1e-6) {
  if (typeof want === 'number') assert.ok(Math.abs(got - want) <= slack, `${what}: ${got}, live game ${want}`);
  else if (want && typeof want === 'object') {
    if (Array.isArray(want)) assert.equal(got.length, want.length, `${what}: length`);
    for (const k in want) same(got[k], want[k], `${what} ${k}`, k === 'order' ? 1e-3 : slack);
  } else assert.equal(got ?? null, want, what);
}

/** v4.8 paid credits, which are gone since 7.2. */
const noCredits = ({ results, ...end }) => { if (!results) return end; const { credits, ...r } = results; return { ...end, results: { ...r, rows: r.rows.filter(([n]) => n !== 'Credits earned') } }; };

function matches(name, run = replay(recordings[name])) {
  const rec = recordings[name];
  assert.equal(run.samples.length, rec.samples.length);
  rec.samples.forEach((s, i) => same(run.samples[i], s, `${name} t=${s.t}`));
  const title = rec.end?.results?.title.replace('!', ''); // the live game also says it as a message; here only the results screen does
  assert.deepEqual(run.events, rec.events.filter(e => !title || e[1] !== 'toast' || e[2] !== title), `${name}: messages and hits`);
  assert.equal(run.marks, rec.marks, `${name}: tyre marks`);
  same(run.score, rec.score, `${name}: score`);
  same(run.maxAngle, rec.maxAngle, `${name}: angle`);
  if (run.end?.results) run.end.results.title = run.end.results.title.replace('TIME TRIAL', 'TIME ATTACK'); // called so since 6.7
  if (rec.end) same(run.end, noCredits(rec.end), `${name}: at the end,`);
  return run;
}

const names = Object.keys(recordings).filter(n => recordings[n].inputs), isRace = n => recordings[n].mode === 'race';
for (const name of names.filter(n => !isRace(n))) test(`${name} matches the live game`, () => { matches(name); });

// Bots brake as soon as they are over their target speed, so the last digit of a sine decides, and Node's differ from the browser's.
// In the browser that made the recording, a race is the same to the last bot.
test('races match the live game', async t => {
  const root = new URL('../../', import.meta.url), server = http.createServer((q, r) => {
    if (q.url === '/') { r.writeHead(200, { 'content-type': 'text/html' }).end('<!doctype html>'); return; }
    if (!/^\/app\/(src|test)\/[\w/-]+\.js$/.test(q.url)) { r.writeHead(404).end(); return; }
    r.writeHead(200, { 'content-type': 'text/javascript' }).end(fs.readFileSync(new URL(`.${q.url}`, root)));
  }).listen(0, '127.0.0.1');
  await new Promise(done => server.once('listening', done));
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.goto(`http://127.0.0.1:${server.address().port}/`);
    for (const name of names.filter(isRace)) {
      await t.test(name, async () => {
        const rec = recordings[name], { colliders, cars, tracks } = data48;
        const files = { colliders: { [rec.track]: colliders[rec.track] }, cars: Object.fromEntries(rec.cars.map(id => [id, cars[id]])), tracks };
        matches(name, await page.evaluate(async ([r, d]) => {
          const { sim, ...run } = (await import('/app/test/replay.js')).replay(r, d);
          return run;
        }, [rec, files]));
      });
    }
  } finally {
    await browser.close();
    server.close();
  }
});

test('60 Hz and 120 Hz screens: the copy is no further apart than the live game', () => {
  const live = spread(recordings['mustang-depot-drift-120'].samples, recordings['mustang-depot-drift-240'].samples);
  const copy = spread(matches('mustang-depot-drift-120').samples, matches('mustang-depot-drift-240').samples);
  assert.ok(copy <= live + 1e-5, `copy ${copy}, live game ${live}`);
});
