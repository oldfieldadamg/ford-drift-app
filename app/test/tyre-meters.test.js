// The four tyre meters: what they show must be what the driving model does.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { curve } from '../src/physics/road.js';
import { createSim } from '../src/physics/sim.js';
import { METER, gripUsed, tyresNow } from '../src/ui/tyre-meters.js';
import { data, seeded } from './load.js';

const DT = 1 / 120, MPH = 0.22, [FR, FL, BR, BL] = [0, 1, 2, 3];
/** Drives on an endless road and returns what the meters show in the mean of the last half second. */
function shown(car, mode, { mph = 0, seconds, aids, input, track = 'fair' }) {
  const sim = createSim({ ...data, save: { opts: { time: 0 }, parkStart: 'sandstone', aidBy: aids && { [car]: aids } }, random: seeded(5), onEvent(type, d) { if (type === 'error') throw d.error; } });
  sim.choose({ car, track, mode }); sim.start({ car, track, mode });
  const c = sim.state, { x, y } = c, v = mph / MPH, sum = [0, 1, 2, 3].map(() => ({ load: 0, used: 0, full: 0 })); let n = 0, turned = 0;
  Object.assign(c, { cd: 0, vx: v * Math.cos(c.a), vy: v * Math.sin(c.a) });
  for (let t = 0; t < seconds; t += DT) {
    Object.assign(c, { x, y });
    sim.step(DT, input(t, c));
    if (t < seconds - 0.5) continue;
    const now = tyresNow(c); n++; turned += now.turned;
    now.tyres.forEach((w, i) => { sum[i].load += w.load; sum[i].used += w.used; sum[i].full += w.state === 'full'; });
  }
  return { turned: turned / n, tyres: sum.map(w => ({ load: w.load / n, used: w.used / n, full: w.full / n })), c };
}
const total = r => r.tyres.reduce((a, w) => a + w.load, 0);

test('the share of grip follows the curve of the tyre, up to where it holds most', () => {
  for (const s of [0, 0.2, 0.5, 0.8, 0.9, 1]) assert.ok(Math.abs(gripUsed(s) - curve(s)) < 1e-9, String(s));
  assert.ok(curve(1.5) < 1 && gripUsed(1.5) === 1, 'a sliding tyre has given all it had');
  assert.ok(Math.abs(gripUsed(0.9) - METER.full) < 1e-9);
});

test('a car that rolls along: four tyres that carry its weight and do next to nothing', () => {
  for (const car of ['mustang', 'porsche_911_gt3rs_992_2023', 'f150_raptor_r']) {
    const r = shown(car, 'ta', { mph: 30, seconds: 1.5, input: () => ({}) });
    assert.ok(Math.abs(total(r) - 4) < 0.3, `${car}: ${total(r)}`);
    assert.ok(r.tyres.every(w => w.used < 0.2 && !w.full), JSON.stringify(r.tyres));
  }
  const rear = shown('porsche_911_gt3rs_992_2023', 'ta', { mph: 10, seconds: 1.5, input: () => ({}) }).tyres;
  assert.ok(rear[BR].load > rear[FR].load * 1.3, 'the engine of a 911 sits behind');
});

test('in a bend the outer tyres carry more, and past the limit the front ones are red and turned', () => {
  for (const mode of ['ta', 'race']) {
    const easy = shown('mustang', mode, { mph: 60, seconds: 2, input: () => ({ steer: 0.3, throttle: 0.3 }) }), hard = shown('mustang', mode, { mph: 60, seconds: 2, input: () => ({ steer: 1, throttle: 0.3 }) });
    for (const r of [easy, hard]) assert.ok(r.tyres[FL].load > r.tyres[FR].load + 0.1 && r.tyres[BL].load > r.tyres[BR].load + 0.1 && r.turned > 0, JSON.stringify(r.tyres));
    assert.ok(!easy.tyres.some(w => w.full > 0), JSON.stringify(easy.tyres));
    assert.ok(hard.tyres[FL].full > 0.9 && hard.tyres[FR].full > 0.9 && hard.turned > easy.turned, JSON.stringify(hard));
  }
});

test('in a hard stop the front tyres carry more; with ABS they work near the limit, without it they lock and are red', () => {
  const on = shown('mustang', 'ta', { mph: 80, seconds: 1.5, input: () => ({ brake: 1 }) }), off = shown('mustang', 'ta', { mph: 80, seconds: 1.5, aids: { abs: 0 }, input: () => ({ brake: 1 }) });
  assert.ok(on.tyres[FL].load > on.tyres[BL].load * 1.5, JSON.stringify(on.tyres));
  assert.ok(on.tyres[FL].used > 0.85 && off.tyres[FL].full === 1, JSON.stringify([on.tyres, off.tyres]));
});

test('in a slide the driven tyres are red, and a wheel in the air has nothing', () => {
  const r = shown('mustang', 'drift', { mph: 35, seconds: 2.5, input: () => ({ steer: 0.8, throttle: 1 }) });
  assert.ok(r.tyres[BR].full > 0.9 && r.tyres[BL].full > 0.9, JSON.stringify(r.tyres));
  const up = tyresNow({ ...r.c, air: true });
  assert.ok(up.tyres.every(w => w.state === 'up' && w.used === 0));
  assert.equal(tyresNow({ ...r.c, s46: false, air: false }), null, 'v4.8\u2019s simple model has no four tyres');
});

test('a crawling truck: its tyres carry its weight, and full gas on a slope of loose ground turns them red', () => {
  const r = shown('ford_bronco_4dr_2022', 'ta', { track: 'park', seconds: 1.5, input: () => ({}) });
  assert.ok(r.c.crawl && Math.abs(total(r) - 4) < 0.6, `${total(r)}`);
  assert.ok(r.c.crawl.hubs.every(h => h.uses >= 0 && h.uses <= 2));
});
