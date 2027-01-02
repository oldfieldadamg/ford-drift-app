// Makes the inside of the Ford GT (2017) as the driver sees it: app/data/cabins/ford_gt_2017.*. The car itself stays as it is; its model only hints at a cabin.
//   node tools/ford-gt.mjs && node tools/car-shade.mjs ford_gt_2017 --cabin && python3 tools/squeeze.py ford_gt_2017
// Everything inside is ours: tools/ford-gt/. Sources and own choices: docs/ford-gt-cabin.md. --tell says what the triangles are spent on, --whole makes a cabin to look at from every side, too large for the game.
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { chromium } from 'playwright';
import { readPart } from '../app/src/core/model.js';
import { CLOTH, GLASS, METAL, PAINT, PICTURE, PLAIN, assemble, box, clothed, moved, only, ready, seenOnly, thin } from './detailed-car.mjs';
import { EYE, GAUGES, WHEEL, cabin as inside } from './ford-gt/cabin.mjs';
import { PLACES, drawInside } from './ford-gt/picture.mjs';
import { writeCabin } from './write-car.mjs';

const ID = 'ford_gt_2017', TELL = process.argv.includes('--tell'), WHOLE = process.argv.includes('--whole');
await ready;
/** Units of the model in a metre, from its wheelbase (the real one: 2,710 mm). Our metres: x forward, y up, z to the right; those of tools/ford-gt/: x to the left, y up, z forward. */
const S = 10.84, place = (x, y, z) => [x * S, y * S, z * S], turned = (x, y, z) => [z, y, -x], swing = b => moved(b, turned, turned);
const flat = p => ({ ...p, pos: Float32Array.from(p.pos.flat()), nor: Float32Array.from(p.nor.flat()), uv: p.uv ? Float32Array.from(p.uv.flat()) : new Float32Array(p.pos.length * 2), idx: Uint32Array.from(p.idx) });
const shown = b => { const at = PLACES[b.shown]; return at ? { ...b, uv: b.uv.map((v, i) => at[i % 2] + at[2 + i % 2] * Math.min(1, Math.max(0, v))) } : b; };

/** The car around the cabin, from its own file, without what it has inside. */
function outside() {
  const at = new URL(`../app/data/models/${ID}`, import.meta.url), meta = JSON.parse(fs.readFileSync(`${at.pathname}.json`, 'utf8')), raw = gunzipSync(fs.readFileSync(`${at.pathname}.bin`)), p = readPart(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength), meta.parts[0]);
  const pos = Float32Array.from(p.pos, (v, i) => (v * p.sc + p.c[i % 3]) / S), lists = new Map();
  for (let k = 0; k < p.idx.length; k += 3) {
    const t = [p.idx[k], p.idx[k + 1], p.idx[k + 2]], [f, y, r] = [0, 1, 2].map(j => t.reduce((s, i) => s + pos[i * 3 + j], 0) / 3), x = Math.abs(r), mat = p.mat[t[0]], dark = p.col[t[0] * 3] === 10 && p.col[t[0] * 3 + 1] === 10;
    if (mat !== GLASS && ((x < 0.69 && f > -0.6 && f < 0.95 && y < 0.755) || (x < 0.74 && f > -0.47 && f < 0.74 && y < 0.757) || (x < 0.69 && f > -0.45 && f < 0.8 && y < 0.79) || (x < 0.6 && f > 0.3 && f < 0.93 && y < 0.83) || (x < 0.52 && f > -0.62 && f < -0.3 && y < 1.02 && mat !== PAINT) || (x < 0.2 && f > 0.2 && f < 0.62 && y > 0.8 && y < 1.005))) continue; // the last one: its own mirror
    if (y < 0.5 || f < -0.9) continue; // nobody in the seat sees that
    const mirror = mat === PLAIN && dark && x > 0.9 && y > 0.765 && y < 0.89 && f > 0.43 && f < 0.51 && p.nor[t[0] * 3] < -90, key = mirror ? (r > 0 ? 'mirror_r' : 'mirror_l') : `${mat}`;
    if (!lists.has(key)) lists.set(key, []); lists.get(key).push(...t);
  }
  return [...lists].map(([key, idx]) => only({ node: 'car', part: key.startsWith('m') ? key : 'body', mat: key.startsWith('m') ? METAL : +key, col: [0.5, 0.5, 0.5], cols: p.col, pos, nor: Float32Array.from(p.nor, v => v / 127), idx: Uint32Array.from(idx) }, idx));
}
const { body, steer } = inside(), lining = (list, part) => list.map(p => swing({ ...flat(p), part: p.name === 'mirror' ? 'mirror_rear' : part, inner: true }));
const nearby = [...outside(), ...lining(body, 'body'), ...lining(steer, 'steer')];

