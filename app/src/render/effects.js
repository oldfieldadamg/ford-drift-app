// Tyre marks and smoke, each one draw call.
import { BufferAttribute, BufferGeometry, CustomBlending, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, OneFactor, ShaderMaterial, UniformsLib, UniformsUtils, Vector3, ZeroFactor } from 'three';
import { grain } from '../world/grain.js';
import { BESIDE, HULL, createCover } from './cover.js';

const MARKS = 6000, HALF_WIDTH = 2.4, ABOVE = 0.1; // the oldest marks go first
const PUFFS = 640, NONE = [];

/** add(mark) takes the data of a "mark" event from sim.js. */
export function createMarks() {
  const position = new BufferAttribute(new Float32Array(MARKS * 12), 3).setUsage(DynamicDrawUsage);
  const alpha = new BufferAttribute(new Float32Array(MARKS * 4), 1).setUsage(DynamicDrawUsage);
  const index = new Uint32Array(MARKS * 6);
  for (let i = 0; i < MARKS; i++) index.set([0, 1, 2, 0, 2, 3].map(k => i * 4 + k), i * 6);
  const geometry = new BufferGeometry().setAttribute('position', position).setAttribute('alpha', alpha).setIndex(new BufferAttribute(index, 1));
  geometry.setDrawRange(0, 0);
  const mesh = new Mesh(geometry, new ShaderMaterial({
    transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, side: 2,
    vertexShader: 'attribute float alpha; varying float a; void main() { a = alpha; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying float a; void main() { gl_FragColor = vec4(0.004, 0.004, 0.005, a); }',
  }));
  mesh.frustumCulled = false;
  mesh.renderOrder = 1;
  let next = 0, count = 0;
  return {
    mesh,
    add({ x0, y0, x1, y1, alpha: dark, from = dark, half = HALF_WIDTH, z0 = 0, z1 = 0 }, road = () => undefined) { // from: how dark it begins. road(x, y, z): height of the road as it is drawn there
      const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy);
      if (l < 0.25 || l > 40) return;
      const nx = -dy / l * half, ny = dx / l * half, h0 = (road(x0, y0, z0) ?? z0 + 0.8) + ABOVE, h1 = (road(x1, y1, z1) ?? z1 + 0.8) + ABOVE;
      position.array.set([x0 - nx, h0, y0 - ny, x0 + nx, h0, y0 + ny, x1 + nx, h1, y1 + ny, x1 - nx, h1, y1 - ny], next * 12);
      alpha.array.set([from, from, dark, dark], next * 4);
      position.addUpdateRange(next * 12, 12);
      alpha.addUpdateRange(next * 4, 4);
      position.needsUpdate = alpha.needsUpdate = true;
      next = (next + 1) % MARKS;
      count = Math.min(MARKS, count + 1);
      geometry.setDrawRange(0, count * 6);
    },
    clear() { next = count = 0; geometry.setDrawRange(0, 0); },
  };
}

