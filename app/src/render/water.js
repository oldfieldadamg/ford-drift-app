// Water on screen: one strip from bank to bank, and a finer square around the truck that goes up and down with the waves of physics/water.js. Two draws, only on tracks with water.
import { BufferAttribute, BufferGeometry, Color, DataTexture, DataUtils, DynamicDrawUsage, Group, HalfFloatType, LinearFilter, Mesh, RGBAFormat, RGFormat, ShaderMaterial, SRGBColorSpace, UniformsLib, UniformsUtils, Vector2, Vector3, Vector4 } from 'three';
import { CELL, CELLS, RING, RINGS } from '../physics/water.js';
import { grain } from '../world/grain.js';
import { HULL, createCover } from './cover.js';

const METRE = 10.17, UP = 0.3; // UP: the measured ground is drawn this much higher, see measured.js
const ROWS = 2, ACROSS = 10; // metres between the rows of the strip, pieces of a row
const FINE = CELLS / 2; // squares of the fine piece on a side
const screen = c => new Color().setRGB(...c, SRGBColorSpace);

const VERTEX = `
attribute vec3 stream; // depth in metres, current in m/s
uniform sampler2D waves; uniform vec4 area; uniform float waving; varying vec3 place, water; varying vec2 on;
#include <fog_pars_vertex>
void main() {
 vec3 p = position; water = stream; on = vec2(-1.0);
#ifdef FINE
 p.xz += area.xy; on = position.xz / area.z; vec4 w = texture2D(waves, on); p.y += w.r * 10.17 + area.w; water = vec3(w.b, 0.0, 0.0);
#endif
 place = p;
 vec4 mvPosition = viewMatrix * vec4(p, 1.0);
 gl_Position = projectionMatrix * mvPosition;
#include <fog_vertex>
}`;
const FRAGMENT = `
uniform sampler2D waves, small, grainMap; uniform vec4 area, smallArea; uniform float waving, time, cell, night; uniform vec3 top, horizon, sun, sunCol, sky; uniform vec4 truck; uniform vec2 half2;
varying vec3 place, water; varying vec2 on; ${HULL}
#include <common>
#include <fog_pars_fragment>
void main() {
 float deep = water.x, foam = 0.0, high = 0.0, crest = 0.0; vec2 slope = vec2(0.0);
#ifdef FINE
 vec4 w = texture2D(waves, on);
 float e = cell; high = w.r; foam = w.g; deep = w.b + w.r;
 slope = vec2(texture2D(waves, on + vec2(e, 0.0)).r - texture2D(waves, on - vec2(e, 0.0)).r, texture2D(waves, on + vec2(0.0, e)).r - texture2D(waves, on - vec2(0.0, e)).r) / (2.0 * ${CELL.toFixed(2)});
 vec2 q = (place.xz - smallArea.xy) / smallArea.z; // the wakes of the wheels
 if (q.x > 0.0 && q.y > 0.0 && q.x < 1.0 && q.y < 1.0) {
  float s = ${(1 / RINGS).toFixed(6)}; vec2 t = texture2D(small, q).rg; crest = t.r; foam = max(foam, t.g);
  slope += vec2(texture2D(small, q + vec2(s, 0.0)).r - texture2D(small, q - vec2(s, 0.0)).r, texture2D(small, q + vec2(0.0, s)).r - texture2D(small, q - vec2(0.0, s)).r) / (2.0 * ${RING.toFixed(2)});
 }
#else
 if (waving > 0.5) { vec2 q = (place.xz - area.xy) / area.z; if (q.x > 0.0 && q.y > 0.0 && q.x < 1.0 && q.y < 1.0) discard; } // the fine piece is drawn there
#endif
 if (deep <= 0.004 || inCabin(place)) discard;
 // Ripples that the river has by itself: the same small picture twice, carried down the river.
 vec3 eye = normalize(cameraPosition - place); float dist = length(cameraPosition - place), near = 1.0 / (1.0 + dist * 0.0022);
 vec2 at = place.xz; const float E = 0.012;
 vec2 a = at / 62.0 - vec2(0.02, 0.075) * time, b = at.yx / vec2(41.0, 33.0) - vec2(0.12, -0.015) * time;
 float r0 = texture2D(grainMap, a).r + texture2D(grainMap, b).r, r1 = texture2D(grainMap, a + vec2(E, 0.0)).r + texture2D(grainMap, b + vec2(0.0, E)).r, r2 = texture2D(grainMap, a + vec2(0.0, E)).r + texture2D(grainMap, b + vec2(E, 0.0)).r;
 slope += (vec2(r1, r2) - r0) * 0.55 * near * smoothstep(0.0, 0.3, deep);
 vec3 n = normalize(vec3(-slope.x, 1.0, -slope.y));
 float up = clamp(dot(n, eye), 0.03, 1.0), mirror = 0.02 + 0.98 * pow(1.0 - up, 5.0);
 vec3 r = reflect(-eye, n); r.y = abs(r.y);
 vec3 above = mix(horizon, top, pow(r.y, 0.45)) * 0.92;
 // The truck stands in the way of the sky, roughly as a box: its dark mirror image is what makes the water look wet.
 vec3 to = vec3(dot(place.xz - truck.xy, truck.zw), 0.0, dot(place.xz - truck.xy, vec2(-truck.w, truck.z))), way = vec3(dot(r.xz, truck.zw), r.y, dot(r.xz, vec2(-truck.w, truck.z)));
 vec3 inv = 1.0 / (way + vec3(1e-4)), t0 = (vec3(-half2.x, 5.0, -half2.y) - to) * inv, t1 = (vec3(half2.x, 17.0, half2.y) - to) * inv, lo = min(t0, t1), hi = max(t0, t1);
 float in0 = max(max(lo.x, lo.y), lo.z), out0 = min(min(hi.x, hi.y), hi.z), hides = smoothstep(0.0, 5.0, out0 - max(in0, 0.0)) * waving;
 above = mix(above, sky * 0.12, hides * 0.85);
 float glint = pow(max(dot(r, sun), 0.0), 260.0) * 3.0 + pow(max(dot(r, sun), 0.0), 24.0) * 0.1;
 // Looking down: the bed shows through shallow water, deeper it turns to the river's own green and brown.
 float through = exp(-deep * 2.6 / max(up, 0.35)), lit = 0.55 + 0.45 * max(dot(n, sun), 0.0);
 vec3 own = mix(vec3(0.105, 0.115, 0.06), vec3(0.05, 0.075, 0.05), smoothstep(0.2, 1.1, deep)) * (sky + sunCol * 0.6) * lit;
 own += vec3(0.05, 0.07, 0.04) * max(high, 0.0) * 2.0 * sunCol; // light comes through a crest
 own *= 1.0 + clamp(crest * 6.0, -0.35, 0.6); above *= 1.0 + clamp(crest * 4.0, -0.25, 0.4); // the wakes of the wheels, stronger than real ones: from the chase camera they would hardly show
 float cover = 1.0 - through * (1.0 - mirror);
 vec3 c = (own * (1.0 - through) * (1.0 - mirror) + above * mirror) / max(cover, 1e-3) + sunCol * glint * (1.0 - hides) / max(cover, 0.3);
 // Foam: where the truck broke the surface, and a thin line where the water ends.
 float lace = texture2D(grainMap, at / 23.0 - vec2(0.0, 0.1) * time).r * 0.55 + texture2D(grainMap, at.yx / 9.5).g * 0.45, edge = (1.0 - smoothstep(0.01, 0.05, deep)) * 0.35;
 float white = smoothstep(1.0 - clamp(foam * 1.25 + edge, 0.0, 0.95), 1.12 - 0.4 * foam, lace + 0.12);
 c = mix(c, vec3(0.78, 0.8, 0.78) * (sky + sunCol * 0.45), white * 0.85);
 cover = max(cover, white * 0.85) * smoothstep(0.004, 0.03, deep);
 gl_FragColor = vec4(c, cover);
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}`;

