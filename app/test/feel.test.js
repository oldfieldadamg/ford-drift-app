// What a controller makes the player feel: when which effect comes, the bytes for a DualSense by cable and by Bluetooth, and that it lets go again. docs/controller-feel.md.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { byAir, crc32, readInput, report, trigger } from '../src/feel/dualsense.js';
import { createFeeling, FEEL, SAMPLES, scaled, STILL, withoutTriggers } from '../src/feel/effects.js';
import { createDualSense, createShaker } from '../src/feel/hands.js';
import { createFeel } from '../src/feel/index.js';
import { createGamepad } from '../src/input/gamepad.js';
import { onCurb } from '../src/physics/curbs.js';
import { createSim } from '../src/physics/sim.js';
import { data, seeded } from './load.js';

const DT = 1 / 120, MPH = 0.22, hex = list => Buffer.from(list).toString('hex');

function start(car, track, { mode = 'ta', aids, sky = 'clear', mph = 0, place } = {}) {
  const sim = createSim({ ...data, save: { opts: { time: 0 }, aidBy: aids && { [car]: aids }, wx: { sky, tod: 'day' } }, random: seeded(5), onEvent(type, d) { if (type === 'error') throw d.error; } });
  sim.choose({ car, track, mode });
  sim.start({ car, track, mode });
  const c = sim.state;
  if (place) Object.assign(c, place(sim.track, c));
  Object.assign(c, { cd: 0, vx: mph / MPH * Math.cos(c.a), vy: mph / MPH * Math.sin(c.a) });
  return sim;
}
/** Drives and gives what was felt: a list of frames. hold: the car stays at its place, as on a road without an end. */
function drive(sim, seconds, input, hold = true) {
  const feel = createFeeling(seeded(3)), c = sim.state, { x, y } = c, all = [];
  for (let t = 0; t < seconds; t += DT) { if (hold) Object.assign(c, { x, y }); sim.step(DT, input(t)); all.push(feel.frame(sim, DT)); }
  return all;
}
const most = (all, k) => Math.max(...all.map(f => f[k]));

test('ABS knocks in the brake trigger, and only while it works', () => {
  const on = drive(start('mustang', 'fair', { mph: 80 }), 2, () => ({ brake: 1 })), off = drive(start('mustang', 'fair', { mph: 80, aids: { abs: 0 } }), 2, () => ({ brake: 1 })), soft = drive(start('mustang', 'fair', { mph: 80 }), 2, () => ({ brake: 0.2 }));
  assert.ok(on.filter(f => f.brake.beat).length > 150);
  for (const all of [off, soft]) assert.ok(all.every(f => f.brake.firm));
  assert.ok(most(on, 'strong') === 0, 'the motors stay still on a smooth road');
});

test('the beat of ABS is the one of our own ABS: three circuits, each lets go 4 to 6 times a second', () => {
  const sim = start('mustang', 'fair', { mph: 80 }), c = sim.state, { x, y } = c, was = [], n = [0, 0, 0, 0]; let t = 0;
  for (; t < 2.2; t += DT) { Object.assign(c, { x, y }); sim.step(DT, { brake: 1 }); c.w46.abs.forEach((a, i) => { if (a === 'drop' && was[i] !== 'drop') n[i]++; was[i] = a; }); }
  const felt = (n[0] + n[1] + n[2]) / t;
  assert.ok(Math.abs(felt - FEEL.abs.hz) < 3, `${felt} a second`);
});