/** update(parts) takes sim.state.parts: { x, y, h, l: age, m: lifetime, r: size, c: colour, a: strength }. */
export function createSmoke(cover = createCover()) {
  const centre = new InstancedBufferAttribute(new Float32Array(PUFFS * 4), 4).setUsage(DynamicDrawUsage);
  const tint = new InstancedBufferAttribute(new Float32Array(PUFFS * 4), 4).setUsage(DynamicDrawUsage);
  const geometry = new InstancedBufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
  const wind = new InstancedBufferAttribute(new Float32Array(PUFFS * 2), 2).setUsage(DynamicDrawUsage);
  const shape = new InstancedBufferAttribute(new Float32Array(PUFFS * 2), 2).setUsage(DynamicDrawUsage), light = { value: new Vector3(1, 1, 1) };
  geometry.setAttribute('centre', centre).setAttribute('shape', shape).setAttribute('wind', wind).setAttribute('tint', tint).setIndex([0, 1, 2, 0, 2, 3]);
  geometry.instanceCount = 0;
  const mesh = new Mesh(geometry, new ShaderMaterial({
    transparent: true, depthWrite: false, fog: true, blending: CustomBlending, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor, uniforms: { ...UniformsUtils.clone(UniformsLib.fog), grainMap: { value: grain() }, light, ...cover.uniforms },
    vertexShader: `attribute vec4 centre; attribute vec4 tint; attribute vec2 shape, wind; varying vec4 colour; varying vec2 at, on; varying float thin; varying vec4 place;
#include <fog_pars_vertex>
void main() { at = position.xy; colour = tint; thin = shape.y;
float turn = shape.x * 6.28 + shape.y * (shape.x - 0.5) * 2.0, c = cos(turn), s = sin(turn); on = mat2(c, s, -s, c) * at * 0.13 + shape.x * vec2(7.3, 3.1); vec4 mvPosition = viewMatrix * vec4(centre.xyz, 1.0); 
vec2 blown = (viewMatrix * vec4(wind.x, 0.0, wind.y, 0.0)).xy; float drawn = length(blown); // dust in the wind is flat and long, as seen from here
mvPosition.xy += position.xy * centre.w * vec2(1.0, wind == vec2(0.0) ? 1.0 : 0.5) + (drawn > 0.01 ? blown * dot(position.xy, blown / drawn) * centre.w : vec2(0.0)); gl_Position = projectionMatrix * mvPosition; place = vec4(cameraPosition + transpose(mat3(viewMatrix)) * mvPosition.xyz, -mvPosition.z);
vec4 nearer = projectionMatrix * (mvPosition + vec4(0.0, 0.0, centre.w * (wind == vec2(0.0) ? 3.0 : 0.5), 0.0)); // so the ground does not cut puffs in half
gl_Position.z = nearer.z / nearer.w * gl_Position.w;
#include <fog_vertex>
}`,
    fragmentShader: `varying vec4 colour; varying vec2 at, on; varying float thin; varying vec4 place; uniform vec3 light; uniform sampler2D grainMap; ${HULL} ${BESIDE}
#include <fog_pars_fragment>
void main() { float free = (1.0 - smoothstep(-0.5, 2.0, deepInHull(place.xyz))) * seenBeside(place.w, 3.0); if (free <= 0.0) discard;
// billows eat into the edge, more as a puff gets old, and it is brighter on top
float billow = texture2D(grainMap, on).r, middle = length(at), body = (1.0 - smoothstep(0.1, 1.0, middle + (billow - 0.5) * (0.5 + 0.5 * thin))) * (1.0 - smoothstep(0.6, 1.0, middle)); // the last part: no square edges
gl_FragColor = vec4(colour.rgb * light * (0.86 + 0.16 * at.y + 0.24 * (billow - 0.5)), colour.a * body * free * (0.8 + 0.5 * billow));
#include <colorspace_fragment>
#include <fog_fragment>
}`,
  }));
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;
  mesh.userData.airy = true; // for render/rebuild.js
  let streaked = 0;
  return {
    mesh,
    /** blown: more puffs in the same form, drawn under the others, with long: [x, y], the wind and how far it draws them out. */
    update(parts, blown = NONE) {
      const own = Math.min(parts.length, PUFFS - blown.length), n = own + blown.length, from = parts.length - own; // the newest: smoke never vanishes at the wheels
      for (let i = 0; i < n; i++) {
        const p = i < blown.length ? blown[i] : parts[from + i - blown.length], k = Math.max(0, p.l / p.m);
        centre.setXYZW(i, p.x, p.h, p.y, p.r * (1 + k * 1.8));
        if (i < blown.length) wind.setXY(i, ...p.long); else if (i < streaked) wind.setXY(i, 0, 0);
        shape.setXY(i, p.m * 97.31 % 1, k); // its lifetime is the one random number a puff keeps
        tint.setXYZW(i, p.c[0] ** 2.2, p.c[1] ** 2.2, p.c[2] ** 2.2, (1 - k) * 0.42 * (p.a || 1));
      }
      if (blown.length || streaked) wind.needsUpdate = true;
      streaked = Math.max(blown.length, n < streaked ? streaked : 0); // so many may still have a wind of their own
      geometry.instanceCount = n;
      centre.needsUpdate = tint.needsUpdate = shape.needsUpdate = true;
    },
    get count() { return geometry.instanceCount; },
    /** sky: from skyFor(). Smoke is as bright as the day. */
    light({ ambSky, sunCol }) { light.value.set(...[0, 1, 2].map(i => Math.min(1.08, ambSky[i] * 1.05 + sunCol[i] * 0.38))); },
  };
}
