// The glare of street lamps after dark, as eye and camera see it: a small white core, a soft ring and faint rays. One draw for all lamps of a track; a lamp that is knocked over goes out.
import { AdditiveBlending, BufferAttribute, BufferGeometry, Mesh, ShaderMaterial } from 'three';

const CORNERS = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]];

/** objects: from buildWorld, those with `glare`: [[x, height, z] from the object's place, ...]. height(x, y): of the ground. wide: how large, 1 for a street lamp. Returns { mesh, set(night 0 to 1), update(state), dispose() }, or null where nothing glares. */
export function createGlare(objects, height, wide = 1) {
  const lamps = [], place = [], at = [];
  objects.forEach((o, i) => {
    if (!o.glare) return;
    lamps.push({ i, first: place.length / 3, count: o.glare.length * 6, on: 1 });
    for (const [x, y, z] of o.glare) for (const c of CORNERS) { place.push(o.x + x, height(o.x, o.y) + y, o.y + z); at.push(...c, 1); }
  });
  if (!lamps.length) return null;
  const spots = new BufferAttribute(new Float32Array(at), 3), geometry = new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array(place), 3)).setAttribute('at', spots), power = { value: 0 };
  const material = new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending, side: 2, uniforms: { power },
    // as wide as the lantern's light close by, never smaller than a few points far away, and a little nearer than the lantern
    vertexShader: `attribute vec3 at; varying vec2 spot; varying float bright;
void main() {
  spot = at.xy; vec4 eye = viewMatrix * vec4(position, 1.0); float far = max(-eye.z, 1.0), size = at.z * ${(13 * wide).toFixed(1)} + at.z * ${(0.024 * wide).toFixed(4)} * far;
  eye.xyz *= 1.0 - min(5.0 / far, 0.5); eye.xy += at.xy * size;
  bright = at.z * smoothstep(12.0, 90.0, far) / (1.0 + far * 0.00022); gl_Position = projectionMatrix * eye;
}`,
    fragmentShader: `uniform float power; varying vec2 spot; varying float bright;
void main() {
  float r = length(spot); if (r >= 1.0) discard;
  float edge = (1.0 - r) * (1.0 - r), turn = atan(spot.y, spot.x), rays = pow(abs(cos(turn * 4.0 + 0.4)), 24.0) + 0.5 * pow(abs(cos(turn * 3.0 - 0.7)), 30.0);
  float light = 1.6 * exp(-r * r * 160.0) + 0.3 * edge * edge + 0.22 * exp(-r * 9.0) + 0.2 * rays * edge * exp(-r * 3.5);
  gl_FragColor = vec4(vec3(0.9, 0.96, 1.0) * light * bright * power, 1.0);
}`,
  });
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = mesh.visible = false;
  mesh.renderOrder = 3; // over everything that is solid
  return {
    mesh,
    set(night) { power.value = night; mesh.visible = night > 0; },
    /** state: sim.state. Its props are the same objects, in the same order. */
    update({ cones, props }) {
      if (!mesh.visible) return;
      let cap = 0, next = 0;
      for (let k = -cones.length; k < props.length && next < lamps.length; k++) {
        const p = k < 0 ? cones[k + cones.length] : props[k];
        if (p.t !== 'cap' || cap++ !== lamps[next].i) continue;
        const lamp = lamps[next++], on = (p.tilt || 0) > 0.05 ? 0 : 1;
        if (on === lamp.on) continue;
        lamp.on = on;
        for (let v = lamp.first; v < lamp.first + lamp.count; v++) spots.setZ(v, on);
        spots.needsUpdate = true;
      }
    },
    dispose() { geometry.dispose(); material.dispose(); },
  };
}
