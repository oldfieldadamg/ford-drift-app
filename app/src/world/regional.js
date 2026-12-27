// Flags and hoardings that can be knocked over, in the look of the track's region: nobori in Japan, names on the hoardings everywhere. Only the look: place, size and weight stay those of the physics.
import { staying } from '../core/join-solid.js';
import { METRE, clothOf, readSet } from '../render/dressing.js';

const NOBORI = 10, TALL = 1.3; // how many there are; the ones at a circuit are the big kind, 5 m high

/** A model as 12-number vertices, see build/mesh.js, turned by half if back. */
function vertices({ position: p, normal: n, tint: t, index }, size, back) {
  const out = [], f = back ? -1 : 1;
  for (const i of index) out.push(p[i * 3] * size * f, p[i * 3 + 1] * size, p[i * 3 + 2] * size * f, n[i * 3] / 127 * f, n[i * 3 + 1] / 127, n[i * 3 + 2] / 127 * f, t[i * 4] / 255, t[i * 4 + 1] / 255, t[i * 4 + 2] / 255, 0, 0, t[i * 4 + 3]);
  return out;
}

/** world: { shapes, objects } from buildWorld. files: from venueOf(). Returns the same with other shapes, and without the things in front of the pits. */
export function regional(world, { venue, sets, cells }) {
  const shapes = { ...world.shapes }, japan = venue.region === 'jp' && readSet(sets.jp), models = sets.jp?.meta.models;
  let flags = 0, boards = 0;
  const objects = world.objects.filter(staying(venue.gone)).map(o => {
    if (o.kind === 'flag' && japan) {
      const cloth = o.parts.map(p => shapes[p]).find(s => s.texture === 'fr');
      if (!cloth) return o;
      const k = flags++ % NOBORI + 1, back = cloth.vertices[5] > 0, name = `nobori-${k}${back ? '|' : ''}`; // the cloth's front looks away from the road
      if (!shapes[name]) {
        shapes[name] = { vertices: vertices(japan[`nobori-${k}`], TALL, back), texture: '' };
        const f = METRE * TALL * (back ? -1 : 1);
        shapes[`${name}~`] = { vertices: clothOf(models[`nobori-${k}`].cloth, cells, null, (x, y, z) => [x * f, y * METRE * TALL, z * f], []), texture: 'cloth' };
      }
      return { ...o, parts: [name, `${name}~`] };
    }
    if (o.kind === 'hoard' && cells.banner1) { // 5.6 m long and 0.8 m high: two banners side by side, on both faces
      const k = (boards++ >> 2) % 2 + 1, name = `hoard${k}~`;
      if (!shapes[name]) {
        const list = [];
        for (const side of [1, -1]) for (const m of [-1, 1]) list.push([`banner${k}`, [m * 14 - 13.6, 1.4, 1.62, m * 14 + 13.6, 1.4, 1.62, m * 14 + 13.6, 7.8, 1.62, m * 14 - 13.6, 7.8, 1.62].map((v, i) => (i % 3 === 1 ? v : v * side)), 0]);
        shapes[name] = { vertices: clothOf(list, cells, null, (x, y, z) => [x, y, z], []), texture: 'cloth' };
      }
      return { ...o, parts: [...o.parts, name] };
    }
    return o;
  });
  return { ...world, shapes, objects };
}
