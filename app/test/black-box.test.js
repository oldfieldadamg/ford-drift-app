// The note that a page leaves for the next one, and the picture that the browser takes away.
import test from 'node:test';
import assert from 'node:assert/strict';
import { KEY, STEPS, createBlackBox } from '../src/report/black-box.js';
import { watchPicture } from '../src/lost-picture.js';

const store = () => { const all = {}; return { all, getItem: k => all[k] ?? null, setItem(k, v) { all[k] = String(v); }, removeItem(k) { delete all[k]; } }; };
/** A page with a clock of its own. */
function pageOf(storage, clock) {
  const heard = {}, listen = (k, f) => { (heard[k] ||= []).push(f); }, page = { document: { hidden: false, addEventListener: listen }, addEventListener: listen, setInterval(f) { page.tick = f; } }, tell = k => heard[k]?.forEach(f => f());
  const waited = [], box = createBlackBox({ storage, page, now: () => clock.at, wait: async ms => { waited.push(ms); clock.at += ms; page.meanwhile?.(); } });
  return { page, box, tell, waited, run(seconds, dt = 1 / 60) { for (let t = 0; t < seconds; t += 2) { for (let k = 0; k < 2 / dt; k++) box.frame(dt); clock.at += 2000; page.tick(); } } };
}
const drive = what => () => ({ steps: { where: 'driving', track: 'motorland', ...what }, mph: 40, at: [630, 1546], id: 'car', n: 0 }); // at, id, n: whatever the game says, the note keeps its own time and number

test('a page that ends without a word leaves its last note, and one that is closed does not', async () => {
  const s = store(), clock = { at: 1e12 }, a = pageOf(s, clock);
  assert.equal(await a.box.begin(drive()), undefined);
  a.run(20);
  a.box.frame(3.5);
  clock.at += 2000; a.page.tick();
  clock.at += 60000; // the phone ended it, and the player came back
  const b = pageOf(s, clock), note = await b.box.begin(drive());
  assert.deepEqual([note.where, note.track, note.mph, note.longest, note.secs, note.times], ['driving', 'motorland', 40, 3500, 22, undefined]);
  assert.deepEqual(note.steps, [[0, 'where driving'], [0, 'track motorland']]);
  assert.equal(JSON.parse(s.all[KEY]).times, 1); // the second in a row says so
  b.run(4);
  assert.equal(JSON.parse(s.all[KEY]).fps, 60);
  b.tell('pagehide');
  assert.equal(s.all[KEY], undefined);
  assert.equal(await pageOf(s, clock).box.begin(drive()), undefined);
});

test('what ends in the background, or long ago, is nothing to ask about', async () => {
  const s = store(), clock = { at: 1e12 }, a = pageOf(s, clock);
  await a.box.begin(drive());
  a.page.document.hidden = true; a.tell('visibilitychange');
  clock.at += 30000;
  assert.equal(await pageOf(s, clock).box.begin(drive()), undefined);
  a.page.document.hidden = false; a.tell('visibilitychange');
  clock.at += 3600000;
  assert.equal(await pageOf(s, clock).box.begin(drive()), undefined);
});

test('another tab that is well is no page that ended', async () => {
  const s = store(), clock = { at: 1e12 }, a = pageOf(s, clock), b = (await a.box.begin(drive()), a.run(4), pageOf(s, clock));
  b.page.meanwhile = () => a.page.tick();
  assert.equal(await b.box.begin(drive()), undefined);
  assert.equal(b.waited.length, 1);
  const c = store(), d = pageOf(c, clock); await d.box.begin(drive()); d.run(4); // the same, but it is gone: the phone opened the page again at once
  assert.equal((await pageOf(c, clock).box.begin(drive())).where, 'driving');
});

test('only the last steps are kept, and a storage that is full or blocked does no harm', async () => {
  const s = store(), clock = { at: 1e12 }, a = pageOf(s, clock);
  let n = 0;
  await a.box.begin(() => ({ steps: { camera: n++ } }));
  a.run(80);
  const { steps } = JSON.parse(s.all[KEY]);
  assert.deepEqual([steps.length, steps.at(-1)], [STEPS, [80, 'camera 40']]);
  const blocked = pageOf({ getItem() { throw new Error('no'); }, setItem() { throw new Error('no'); } }, clock);
  assert.equal(await blocked.box.begin(drive()), undefined);
  assert.equal(await pageOf(undefined, clock).box.begin(() => { throw new Error('broken'); }), undefined);
});

test('a picture that is taken away stops the game, and it goes on when it is back', async () => {
  const heard = {}, canvas = { addEventListener: (k, f) => { heard[k] = f; } }, done = [], rest = ms => new Promise(d => setTimeout(d, ms));
  let broken = false;
  const w = watchPicture(canvas, { stop: () => done.push('stop'), async again() { await rest(1); if (broken) throw new Error('made up'); done.push('again'); }, gone: () => done.push('gone') }, 20), loud = console.error;
  heard.webglcontextlost();
  assert.deepEqual([w.lost, w.times], [true, 1]);
  heard.webglcontextrestored();
  await rest(40);
  assert.deepEqual([w.lost, done.join()], [false, 'stop,again']);
  heard.webglcontextlost();
  await rest(40);
  assert.deepEqual([w.lost, done.join()], [true, 'stop,again,stop,gone']); // it did not come back
  broken = true; console.error = () => {};
  heard.webglcontextlost(); heard.webglcontextrestored();
  await rest(10);
  console.error = loud;
  assert.deepEqual(done.slice(4), ['stop', 'gone']);
});