test('the gas trigger goes light when the wheels spin, and is firm again when they grip', () => {
  const firm = f => (f.gas ? f.gas.firm[1] : 0), spins = drive(start('mustang', 'fair', { aids: { tcs: 0, esc: 0 } }), 1.5, () => ({ throttle: 1 })), grips = drive(start('mustang', 'fair', { mph: 60 }), 1.5, () => ({ throttle: 0.3 }));
  assert.ok(Math.min(...spins.map(firm)) === 0, 'free');
  assert.ok(grips.every(f => firm(f) === FEEL.gas[1]), 'firm');
  const drift = drive(start('toyota_ae86_trueno', 'fair', { mode: 'drift', mph: 30 }), 3, t => ({ throttle: 1, steer: t > 0.5 ? 1 : 0, hand: t > 0.6 && t < 1 }));
  assert.ok(Math.min(...drift.map(firm)) < 0.1, 'in a drift too');
  const truck = drive(start('ford_bronco_4dr_2022', 'dirttest'), 0.5, () => ({}));
  assert.ok(truck.every(f => firm(f) === FEEL.gas[1]), 'a truck that stands');
});

test('the rev limiter hums in the light motor; a shift on the way up does not', () => {
  // with the clutch in the engine turns freely up to its limiter
  const revs = drive(start('mustang', 'skid', { mode: 'drift' }), 2, () => ({ throttle: 1, clutch: true }), false), pulls = drive(start('mustang', 'fair', { mph: 30 }), 4, () => ({ throttle: 1 }));
  const beats = revs.slice(120).filter((f, i, l) => i && f.weak > 0.5 && l[i - 1].weak < 0.1).length;
  assert.ok(beats >= 6 && beats <= 10, `${beats} in a second`);
  assert.ok(most(pulls, 'weak') < 0.1, `${most(pulls, 'weak')}`);
});

const beside = (off, curve) => T => { // beside the road, off units from its edge, on the inside of the tightest bend or on a straight
  const all = T.kap.map((k, i) => [Math.abs(k), i]).sort((a, b) => (curve ? b[0] - a[0] : a[0] - b[0])), i = all[0][1], s = (Math.sign(T.kap[i]) || 1) * (T.width / 2 + off), [x, y] = T.pts[i], [u, v] = T.nrm[i];
  return { x: x + u * s, y: y + v * s, a: Math.atan2(T.tan[i][1], T.tan[i][0]) };
};

test('curbs: where the picture has them, on the inside of bends and nowhere else', () => {
  for (const track of ['depot', 'suzuka', 'brands', 'spa', 'usair', 'ebisuminami'].filter(t => t in data.tracks.real || t === 'depot')) {
    const sim = start('mustang', track), T = sim.track;
    const count = [0, 0, 0];
    T.pts.forEach((p, i) => [0, 7, 40].forEach((o, k) => { const s = (T.kap[i] > 0 ? 1 : -1) * (k ? T.width / 2 + o : 0); if (onCurb(T, p[0] + T.nrm[i][0] * s, p[1] + T.nrm[i][1] * s)) count[k]++; }));
    assert.equal(count[0], 0, `${track}: in the middle of the road`);
    if (!['usair', 'ebisuminami'].includes(track)) assert.ok(count[1] > 20 && count[2] === 0, `${track}: ${count}`);
  }
  for (const [track, lines] of [['usair', T => T.circuit.site.curbs.map(l => [l[0], l[1]])], ['ebisuminami', T => T.venue.kerbs.map(l => l[0])]]) {
    const T = start('mustang', track).track;
    for (const [x, y] of lines(T)) { assert.ok(onCurb(T, x, y), track); assert.ok(!onCurb(T, x + 400, y + 400), track); }
  }
  for (const track of ['mcentral', 'haruna', 'ddc', 'skid']) { const T = start('mustang', track).track; assert.ok(!T.pts?.some((p, i) => onCurb(T, p[0] + T.nrm[i][0] * (T.width / 2 + 7), p[1] + T.nrm[i][1] * (T.width / 2 + 7))), track); }
});

