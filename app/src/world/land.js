// The scenery of a track: one set of points in blocks. Each picture draws only the blocks it can see, the near ones first, in two draws for all of them, three on dirt.
import { BufferAttribute, BufferGeometry, Frustum, InterleavedBuffer, InterleavedBufferAttribute, Matrix4, Mesh, Sphere, Vector3 } from 'three';
import { REACHES } from '../physics/earth-map.js';
import { CLOSE, DISTANT, FAR, FAR_TREES, HORIZON, LOW, MARKS, MID, NEAR, PLAIN, ROUGH, SMALL, TINY, TREES } from './build/chunks.js';

const FOREST_NEAR = 1100; // forest blocks closer than this are drawn in full
const GROUND_NEAR = 2000; // up to here the ground has its small squares, about 200 m
const DISTANT_FROM = 3000; // from here on the park's ground has its largest squares, about 300 m
const HORIZON_FROM = 9000; // and from here on squares of 16 m, about 900 m
const SMALL_SEEN = 3500; // guard rails and posts are drawn up to here
const LEAVES_SEEN = { [TINY]: 350, [LOW]: 650 }, MARKS_SEEN = 1300; // leaves and flowers in beds and marks on the road, up to here from the edge of their block
const NEAR_SEEN = 3900, MID_SEEN = 7000; // of a town: small things, and what is still seen of the second row
const MIRROR_SEEN = 2600, MIRROR_SMALL = 900; // a mirror shows this far, with simple trees, and rails only near the car
const CELL = 24, CELLS = 600, GROUND = [7, 8, 9, 11, 12, 15, 16]; // for under(): squares of the map, how many are kept, and the materials one can drive on
const EDGE = 0.4, BELOW = [11, 12, 15, 16], GROUND_COPIES = [ROUGH, DISTANT, HORIZON]; // for take(): units, and what is ground whatever lies on it
const DUG = REACHES + 20; // units from the car up to which wheels can have dug
const BESIDE = 24; // the see-through hole around the car in surface.js is this wide

/** Points that are the same in everything are stored once. chunks: from buildWorld. Returns { position, normal, tint, index, blocks: [{ name, start, count }] }. */
export function joinPoints(chunks) {
  const list = Object.entries(chunks), total = list.reduce((n, [, c]) => n + c.position.length / 3, 0);
  const position = new Float32Array(total * 3), normal = new Int8Array(total * 4), tint = new Uint8Array(total * 4), index = new Uint32Array(total), blocks = [];
  const place = new Uint32Array(position.buffer), facing = new Uint32Array(normal.buffer), look = new Uint32Array(tint.buffer);
  let made = 0, at = 0, table = new Int32Array(0);
  for (const [name, c] of list) {
    const n = c.position.length / 3, p = new Uint32Array(c.position.buffer, c.position.byteOffset, n * 3), f = new Uint32Array(c.normal.buffer, c.normal.byteOffset, n), t = new Uint32Array(c.tint.buffer, c.tint.byteOffset, n), start = at;
    const size = 2 ** Math.ceil(Math.log2(n * 2 + 2)), mask = size - 1;
    if (table.length < size) table = new Int32Array(size);
    table.fill(-1, 0, size);
    for (let i = 0; i < n; i++) {
      const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2], a = f[i], b = t[i];
      let h = Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791) ^ Math.imul(a, 1540483477) ^ Math.imul(b, 668265263);
      h = Math.imul(h ^ (h >>> 15), 2246822519);
      h ^= h >>> 13;
      for (let k = h & mask; ; k = (k + 1) & mask) {
        const j = table[k];
        if (j < 0) {
          table[k] = made;
          place[made * 3] = x; place[made * 3 + 1] = y; place[made * 3 + 2] = z; facing[made] = a; look[made] = b;
          index[at++] = made++;
          break;
        }
        if (place[j * 3] === x && place[j * 3 + 1] === y && place[j * 3 + 2] === z && facing[j] === a && look[j] === b) { index[at++] = j; break; }
      }
    }
    blocks.push({ name, start, count: n });
  }
  return { position: position.slice(0, made * 3), normal: normal.slice(0, made * 4), tint: tint.slice(0, made * 4), index, blocks };
}

