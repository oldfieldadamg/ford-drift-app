// The racing line on the road: green for full gas, orange to get ready, red to brake, pink when it is too late. One draw call.
import { BufferAttribute, BufferGeometry, DynamicDrawUsage, Mesh, ShaderMaterial } from 'three';
import { GO } from '../physics/braking-zones.js';
import { terrainAt } from '../physics/terrain.js';
import { v27Idx } from '../physics/track.js';

const POINTS = 900, HALF_WIDTH = 7, LENGTH = 3200, ABOVE = 1.1; // 320 m ahead
const NEAR = [30, 80], FAR = 900; // it fades in from under the car and out at its far end

export function createGuideLine() {
  const position = new BufferAttribute(new Float32Array(POINTS * 6), 3).setUsage(DynamicDrawUsage);
  const paint = new BufferAttribute(new Float32Array(POINTS * 8), 4).setUsage(DynamicDrawUsage); // side -1 to 1, place along the track, zone, strength
  const index = [];
  for (let i = 0; i < POINTS - 1; i++) index.push(...[0, 1, 2, 1, 3, 2].map(k => i * 2 + k));
  const geometry = new BufferGeometry().setAttribute('position', position).setAttribute('paint', paint).setIndex(index);
  const mesh = new Mesh(geometry, new ShaderMaterial({
    transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6, side: 2,
    vertexShader: 'attribute vec4 paint; varying vec4 p; void main() { p = paint; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    // Arrows on green and orange. The braking zone is also filled in, so it does not depend on telling red from green.
    fragmentShader: `varying vec4 p;
void main() {
  float along = (p.y - (1.0 - abs(p.x)) * 9.0) / 26.0, soft = fwidth(along) + 0.02, t = fract(along);
  float arrow = mix(smoothstep(0.0, soft, t) * (1.0 - smoothstep(0.52, 0.52 + soft, t)), 0.52, clamp(soft * 2.0 - 0.3, 0.0, 1.0));
  vec3 colour = mix(vec3(0.02, 0.62, 0.10), vec3(1.0, 0.30, 0.0), clamp(p.z, 0.0, 1.0));
  colour = mix(colour, vec3(0.95, 0.02, 0.02), clamp(p.z - 1.0, 0.0, 1.0));
  colour = mix(colour, vec3(1.0, 0.0, 0.25), clamp(p.z - 2.0, 0.0, 1.0));
  gl_FragColor = vec4(colour, max(arrow * 0.85, 0.42 * clamp(p.z - 1.0, 0.0, 1.0)) * (1.0 - smoothstep(0.86, 1.0, abs(p.x))) * p.w);
#include <colorspace_fragment>
}`,
  }));
  mesh.frustumCulled = false;
  mesh.renderOrder = 1;
  mesh.visible = false;
  let track, heights; // of the road under both edges of the line, worked out where it is first seen
  let shown = false;
  return {
    mesh,
    /** Before and after a picture in a mirror, which goes without the line. */
    hide(on) { mesh.visible = !on && shown; },
    /** how: the setting, 'off', 'brake' or 'full'. */
    update(sim, how) {
      const seen = how === 'off' ? null : sim.guide.ahead(LENGTH), T = sim.track;
      mesh.visible = shown = !!seen && seen.count > 1;
      if (!shown) return;
      if (track !== T) { track = T; heights = new Float32Array(T.pts.length * 2).fill(NaN); }
      const { line, at, far, zone } = seen, count = Math.min(seen.count, POINTS);
      const from = line.way[at[0]]; // arrows stay where they are on the road while the car drives over them
      for (let k = 0; k < count; k++) {
        const i = at[k], a = v27Idx(T, i - 1), b = v27Idx(T, i + 1), dx = line.x[b] - line.x[a], dy = line.y[b] - line.y[a], l = Math.hypot(dx, dy) || 1;
        let mean = 0;
        for (let j = k - 2; j <= k + 2; j++) mean += zone[Math.max(0, Math.min(count - 1, j))] / 5;
        let strength = Math.min(1, Math.max(0, (far[k] - NEAR[0]) / (NEAR[1] - NEAR[0]))) * Math.min(1, (LENGTH - far[k]) / FAR);
        if (how === 'brake') strength *= Math.min(1, mean - GO);
        for (let s = 0; s < 2; s++) {
          const side = s * 2 - 1, x = line.x[i] - dy / l * HALF_WIDTH * side, y = line.y[i] + dx / l * HALF_WIDTH * side, h = i * 2 + s;
          if (Number.isNaN(heights[h])) heights[h] = terrainAt(T, x, y, i).h;
          position.setXYZ(k * 2 + s, x, heights[h] + ABOVE, y);
          paint.setXYZW(k * 2 + s, side, from + far[k], mean, strength);
        }
      }
      geometry.setDrawRange(0, (count - 1) * 6);
      position.needsUpdate = paint.needsUpdate = true;
    },
  };
}
