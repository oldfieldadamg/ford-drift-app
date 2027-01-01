// The helper that works out endless ground on a thread of its own (world/endless/helper.js), here without a thread: what it sends must be what the game would have made itself.
import assert from 'node:assert/strict';
import test from 'node:test';
import { endlessTrack } from '../src/physics/endless.js';
import { createCrew } from '../src/world/endless/crew.js';
import { createGround } from '../src/world/endless/ground.js';
import { createTiles } from '../src/world/endless/tile.js';
import { boxesOf, NEXT, viewOf } from '../src/world/endless/view.js';

const M = 10.17, pause = (ms = 0) => new Promise(done => setTimeout(done, ms)), copy = v => structuredClone(v);
const { MessageChannel } = globalThis, Channel = class { owner = Stand.last; port1 = {}; port2 = { postMessage: () => setImmediate(() => { if (!this.owner.gone) this.port1.onmessage(); }) }; }; // Node's own would keep this file running for ever
/** A thread that is none: the helper's file with its own self. */
class Stand {
  constructor() { this.waits = []; Stand.last = this; globalThis.self = { postMessage: d => { const e = { data: copy(d) }; setTimeout(() => this.onmessage?.(e)); } }; this.ready = import(`../src/world/endless/helper.js?${Stand.count = (Stand.count || 0) + 1}`).then(() => { this.hear = globalThis.self.onmessage; for (const d of this.waits) this.hear({ data: d }); this.waits = null; }); }
  postMessage(d) { const own = copy(d); if (this.waits) this.waits.push(own); else if (!this.gone) this.hear({ data: own }); }
  terminate() { this.gone = true; this.onmessage = null; this.postMessage = () => {}; }
}
const open = (id, seed) => endlessTrack(id, seed).endless, props = land => ({ cell: land.cellWide, fill: () => undefined });

test('what the graphics card reads from ground that changes starts and goes on in fours of bytes, or an iPhone writes all of it anew', () => {
  const land = open('endlessdunes', 3), ground = createGround({ ...viewOf(land), fine: () => false, props: props(land) }, {}, land.start); let looked = 0;
  for (const { geometry } of ground.meshes) for (const a of Object.values(geometry.attributes)) { const size = a.array.BYTES_PER_ELEMENT, stride = (a.data?.stride || a.itemSize) * size; assert.equal(stride % 4, 0); assert.equal((a.offset || 0) * size % 4, 0); looked++; }
  assert.ok(looked >= 8); const all = new Set(ground.meshes.map(m => m.geometry.attributes.position.array.byteLength)); for (const bytes of all) assert.ok(bytes < 2e6, `${bytes} bytes in one piece`);
});

test('without a thread there is no helper, and the game does the work itself', () => { assert.equal(createCrew({ id: 'endlessdunes', seed: 1 }, [0, 0]), undefined); });

test('the helper finds the same ways and makes the same tiles as the game, and says which ground a new trail has changed', async () => {
  globalThis.Worker = Stand; globalThis.MessageChannel = Channel;
  try {
    const mine = open('endlessrockies', 4), [x, z] = mine.start; while (mine.ahead(x, z, 700, 1000)); const before = mine.net.changed.count, first = new Set(mine.net.ways.keys());
    const crew = createCrew({ id: 'endlessrockies', seed: 4 }, [x, z], mine.net.ways); await Stand.last.ready;
    const want = [[0, 0], [1, 0], [3, 3], [5, 1], [7, 0]].map(([level, by]) => { const size = 8 * 2 ** level; return [level, Math.floor(x / size) + by, Math.floor(z / size)]; });
    crew.ask([x, z], want, []); while (crew.come.length < want.length) await pause();
    const own = createTiles(viewOf(mine));
    for (const d of crew.come.splice(0)) { const same = own(...d.tile); for (const k of ['position', 'about', 'tint']) assert.deepEqual(d[k], same[k], `${k} of tile ${d.tile}`); assert.equal(d.low, same.low); crew.done(d); }
    while (crew.news.length < 3) await pause(5);
    const other = open('endlessrockies', 4), news = crew.news.splice(0), ways = news.flatMap(n => n.ways), boxes = news.flatMap(n => n.boxes); crew.dispose(); while (other.ahead(x, z, NEXT, 1)) if (ways.every(([key]) => other.net.ways.has(key))) break;
    assert.ok(ways.length > 0 && boxes.length > 0); for (const [key, way] of ways) { assert.ok(!first.has(key), 'nothing that the game knew'); assert.deepEqual(way, other.net.ways.get(key)); mine.net.ways.set(key, way); }
    while (mine.ahead(x, z, NEXT, 1000, true)); const laid = mine.net.changed.slice(before); assert.ok(laid.length > 0);
    for (const t of laid) { const same = other.net.trails.get(t.key); if (!same) continue; assert.equal(t.name, same.name); assert.deepEqual(t.h, same.h); }
    assert.ok(boxes.some(b => String(b) === String(boxesOf(laid[0])[0])));
  } finally { globalThis.MessageChannel = MessageChannel; delete globalThis.Worker; delete globalThis.self; }
});

test('a truck that drives on has the finest ground under it, from the helper, and from the game once that has failed', async () => {
  globalThis.Worker = Stand; globalThis.MessageChannel = Channel;
  const warn = console.warn; console.warn = () => {};
  try {
    const land = open('endlesstrail', 6), [x0, z0] = land.start, s0 = land.near(x0, z0).s, crew = createCrew({ id: 'endlesstrail', seed: 6 }, [x0, z0]); await Stand.last.ready;
    const ground = createGround({ ...viewOf(land), crew, fine: (x, z, r) => land.near(x, z).d < r + 4, props: props(land) }, {}, [x0, z0]); let helped = 0;
    for (let d = 0; d < 260; d += 0.5) {
      if (d === 160) { helped = [...ground.tiles.values()].filter(t => !t.own).length; Stand.last.onmessage({ data: { error: 'made up' } }); assert.equal(crew.works, false); }
      const [x, z] = land.place(s0 + d); ground.update({ x: x * M, y: z * M, z: 0 }); await pause(4);
      if (d % 10 === 0) { const h = ground.high(x * M, z * M, 1); assert.ok(h !== undefined, `only coarse ground ${d} m out`); assert.ok(Math.abs(h - 0.3 - land.drawn(x, z) * M) < 0.8, `${d} m out`); }
    }
    assert.ok(helped > 5, `${helped} tiles from the helper`);
  } finally { console.warn = warn; globalThis.MessageChannel = MessageChannel; delete globalThis.Worker; delete globalThis.self; }
});
