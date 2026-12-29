// The sound after the app was in the background, with a pretend AudioContext that misbehaves as iPhones do. The reports: bugs.webkit.org 202846, 263627, 276687, 281566.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createAwake } from '../src/audio/awake.js';

/** early: a resume this soon (ms) after coming back leaves it "running" with its clock standing still (202846, 263627). deaf: resume() never answers and does nothing (281566). */
function world({ early = 0, deaf = false } = {}) {
  let now = 0;
  const jobs = [], w = {
    hidden: false, made: 0, ctx: undefined, back: -1e9, get now() { return now; },
    later: (f, ms) => { jobs.push([now + ms, f]); },
    make() {
      const c = { n: ++w.made, state: 'running', currentTime: 0, stuck: false, calls: 0, deaf: w.made === 1 && deaf,
        suspend() { c.calls++; return new Promise(done => w.later(() => { if (!c.deaf && c.state !== 'interrupted') { c.state = 'suspended'; c.stuck = false; } done(); }, 20)); },
        resume() {
          c.calls++;
          if (c.deaf) return new Promise(() => {});
          if (c.state === 'running') return Promise.resolve();
          c.state = 'running';
          c.stuck = now - w.back < early;
          return Promise.resolve();
        } };
      w.ctx = c;
      return c;
    },
    async run(ms, each = () => {}) {
      for (const end = now + ms; now < end;) {
        now += 10;
        if (w.ctx?.state === 'running' && !w.ctx.stuck) w.ctx.currentTime += 0.01;
        for (const j of jobs.splice(0)) if (j[0] <= now) j[1](); else jobs.push(j);
        await null; await null;
        each();
      }
    },
  };
  w.make();
  w.awake = createAwake({ context: () => w.ctx, hidden: () => w.hidden, renew: () => w.make(), later: w.later, clock: () => now });
  w.live = ms => w.run(ms, () => w.awake.tick());
  w.away = async ms => { w.hidden = true; w.awake.hide(); await w.run(ms); w.hidden = false; w.back = now; w.awake.show(); };
  w.heard = async () => { const t = w.ctx.currentTime; await w.live(100); return w.ctx.currentTime > t; };
  return w;
}

test('it is silent in the background and comes back by itself', async () => {
  const w = world();
  await w.live(500);
  w.hidden = true; w.awake.hide();
  await w.live(300);
  assert.equal(w.ctx.state, 'suspended');
  assert.equal(await w.heard(), false);
  w.hidden = false; w.back = w.now; w.awake.show();
  await w.live(600);
  assert.equal(await w.heard(), true);
});

test('a sound that says "running" with its clock standing still is woken again', async () => {
  for (const early of [250, 900, 3000]) {
    const w = world({ early });
    await w.live(500);
    await w.away(5000);
    await w.live(early + 6000);
    assert.equal(await w.heard(), true, `iPhone needs ${early} ms`);
    assert.equal(w.made, 1);
  }
});

test('back again before the pause was through: it does not stay paused', async () => {
  const w = world();
  await w.live(500);
  await w.away(10); // suspend() takes 20 ms here
  await w.live(2500);
  assert.equal(await w.heard(), true);
});

test('a call or Siri interrupts it while the game stays on the screen', async () => {
  const w = world();
  await w.live(500);
  w.ctx.state = 'interrupted';
  await w.live(3000);
  assert.equal(await w.heard(), true);
});

test('when nothing wakes it, a tap makes a new one, but not before the others were tried', async () => {
  const w = world({ deaf: true });
  await w.live(500);
  w.ctx.state = 'interrupted';
  w.awake.tap();
  await w.live(100);
  assert.equal(w.made, 1);
  await w.live(8000);
  assert.equal(await w.heard(), false);
  w.awake.tap();
  assert.equal(w.made, 2);
  assert.equal(await w.heard(), true);
});

test('sound that plays is left alone, and one that cannot play is not asked without end', async () => {
  const good = world();
  await good.live(20000);
  good.awake.tap();
  assert.equal(good.ctx.calls, 0);
  const bad = world({ deaf: true });
  bad.ctx.state = 'interrupted';
  await bad.live(60000);
  assert.ok(bad.ctx.calls < 20, `${bad.ctx.calls} calls in a minute`);
});
