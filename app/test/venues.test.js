import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { joinSolid, staying } from '../src/core/join-solid.js';
import { onTrail } from '../src/physics/rock-trail.js';
import { roadQuery, trackQuery } from '../src/physics/track.js';
import { readSet } from '../src/render/dressing.js';
import * as countryside from '../src/world/build/countryside.js';
import { buildWorld } from '../src/world/build/scene.js';
import { createSim } from '../src/physics/sim.js';
import { data } from './load.js';

const file = name => new URL(`../data/${name}`, import.meta.url), json = name => JSON.parse(fs.readFileSync(file(name)));
const venues = Object.fromEntries(fs.readdirSync(file('venues')).map(f => [f.slice(0, -5), json(`venues/${f}`)])), cells = json('scenery/cloths.json');
const names = ['desert', 'rockies', 'circuit', 'jp', 'gb', 'eu', 'us'], sets = Object.fromEntries(names.map(n => [n, json(`scenery/${n}.json`)])), sim = createSim(data);

test('every model can be read, and its simple shape is simpler', () => {
  for (const [name, meta] of Object.entries(sets)) {
    const bytes = gunzipSync(fs.readFileSync(file(`scenery/${name}.bin`))), read = readSet({ meta, buffer: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length) });
    for (const [k, m] of Object.entries(read)) {
      assert.ok(m.index.every(i => i < m.position.length / 3), `${name}/${k}: corners`);
      const high = m.position.reduce((v, y, i) => (i % 3 === 1 ? Math.max(v, y) : v), -Infinity) / 10.17;
      assert.ok(Math.abs(high - meta.models[k].high) < 0.03, `${name}/${k}: ${high} m high, not ${meta.models[k].high}`);
      if (read[`${k}.far`]) assert.ok(read[`${k}.far`].index.length < m.index.length * 0.7, `${name}/${k}.far`);
    }
  }
});

test('each track has the pieces, flags and signs of its region', () => {
  const region = { jp: ['suzuka', 'tsukuba', 'ebisukita', 'ebisunishi', 'ebisuminami', 'motorland'], gb: ['brands', 'lydden'], eu: ['spa', 'zandvoort', 'nurb', 'rbring'], us: ['laguna', 'roadatlanta', 'fair', 'depot', 'ridge', 'ddc', 'woodward', 'mcentral', 'mctoday', 'm1concourse', 'burnyard', 'irwindale'], desert: ['rocktrail', 'park'] };
  assert.deepEqual(Object.keys(venues).sort(), Object.values(region).flat().sort());
  for (const [r, tracks] of Object.entries(region)) for (const t of tracks) {
    const v = venues[t], used = new Set(v.things.map(q => v.names[q[0]]));
    assert.equal(v.region, r); assert.ok(cells[r], `${r}: pictures`);
    for (const n of used) { const [set, name] = n.split('/'); assert.ok(set === r || set === 'circuit' || t === 'park' && set === 'rockies', `${t}: ${n}`); assert.ok(v.sets.includes(set) && sets[set].models[name], `${t}: ${n}`); for (const [c] of sets[set].models[name].cloth || []) { const p = c.split(':')[0]; assert.ok(cells[r][v.flags?.[p] || p], `${t}: picture ${c} of ${n}`); } }
    assert.equal([...used].some(n => n.startsWith('jp/nobori')), r === 'jp', `${t}: nobori only in Japan`);
  }
});

test('nothing stands on or close to a road, and what can be hit is what is drawn', () => {
  for (const [key, v] of Object.entries(venues)) {
    if (key === 'park') continue; // rockies.test.js looks after its trails
    const rocks = key === 'rocktrail', mode = rocks ? 'drift' : 'ta';
    sim.start({ car: rocks ? 'ford_bronco_4dr_2022' : 'mustang', track: key, mode });
    const T = sim.track, hw = T.width / 2, minami = !!T.survey && !T.circuit, gate = v.names.indexOf('desert/ranch');
    const edge = (x, y) => (rocks ? (onTrail(x, y).d - 3.9) * 10.17 : T.circuit?.core || key === 'motorland' ? roadQuery(null, T, x, y, 900).d - hw : trackQuery(sim, T, x, y).d - hw), least = rocks ? 0 : minami ? 10 : T.circuit ? 40 : 60; // on the real circuits the walls stand where they really are
    for (const [x, y, hx, hy, a] of v.b) for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]]) { const u = i * hx, w = j * hy, d = edge(x + u * Math.cos(a) + w * Math.sin(a), y - u * Math.sin(a) + w * Math.cos(a)); assert.ok(d > least, `${key}: a box ${d.toFixed()} from the road at ${x} ${y}`); }
    for (const [x, y, r] of v.c) assert.ok(edge(x, y) - r > (rocks ? -3 : least), `${key}: something round ${(edge(x, y) - r).toFixed()} from the road at ${x} ${y}`);
    for (const [n, x, y] of v.things) if (n !== gate) assert.ok(edge(x, y) > (rocks ? 0 : least), `${key}: ${v.names[n]} at ${x} ${y}`);
    if (!v.country || T.circuit || T.survey) continue; // nothing of v4.8's stands there
    const world = buildWorld({ key, track: T, pad: sim.pad, zones: true, dressed: v, countryside }), solid = json(`colliders/${key}.json`), left = joinSolid(solid, v);
    assert.deepEqual(world.city, v.city, `${key}: which solid things are the city's`);
    assert.deepEqual(world.woods, v.c.slice(0, world.woods.length), `${key}: trees`);
    assert.equal(left.props.length, solid.props.length - (v.gone?.length || 0), `${key}: things in front of the pits`);
    assert.equal(world.objects.filter(staying(v.gone)).length, left.props.length);
  }
});