test('a curb rattles, slowly rib by rib; gravel shakes more than grass, and the road not at all', () => {
  const at = (off, curve, mph, track = 'suzuka') => drive(start('mustang', track, { mph, place: beside(off, curve) }), 0.5, () => ({ throttle: 0.1 }));
  const slow = at(7, true, 5), fast = at(7, true, 60), road = at(-40, true, 60), grass = at(90, false, 60);
  assert.ok(most(fast, 'strong') > 0.3 && Math.min(...fast.slice(5).map(f => f.strong)) > 0.2, 'fast: a hum');
  assert.ok(Math.min(...slow.slice(5).map(f => f.strong)) < 0.02 && most(slow, 'strong') > 0.3, 'slow: ribs');
  assert.equal(most(road, 'strong'), 0);
  assert.ok(most(grass, 'weak') > 0.1 && most(grass, 'weak') < most(fast, 'strong'));
  const dirt = drive(start('f150_raptor_r', 'dirttest', { mph: 40 }), 1, () => ({ throttle: 0.5 }), false);
  assert.ok(most(dirt, 'weak') > 0.15, `dirt ${most(dirt, 'weak')}`);
});

test('a crash is one knock that dies away', () => {
  const sim = start('mustang', 'fair'), feel = createFeeling();
  feel.hit(30); assert.equal(feel.frame(sim, DT).strong, 0, 'a touch is not felt');
  feel.hit(300);
  const all = Array.from({ length: 60 }, () => feel.frame(sim, DT).strong);
  assert.ok(all[0] > 0.8 && all.at(-1) === 0);
});

test('without adaptive triggers ABS goes into the heavy motor; the player sets how hard all of it is', () => {
  const abs = SAMPLES.abs.at(0), felt = [0, 0.05, 0.1, 0.14].map(t => withoutTriggers(abs, t).strong);
  assert.ok(felt.includes(0) && felt.includes(FEEL.abs.motor));
  assert.deepEqual(scaled({ strong: 1, weak: 0.5, brake: abs.brake, gas: { firm: [0.1, 0.4] } }, 0, 0), STILL);
  assert.deepEqual(scaled({ strong: 1, weak: 0.5, brake: null, gas: { firm: [0.1, 0.4] } }, 1.6, 2), { strong: 1, weak: 0.8, brake: null, gas: { firm: [0.2, 0.8] } });
  for (const s of Object.values(SAMPLES)) for (let t = 0; t < s.secs; t += 0.01) { const f = s.at(t); for (const v of [f.strong, f.weak]) assert.ok(v >= 0 && v <= 1, s.name); }
});

test('the bytes of a trigger', () => {
  assert.equal(hex(trigger(null)), '0500000000000000000000');
  assert.equal(hex(trigger({ firm: [0, 0] })), '0500000000000000000000');
  assert.equal(hex(trigger({ firm: [1, 1] })), '21fe03f8ffff3f00000000', 'zones 1 to 9 at 8 of 8');
  assert.equal(hex(trigger({ beat: 1, hz: 13 })), '26fe03f8ffff3f00000d00');
  assert.equal(hex(trigger({ firm: [0.125, 0.125] })), '21fe030000000000000000', 'as light as it goes');
});

test('the message by cable and by Bluetooth, with its checksum', () => {
  assert.equal(crc32(Buffer.from('123456789')), 0xcbf43926, 'the known value of CRC-32');
  const now = { strong: 1, weak: 0.5, brake: { beat: 1, hz: 13 }, gas: { firm: [1, 1] } }, usb = report(now, false), air = report(now, true);
  assert.deepEqual([usb.id, usb.data.length, air.id, air.data.length], [2, 47, 0x31, 77]);
  assert.deepEqual([...usb.data.slice(0, 4)], [0x0f, 0, 128, 255], 'light motor first');
  assert.deepEqual([usb.data[10], usb.data[21]], [0x21, 0x26], 'gas is right, brake is left');
  assert.equal(hex(air.data.slice(1, 48)), hex(usb.data), 'the same, one byte later');
  assert.equal(new DataView(air.data.buffer).getUint32(73, true), crc32([0xa2, 0x31, ...air.data.slice(0, 73)]));
});