/** Can wheels have dug in what lies within this ball? car: where it is. Only that ground is drawn with the shader that leaves holes in it (HOLLOW_CUT): a phone's graphics chip does not work out what other ground hides, but it has to for a shader that may leave points out. */
export const nearSoft = ({ center, radius }, car) => Math.max(Math.abs(center.x - car.x), Math.abs(center.z - car.z)) < radius + DUG;

/** Draws the listed pieces of its geometry in one call, the way three.js draws a BatchedMesh, but without a place for each piece: the points already are where they belong. */
export class Pieces extends Mesh {
  isBatchedMesh = true;
  _matricesTexture = null;
  _indirectTexture = null;
  _colorsTexture = null;
  _multiDrawCount = 0;
  constructor(geometry, material, most, order) {
    super(geometry, material);
    this._multiDrawStarts = new Int32Array(most);
    this._multiDrawCounts = new Int32Array(most);
    this.receiveShadow = true;
    this.frustumCulled = this.matrixAutoUpdate = false; // each block is checked on its own
    this.renderOrder = order;
  }
  /** wide: bytes of a number in the index, 1 without an index. */
  add(block, wide = 4) {
    this._multiDrawStarts[this._multiDrawCount] = block.start * wide;
    this._multiDrawCounts[this._multiDrawCount++] = block.count;
  }
}