/** water: T.water, with from, to and across(z) for its shape on the map, in metres. */
export function createWater(water, cover = createCover()) {
  const group = new Group(), data = new Uint16Array(CELLS * CELLS * 4), waves = new DataTexture(data, CELLS, CELLS, RGBAFormat, HalfFloatType);
  const tiny = new Uint16Array(RINGS * RINGS * 2), small = new DataTexture(tiny, RINGS, RINGS, RGFormat, HalfFloatType);
  for (const t of [waves, small]) { t.magFilter = t.minFilter = LinearFilter; t.usage = DynamicDrawUsage; }
  const uniforms = { ...UniformsUtils.clone(UniformsLib.fog), waves: { value: waves }, small: { value: small }, smallArea: { value: new Vector4(0, 0, RINGS * RING * METRE, 0) }, grainMap: { value: grain() }, area: { value: new Vector4(0, 0, CELLS * CELL * METRE, 0) }, waving: { value: 0 }, time: { value: 0 }, cell: { value: 1 / CELLS }, night: { value: 0 },
    top: { value: new Color() }, horizon: { value: new Color() }, sun: { value: new Vector3(0, 1, 0) }, sunCol: { value: new Vector3() }, sky: { value: new Vector3() }, truck: { value: new Vector4(0, 0, 1, 0) }, half2: { value: new Vector2(26, 11) }, ...cover.uniforms };
  const material = fine => new ShaderMaterial({ transparent: true, depthWrite: false, fog: true, side: 2, uniforms, defines: fine ? { FINE: '' } : {}, vertexShader: VERTEX, fragmentShader: FRAGMENT });
  const heightOf = part => (part.level ?? water.level) * METRE + UP, y = heightOf(water), add = (position, stream, index, m) => {
    const mesh = new Mesh(new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array(position), 3)).setAttribute('stream', new BufferAttribute(new Float32Array(stream), 3)).setIndex(index), m);
    mesh.frustumCulled = false;
    mesh.renderOrder = 0.5; // over ruts, under tyre marks and smoke
    group.add(mesh);
    return mesh;
  };
  const grid = (rows, wide) => { const out = []; for (let j = 0; j < rows; j++) for (let i = 0; i < wide; i++) { const a = j * (wide + 1) + i, b = a + wide + 1; out.push(a, b, a + 1, a + 1, b, b + 1); } return out; };
  const deep = water.over || water.depth; // over: less than 0 on land, so that a coarse strip ends where the water does
  for (const part of [water, ...(water.also || [])]) { // also: more water, at the same height if it has no level of its own
   const position = [], stream = [], rows = Math.round((part.to - part.from) / (part.gap || ROWS)), pieces = part.pieces || ACROSS;
   for (let j = 0; j <= rows; j++) {
    const z = part.from + (part.to - part.from) * j / rows, [a, b] = part.across(z);
    for (let i = 0; i <= pieces; i++) { const x = a + (b - a) * i / pieces; position.push(x * METRE, heightOf(part), z * METRE); stream.push(deep(x, z), ...water.current(x, z)); }
   }
   add(position, stream, grid(rows, pieces), material(false));
  }
  const square = [], none = [];
  for (let j = 0; j <= FINE; j++) for (let i = 0; i <= FINE; i++) { square.push(i * CELLS / FINE * CELL * METRE, y, j * CELLS / FINE * CELL * METRE); none.push(0, 0, 0); }
  const near = add(square, none, grid(FINE, FINE), material(true));
  let seen = -1, seenSmall = -1, of;
  const half = DataUtils.toHalfFloat;
  return {
    group,
    /** sky: from skyFor(). */
    light(sky) {
      uniforms.top.value.copy(screen(sky.skyTop)); uniforms.horizon.value.copy(screen(sky.skyHor));
      uniforms.sun.value.set(...sky.sun).normalize(); uniforms.sunCol.value.set(...sky.sunCol); uniforms.sky.value.set(...sky.ambSky);
    },
    /** c: sim.state, pose: of the truck, size: { len, wid }. dt: 0 while the game waits. */
    update(c, pose, size, dt) {
      uniforms.time.value += water.still ? dt * 0.3 : dt; // on still water only the wind moves the ripples
      const w = c?.water?.waves;
      near.visible = !!w?.live;
      uniforms.waving.value = near.visible ? 1 : 0;
      if (!near.visible) return;
      uniforms.area.value.set(w.x0 * METRE, w.z0 * METRE, CELLS * CELL * METRE, ((c.water.level ?? water.level) - water.level) * METRE); // the last: how much higher this water stands than the first
      uniforms.truck.value.set(pose.x, pose.y, Math.cos(pose.a), Math.sin(pose.a));
      uniforms.half2.value.set((size?.len || 52) / 2, (size?.wid || 22) / 2);
      const r = c.water.ripples;
      if (w !== of || r.moved !== seenSmall) {
        seenSmall = r.moved;
        uniforms.smallArea.value.set(r.x0 * METRE, r.z0 * METRE, RINGS * RING * METRE, 0);
        for (let k = 0, q = 0; k < RINGS * RINGS; k++, q += 2) { tiny[q] = half(r.high[k]); tiny[q + 1] = half(r.foam[k]); }
        small.needsUpdate = true;
      }
      if (w === of && w.moved === seen) return;
      of = w; seen = w.moved;
      for (let k = 0, q = 0; k < CELLS * CELLS; k++, q += 4) { data[q] = half(w.high[k]); data[q + 1] = half(w.foam[k]); data[q + 2] = half(w.deep[k]); }
      waves.needsUpdate = true;
    },
    dispose() { for (const m of group.children) { m.geometry.dispose(); m.material.dispose(); } waves.dispose(); small.dispose(); },
  };
}