/** What a DualSense says with these sticks, triggers and buttons. */
function says(kind, { sticks = [128, 128, 128, 128], l2 = 0, r2 = 0, b = [8, 0, 0] } = {}) {
  const by = { usb: [0x01, 63, 0, 4, 7], air: [0x31, 77, 1, 5, 8], short: [0x01, 9, 0, 7, 4] }[kind], d = new DataView(new ArrayBuffer(by[1]));
  sticks.forEach((v, i) => d.setUint8(by[2] + i, v)); d.setUint8(by[3], l2); d.setUint8(by[3] + 1, r2); b.forEach((v, i) => d.setUint8(by[4] + i, v));
  return [by[0], d];
}
test('what it says is read the same by cable, by Bluetooth and in the short way', () => {
  for (const kind of ['usb', 'air', 'short']) {
    const rest = readInput(...says(kind));
    assert.ok(rest.axes.every(v => Math.abs(v) < 0.01) && rest.buttons.every(b => !b.pressed), kind);
    const p = readInput(...says(kind, { sticks: [255, 0, 128, 128], l2: 51, r2: 255, b: [0x20 | 2, 0x08 | 0x20, 1] }));
    assert.deepEqual(p.axes.slice(0, 2), [1, -1]);
    assert.ok(Math.abs(p.buttons[6].value - 0.2) < 0.01 && p.buttons[7].value === 1);
    assert.deepEqual(p.buttons.map((b, i) => b.pressed && i).filter(i => i !== false), [0, 6, 7, 9, 15, 16], `${kind}: cross, L2, R2, options, right, PS`);
  }
  assert.equal(readInput(0x01, new DataView(new ArrayBuffer(4))), null);
});

/** A made-up DualSense behind WebHID. */
function plugged({ air = false, allowed = true, fails = false } = {}) {
  const sent = [], heard = {}, on = {}, device = {
    vendorId: 0x054c, productId: 0x0ce6, opened: false, collections: [{ usagePage: 1, usage: 5, inputReports: [{ reportId: 1 }, ...(air ? [{ reportId: 0x31 }] : [])], outputReports: [{ reportId: air ? 0x31 : 2 }] }],
    async open() { if (fails) throw new Error('in use'); this.opened = true; }, async close() { this.opened = false; }, async sendReport(id, d) { sent.push([id, hex(d)]); }, async receiveFeatureReport(id) { device.asked = id; },
    addEventListener(k, f) { heard[k] = f; }, removeEventListener(k) { delete heard[k]; },
  };
  const nav = { hid: { addEventListener(k, f) { on[k] = f; }, async getDevices() { return allowed ? [device] : []; }, async requestDevice() { return [device]; } } };
  return { nav, device, sent, say: (...a) => { const [reportId, d] = says(...a); heard.inputreport?.({ reportId, data: d }); }, on };
}
const soon = () => new Promise(done => setTimeout(done));

for (const air of [false, true]) test(`a DualSense ${air ? 'by Bluetooth' : 'by cable'}: opened, told only what is new, let go at the end`, async () => {
  const { nav, device, sent, say, on } = plugged({ air }); let time = 0;
  const dual = createDualSense(nav, () => time);
  assert.ok(await dual.find() && dual.on && dual.air === air && byAir(device) === air);
  assert.equal(device.asked, air ? 0x05 : undefined);
  const rest = { ...STILL, brake: { firm: [0.1, 0.5] }, gas: null }, knock = { ...rest, brake: { beat: 0.5, hz: 13 } };
  for (let i = 0; i < 100; i++) { time += 1 / 60; dual.feel(rest); await soon(); }
  assert.equal(sent.length, 1, 'nothing new, no message');
  for (let i = 0; i < 60; i++) { time += 1 / 60; dual.feel(i % 2 ? knock : rest); await soon(); }
  assert.ok(sent.length < 36, `${sent.length} in a second: not more than 33`);
  dual.release();
  assert.equal(sent.at(-1)[1], hex(report(STILL, air).data));
  say(air ? 'air' : 'usb', { r2: 255 });
  assert.equal(dual.pad.buttons[7].value, 1);
  time += 2; assert.ok(dual.pad, 'one long picture is no silence'); for (let i = 0; i < 30; i++) dual.pad; assert.equal(dual.pad, null, 'silent: the browser\u2019s own gamepad is used again');
  on.disconnect({ device }); assert.equal(dual.on, false); assert.doesNotThrow(() => { dual.feel(knock); dual.release(); });
});

