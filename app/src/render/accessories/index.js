// The off-road accessories on a truck, as one piece of geometry. Loaded with the first truck that has some. Each is worked out from truck-mounts.js, so another truck only needs a line there.
import { BufferAttribute, BufferGeometry } from 'three';
import { ballAt } from '../../physics/trailer.js';
import { MOUNTS } from '../../physics/truck-mounts.js';
import { PAINT } from '../materials.js';
import { front, rear, winch } from './bumpers.js';
import { createShape } from './build.js';
import { awning, boards, boxes, cans, flag, jack, ladder, shovel, tent } from './camp.js';
import { bar, pods, rack } from './racks.js';
import { snorkel } from './snorkel.js';
import { skids, sliders } from './trail.js';
import { ballMount } from './trailer.js';

const SHAPES = { front, winch, back: rear, sliders, skids, snorkel, rack, bar, pods, tent, awning, boxes, cans, boards, jack, shovel, ladder, flag, trailer: (s, m) => ballMount(s, m, ballAt(m)) };
export const UNIT = 0.010168; // game units in a millimetre
/** What comes off the truck for them: triangles of the model's body that lie in such a box, mm: [x from, to, y from, to, z to the side from, to, painted ones too]. Its painted panels stay. */
const OFF = {
  ford_bronco_4dr_2022: { front: [[1995, 2362, 514, 804, 0, 935]], back: [[-2300, -1835, 540, 812, 0, 940]] },
  f150_raptor_r: { front: [[2585, 3150, 545, 912, 0, 1140], [2950, 3120, 540, 640, 360, 550, true]], back: [[-3150, -2860, 540, 866, 0, 1080], [-3100, -2890, 550, 625, 440, 575, true]], sliders: [[-960, 1530, 440, 535, 890, 1150]] },
};

/** What unfolds while the truck stands, see src/camping.js. */
export const UNFOLDS = ['tent', 'awning'];
/** id: of a truck, or places like those of MOUNTS. on: names of what is fitted, see accessories.js. The same shapes for every truck. open: how far tent and awning are unfolded, 0 to 1. draws(name): leaves some out. */
export function shapeOf(id, on, open = 0, draws = () => true) {
  const s = createShape(), has = k => on.includes(k);
  for (const k of on) if (draws(k)) SHAPES[k]?.(s, MOUNTS[id] || id, has, open);
  return s.done();
}

/** Does a triangle come off? corners: three times [x, y, z] in game units, panel: is it painted. undefined if nothing does. */
export function comesOff(id, on) {
  const boxes = on.flatMap(k => OFF[id]?.[k] || []).map(b => b.map(v => (v === true ? v : v * UNIT)));
  return boxes.length ? (corners, panel) => boxes.some(([x0, x1, y0, y1, z0, z1, all]) => (all || !panel) && corners.every(([x, y, z]) => x >= x0 && x <= x1 && y >= y0 && y <= y1 && Math.abs(z) >= z0 && Math.abs(z) <= z1)) : undefined;
}
/** For partGeometry(): may this triangle of the body stay? undefined if all may. */
export function without(model, id, on, name = 'body') {
  const off = comesOff(id, on);
  if (!off) return undefined;
  const part = model.meta.parts.find(p => p.name === name), pos = new Int16Array(model.buffer, part.pos, part.v * 3), index = new Uint32Array(model.buffer, part.idx, part.t * 3), kind = new Uint8Array(model.buffer, part.mat, part.v);
  const at = (k, axis) => pos[k * 3 + axis] * part.sc + part.c[axis];
  return t => !off([0, 1, 2].map(n => [0, 1, 2].map(a => at(index[t * 3 + n], a))), kind[index[t * 3]] === PAINT);
}

/** Geometry in the scale of the model's body, so that place() puts it there and its material knows where on the truck a point is. */
export function accessories(id, on, body, open, draws) {
  const { positions, normals, colors, index, groups } = shapeOf(id, on, open, draws), g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(Float32Array.from(positions, (v, k) => (v * UNIT - body.c[k % 3]) / body.sc), 3));
  g.setAttribute('normal', new BufferAttribute(Int8Array.from(normals, v => Math.round(v * 127)), 3, true));
  g.setAttribute('color', new BufferAttribute(Uint16Array.from(colors, v => Math.round((v / 255) ** 2.2 * 65535)), 3, true));
  g.setIndex(new BufferAttribute(Uint32Array.from(index), 1));
  groups.forEach(([, start, count], k) => g.addGroup(start, count, k));
  return { geometry: g, materials: groups.map(([kind]) => kind) };
}
