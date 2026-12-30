// The lenses of the traffic lights of a town, all in one draw. Which of them burns says physics/signals.js, by the seconds that were driven: they stand still while the game is paused.
import { BufferAttribute, BufferGeometry, CustomBlending, Mesh, OneFactor, OneMinusSrcAlphaFactor, ShaderMaterial } from 'three';
import { lampAt, offsets } from '../physics/signals.js';

const LENS = 1.9, HALO = 9, COLOURS = [[1, 0.09, 0.04], [1, 0.55, 0.05], [0.08, 1, 0.55]], NAMES = ['red', 'yellow', 'green']; // 12 in across, a little more so that they are seen on a phone

/** lenses: from drawSignals() in world/build/town.js, list: T.circuit.signals, length: of the loop in m. Returns { mesh, update(seconds), night(0 to 1), dispose() }. */
export function createSignals(lenses, list, length) {
  const n = lenses.length, place = new Float32Array(n * 18), at = new Float32Array(n * 12), tint = new Float32Array(n * 18), lit = new Float32Array(n * 6), start = offsets(list, length), dark = { value: 0 };
  lenses.forEach(([x, y, z, turn, colour], k) => {
    const q = [-Math.sin(turn), Math.cos(turn)];
    [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]].forEach(([u, v], i) => {
      place.set([x - q[0] * u * HALO, y + v * HALO, z - q[1] * u * HALO], (k * 6 + i) * 3);
      at.set([u, v], (k * 6 + i) * 2); tint.set(COLOURS[colour], (k * 6 + i) * 3);
    });
  });
  const geometry = new BufferGeometry().setAttribute('position', new BufferAttribute(place, 3)).setAttribute('at', new BufferAttribute(at, 2)).setAttribute('tint', new BufferAttribute(tint, 3)).setAttribute('lit', new BufferAttribute(lit, 1));
  const material = new ShaderMaterial({
    transparent: true, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, uniforms: { dark },
    vertexShader: 'attribute vec2 at; attribute vec3 tint; attribute float lit; varying vec2 spot; varying vec3 hue; varying float on; void main() { spot = at; hue = tint; on = lit; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    // the lens covers what is behind it, its glow is only added
    fragmentShader: `uniform float dark; varying vec2 spot; varying vec3 hue; varying float on;
void main() {
  float r = length(spot), edge = fwidth(r), lens = 1.0 - smoothstep(${(LENS / HALO).toFixed(3)} - edge, ${(LENS / HALO).toFixed(3)} + edge, r), halo = max(1.0 - r, 0.0);
  vec3 colour = mix(hue * 0.05 + 0.01, hue * 2.6 + 0.35, on);
  gl_FragColor = vec4(colour * lens + hue * on * halo * halo * halo * (0.25 + 0.75 * dark) * (1.0 - lens), lens);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
  });
  const mesh = new Mesh(geometry, material); mesh.renderOrder = 0.6;
  let shown = '';
  return {
    mesh,
    update(t) {
      const now = start.map(o => [lampAt(t - o, 0), lampAt(t - o, 1)]), key = now.join();
      if (key === shown) return;
      shown = key;
      lenses.forEach(([, , , , colour, k, side], i) => lit.fill(now[k][side] === NAMES[colour] ? 1 : 0, i * 6, i * 6 + 6));
      geometry.attributes.lit.needsUpdate = true;
    },
    night(v) { dark.value = v; },
    dispose() { geometry.dispose(); material.dispose(); },
  };
}