test('a controller that another program holds: words instead of an error', async () => {
  const { nav } = plugged({ fails: true, allowed: false }), dual = createDualSense(nav, () => 0);
  assert.equal(await dual.find(), false); assert.equal(dual.wrong, '');
  assert.equal(await dual.ask(), false); assert.match(dual.wrong, /Close Steam/);
});

test('driving goes on with the same gamepad when the DualSense is joined, wakes up in the browser or goes', async () => {
  const { nav, say, device, on } = plugged(), dual = createDualSense(nav, () => 0), own = id => ({ id, mapping: 'standard', connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) });
  let list = [null, null, null, null], lost = 0; const g = createGamepad({ getGamepads: () => dual.among(list) }, () => {}, { onLost: () => lost++ });
  await dual.find(); say('usb', { sticks: [255, 128, 128, 128], r2: 255 });
  g.poll(); assert.deepEqual([g.read().steer, g.read().throttle], [1, 1]);
  list = [own('DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)'), null, null, null];
  g.poll(); assert.deepEqual([g.read().steer, lost, g.pad.id], [1, 0, list[0].id]);
  on.disconnect({ device }); g.poll(); assert.deepEqual([g.read().steer, lost], [null, 0]);
  list = [own('Xbox 360 Controller (XInput STANDARD GAMEPAD)')]; await dual.ask(); say('usb');
  assert.equal(dual.among(list).length, 2, 'another controller stays as it is');
});

test('a plain gamepad is shaken again and again while it lasts, and stopped', () => {
  let time = 0; const did = [], pad = { vibrationActuator: { playEffect(kind, o) { did.push(o); return Promise.resolve(); }, reset() { did.push('stop'); return Promise.resolve(); } } }, s = createShaker(() => pad, () => time);
  for (let i = 0; i < 60; i++) { time += 1 / 60; s.feel({ strong: 0.5, weak: 0, brake: null, gas: null }); }
  assert.ok(did.length >= 8 && did.length <= 12 && did.every(d => d.duration === 200), `${did.length}`);
  s.feel(STILL); time += 0.1; s.feel(STILL); time += 0.1; s.feel(STILL);
  assert.equal(did.filter(d => d === 'stop').length, 1);
});

test('nothing in the menu or with vibration off, and never for who drives by keys', async () => {
  const { nav, sent } = plugged(); let time = 0, on = true; const opts = {}, feel = createFeel({ nav, clock: () => time, game: { opts: () => opts, pad: () => null, get on() { return on; } } }), sim = start('mustang', 'fair');
  await soon(); await soon(); assert.ok(feel.dual.on);
  const told = s => { time += 0.1; feel.frame(s, 0.1); return feel.told; };
  assert.ok(told(sim).brake.firm); await soon(); assert.deepEqual(told(null), STILL);
  feel.hit(300); opts.rumble = false; assert.equal(told(sim).strong, 0); delete opts.rumble;
  on = false; assert.deepEqual(told(sim), STILL);
  feel.try('abs'); assert.ok(told(null).brake.beat); time += 9; assert.deepEqual(told(null), STILL, 'a sample ends by itself');
  await soon(); assert.ok(sent.length > 1);
});
