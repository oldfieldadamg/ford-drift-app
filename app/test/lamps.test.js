// The lamps of the cars: which ones each car has, when they shine, and that a lamp without a job stays dark. What the real cars do: docs/lamps.md.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { FIRST, isLamps, JOBS, lampLevels } from '../src/core/lamp-jobs.js';
import { readPart } from '../src/core/model.js';
import { partGeometry, smallGeometry } from '../src/render/car-mesh.js';
import { CARS } from '../../tools/lamps/cars.mjs';

const at = f => new URL('../data/' + f, import.meta.url), raw = (folder, id) => { const b = gunzipSync(fs.readFileSync(at(`${folder}/${id}.bin`))); return { meta: JSON.parse(fs.readFileSync(at(`${folder}/${id}.json`))), buffer: b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) }; };
const ids = fs.readdirSync(at('models/')).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5));
const { BEAM, TAIL, STOP, DAY, MARK, BACK, DUAL, RAIN, LID, POD } = JOBS, names = Object.fromEntries(Object.entries(JOBS).map(([k, v]) => [v, k]));
/** Its triangles that shine: [{ job, x, y, z, colour }]. */
function lamps(id, folder = 'models', which = p => isLamps(p.name)) {
  const { meta, buffer } = raw(folder, id);
  return meta.parts.filter(which).flatMap(p => { const q = readPart(buffer, p), at = (k, a) => (q.pos[q.idx[k] * 3 + a] + q.pos[q.idx[k + 1] * 3 + a] + q.pos[q.idx[k + 2] * 3 + a]) / 3 * q.sc + q.c[a]; return Array.from({ length: q.idx.length / 3 }, (_, t) => ({ job: q.mat[q.idx[t * 3]], x: at(t * 3, 0), y: at(t * 3, 1), z: at(t * 3, 2), colour: [...q.col.subarray(q.idx[t * 3] * 3, q.idx[t * 3] * 3 + 3)] })); });
}
const jobsOf = list => [...new Set(list.map(l => names[l.job]))].sort().join(' '), glow = (state, job) => lampLevels(state)[job - FIRST];

test('what shines when', () => {
  const day = {}, night = { power: 1 }, on = (state, ...jobs) => assert.deepEqual(Object.entries(JOBS).filter(([, j]) => glow(state, j) > 0).map(([k]) => k), jobs);
  on(day, 'DAY', 'DUAL');
  on({ braking: true }, 'TAIL', 'STOP', 'DAY', 'DUAL', 'RAIN');
  on(night, 'BEAM', 'TAIL', 'DAY', 'MARK', 'DUAL', 'RAIN', 'LID', 'POD');
  on({ back: true }, 'DAY', 'BACK', 'DUAL');
  assert.ok(glow({ power: 1, braking: true }, TAIL) >= 5 * glow(night, TAIL), 'braking stands out at night');
  assert.equal(glow({ power: 1, braking: true }, MARK), glow(night, MARK), 'markers do not brighten');
  assert.ok(glow(night, DAY) < glow(day, DAY));
  assert.equal(glow({ braking: true, blink: false }, RAIN), 0);
});

test('every car has the lamps of the real one', () => {
  const old = 'BACK BEAM MARK TAIL', now = 'BACK BEAM DAY MARK STOP TAIL', want = {
    f150_raptor_r: 'BACK BEAM DUAL MARK STOP TAIL', ford_bronco_4dr_2022: now, mustang: now, ford_mustang_dark_horse_2024: now, ford_mustang_mach1_2021: now, ford_mustang_gtd_2025: now, chevrolet_corvette_c8: now,
    ford_shelby_gt500_2020: 'BEAM DAY MARK STOP TAIL', ford_gt_2017: 'BEAM DAY MARK STOP TAIL', porsche_911_gt3rs_992_2023: 'BEAM DAY MARK STOP', porsche_911_turbo_s_2021: 'BEAM DAY MARK STOP TAIL',
    bmw_525i_e34_1990: 'BACK BEAM MARK STOP', nissan_silvia_s13_1992: old, toyota_ae86_trueno: old, toyota_ae86_trueno_coupe_beams: old, ford_gt40_1968: 'BEAM TAIL', redbull_rb22_2026: 'RAIN', cartoon_sports_car_orig: 'BACK BEAM TAIL',
  };
  assert.deepEqual(Object.keys(CARS).sort(), [...ids].sort());
  for (const id of ids) {
    const list = lamps(id);
    assert.equal(jobsOf(list), want[id], `${id}: run node tools/lamps.mjs ${id}`);
    for (const job of new Set(list.map(l => l.job))) { // the same on the left and on the right
      const side = s => list.filter(l => l.job === job && l.z * s > 0).length, [l, r] = [side(1), side(-1)];
      assert.ok(Math.min(l, r) > 0.45 * Math.max(l, r), `${id}: ${names[job]} ${l} left, ${r} right`);
    }
    assert.ok(list.every(l => (l.job === BEAM || l.job === DAY || l.job === DUAL ? l.x > 0 : l.job === TAIL || l.job === STOP || l.job === BACK || l.job === RAIN ? l.x < 0 : true)), `${id}: a lamp at the wrong end`);
    const [r, g, b] = [0, 1, 2].map(k => list.filter(l => l.job === STOP).reduce((m, l) => Math.max(m, l.colour[k]), 0));
    assert.ok(!r || r > 150 && g < 60 && b < 60, `${id}: third brake light ${r} ${g} ${b}`);
    for (const folder of ['near', 'far']) { // a rival shows all of them, too
      const less = lamps(id, 'models-small', p => p.name === (folder === 'near' ? 'lamps' : 'lampsfar'));
      if (folder === 'near') assert.equal(jobsOf(less.filter(l => l.job !== LID && l.job !== POD)), want[id], `${id}, small copy`); else assert.ok(less.length > 10 && less.length <= 200, `${id}: ${less.length}`);
    }
  }
});

