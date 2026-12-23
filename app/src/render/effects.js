// Tyre marks and smoke, each one draw call.
import { BufferAttribute, BufferGeometry, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, ShaderMaterial, UniformsLib, UniformsUtils, Vector3 } from 'three';
import { grain } from '../world/grain.js';

const MARKS = 6000, HALF_WIDTH = 2.4; // the oldest marks go first
const PUFFS = 640;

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
    add({ x0, y0, x1, y1, alpha: dark, z0 = 0, z1 = 0 }) {
      const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy);
      if (l < 0.25 || l > 40) return;
      const nx = -dy / l * HALF_WIDTH, ny = dx / l * HALF_WIDTH, h0 = 0.9 + z0, h1 = 0.9 + z1;
      position.array.set([x0 - nx, h0, y0 - ny, x0 + nx, h0, y0 + ny, x1 + nx, h1, y1 + ny, x1 - nx, h1, y1 - ny], next * 12);
      alpha.array.fill(dark, next * 4, next * 4 + 4);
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
export function createSmoke() {
  const centre = new InstancedBufferAttribute(new Float32Array(PUFFS * 4), 4).setUsage(DynamicDrawUsage);
  const tint = new InstancedBufferAttribute(new Float32Array(PUFFS * 4), 4).setUsage(DynamicDrawUsage);
  const geometry = new InstancedBufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
  const shape = new InstancedBufferAttribute(new Float32Array(PUFFS * 2), 2).setUsage(DynamicDrawUsage), light = { value: new Vector3(1, 1, 1) };
  geometry.setAttribute('centre', centre).setAttribute('shape', shape).setAttribute('tint', tint).setIndex([0, 1, 2, 0, 2, 3]);
  geometry.instanceCount = 0;
  const mesh = new Mesh(geometry, new ShaderMaterial({
    transparent: true, depthWrite: false, fog: true, uniforms: { ...UniformsUtils.clone(UniformsLib.fog), grainMap: { value: grain() }, light },
    vertexShader: `attribute vec4 centre; attribute vec4 tint; attribute vec2 shape; varying vec4 colour; varying vec2 at, on; varying float thin;
#include <fog_pars_vertex>
void main() { at = position.xy; colour = tint; thin = shape.y;
float turn = shape.x * 6.28 + shape.y * (shape.x - 0.5) * 2.0, c = cos(turn), s = sin(turn); on = mat2(c, s, -s, c) * at * 0.13 + shape.x * vec2(7.3, 3.1); vec4 mvPosition = viewMatrix * vec4(centre.xyz, 1.0); mvPosition.xy += position.xy * centre.w; gl_Position = projectionMatrix * mvPosition;
vec4 nearer = projectionMatrix * (mvPosition + vec4(0.0, 0.0, centre.w * 3.0, 0.0)); // so the ground does not cut puffs in half
gl_Position.z = nearer.z / nearer.w * gl_Position.w;
#include <fog_vertex>
}`,
    fragmentShader: `varying vec4 colour; varying vec2 at, on; varying float thin; uniform vec3 light; uniform sampler2D grainMap;
#include <fog_pars_fragment>
void main() { // billows eat into the edge, more as a puff gets old, and it is brighter on top
float billow = texture2D(grainMap, on).r, middle = length(at), body = (1.0 - smoothstep(0.1, 1.0, middle + (billow - 0.5) * (0.5 + 0.5 * thin))) * (1.0 - smoothstep(0.6, 1.0, middle)); // the last part: no square edges
gl_FragColor = vec4(colour.rgb * light * (0.86 + 0.16 * at.y + 0.24 * (billow - 0.5)), colour.a * body * (0.8 + 0.5 * billow));
#include <colorspace_fragment>
#include <fog_fragment>
}`,
  }));
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;
  return {
    mesh,
    update(parts) {
      const n = Math.min(parts.length, PUFFS), from = parts.length - n; // the newest: smoke never vanishes at the wheels
      for (let i = 0; i < n; i++) {
        const p = parts[from + i], k = p.l / p.m;
        centre.setXYZW(i, p.x, p.h, p.y, p.r * (1 + k * 1.8));
        shape.setXY(i, p.m * 97.31 % 1, k); // its lifetime is the one random number a puff keeps
        tint.setXYZW(i, p.c[0] ** 2.2, p.c[1] ** 2.2, p.c[2] ** 2.2, (1 - k) * 0.42 * (p.a || 1));
      }
      geometry.instanceCount = n;
      centre.needsUpdate = tint.needsUpdate = shape.needsUpdate = true;
    },
    /** sky: from skyFor(). Smoke is as bright as the day. */
    light({ ambSky, sunCol }) { light.value.set(...[0, 1, 2].map(i => Math.min(1.08, ambSky[i] * 1.05 + sunCol[i] * 0.38))); },
  };
}
