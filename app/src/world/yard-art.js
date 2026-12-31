// The Burn Yard's pictures, painted when the track is opened: graffiti, lettering and banners on one sheet (yard-graffiti.js), and the rubber, cracks and tar on the ground on a second one that lies over the asphalt.
// All words and shapes are our own, only the kind of picture on each container follows the photos (docs/burn-yard.md).
import { BufferAttribute, BufferGeometry, CanvasTexture, LinearMipmapLinearFilter, Mesh, MeshBasicMaterial, ShaderMaterial, SRGBColorSpace, Texture, UniformsLib, UniformsUtils } from 'three';
import { mulberry } from '../physics/util.js';
import { toGeometry } from './objects.js';
import { paintSheet } from './yard-graffiti.js';

const M = 10.17;

export function blank(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.lineJoin = 'miter'; g.miterLimit = 3; return [c, g]; }
export function texture(c, on = 8) { const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = on; t.minFilter = LinearMipmapLinearFilter; return t; }

/** Rubber laid in circles, cracks, tar. Everything is black and see-through, so that the light on the asphalt and its shade stay. world: { area, outline, lap, rings } in units. */
function paintGround({ area: [x0, z0, x1, z1], outline, lap, rings, cracks, seams, feet }, small) {
  const W = small ? 1024 : 2048, k = W / (x1 - x0), [c, g] = blank(W, Math.round((z1 - z0) * k)), rnd = mulberry(4711), m = M * k, p = ([x, z]) => [(x - x0) * k, (z - z0) * k], ink = a => `rgba(5,5,6,${a})`;
  const path = l => { g.beginPath(); l.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); };
  // a film of rubber, thin toward its rim
  g.save(); g.filter = `blur(${(m * 1.1).toFixed(1)}px)`; path(outline.map(p)); g.closePath(); g.fillStyle = ink(0.12); g.fill(); g.restore();
  // where cars go round and round it is thicker
  g.lineCap = 'round'; g.lineJoin = 'round'; const way = lap.map(p), at = i => way[((Math.round(i) % way.length) + way.length) % way.length], out = i => { const a = at(i - 1), b = at(i + 1), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; };
  /** One tyre's trace: it swells and fades along its way, its edges a little darker than its middle. */
  const trace = (l, wide, dark) => { const n = l.length; for (let i = 1; i < n; i++) { const f = i / n, a = dark * 0.66 * Math.min(1, Math.sin(Math.PI * f) * 2.2) * (0.75 + 0.25 * Math.sin(i * 0.7)); if (a < 0.012) continue; g.lineCap = 'butt'; g.strokeStyle = ink(a); g.lineWidth = wide; g.beginPath(); g.moveTo(...l[i - 1]); g.lineTo(l[i][0] + (l[i][0] - l[i - 1][0]) * 0.06, l[i][1] + (l[i][1] - l[i - 1][1]) * 0.06); g.stroke(); g.lineWidth = wide * 0.16; g.strokeStyle = ink(a * 0.7); const d = [l[i][1] - l[i - 1][1], l[i - 1][0] - l[i][0]], q = Math.hypot(...d) || 1; for (const s of [-0.42, 0.42]) { const o = [d[0] / q * wide * s, d[1] / q * wide * s]; g.beginPath(); g.moveTo(l[i - 1][0] + o[0], l[i - 1][1] + o[1]); g.lineTo(l[i][0] + o[0], l[i][1] + o[1]); g.stroke(); } } };
  const sweep = (i0, long, off, drift, dark) => { for (const t of [0, 1.5]) { const l = [], n = Math.ceil(long); for (let i = 0; i <= n; i++) { const f = i / n, [a, b] = out(i0 + i), o = (off + t + drift * (f - 0.5) + Math.sin(f * 5 + off) * 0.25) * m, q = at(i0 + i); l.push([q[0] + a * o, q[1] + b * o]); } trace(l, (0.19 + rnd() * 0.09) * m, dark * (t ? 0.85 : 1)); } };
  for (let i = 0; i < 150; i++) sweep(rnd() * way.length, way.length * (0.06 + rnd() ** 2 * 0.34), (rnd() + rnd() - 1) * 6, (rnd() - 0.5) * 10, 0.08 + rnd() ** 3 * 0.38);
  for (const [x, z, r, count] of rings) for (let i = 0; i < count; i++) { const [a, b] = p([x, z]), R = r * (0.55 + rnd() * 0.75) * m, t0 = rnd() * 6.283, long = 0.8 + rnd() ** 2 * 6, e = 1 + (rnd() - 0.5) * 0.25, ox = (rnd() - 0.5) * m * 1.6, oz = (rnd() - 0.5) * m * 1.6; for (const t of [0, 1.5]) trace(Array.from({ length: Math.ceil(long * 14) }, (_, q) => { const f = t0 + q / 14, s = R + t * m + Math.sin(f * 1.7 + t0) * m * 0.3; return [a + ox + Math.cos(f) * s * e, b + oz + Math.sin(f) * s / e]; }), (0.18 + rnd() * 0.1) * m, 0.1 + rnd() ** 2 * 0.42); }
  for (let i = 0; i < 150; i++) { const q = p(outline[Math.floor(rnd() * outline.length)]), e = p(lap[Math.floor(rnd() * lap.length)]), s = [q[0] + (e[0] - q[0]) * rnd(), q[1] + (e[1] - q[1]) * rnd()], a = rnd() * 6.283, l = (3 + rnd() * 9) * m, bend = (rnd() - 0.5) * 1.6; for (const t of [0, 1.5]) trace(Array.from({ length: 24 }, (_, v) => { const f = v / 23, w = a + bend * f; return [s[0] + Math.cos(w) * l * f - Math.sin(a) * t * m, s[1] + Math.sin(w) * l * f + Math.cos(a) * t * m]; }), 0.23 * m, 0.16 + rnd() * 0.3); } // straight launches
  // scrubbed again: light streaks between the marks, stones that show through
  g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 700; i++) { const s = rnd() * way.length, o = (rnd() + rnd() - 1) * 7, n = 3 + Math.floor(rnd() * 9), l = Array.from({ length: n }, (_, v) => { const q = at(s + v * 0.8), [a, b] = out(s + v * 0.8); return [q[0] + a * (o + v * 0.04) * m, q[1] + b * (o + v * 0.04) * m]; }); g.strokeStyle = `rgba(0,0,0,${0.05 + rnd() * 0.16})`; g.lineCap = 'round'; g.lineWidth = (0.03 + rnd() ** 2 * 0.3) * m; path(l); g.stroke(); }
  for (let i = 0; i < (small ? 14000 : 46000); i++) { const s = (0.008 + rnd() * 0.02) * m + 0.4; g.fillStyle = `rgba(0,0,0,${0.12 + rnd() * 0.3})`; g.fillRect(rnd() * c.width, rnd() * c.height, s, s); } g.globalCompositeOperation = 'source-over';
  for (let i = 0; i < (small ? 4000 : 12000); i++) { const s = (0.01 + rnd() ** 3 * 0.06) * m + 0.4; g.fillStyle = ink(0.15 + rnd() * 0.35); g.fillRect(rnd() * c.width, rnd() * c.height, s, s * (0.6 + rnd())); } // crumbs of tyre
  // cracks: they wander, fork, and are broken out at their edges
  const crack = (a, b, wide, forks) => { const A = p(a), B = p(b), l = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.max(6, Math.round(l / m / 0.22)), q = []; let o = 0; for (let i = 0; i <= n; i++) { o = o * 0.88 + (rnd() - 0.5) * 0.34 * m; const f = i / n; q.push([A[0] + (B[0] - A[0]) * f - (B[1] - A[1]) / l * o, A[1] + (B[1] - A[1]) * f + (B[0] - A[0]) / l * o]); }
    g.lineCap = 'round'; g.strokeStyle = ink(0.28); g.lineWidth = wide * m * 3.2; path(q); g.stroke(); for (let i = 1; i < q.length; i++) { g.strokeStyle = ink(0.92); g.lineWidth = Math.max(0.8, wide * m * (0.5 + rnd() * 1.1)); path([q[i - 1], q[i]]); g.stroke(); if (rnd() < 0.12) { g.fillStyle = ink(0.75); g.beginPath(); g.arc(q[i][0] + (rnd() - 0.5) * wide * m * 3, q[i][1], wide * m * (0.6 + rnd()), 0, 7); g.fill(); } }
    for (let i = 0; i < forks; i++) { const s = q[Math.floor((0.15 + rnd() * 0.7) * q.length)], t = Math.atan2(B[1] - A[1], B[0] - A[0]) + (rnd() < 0.5 ? 1 : -1) * (0.6 + rnd() * 0.7), r = l * (0.15 + rnd() * 0.25), back = ([x, y]) => [x / k + x0, y / k + z0]; crack(back(s), back([s[0] + Math.cos(t) * r, s[1] + Math.sin(t) * r]), wide * 0.6, forks > 1 && rnd() < 0.6 ? 1 : 0); } };
  for (const [a, b, wide, forks] of cracks) crack(a, b, wide, forks);
  for (const [a, b, wide] of seams) { const A = p(a), B = p(b), l = Math.hypot(B[0] - A[0], B[1] - A[1]), n = [-(B[1] - A[1]) / l * wide / 2 * m, (B[0] - A[0]) / l * wide / 2 * m]; g.fillStyle = ink(0.16); g.beginPath(); g.moveTo(A[0] + n[0], A[1] + n[1]); g.lineTo(B[0] + n[0], B[1] + n[1]); g.lineTo(B[0] - n[0], B[1] - n[1]); g.lineTo(A[0] - n[0], A[1] - n[1]); g.fill(); for (const s of [-1, 1]) { g.strokeStyle = ink(0.8); g.lineWidth = 0.035 * m; path(Array.from({ length: 40 }, (_, i) => [A[0] + (B[0] - A[0]) * i / 39 + n[0] * s + (rnd() - 0.5) * 0.05 * m, A[1] + (B[1] - A[1]) * i / 39 + n[1] * s + (rnd() - 0.5) * 0.05 * m])); g.stroke(); } } // a trench that was closed again, sealed on both sides
  for (let i = 0; i < 46; i++) { const [a, b] = p(lap[Math.floor(rnd() * lap.length)]), x = a + (rnd() - 0.5) * 18 * m, y = b + (rnd() - 0.5) * 18 * m, r = (0.1 + rnd() ** 2 * 0.7) * m, s = g.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, ink(0.4)); s.addColorStop(0.7, ink(0.26)); s.addColorStop(1, ink(0)); g.fillStyle = s; g.fillRect(x - r, y - r, r * 2, r * 2); } // oil
  // along containers and barriers: nobody drives there, so it is pale with dust, and right at their feet hardly any light of the sky gets in
  const along = (f, more) => { const [x, z, hu, hv, turn] = f, [a, b] = p([x, z]); g.save(); g.translate(a, b); g.rotate(-turn); g.beginPath(); g.rect(-hu * k - more, -hv * k - more, (hu * k + more) * 2, (hv * k + more) * 2); g.fill(); g.restore(); };
  g.globalCompositeOperation = 'destination-out'; for (const f of feet) for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(0,0,0,0.13)'; along(f, (0.12 + i * 0.16) * m); } g.globalCompositeOperation = 'source-over';
  for (const f of feet) for (let i = 0; i < 9; i++) { g.fillStyle = ink(0.09); along(f, (0.02 + (i / 9) ** 2 * (f[3] > 5 ? 0.75 : 0.32)) * m); }
  return c;
}

