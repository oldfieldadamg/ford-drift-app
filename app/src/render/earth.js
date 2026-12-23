// Soft ground on dirt tracks: the ruts of the player's car and the lumps of earth its wheels throw, each one draw. What happens to the ground is worked out in physics/soil.js.
import { BufferAttribute, BufferGeometry, DynamicDrawUsage, InstancedBufferGeometry, InstancedInterleavedBuffer, InterleavedBuffer, InterleavedBufferAttribute, Mesh, ShaderMaterial, UniformsLib, UniformsUtils, Vector3 } from 'three';

const RUTS = 5000, WHEELS = 4, LUMPS = 2400; // the oldest go first
const POINT = 18, CORNERS = 4, ABOVE = 0.9, BEHIND = 5; // numbers per corner; as high above the ground as tyre marks; units
const clear = attribute => { attribute.clearUpdateRanges(); attribute.needsUpdate = false; };

/**
 * Ruts are flat strips on the ground; the material (surfaces.ruts) looks into them as if they were hollow, so the ground needs no hole and no more triangles.
 * rut(d) takes a "rut" event from sim.js.
 */
function createRuts(material) {
  const data = new InterleavedBuffer(new Float32Array((RUTS + WHEELS) * CORNERS * POINT), POINT).setUsage(DynamicDrawUsage), index = new Uint32Array((RUTS + WHEELS) * 6);
  for (let i = 0; i < RUTS + WHEELS; i++) index.set([0, 1, 2, 0, 2, 3].map(k => i * CORNERS + k), i * 6);
  const part = (size, from) => new InterleavedBufferAttribute(data, size, from), geometry = new BufferGeometry().setAttribute('position', part(3, 0)).setAttribute('normal', part(3, 3)).setAttribute('tint', part(4, 6)).setAttribute('rut', part(4, 10)).setAttribute('across', part(4, 14)).setIndex(new BufferAttribute(index, 1));
  geometry.setDrawRange(0, 0);
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 0.3; // under the shade of other cars, tyre marks and smoke
  let next = 0, count = 0, from = [], going = [];
  /** A strip between two points of a rut. */
  function strip(slot, a, b) {
    const n = [0, 1, 0], lx = b.x - a.x, ly = b.y - a.y, l = Math.hypot(lx, ly) || 1, wide = 2 * Math.hypot(b.ax, b.ay) || 1, up = ((b.z0 + b.z1) - (a.z0 + a.z1)) / 2 / l, over = (b.z1 - b.z0) / wide;
    n[0] = -up * lx / l - over * b.ax * 2 / wide; n[2] = -up * ly / l - over * b.ay * 2 / wide;
    const put = (k, p, side) => data.array.set([p.x + side * p.ax, (side < 0 ? p.z0 : p.z1) + ABOVE, p.y + side * p.ay, ...n, p.tint[0] * 255, p.tint[1] * 255, p.tint[2] * 255, 11, side, p.long, p.end ? 0 : p.deep, p.end ? 0 : p.ridge, p.ax, p.end ? 0 : 1, p.ay, p.print], (slot * CORNERS + k) * POINT);
    put(0, a, -1); put(1, a, 1); put(2, b, 1); put(3, b, -1);
    data.addUpdateRange(slot * CORNERS * POINT, CORNERS * POINT);
    data.needsUpdate = true;
  }
  return {
    mesh,
    rut(d) {
      const a = from[d.i];
      if (d.end) { from[d.i] = going[d.i] = undefined; return; }
      if (!a) { from[d.i] = { ...d, x: d.x - d.tx * BEHIND, y: d.y - d.ty * BEHIND, long: d.long - BEHIND, end: true }; going[d.i] = undefined; return; } // a rut begins at nothing, a little behind the wheel: that is where a spinning one throws its earth out
      const b = a.ax * d.ax + a.ay * d.ay < 0 ? { ...d, ax: -d.ax, ay: -d.ay, z0: d.z1, z1: d.z0 } : d; // turned round on the spot: the strip must not twist
      if (!d.keep) { going[d.i] = [a, b]; return; }
      strip(next, a, b);
      next = (next + 1) % RUTS;
      count = Math.min(RUTS, count + 1);
      from[d.i] = { ...b };
      going[d.i] = undefined;
    },
    /** Once per picture: the pieces that still grow lie behind the others in the list, so they are drawn over them. */
    update() {
      let n = count;
      for (const g of going) if (g) strip(n++, ...g);
      geometry.setDrawRange(0, n * 6);
    },
    clear() { next = count = 0; from = []; going = []; clear(data); geometry.setDrawRange(0, 0); },
    get count() { return count; },
  };
}

