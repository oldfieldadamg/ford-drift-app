// The people beside the track: their shapes and movements as tools/people/make.py wrote them, where they stand, and how many are drawn in detail.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import zlib from 'node:zlib';
import { data } from './load.js';
import { alike, detail, fewer, LEVELS, MOST } from '../src/people/detail.js';
import { meta, readMoves, readShape } from '../src/people/read.js';
import { roadQuery, trackQuery } from '../src/physics/track.js';
import { createSim } from '../src/physics/sim.js';
import { guestsOf } from '../src/render/dressing.js';
import * as countryside from '../src/world/build/countryside.js';
import { createPeople } from '../src/world/build/people.js';
import { buildWorld } from '../src/world/build/scene.js';

const url = name => new URL(`../data/${name}`, import.meta.url), json = name => JSON.parse(fs.readFileSync(url(name))), bytes = name => { const b = fs.readFileSync(url(`people/${name}.bin`)); return new Uint8Array(b[0] === 31 ? zlib.gunzipSync(b) : b); };
const sim = createSim(data), built = new Map();
const build = key => {
  if (built.has(key)) return built.get(key);
  sim.start({ car: 'mustang', track: key, mode: 'ta' });
  const venue = fs.existsSync(url(`venues/${key}.json`)) && json(`venues/${key}.json`), guests = venue ? guestsOf({ venue, sets: Object.fromEntries(venue.sets.map(s => [s, { meta: json(`scenery/${s}.json`) }])) }) : [];
  const T = sim.track, world = buildWorld({ key, track: T, pad: sim.pad, dressed: venue || (T.circuit ? {} : false), guests, countryside });
  built.set(key, { T, pad: sim.pad, guests, all: world.people, crowd: world.crowd });
  return built.get(key);
};
const triangles = p => meta.people[p.who].levels.map(n => n / 3);

test('every person has four levels of detail, each lighter than the one before and the same size', () => {
  assert.ok(Object.keys(meta.people).length >= 40);
  for (const [who, { points, levels }] of Object.entries(meta.people)) {
    const shapes = readShape(bytes(who), points, levels), [near, close, middle, far] = levels.map(n => n / 3), tall = [];
    assert.ok(near <= 4700 && close <= 1850 && middle <= 1050 && far <= 200, `${who}: ${near}, ${close}, ${middle}, ${far} triangles`);
    for (const g of shapes) {
      const index = g.getIndex().array, at = g.getAttribute('position');
      let low = 9, high = -9, wide = 0;
      for (const i of index) { assert.ok(i < at.count); low = Math.min(low, at.getY(i)); high = Math.max(high, at.getY(i)); wide = Math.max(wide, Math.hypot(at.getX(i), at.getZ(i))); }
      assert.ok(low > -0.05 && low < 0.12 && high > 1.2 && high < 2.05 && wide < 0.85, `${who}: from ${low} to ${high} m, ${wide} m wide`);
      tall.push(high);
    }
    assert.ok(Math.max(...tall) - Math.min(...tall) < 0.09, `${who}: ${tall}`);
  }
});

test('movements turn without jumps, and a fist closes towards the palm', () => {
  const { data: half, width, height, at } = readMoves(bytes('moves')), real = v => { const e = v >> 10 & 31, f = v & 1023; return (v >> 15 ? -1 : 1) * (e ? 2 ** (e - 15) * (1 + f / 1024) : f * 2 ** -24); };
  const names = Object.keys(meta.moves), turned = (q, [x, y, z]) => { const a = 2 * (q[1] * z - q[2] * y), b = 2 * (q[2] * x - q[0] * z), c = 2 * (q[0] * y - q[1] * x); return [x + q[3] * a + q[1] * c - q[2] * b, y + q[3] * b + q[2] * a - q[0] * c, z + q[3] * c + q[0] * b - q[1] * a]; };
  for (const like of ['m', 'f']) names.forEach((name, m) => {
    const [x0, y0] = at[like][m], rows = meta.moves[name][1], q = (row, bone) => { const o = ((y0 + row) * width + x0 + bone * 2) * 4; return [0, 1, 2, 3].map(k => real(half[o + k])); };
    assert.ok(y0 + rows <= height);
    let steps = 0;
    for (let b = 0; b < meta.bones.length; b++) for (let i = 0; i < rows; i++) { // fingers are quick, nobody sees it
      const now = q(i, b);
      assert.ok(Math.abs(Math.hypot(...now) - 1) < 4e-3, `${like} ${name}: ${meta.bones[b]}`);
      if (i && !/^(fingers|tips|thumb)/.test(meta.bones[b]) && Math.abs(now.reduce((s, v, k) => s + v * q(i - 1, b)[k], 0)) < 0.8) steps++;
    }
    assert.ok(steps <= 4, `${like} ${name}: ${steps} jumps`);
    if (name === 'flagdown' || name === 'flagwave') { // the fingers, seen from the hand: bent by more than a right angle in all, to the inside of the hand
      const joint = meta.skeletons[like].joints, B = n => meta.bones.indexOf(`${n}.R`), way = (a, b) => joint[B(b)].map((v, k) => v - joint[B(a)][k]), unit = v => v.map(c => c / Math.hypot(...v)), inside = [0, -0.65, -0.76];
      const hand = q(5, B('hand')), finger = unit(turned(q(5, B('fingers')), way('hand', 'fingers'))), dot = (a, b) => a.reduce((s, v, k) => s + v * b[k], 0);
      assert.ok(dot(finger, turned(hand, inside)) > 0.8, `${like} ${name}: the fingers are open`);
    }
  });
});