/** The panel of the gauges: a rectangle with round corners, low left first. It leans back. */
const dials = () => {
  const { x, y, z, w, h, lean } = GAUGES, r = 0.05, edge = [[1, 0, -90], [1, 1, 0], [0, 1, 90], [0, 0, 180]].flatMap(([u, v, from]) => Array.from({ length: 5 }, (_, i) => { const a = (from + i * 22.5) * Math.PI / 180, rx = r * h / w; return [u + (u ? -rx : rx) + Math.cos(a) * rx, v + (v ? -r : r) + Math.sin(a) * r]; })), q = [[0.5, 0.5], ...edge];
  return swing({ node: 'dials', mat: PICTURE, col: [0.02, 0.02, 0.02], shown: 'gauges', part: 'gauges', pos: Float32Array.from(q.flatMap(([u, v]) => [x + w * (0.5 - u), y + h * (v - 0.5) * Math.cos(lean), z + h * (v - 0.5) * Math.sin(lean)])), nor: Float32Array.from(q.flatMap(() => [0, Math.sin(lean), -Math.cos(lean)])), uv: Float32Array.from(q.flat()), idx: Array.from({ length: edge.length }, (_, i) => [0, 1 + i, 1 + (i + 1) % edge.length]).flat() });
};
/** By node: the share of its triangles that stays, and how far a surface may move (metres). */
const FEW = [[/^car$/, 0.5, 0.0008], [/print|climate$|^screen$|stitch|lines|wheel/, 1, 0], [/^roof$|^bulkhead|^floor|^side$|^sill$|^door$|^dash$/, 0.5, 0.00025], [/./, 0.8, 0.0002]];
const HEADS = [-0.14, -0.07, 0, 0.07, 0.1].map(up => turned(EYE[0], EYE[1] + up, EYE[2]));
/** The wheel turns, so all of it counts that a driver sees in any position: looked at from heads that go around its axis. */
const hub = turned(...WHEEL.at), axis = turned(0, Math.sin(WHEEL.tilt), -Math.cos(WHEEL.tilt));
const orbit = (p, a) => { const d = p.map((v, j) => v - hub[j]), c = Math.cos(a), s = Math.sin(a), along = d.reduce((t, v, j) => t + v * axis[j], 0), x = [1, 2, 0].map((j, i) => axis[j] * d[(i + 2) % 3] - axis[(i + 2) % 3] * d[j]); return d.map((v, j) => hub[j] + v * c + x[j] * s + axis[j] * along * (1 - c)); };
const turning = b => b.part === 'steer', inSight = () => [...seenOnly(nearby.filter(b => !turning(b)), v => HEADS.forEach(h => v.around(h, 1500))), ...seenOnly(nearby.filter(turning), v => { for (let i = 0; i < 12; i++) for (const h of [HEADS[0], HEADS.at(-1)]) v.around(orbit(h, i / 6 * Math.PI), 1100); })];
const seen = [...(WHOLE ? nearby : inSight()).map(b => { const [, share, error] = FEW.find(([re]) => re.test(b.node)); return shown(thin(b, share, { error, hold: b.mat === PAINT })); }).flatMap(b => (b.tiles ? [b] : clothed(b, b.mat === CLOTH.carbon ? 0.55 : 1))), dials()];
if (TELL) { const by = {}; for (const b of seen) by[`${b.node} ${b.mat}`] = (by[`${b.node} ${b.mat}`] || 0) + b.idx.length / 3; console.log(Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 50).map(([k, n]) => `${k}: ${n}`).join(', ')); }
const CENTRE = turned(0, 0.7, 0.4), cabin = ['cabin', 'steer', 'gauges', 'mirror_rear', 'mirror_l', 'mirror_r'].map(name => { const bits = seen.filter(b => (name === 'cabin' ? b.part === 'body' : b.part === name)), c = place(...(name === 'steer' ? hub : CENTRE)); return { ...assemble(name, bits, place, c).part, c }; });
console.log(cabin.map(p => `${p.name} ${p.idx.length / 3}`).join(', '));
const browser = await chromium.launch(), page = await browser.newPage(), picture = await drawInside(page);
await browser.close();
writeCabin(ID, { eye: place(...turned(...EYE)), wheel: { at: place(...hub), axis: [Math.cos(WHEEL.tilt), -Math.sin(WHEEL.tilt), 0] }, anchor: place(...turned(0, 0.985, 0.49)), parts: cabin, picture });
