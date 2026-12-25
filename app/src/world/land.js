// The scenery of a track: one set of points in blocks. Each picture draws only the blocks it can see, the near ones first, in two draws for all of them.
import { BufferAttribute, BufferGeometry, Frustum, InterleavedBuffer, InterleavedBufferAttribute, Matrix4, Mesh, Sphere, Vector3 } from 'three';
import { CLOSE, FAR, FAR_TREES, ROUGH, SMALL, TREES } from './build/chunks.js';

const FOREST_NEAR = 1100; // forest blocks closer than this are drawn in full
const GROUND_NEAR = 2000; // up to here the ground has its small squares, about 200 m
const SMALL_SEEN = 3500; // guard rails and posts are drawn up to here
const MIRROR_SEEN = 2600, MIRROR_SMALL = 900; // a mirror shows this far, with simple trees, and rails only near the car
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

/** Draws the listed pieces of its geometry in one call, the way three.js draws a BatchedMesh, but without a place for each piece: the points already are where they belong. */
class Pieces extends Mesh {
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
  add(block) {
    this._multiDrawStarts[this._multiDrawCount] = block.start * 4; // bytes
    this._multiDrawCounts[this._multiDrawCount++] = block.count;
  }
}

/** chunks: from buildWorld. materials: { land, holes }: the same look, holes for what can be seen through. mountain: hillsides between the camera and the car turn to mesh. */
export function createLand(chunks, materials, mountain) {
  const { position, normal, tint, index, blocks } = joinPoints(chunks), four = new InterleavedBuffer(normal, 4);
  const geometry = new BufferGeometry().setAttribute('position', new BufferAttribute(position, 3)).setAttribute('normal', new InterleavedBufferAttribute(four, 3, 0, true))
    .setAttribute('phase', new InterleavedBufferAttribute(four, 1, 3, true)).setAttribute('tint', new BufferAttribute(tint, 4)).setIndex(new BufferAttribute(index, 1));
  const low = new Vector3(), high = new Vector3(), point = new Vector3();
  for (const b of blocks) {
    low.setScalar(Infinity); high.setScalar(-Infinity);
    for (let i = b.start; i < b.start + b.count; i++) { point.fromArray(position, index[i] * 3); low.min(point); high.max(point); }
    const center = low.clone().add(high).multiplyScalar(0.5);
    let far = 0;
    for (let i = b.start; i < b.start + b.count; i++) far = Math.max(far, point.fromArray(position, index[i] * 3).distanceToSquared(center));
    const { name } = b, trees = name.startsWith(TREES), small = name.startsWith(SMALL);
    Object.assign(b, {
      sphere: new Sphere(center, Math.sqrt(far) + 20), trees, shown: true, // 20: trees sway
      range: name.startsWith(CLOSE) ? [-Infinity, GROUND_NEAR] : name.startsWith(ROUGH) ? [GROUND_NEAR, Infinity] : trees ? [-Infinity, FOREST_NEAR] : name.startsWith(FAR_TREES) ? [FOREST_NEAR, Infinity] : small ? [-Infinity, SMALL_SEEN] : [-Infinity, Infinity],
      mirror: name === FAR ? Infinity : trees || name.startsWith(ROUGH) ? -Infinity : small ? MIRROR_SMALL : MIRROR_SEEN,
    });
  }
  geometry.boundingSphere = new Sphere(new Vector3(), Infinity);
  // After the car and the objects, which hide some of it. What has holes comes last: the graphics card cannot sort it out as early.
  const land = new Pieces(geometry, materials.land, blocks.length, 2), holes = new Pieces(geometry, materials.holes, blocks.length, 2.1);
  const frustum = new Frustum(), view = new Matrix4(), eye = new Vector3(), way = new Vector3(), car = new Vector3(), seen = [], away = new Float64Array(blocks.length), near = new Int32Array(blocks.length), nearer = (a, b) => near[a] - near[b];
  let thin = false;
  const between = ({ center, radius }) => { // is any of it near the line from the camera to the car?
    const along = way.lengthSq() ? Math.max(0, Math.min(1, point.copy(center).sub(eye).dot(way) / way.lengthSq())) : 0;
    return point.copy(way).multiplyScalar(along).add(eye).distanceTo(center) < radius + BESIDE;
  };
  land.onBeforeRender = (_, __, camera) => { // for both; land is always drawn first
    frustum.setFromProjectionMatrix(view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse), camera.coordinateSystem, camera.reversedDepth);
    eye.setFromMatrixPosition(camera.matrixWorld);
    way.copy(car).sub(eye);
    seen.length = land._multiDrawCount = holes._multiDrawCount = 0;
    for (let i = 0; i < blocks.length; i++) {
      const b = blocks[i], wide = b.name === FAR;
      if (!(thin ? away[i] < b.mirror : b.shown) || !wide && !frustum.intersectsSphere(b.sphere)) continue;
      near[i] = wide ? 2 ** 31 - 1 : b.sphere.center.distanceTo(eye);
      seen.push(i);
    }
    seen.sort(nearer);
    for (let k = 0; k < seen.length; k++) {
      const b = blocks[seen[k]];
      (b.trees || mountain && b.name !== FAR && between(b.sphere) ? holes : land).add(b);
    }
  };
  let plan;
  return {
    meshes: [land, holes], blocks, soft: false,
    /** On dirt tracks: ground that can have holes in it (render/hollows.js), or not. */
    soften(on) { this.soft = !!on; land.material = on ? materials.softLand : materials.land; holes.material = on ? materials.softHoles : materials.holes; },
    /** A mesh of the ground in a square of the map, for a picture from above. */
    above(material, x, y, wide) {
      plan ||= new Pieces(geometry, material, blocks.length, 0);
      plan._multiDrawCount = 0;
      for (const b of blocks) { const { center: c, radius: r } = b.sphere; if (!b.trees && !b.name.startsWith(ROUGH) && !b.name.startsWith(FAR_TREES) && !b.name.startsWith(SMALL) && c.x + r > x && c.x - r < x + wide && c.z + r > y && c.z - r < y + wide) plan.add(b); }
      return plan;
    },
    /** Number of blocks in the last picture. */
    get drawn() { return land._multiDrawCount + holes._multiDrawCount; },
    /** state: sim.state. */
    update({ x, y, z }) {
      car.set(x, (z || 0) + 12, y);
      for (let i = 0; i < blocks.length; i++) {
        const { sphere: { center, radius }, range } = blocks[i], dx = x - center.x, dy = y - center.z, d = away[i] = Math.sqrt(dx * dx + dy * dy) - radius;
        blocks[i].shown = d > range[0] && d <= range[1];
      }
    },
    /** Before and after a picture in a mirror: less is drawn. */
    thin(on) { thin = on; },
    dispose() { geometry.dispose(); },
  };
}