test("the Raptor R's front: a white C by day, with the lights an amber one, three lamps in the grille and one on each fender", () => {
  const list = lamps('f150_raptor_r'), amber = ([r, g, b]) => r > 200 && g > 80 && g < 160 && b < 40, front = list.filter(l => l.x > 0);
  const grille = front.filter(l => l.job === MARK && l.x > 29), groups = [[-3.6, -2], [-0.7, 0.7], [2, 3.6]].map(([a, b]) => grille.filter(l => l.z > a && l.z < b).length);
  assert.ok(groups.every(n => n > 10) && groups.reduce((a, b) => a + b) === grille.length, String(groups));
  assert.ok(front.filter(l => l.job === MARK || l.job === DUAL).every(l => amber(l.colour)));
  assert.ok([1, -1].every(s => front.some(l => l.job === MARK && l.z * s > 10.8)));
  assert.ok(!front.some(l => l.job === DAY), 'by day nothing but the C');
  const back = list.filter(l => l.x < 0 && l.job === MARK);
  assert.ok(back.some(l => Math.abs(l.z) > 11) && back.some(l => l.y > 21), 'red ones at the rear fenders and on the cab');
  assert.ok(back.every(l => l.colour[0] > 180 && l.colour[1] < 40));
});

test('reflectors and turn signals stay dark', () => {
  const none = (id, where, what) => assert.ok(!lamps(id).some(l => where(l.x, l.y, Math.abs(l.z))), `${id}: ${what}`);
  none('ford_mustang_mach1_2021', (x, y, z) => x < -20 && y < 5 && z > 3 && z < 7.5, 'reflectors in the bumper');
  none('ford_mustang_gtd_2025', (x, y, z) => x < -20 && y < 5 && z > 3 && z < 7.5, 'reflectors in the bumper');
  none('ford_gt_2017', (x, y, z) => x < -20 && y < 5 && z < 8, 'reflectors in the bumper');
  none('porsche_911_gt3rs_992_2023', (x, y) => x < -15 && y < 6, 'reflectors in the bumper');
  none('porsche_911_turbo_s_2021', (x, y) => x < -15 && y < 6, 'reflectors in the bumper');
  none('cartoon_sports_car_orig', (x, y, z) => x < 0 && z < 5.5, 'the reflector between its lamps');
  none('nissan_silvia_s13_1992', (x, y) => x > 0 && y < 5, 'turn signals in the bumper');
  none('toyota_ae86_trueno', (x, y) => x > 0 && y < 6, 'turn signals in the bumper');
  none('bmw_525i_e34_1990', (x, y) => x < 0 && y > 8.05, 'turn signals at the back');
});

test('the model: lamps are one piece with their jobs, those of pop-up headlights a second one that rises with them', () => {
  const { meta, buffer } = raw('models', 'toyota_ae86_trueno_coupe_beams'), part = n => meta.parts.find(p => p.name === n), { geometry, materials } = partGeometry(buffer, part('lamps_pop'));
  assert.equal(materials.length, 1);
  assert.ok([...geometry.getAttribute('kind').array].every(k => k === BEAM));
  assert.deepEqual([part('lamps').c, part('lamps').sc], [part('body').c, part('body').sc], 'in the scale of the body, so that the dirt on it fits');
  assert.ok(!lamps('toyota_ae86_trueno_coupe_beams', 'models', p => p.name === 'lamps').some(l => l.job === BEAM));
  // The glass is bent, so shut its points face the ground in slightly different directions. Raised, each must face ahead: that is the way they stand out from the glass.
  const { hinge: [[x, y]], open } = meta.panels.find(p => p.name === 'pop_l'), [s, c] = [Math.sin(-open), Math.cos(-open)], { nor } = readPart(buffer, part('lamps_pop'));
  for (let i = 0; i < nor.length; i += 3) assert.ok(nor[i] * c - nor[i + 1] * s >= 0, `point ${i / 3} lies behind the glass`);
  // An opponent's stand up with the lights: lamps, housing and painted lid above the hood, and nothing of it is drawn by day.
  const up = lamps('toyota_ae86_trueno_coupe_beams', 'models-small').filter(l => [BEAM, LID, POD].includes(l.job)), top = job => up.filter(l => l.job === job).reduce((m, l) => Math.max(m, l.y), 0);
  assert.ok(top(LID) > y + 0.8 && top(POD) > y + 0.8 && top(BEAM) > y && up.every(l => l.x > x - 1), [top(LID), top(POD), top(BEAM), y].join());
  assert.equal(glow({}, LID) + glow({}, POD), 0);
  const small = raw('models-small', 'mustang'), made = smallGeometry(small);
  assert.ok(!Object.keys(made).some(isLamps), 'in a small copy they are part of the body');
  assert.ok([...made.body.getAttribute('kind').array].some(k => k >= FIRST) && ![...made.body.getAttribute('kind').array].some(k => k === 2 || k === 3));
});