// An uneven lump: a ball of eight triangles, pushed out of shape.
const LUMP = [[1, 0.1, 0], [-0.9, -0.1, 0.2], [0.1, 0.8, 0.1], [0, -0.7, -0.1], [-0.1, 0.1, 1], [0.2, 0, -0.9]], FACES = [[0, 2, 4], [2, 1, 4], [1, 3, 4], [3, 0, 4], [2, 0, 5], [1, 2, 5], [3, 1, 5], [0, 3, 5]];
/** Lumps know their whole way when they start, so nothing is worked out for them later: the graphics card puts each where it is by now. They stay where they land until their place is needed. */
function createLumps() {
  const WIDE = 13, data = new InstancedInterleavedBuffer(new Float32Array(LUMPS * WIDE), WIDE).setUsage(DynamicDrawUsage), corners = new Float32Array(FACES.flat().flatMap(k => LUMP[k])), facing = [];
  for (const f of FACES) { const [a, b, c] = f.map(k => new Vector3(...LUMP[k])), n = b.clone().sub(a).cross(c.clone().sub(a)).normalize(); if (n.dot(a) < 0) n.negate(); facing.push(...n, ...n, ...n); }
  const part = (size, from) => new InterleavedBufferAttribute(data, size, from), geometry = new InstancedBufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(corners, 3)).setAttribute('normal', new BufferAttribute(new Float32Array(facing), 3)).setAttribute('start', part(3, 0)).setAttribute('push', part(3, 3)).setAttribute('when', part(4, 6)).setAttribute('tone', part(3, 10));
  geometry.instanceCount = 0;
  const light = { value: new Vector3(1, 1, 1) }, now = { value: 0 }, mesh = new Mesh(geometry, new ShaderMaterial({
    fog: true, side: 2, uniforms: { ...UniformsUtils.clone(UniformsLib.fog), light, now },
    vertexShader: `attribute vec3 start, push, tone; attribute vec4 when; uniform float now; uniform vec3 light; varying vec3 colour;
#include <fog_pars_vertex>
void main() { // when: the moment it starts, how long it flies, its size, and a number of its own
  float age = clamp(now - when.x, 0.0, when.y), turn = when.w * 6.28 + age * (6.0 + 20.0 * when.w), c = cos(turn), s = sin(turn);
  mat3 roll = mat3(c, s, 0.0, -s, c, 0.0, 0.0, 0.0, 1.0) * mat3(1.0, 0.0, 0.0, 0.0, c, s, 0.0, -s, c);
  vec3 n = roll * normal, at = start + push * age + vec3(0.0, -49.8 * age * age, 0.0) + roll * position * when.z * vec3(1.0, 0.65, 0.8);
  colour = tone * light * (0.72 + 0.38 * n.y) * (0.85 + 0.3 * when.w);
  vec4 mvPosition = viewMatrix * vec4(at, 1.0);
  gl_Position = projectionMatrix * mvPosition;
#include <fog_vertex>
}`,
    fragmentShader: `varying vec3 colour;
#include <fog_pars_fragment>
void main() { gl_FragColor = vec4(colour, 1.0);
#include <colorspace_fragment>
#include <fog_fragment>
}`,
  }));
  mesh.frustumCulled = false;
  let next = 0;
  return {
    mesh,
    clod({ x, y, h, vx, vy, vh, t, land, size, turn, tint }) {
      data.array.set([x, h, y, vx, vh, vy, t, land, size, turn, tint[0] ** 2.2, tint[1] ** 2.2, tint[2] ** 2.2], next * WIDE);
      data.addUpdateRange(next * WIDE, WIDE);
      data.needsUpdate = true;
      next = (next + 1) % LUMPS;
      geometry.instanceCount = Math.min(LUMPS, Math.max(geometry.instanceCount, next || LUMPS));
    },
    update(t) { now.value = t; },
    light({ ambSky, sunCol }) { light.value.set(...[0, 1, 2].map(i => ambSky[i] * 1.05 + sunCol[i] * 0.55)); },
    clear() { next = geometry.instanceCount = 0; clear(data); },
    get count() { return geometry.instanceCount; },
  };
}

/** material: surfaces.ruts. */
export function createEarth(material) {
  const ruts = createRuts(material), lumps = createLumps();
  return {
    meshes: [ruts.mesh, lumps.mesh], rut: ruts.rut, clod: lumps.clod, light: lumps.light,
    /** t: the clock that the lumps' starts are on. */
    update(t = 0) { ruts.update(); lumps.update(t); },
    clear() { ruts.clear(); lumps.clear(); },
    get count() { return { ruts: ruts.count, drawn: ruts.mesh.geometry.drawRange.count, lumps: lumps.count }; }, // for the checks
  };
}