test('the stands are full, people look at the road, nobody stands on it, and the same ones come every time', () => {
  for (const [key, least, most] of [['depot', 600, 800], ['suzuka', 9000, 13000], ['haruna', 50, 450]]) {
    const { T, pad, guests, all, crowd } = build(key), own = all.slice(0, all.length - guests.length), road = (x, z) => (T.circuit ? roadQuery(null, T, x, z, Infinity) : trackQuery({ SKID: pad }, T, x, z));
    assert.ok(all.length >= least && all.length <= most && crowd.length > 1, `${key}: ${all.length} people`);
    for (const p of all) assert.ok(p.who in meta.people && [p.x, p.y, p.z, p.yaw, p.size, ...p.slope].every(Number.isFinite) && (!p.flag || meta.flags.includes(p.flag)), `${key}: ${JSON.stringify(p)}`);
    for (const p of own.filter((_, i) => i % 7 === 0 || own[i].job)) {
      const d = road(p.x, p.z).d;
      assert.ok(d > T.width / 2 + 14, `${key}: ${p.job || 'a fan'} ${d} from the middle of the road`);
      if (p.job !== 'crew' || !T.circuit) assert.ok(road(p.x + 25 * Math.cos(p.yaw), p.z - 25 * Math.sin(p.yaw)).d < d + (p.job ? 6 : 0), `${key}: ${p.job || 'a fan'} looks away from the road`);
    }
  }
  const { all } = build('depot');
  built.delete('depot');
  assert.deepEqual(build('depot').all, all);
});

test('hardly anybody stands beside someone who looks the same', () => {
  for (const id of ['irwindale', 'suzuka']) for (const { kinds, looks } of Object.values(MOST)) {
    const fans = alike(fewer(build(id).all, kinds), looks).list.filter(p => !p.job && !['girl', 'boy1', 'boy2'].includes(p.who)), few = fans.slice(0, 1500), twins = few.filter((p, i) => few.some((q, k) => k !== i && q.who === p.who && Math.hypot(q.x - p.x, q.z - p.z) < 16)).length;
    assert.ok(twins < few.length * 0.08, `${id}: ${twins} of ${few.length}`);
  }
});

test('marshals stand at the corners of every circuit, in pairs that are no twins', () => {
  for (const [key, least] of [['depot', 3], ['suzuka', 10], ['lydden', 2], ['m1concourse', 3], ['mcentral', 4]]) {
    const { all, guests } = build(key), own = all.slice(0, all.length - guests.length), flags = own.filter(p => p.job === 'marshal');
    assert.ok(flags.length >= least, `${key}: ${flags.length} marshals`);
    for (const p of flags) {
      const mate = own.find(q => q.job === 'post' && Math.hypot(q.x - p.x, q.z - p.z) < 60);
      if (mate) assert.notEqual(mate.who, p.who, key);
      assert.equal(p.flag, 'yellow');
    }
  }
});

test('a full grandstand costs no more than a few cars, on a phone half of that', () => {
  for (const key of ['depot', 'suzuka', 'm1concourse', 'mcentral', 'mctoday', 'burnyard']) {
    const { all, T } = build(key);
    for (const [on, limit] of [['computer', 130000], ['phone', 80000]]) {
      const { kinds, looks, share } = MOST[on], dressed = alike(fewer(all, kinds), looks);
      assert.equal(dressed.list.length, all.length);
      if (all.filter(p => !p.job).length > 120) assert.ok(dressed.looks.length > 10 && dressed.looks.length <= looks[0] + looks[1], `${key} on a ${on}: ${dressed.looks.length} pictures`); // smaller crowds are drawn as they are
      assert.ok(new Set(dressed.list.filter(p => !p.job).map(p => p.who)).size <= kinds);
      const order = dressed.list.map(p => ({ p, card: p.look }));
      let dearest = 0;
      for (let i = 0; i < T.pts.length; i += 9) {
        const near = detail(order, ...T.pts[i], false, share);
        dearest = Math.max(dearest, near.reduce((n, o) => n + (o.next < LEVELS.length ? triangles(o.p)[o.next] : 0), 0));
        if (i % 90 === 0) for (const o of order) if (o.next === LEVELS.length && o.d < LEVELS[2].to) assert.ok(o.card >= 0, `${key}: somebody is missing`);
      }
      assert.ok(dearest > (all.length > 100 ? 10000 : 1000) && dearest < limit, `${key} on a ${on}: ${dearest} triangles`);
    }
  }
});

test('people have their own random numbers: they do not move the scenery', () => {
  const X = { n: 5, T: {}, people: [], hw: 30 }, { person, visit } = createPeople(X);
  person(1, 2, 3, 0.5, true); visit([[10, 20, 30, 1, false, 'vendor']]);
  assert.equal(X.people.length, 2);
  assert.equal(X.people[1].job, 'vendor');
  assert.equal(X.people[1].y, 30);
});