/** chunks: from buildWorld. materials: { land, holes }: the same look, holes for what can be seen through. mountain: hillsides between the camera and the car turn to mesh. small: up to here the ground has its small squares. */
export function createLand(chunks, materials, mountain, small) {
  const fine = small || GROUND_NEAR;
  const { position, normal, tint, index, blocks } = joinPoints(chunks), four = new InterleavedBuffer(normal, 4);
  const geometry = new BufferGeometry().setAttribute('position', new BufferAttribute(position, 3)).setAttribute('normal', new InterleavedBufferAttribute(four, 3, 0, true))
    .setAttribute('phase', new InterleavedBufferAttribute(four, 1, 3, true)).setAttribute('tint', new BufferAttribute(tint, 4)).setIndex(new BufferAttribute(index, 1));
  const distant = blocks.some(b => b.name.startsWith(DISTANT));
  const point = new Vector3();
  for (const b of blocks) {
    let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity, far = 0; // plain numbers: a park has five million corners
    for (let i = b.start, e = i + b.count; i < e; i++) { const p = index[i] * 3, x = position[p], y = position[p + 1], z = position[p + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
    const center = new Vector3((x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5), { x: cx, y: cy, z: cz } = center;
    for (let i = b.start, e = i + b.count; i < e; i++) { const p = index[i] * 3, dx = position[p] - cx, dy = position[p + 1] - cy, dz = position[p + 2] - cz, d = dx * dx + dy * dy + dz * dz; if (d > far) far = d; }
    const { name } = b, trees = name.startsWith(TREES), small = name.startsWith(SMALL), leaves = LEAVES_SEEN[[TINY, LOW].find(k => name.startsWith(k))];
    Object.assign(b, {
      flat: [x0, z0, x1, z1],
      sphere: new Sphere(center, Math.sqrt(far) + 20), trees, shown: true, // 20: trees sway
      range: name.startsWith(CLOSE) ? [-Infinity, fine] : name.startsWith(ROUGH) ? [fine, distant ? DISTANT_FROM : Infinity] : name.startsWith(DISTANT) ? [DISTANT_FROM, HORIZON_FROM] : name.startsWith(HORIZON) ? [HORIZON_FROM, Infinity] : trees ? [-Infinity, FOREST_NEAR] : name.startsWith(FAR_TREES) ? [FOREST_NEAR, Infinity] : small ? [-Infinity, SMALL_SEEN] : leaves ? [-Infinity, leaves] : name.startsWith(NEAR) ? [-Infinity, NEAR_SEEN] : name.startsWith(MID) ? [-Infinity, MID_SEEN] : name.startsWith(MARKS) ? [-Infinity, MARKS_SEEN] : distant && name !== FAR && !name.startsWith(PLAIN) ? [-Infinity, HORIZON_FROM] : [-Infinity, Infinity], // logs, posts and tents are less than a pixel wide out there
      mirror: name === FAR ? Infinity : trees || name.startsWith(ROUGH) || name.startsWith(DISTANT) || name.startsWith(HORIZON) || leaves ? -Infinity : small ? MIRROR_SMALL : MIRROR_SEEN,
    });
  }
  // The copies of a piece of ground change over at the same distance, also where their middles are not quite the same: else both or neither would be drawn there
  const close = new Map(blocks.filter(b => b.name.startsWith(CLOSE)).map(b => [b.name.slice(CLOSE.length), b.sphere]));
  for (const b of blocks) { const copy = [ROUGH, DISTANT, HORIZON].find(k => b.name.startsWith(k)); b.place = copy && close.get(b.name.slice(copy.length)) || b.sphere; }
  geometry.boundingSphere = new Sphere(new Vector3(), Infinity);
  // After the car and the objects, which hide some of it. What has holes comes last: the graphics card cannot sort it out as early.
  const land = new Pieces(geometry, materials.land, blocks.length, 2), holes = new Pieces(geometry, materials.holes, blocks.length, 2.1), soft = new Pieces(geometry, materials.land, blocks.length, 1.95); soft.visible = false; // soft: dirt around the car
  let picture;
  const frustum = new Frustum(), view = new Matrix4(), eye = new Vector3(), way = new Vector3(), car = new Vector3(), seen = [], away = new Float64Array(blocks.length), near = new Int32Array(blocks.length), nearer = (a, b) => near[a] - near[b];
  let thin = false;
  const between = ({ center, radius }) => { // is any of it near the line from the camera to the car?
    const along = way.lengthSq() ? Math.max(0, Math.min(1, point.copy(center).sub(eye).dot(way) / way.lengthSq())) : 0;
    return point.copy(way).multiplyScalar(along).add(eye).distanceTo(center) < radius + BESIDE;
  };
  land.onBeforeRender = soft.onBeforeRender = (gl, _, camera) => { // for all of them, before the first
    if (gl && picture === gl.info.render.frame) return; picture = gl?.info.render.frame;
    frustum.setFromProjectionMatrix(view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse), camera.coordinateSystem, camera.reversedDepth);
    eye.setFromMatrixPosition(camera.matrixWorld);
    way.copy(car).sub(eye);
    seen.length = land._multiDrawCount = holes._multiDrawCount = soft._multiDrawCount = 0;
    for (let i = 0; i < blocks.length; i++) {
      const b = blocks[i], wide = b.name === FAR;
      if (!(thin ? away[i] < b.mirror : b.shown) || !wide && !frustum.intersectsSphere(b.sphere)) continue;
      near[i] = wide ? 2 ** 31 - 1 : b.sphere.center.distanceTo(eye);
      seen.push(i);
    }
    seen.sort(nearer);
    for (let k = 0; k < seen.length; k++) {
      const b = blocks[seen[k]];
      (b.trees || mountain && b.name !== FAR && between(b.sphere) ? holes : soft.visible && b.flat[0] < car.x + DUG && b.flat[2] > car.x - DUG && b.flat[1] < car.z + DUG && b.flat[3] > car.z - DUG ? soft : land).add(b);
    }
  };
  let cuts = 0;
  const gone = [], order = geometry.getIndex(), changed = (from, count) => { cuts++; order.addUpdateRange(from, count); order.needsUpdate = true; }; // corners of triangles that were taken out, see take()
  let plan, cells = new Map(), cell, cellAt; // cell: the one asked for last
  /** Triangles of the ground that touch one square of the map, as places in the index. */
  function trianglesIn(a, c) {
    const x0 = a * CELL, z0 = c * CELL, x1 = x0 + CELL, z1 = z0 + CELL, list = [];
    for (const b of blocks) {
      if (b.trees || b.name.startsWith(ROUGH) || b.name.startsWith(DISTANT) || b.name.startsWith(HORIZON) || b.name.startsWith(FAR_TREES) || b.name.startsWith(SMALL) || b.name.startsWith(TINY) || b.name.startsWith(LOW) || b.flat[0] > x1 || b.flat[2] < x0 || b.flat[1] > z1 || b.flat[3] < z0) continue;
      for (let i = b.start; i < b.start + b.count; i += 3) {
        const p = index[i] * 3, q = index[i + 1] * 3, r = index[i + 2] * 3;
        if (Math.min(position[p], position[q], position[r]) > x1 || Math.max(position[p], position[q], position[r]) < x0 || Math.min(position[p + 2], position[q + 2], position[r + 2]) > z1 || Math.max(position[p + 2], position[q + 2], position[r + 2]) < z0) continue;
        if (GROUND.includes(tint[index[i] * 4 + 3] % 20) && Math.abs(normal[index[i] * 4 + 1]) > 40) list.push(i);
      }
    }
    return list;
  }
  return {
    meshes: [land, holes, soft], blocks, soft: false,
    /** On dirt tracks: ground that can have holes in it (render/hollows.js), or not. */
    soften(on) { this.soft = !!on; soft.visible = this.soft; soft.material = on ? materials.softLand : materials.land; holes.material = on ? materials.softHoles : materials.holes; },
    /** A mesh of the ground in a square of the map, for a picture from above. */
    above(material, x, y, wide) {
      plan ||= new Pieces(geometry, material, blocks.length, 0);
      plan._multiDrawCount = 0;
      for (const b of blocks) { const { center: c, radius: r } = b.sphere; if (!b.trees && !b.name.startsWith(ROUGH) && !b.name.startsWith(DISTANT) && !b.name.startsWith(HORIZON) && !b.name.startsWith(FAR_TREES) && !b.name.startsWith(SMALL) && !b.name.startsWith(TINY) && !b.name.startsWith(LOW) && c.x + r > x && c.x - r < x + wide && c.z + r > y && c.z - r < y + wide) plan.add(b); }
      return plan;
    },
    /** A mesh of all that can throw a shadow, for still-shade.js. near: [x, z, reach], only what is not farther from there. */
    casting(material, near) {
      const cast = this.cast ||= new Pieces(geometry, material, blocks.length, 0); cast._multiDrawCount = 0;
      for (const b of blocks) { const { center: c, radius: r } = b.sphere; if (!b.trees && b.name !== FAR && ![ROUGH, DISTANT, HORIZON, FAR_TREES, SMALL].some(k => b.name.startsWith(k)) && (!near || Math.max(Math.abs(c.x - near[0]), Math.abs(c.z - near[1])) < near[2] + r)) cast.add(b); }
      return cast;
    },
    /** Height of the ground as it is drawn at a place of the map, or nothing if there is none near y. Where things lie on top of each other, such as paint on the road, the highest counts. */
    under(x, z, y, down = 2.6, up = 1.4) {
      const a = Math.floor(x / CELL), c = Math.floor(z / CELL), at = a * 1e6 + c;
      if (at !== cellAt) {
        cell = cells.get(at);
        if (!cell) { if (cells.size > CELLS) cells.clear(); cells.set(at, cell = trianglesIn(a, c)); }
        cellAt = at;
      }
      let best;
      for (const i of cell) {
        const p = index[i] * 3, q = index[i + 1] * 3, r = index[i + 2] * 3, ux = position[p] - position[r], uz = position[p + 2] - position[r + 2], vx = position[q] - position[r], vz = position[q + 2] - position[r + 2], d = ux * vz - uz * vx;
        if (!d) continue;
        const wx = x - position[r], wz = z - position[r + 2], m = (wx * vz - wz * vx) / d, n = (ux * wz - uz * wx) / d;
        if (m < -1e-4 || n < -1e-4 || m + n > 1.0001) continue;
        const h = m * position[p + 1] + n * position[q + 1] + (1 - m - n) * position[r + 1];
        if (h > y - down && h < y + up && !(h < best)) best = h;
      }
      return best;
    },
    /** Takes a thing out of the scenery that has come loose: every triangle that lies wholly within a box of the map { x, y, yaw, hx, hz, h } on ground of this height. Returns its points, 11 numbers each: place, direction, colour, material, phase. trees: also simple trees. */
    take({ x, y, yaw, hx, hz, h }, ground, trees) {
      const c = Math.cos(yaw), s = Math.sin(yaw), reach = Math.hypot(hx, hz) + EDGE, out = [], inside = p => { const dx = position[p] - x, dz = position[p + 2] - y; return Math.abs(dx * c - dz * s) < hx + EDGE && Math.abs(dx * s + dz * c) < hz + EDGE && position[p + 1] > ground - 16 && position[p + 1] < ground + h + 2.5; };
      for (const b of blocks) {
        if (b.flat[0] > x + reach || b.flat[2] < x - reach || b.flat[1] > y + reach || b.flat[3] < y - reach || GROUND_COPIES.some(k => b.name.startsWith(k)) || !trees && (b.trees || b.name.startsWith(FAR_TREES))) continue;
        const copy = b.name.startsWith(FAR_TREES); let first = -1;
        for (let i = b.start; i < b.start + b.count; i += 3) {
          const p = index[i], q = index[i + 1], r = index[i + 2];
          const mine = p !== q && !BELOW.includes(tint[p * 4 + 3] % 20) && inside(p * 3) && inside(q * 3) && inside(r * 3) && !(Math.abs(normal[p * 4 + 1]) > 120 && Math.max(position[p * 3 + 1], position[q * 3 + 1], position[r * 3 + 1]) < ground + 0.6); // no paint on the road
          if (!mine) { if (first >= 0) changed(first, i - first); first = -1; continue; }
          if (first < 0) first = i;
          if (!copy) for (const v of [p, q, r]) out.push(position[v * 3], position[v * 3 + 1], position[v * 3 + 2], normal[v * 4] / 127, normal[v * 4 + 1] / 127, normal[v * 4 + 2] / 127, tint[v * 4], tint[v * 4 + 1], tint[v * 4 + 2], tint[v * 4 + 3], normal[v * 4 + 3] / 127);
          gone.push(i, p, q, r); index[i + 1] = index[i + 2] = p;
        }
        if (first >= 0) changed(first, b.start + b.count - first);
      }
      return out;
    },
    /** Everything that was taken stands again. */
    putBack() { for (let k = 0; k < gone.length; k += 4) { const i = gone[k]; index.set([gone[k + 1], gone[k + 2], gone[k + 3]], i); changed(i, 3); } gone.length = 0; },
    /** Counts up when something was taken or put back, for the shadows. */
    get cuts() { return cuts; },
    /** Number of blocks in the last picture. */
    get drawn() { return land._multiDrawCount + holes._multiDrawCount + soft._multiDrawCount; },
    /** state: sim.state. */
    update({ x, y, z }) {
      car.set(x, (z || 0) + 12, y);
      for (let i = 0; i < blocks.length; i++) {
        const { place: { center, radius }, range } = blocks[i], dx = x - center.x, dy = y - center.z, d = away[i] = Math.sqrt(dx * dx + dy * dy) - radius;
        blocks[i].shown = d > range[0] && d <= range[1];
      }
    },
    /** Before and after a picture in a mirror: less is drawn. */
    thin(on) { thin = on; },
    dispose() { geometry.dispose(); },
  };
}