/** The real mountains all the way round, behind everything (tools/burnyard/skyline.py): a ring that goes along with the camera. The picture says how much light a slope gets (red) and how much haze lies before it (green); its colours come from the day's haze, so dusk, rain and night suit it. */
export function mountains({ d, top, low }) {
  const map = new Texture(), img = new Image(), N = 96, at = [], uv = [], index = []; img.onload = () => { map.image = img; map.needsUpdate = true; }; img.src = `data:image/webp;base64,${d}`; map.anisotropy = 4;
  for (let i = 0; i <= N; i++) for (const e of [0, 1]) { const a = i / N * 2 * Math.PI, h = e ? top : -0.06; at.push(Math.cos(a), h, Math.sin(a)); uv.push(i / N, (h - low) / (top - low)); if (e && i) index.push(2 * i - 2, 2 * i, 2 * i + 1, 2 * i - 2, 2 * i + 1, 2 * i - 1); } // its foot goes on below the picture
  const g = new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array(at), 3)).setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)).setIndex(index);
  const material = new ShaderMaterial({
    fog: true, transparent: true, depthWrite: false, side: 2, uniforms: UniformsUtils.merge([UniformsLib.fog, { map: { value: null } }]),
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position * 100.0, 1.0); gl_Position.z = gl_Position.w * 0.99999; }',
    fragmentShader: `uniform sampler2D map; uniform vec3 fogColor; varying vec2 vUv; void main() { vec4 m = texture2D(map, vUv); if (vUv.y < 0.0) m = vec4(0.0, 0.0, 0.0, 1.0); // below the horizon: land in the haze, for whoever looks from high up if (m.a < 0.02) discard;
vec3 slope = mix(vec3(0.07, 0.085, 0.12), vec3(0.4, 0.34, 0.26), m.r * m.r); gl_FragColor = vec4(vUv.y < 0.0 ? fogColor * mix(vec3(0.6, 0.55, 0.47), vec3(0.68, 0.655, 0.63), smoothstep(-0.22, 0.0, vUv.y)) : fogColor * mix(slope, vec3(0.62, 0.72, 0.86), min(1.0, 0.16 + m.g * 0.95)), smoothstep(0.3, 0.7, m.a));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,
  });
  material.uniforms.map.value = map; const mesh = new Mesh(g, material); mesh.frustumCulled = false; mesh.renderOrder = -20; mesh.name = 'mountains';
  return { mesh, dispose() { g.dispose(); material.dispose(); map.dispose(); } };
}

/** art: from buildWorld, { vertices, ground: { area, vertices, ... } }. materials: createSurfaces(). phone: pictures of half the size on the ground. */
export function createYardArt(art, materials, phone) {
  if (!art.ground) { const m = mountains(art.skyline); m.mesh.matrixAutoUpdate = false; return { meshes: [m.mesh], dispose: m.dispose }; } // only mountains
  const sheet = texture(paintSheet()), rubber = texture(paintGround(art.ground, phone)), painted = materials.picture(sheet), film = new MeshBasicMaterial({ map: rubber, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const walls = new Mesh(toGeometry(art.vertices, true), painted), ground = new Mesh(toGeometry(art.ground.vertices, true), film);
  walls.receiveShadow = true; ground.renderOrder = -5; for (const m of [walls, ground]) m.matrixAutoUpdate = false;
  const hills = art.skyline && mountains(art.skyline); if (hills) hills.mesh.matrixAutoUpdate = false;
  return { meshes: [walls, ground, ...(hills ? [hills.mesh] : [])], dispose() { hills?.dispose(); for (const m of [walls, ground]) m.geometry.dispose(); painted.dispose(); film.dispose(); sheet.dispose(); rubber.dispose(); } };
}
