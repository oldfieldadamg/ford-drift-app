// Leaves in the air on the mountain roads: some always drift down between the trees, and the car whirls up those that lie on the road. Only for the eye. One draw.
import { BufferAttribute, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, ShaderMaterial, UniformsLib, UniformsUtils, DoubleSide } from 'three';

const DRIFTING = 110, WHIRLED = 60, BOX = 420, HIGH = 170; // how many, and the box around the car in which leaves drift, in units
const COLOURS = [[0.62, 0.16, 0.05], [0.72, 0.33, 0.06], [0.75, 0.52, 0.12], [0.3, 0.36, 0.09], [0.45, 0.24, 0.1]];

export function createLeaves(random = Math.random) {
  const n = DRIFTING + WHIRLED, g = new InstancedBufferGeometry(), place = new InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(DynamicDrawUsage), paint = new InstancedBufferAttribute(new Float32Array(n * 3), 3);
  g.setAttribute('position', new BufferAttribute(new Float32Array([-1, 0, 0, 0, 0.55, 0, 1, 0, 0, 0, -0.55, 0]), 3)).setIndex([0, 2, 1, 0, 3, 2]);
  g.setAttribute('place', place).setAttribute('paint', paint);
  g.instanceCount = n;
  const material = new ShaderMaterial({
    side: DoubleSide, fog: true, uniforms: UniformsUtils.merge([UniformsLib.fog, { light: { value: [1, 1, 1] } }]),
    vertexShader: `attribute vec4 place; attribute vec3 paint; varying vec3 tint; uniform vec3 light;
#include <fog_pars_vertex>
void main() {
 float a = place.w, b = place.w * 0.73 + 1.0; vec3 p = position * 1.15;
 p = vec3(p.x, p.y * cos(b) , p.y * sin(b)); p = vec3(p.x * cos(a) + p.z * sin(a), p.y + 0.4 * p.x * sin(b), p.z * cos(a) - p.x * sin(a)); // tumbles
 tint = paint * light * (0.75 + 0.35 * sin(b));
 vec4 mvPosition = viewMatrix * vec4(place.xyz + p, 1.0); gl_Position = projectionMatrix * mvPosition;
#include <fog_vertex>
}`,
    fragmentShader: `varying vec3 tint;
#include <common>
#include <fog_pars_fragment>
void main() { gl_FragColor = vec4(tint, 1.0);
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}`,
  });
  const mesh = new Mesh(g, material), all = Array.from({ length: n }, (_, i) => ({ x: 0, y: -1e5, h: 0, vx: 0, vy: 0, vh: 0, turn: random() * 6.283, spin: 1.5 + 3 * random(), left: 0, whirled: i >= DRIFTING }));
  mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.visible = false;
  all.forEach((_, i) => { const c = COLOURS[Math.floor(random() * COLOURS.length)], k = 0.8 + 0.5 * random(); paint.array.set(c.map(v => v * k), i * 3); });
  let time = 0, next = DRIFTING, due = 0, started = false;
  return {
    mesh,
    /** sky: from skyFor(). */
    light(sky) { material.uniforms.light.value = sky.ambSky.map((v, i) => v * 0.9 + sky.sunCol[i] * 0.45); },
    /** on: whether there are any on this track. state: sim.state, height: (x, y) => units. */
    update(on, state, height, dt) {
      mesh.visible = on;
      if (!on) { started = false; return; }
      time += dt = Math.min(dt, 0.05);
      const { x, y } = state, floor = height(x, y), speed = Math.abs(state.sp || 0);
      due += speed > 130 ? dt * Math.min(45, speed / 9) : 0; // from about 30 mph
      for (; due > 1; due--) {
        const p = all[next], side = random() - 0.5, back = 20 + 12 * random(), cos = Math.cos(state.a), sin = Math.sin(state.a);
        next = next + 1 < n ? next + 1 : DRIFTING;
        Object.assign(p, { x: x - cos * back - sin * side * 34, y: y - sin * back + cos * side * 34, h: (state.z || 0) + floor + 1 + 3 * random(), left: 1.4 + 1.6 * random() });
        const along = speed * (0.25 + 0.25 * random()); p.vx = cos * along - sin * side * 90; p.vy = sin * along + cos * side * 90; p.vh = 25 + 55 * random();
      }
      all.forEach((p, i) => {
        if (p.whirled) {
          if ((p.left -= dt) < 0) { p.y = -1e5; } else {
            const slow = Math.exp(-1.9 * dt);
            p.vx *= slow; p.vy *= slow; p.vh = (p.vh + 14) * slow - 14 - 18 * dt;
            p.x += p.vx * dt; p.y += p.vy * dt; p.h += p.vh * dt;
          }
        } else {
          if (!started) Object.assign(p, { x: x + (random() - 0.5) * BOX, y: y + (random() - 0.5) * BOX, h: floor + random() * HIGH, vh: -(9 + 9 * random()) });
          const sway = time * 0.9 + i * 2.4;
          p.x += (9 + 14 * Math.sin(sway)) * dt; p.y += (5 + 12 * Math.cos(sway * 0.8)) * dt; p.h += (p.vh + 5 * Math.sin(sway * 1.7)) * dt;
          p.x -= BOX * Math.round((p.x - x) / BOX); p.y -= BOX * Math.round((p.y - y) / BOX); // out on one side, in on the other
          if (p.h < floor - 25) p.h += HIGH; else if (p.h > floor + HIGH) p.h -= HIGH;
        }
        place.array.set([p.x, p.h, p.y, p.turn + time * p.spin], i * 4);
      });
      started = true; place.needsUpdate = true;
    },
  };
}
