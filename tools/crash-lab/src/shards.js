// Shards, chips and dust of a crash. Every piece knows its whole way from the start (app/src/crash/debris.js), so the graphics card finds its place for any moment, forward or backward.
import { BoxGeometry, BufferAttribute, Group, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, MeshStandardMaterial, NormalBlending, PlaneGeometry, ShaderMaterial } from 'three';

const time = { value: 0 }, open = { value: 0 };
const WAY = `
uniform float uTime, uOpen; attribute vec4 a0, v0, a1, v1, a2, v2, a3, aSpin, aSide; attribute vec3 aSize; attribute vec3 aTint; varying vec3 vTint;
vec3 turnBy(vec3 v, vec3 axis, float a) { float c = cos(a), s = sin(a); return v * c + cross(axis, v) * s + axis * dot(axis, v) * (1.0 - c); }`;
const PLACE = `
float T = uTime, dt; vec3 at; float turnT = min(T, a3.w) - a0.w;
if (T < a0.w) { at = a0.xyz + v0.xyz * (T - a0.w); turnT = 0.0; } else if (T < a1.w) { dt = T - a0.w; at = a0.xyz + v0.xyz * dt - vec3(0.0, 4.905 * dt * dt, 0.0); } else if (T < a2.w) { dt = T - a1.w; at = a1.xyz + v1.xyz * dt - vec3(0.0, 4.905 * dt * dt, 0.0); } else if (T < a3.w) { dt = T - a2.w; at = a2.xyz + v2.xyz * dt - vec3(0.0, 4.905 * dt * dt, 0.0); } else at = a3.xyz;
vec3 nn = normalize(aSide.xyz), uu = normalize(abs(nn.y) < 0.95 ? cross(vec3(0.0, 1.0, 0.0), nn) : cross(vec3(1.0, 0.0, 0.0), nn)), ww = cross(nn, uu); float lie = smoothstep(a3.w - 0.05, a3.w, T);
vec3 L = position * aSize; vec3 P = uu * L.x + ww * L.y + nn * L.z; vec3 axis = normalize(aSpin.xyz + 1e-5); float ang = aSpin.w * turnT; P = turnBy(P, axis, ang); vec3 N1 = turnBy(uu * normal.x + ww * normal.y + nn * normal.z, axis, ang);
vec3 flat1 = vec3(L.x * cos(aSpin.w) - L.y * sin(aSpin.w), L.z, L.x * sin(aSpin.w) + L.y * cos(aSpin.w)); P = mix(P, flat1, lie); N1 = normalize(mix(N1, vec3(normal.x, normal.z, normal.y), lie));
if (T < aSide.w || v0.w > uOpen) P *= 0.0;`;

export function createShards(renderer) {
  const group = new Group(); let old = [];
  const solid = clear => { const m = new MeshStandardMaterial({ color: 0xffffff, roughness: clear ? 0.08 : 0.6, metalness: 0, transparent: clear, opacity: clear ? 0.62 : 1, envMapIntensity: clear ? 2.4 : 1, depthWrite: true });
    m.onBeforeCompile = s => { s.uniforms.uTime = time; s.uniforms.uOpen = open; s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${WAY}`).replace('#include <beginnormal_vertex>', `${PLACE}\nvec3 objectNormal = N1; vTint = aTint;`).replace('#include <begin_vertex>', 'vec3 transformed = at + P;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTint;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= vTint;'); }; return m; };
  const looks = [solid(false), solid(true)];
  const dust = new ShaderMaterial({ transparent: true, depthWrite: false, blending: NormalBlending, uniforms: { uTime: time }, vertexShader: `uniform float uTime; attribute vec4 aAt, aGo; attribute vec2 aLook; varying vec2 vP; varying float vA, vShade; void main() { float t = uTime - aAt.w; vP = position.xy * 2.0; float slow = (1.0 - exp(-t * 3.0)) / 3.0, size = aLook.x * (1.0 + 5.0 * (1.0 - exp(-t * 2.2))); vA = t < 0.0 ? 0.0 : 0.17 * smoothstep(0.0, 0.03, t) * exp(-t * 2.2); vShade = aLook.y; vec4 p = viewMatrix * vec4(aAt.xyz + aGo.xyz * slow + vec3(0.0, 0.12 * t, 0.0), 1.0); p.xy += position.xy * size * step(0.0, t); gl_Position = projectionMatrix * p; }`,
    fragmentShader: 'varying vec2 vP; varying float vA, vShade; void main() { float d = dot(vP, vP); if (d > 1.0) discard; gl_FragColor = vec4(vec3(vShade), vA * (1.0 - d) * (1.0 - d));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
  void renderer;
  return { group, set time(t) { time.value = t; }, /** Whether the cubes of the driver's window are drawn. */ set window(on) { open.value = on ? 1 : 0; },
    fill({ shards, puffs }) {
      for (const m of old) { group.remove(m); m.geometry.dispose(); } old = [];
      [false, true].forEach((clear, k) => {
        const list = shards.filter(s => s.clear === clear); if (!list.length) return;
        const base = new BoxGeometry(1, 1, 1), g = new InstancedBufferGeometry(); g.index = base.index; for (const a of ['position', 'normal', 'uv']) g.setAttribute(a, base.attributes[a]);
        const put = (name, w, f) => { const a = new Float32Array(list.length * w); list.forEach((s, i) => a.set(f(s), i * w)); g.setAttribute(name, new InstancedBufferAttribute(a, w)); };
        for (const i of [0, 1, 2]) { put(`a${i}`, 4, s => s.arcs[i].slice(0, 4)); put(`v${i}`, 4, s => [...s.arcs[i].slice(4), i === 0 && s.door ? 0.5 : 0]); }
        put('a3', 4, s => s.rest); put('aSpin', 4, s => { const l = Math.hypot(...s.spin) || 1; return [...s.spin.map(v => v / l), l]; }); put('aSide', 4, s => [...s.n, s.seen]); put('aSize', 3, s => s.s); put('aTint', 3, s => s.tint); g.instanceCount = list.length;
        const m = new Mesh(g, looks[k]); m.frustumCulled = false; m.renderOrder = 2; m.receiveShadow = true; group.add(m); old.push(m);
      });
      if (puffs.length) { const base = new PlaneGeometry(1, 1), g = new InstancedBufferGeometry(); g.index = base.index; g.setAttribute('position', base.attributes.position); const put = (name, w, f) => { const a = new Float32Array(puffs.length * w); puffs.forEach((s, i) => a.set(f(s), i * w)); g.setAttribute(name, new InstancedBufferAttribute(a, w)); }; put('aAt', 4, p => [...p.at, p.t]); put('aGo', 4, p => [...p.v, 0]); put('aLook', 2, p => [p.size, p.shade]); g.instanceCount = puffs.length; const m = new Mesh(g, dust); m.frustumCulled = false; m.renderOrder = 4; group.add(m); old.push(m); }
      void BufferAttribute;
    } };
}
