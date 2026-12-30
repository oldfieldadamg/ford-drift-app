// The crash test dummy in the picture: its parts, the belt and the airbags, all laid where app/src/crash/dummy/ride.js worked out that they are.
import { BufferAttribute, BufferGeometry, Color, CylinderGeometry, DoubleSide, Group, Matrix4, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, Quaternion, TorusGeometry, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { BAG } from '../../../app/src/crash/dummy/bag.js';
import { seatAt } from '../../../app/src/crash/dummy/cabins.js';
import { WEB } from '../../../app/src/crash/dummy/belt.js';
import { FOLDS } from '../../../app/src/crash/dummy/lining.js';
import { WEBS } from '../../../app/src/crash/dummy/ride.js';
import { bulk } from './give.js';
import { SKIN, outside } from '../../../app/src/crash/dummy/skin.js';

/** Materials of the parts, as in dummy/sculpt.py: vinyl skin, neck rubber, steel, shoe, sole, dark metal, bolts. [color, how rough, how much metal] */
const LOOKS = [[0xc09068, 0.62, 0], [0x17181a, 0.78, 0], [0xb9bdc2, 0.32, 0.95], [0x1b1a1a, 0.5, 0], [0x0e0e0f, 0.9, 0], [0x3a3d42, 0.45, 0.8], [0x8f9499, 0.28, 1]];
/** Round marks that a test film is measured by: middle [y, z] in the part's axes, radius. */
const MARKS = { head: [0, 0, 0.034], upperarmL: [0.075, 0, 0.026], upperarmR: [0.075, 0, 0.026] };
const NOISE = `float lump(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); vec4 h = vec4(0.0, 1.0, 57.0, 113.0); float n = dot(i, h.yzw); vec4 a = fract(sin(vec4(n, n + 1.0, n + 57.0, n + 58.0)) * 43758.5453), b = fract(sin(vec4(n + 113.0, n + 114.0, n + 170.0, n + 171.0)) * 43758.5453); vec4 c = mix(a, b, f.z); vec2 d = mix(c.xz, c.yw, f.x); return mix(d.x, d.y, f.y); }`;

/** Reads what sculpt.py and gt.py write. */
export function readDummy(bytes) {
  const long = new DataView(bytes.buffer, bytes.byteOffset).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(bytes.subarray(4, 4 + long))), { count, index } = head; let at = bytes.byteOffset + 4 + long;
  const pos = new Int16Array(bytes.buffer, at, count * 3); at += count * 6; const idx = new Uint16Array(bytes.buffer, at, index); at += index * 2; const nor = new Int8Array(bytes.buffer, at, count * 3); at += count * 3; return { ...head, pos, idx, nor, kind: new Uint8Array(bytes.buffer, at, count) };
}

function createBody(raw) {
  const group = new Group(), parts = {}, colors = LOOKS.map(([c]) => new Color(c)), sunk = { value: 0 };
  for (const p of raw.parts) {
    const g = new BufferGeometry(), n = p.verts, a = p.first, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), feel = new Float32Array(n * 2); for (let i = 0; i < n * 3; i++) pos[i] = raw.pos[a * 3 + i] * raw.scale;
    for (let i = 0; i < n; i++) { const k = raw.kind[a + i]; colors[k].toArray(col, i * 3); feel[i * 2] = LOOKS[k][1]; feel[i * 2 + 1] = LOOKS[k][2]; }
    for (const [name, list, wide] of [['position', pos, 3], ['color', col, 3], ['aFeel', feel, 2]]) g.setAttribute(name, new BufferAttribute(list, wide)); g.setAttribute('normal', new BufferAttribute(raw.nor.slice(a * 3, (a + n) * 3), 3, true)); g.setIndex(new BufferAttribute(raw.idx.slice(p.from, p.from + p.count).map(i => i - a), 1));
    const mark = MARKS[p.name] || [0, 0, 0], chest = p.name === 'thorax', material = new MeshPhysicalMaterial({ vertexColors: true, sheen: 0.12, sheenRoughness: 0.5, sheenColor: 0xffd9b8, specularIntensity: 0.7 });
    material.customProgramCacheKey = () => `dummy ${chest}`;
    material.onBeforeCompile = s => {
      s.uniforms.uMark = { value: new Vector3(...mark) }; s.uniforms.uSunk = sunk; // the breastbone goes in where the ribs do in ride.js
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aFeel; varying vec2 vFeel; varying vec3 vAt, vOut; uniform float uSunk;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvFeel = aFeel; vAt = position; vOut = normal;${chest ? '\ntransformed.z -= uSunk * clamp((position.z + 0.02) / 0.07, 0.0, 1.0) * clamp((0.13 - position.y) / 0.06, 0.0, 1.0);' : ''}`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vFeel; varying vec3 vAt, vOut; uniform vec3 uMark;\n${NOISE}`)
        .replace('#include <color_fragment>', `#include <color_fragment>
{ float skin = step(0.55, vFeel.x) * (1.0 - step(0.7, vFeel.x)); diffuseColor.rgb *= mix(1.0, 0.90 + 0.16 * lump(vAt * 38.0) + 0.05 * lump(vAt * 210.0), skin);
  if (uMark.z > 0.0 && abs(vOut.x) > 0.35) { vec2 q = vAt.yz - uMark.xy; float d = length(q), e = fwidth(d), in1 = 1.0 - smoothstep(uMark.z - e, uMark.z + e, d), ex = fwidth(q.x) + 1e-5, ey = fwidth(q.y) + 1e-5, two = (smoothstep(-ex, ex, q.x) * 2.0 - 1.0) * (smoothstep(-ey, ey, q.y) * 2.0 - 1.0); diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.012), vec3(0.95, 0.62, 0.0), 0.5 + 0.5 * two), in1 * step(0.55, vFeel.x)); } }`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vFeel.x * (0.94 + 0.12 * lump(vAt * 90.0));').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vFeel.y;');
    };
    const m = new Mesh(g, material); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.matrixAutoUpdate = false; group.add(m); parts[p.name] = m;
  }
  return { group, parts, sunk };
}

/** A sheet of points, w to a row, that is written anew for each picture. closed: the last point of a row meets the first. */
function createCloth(w, h, material, closed) {
  const n = w * h, pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), idx = [], g = new BufferGeometry();
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { uv[(j * w + i) * 2] = i / (closed ? w : w - 1); uv[(j * w + i) * 2 + 1] = j / (h - 1); if (j && (closed || i)) { const a = (j - 1) * w + (closed ? i : i - 1), b = (j - 1) * w + (closed ? (i + 1) % w : i); idx.push(a, b, a + w, b, b + w, a + w); } }
  g.setAttribute('position', new BufferAttribute(pos, 3)); g.setAttribute('uv', new BufferAttribute(uv, 2)); g.setIndex(idx); const mesh = new Mesh(g, material); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true; mesh.visible = false;
  return { mesh, pos, uv, w, h, done() { g.computeVertexNormals(); g.attributes.position.needsUpdate = g.attributes.uv.needsUpdate = true; mesh.visible = true; } };
}

/** How far above the middle of the wheel's rim the back of the bag lies, m. */
const SEATED = 0.017;

export function createRider(raw) {
  const { group, parts, sunk } = createBody(raw), up = new Vector3(), v = new Vector3(), q = new Quaternion(), one = new Vector3(1, 1, 1), o = [0, 0, 0];
  // ---- webbing: fine ribs along it, and a mark every 5 cm, as laboratories draw them to see how far it runs
  const web = new MeshStandardMaterial({ color: 0x24262a, roughness: 0.75, side: DoubleSide });
  web.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vWeb;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWeb = uv;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vWeb;').replace('#include <color_fragment>', `#include <color_fragment>
{ float rib = 0.5 + 0.5 * cos(vWeb.x * 6.28318 * 11.0), far = clamp(fwidth(vWeb.x) * 22.0, 0.0, 1.0); diffuseColor.rgb *= mix(0.72 + 0.5 * rib, 0.97, far); float d = abs(fract(vWeb.y * 20.0) - 0.5) / 20.0, e = fwidth(vWeb.y); float edge = smoothstep(0.30, 0.34, abs(vWeb.x - 0.5)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.8), smoothstep(0.022 - e, 0.022 + e, d) * edge * 0.9); }`); };
  const ACROSS = 5, belts = WEBS.map(n => createCloth(ACROSS, n, web)), tail = createCloth(ACROSS, 6, web), metal = new MeshStandardMaterial({ color: 0xb4b8bc, roughness: 0.3, metalness: 1 }), black = new MeshStandardMaterial({ color: 0x141518, roughness: 0.6 }), red = new MeshStandardMaterial({ color: 0xc01818, roughness: 0.45 });
  const buckle = new Group(), hoop = new Group(), put = (to, g, m, x, y, z) => { const mesh = new Mesh(g, m); mesh.position.set(x, y, z); mesh.castShadow = mesh.receiveShadow = true; to.add(mesh); return mesh; };
  put(buckle, new RoundedBoxGeometry(0.058, 0.026, 0.003, 2, 0.001), metal, 0, 0.004, 0); put(buckle, new RoundedBoxGeometry(0.036, 0.062, 0.022, 3, 0.005), black, 0, -0.045, 0); put(buckle, new RoundedBoxGeometry(0.024, 0.013, 0.004, 2, 0.0015), red, 0, -0.022, 0.0105); put(buckle, new RoundedBoxGeometry(0.022, 0.12, 0.007, 2, 0.003), black, 0, -0.125, 0);
  { const t = put(hoop, new TorusGeometry(0.034, 0.0055, 8, 28), black, 0, 0.012, 0); t.scale.set(1, 0.55, 1); put(hoop, new RoundedBoxGeometry(0.026, 0.05, 0.004, 2, 0.0015), metal, 0, 0.045, 0); const bolt = put(hoop, new CylinderGeometry(0.010, 0.010, 0.010, 16), black, 0, 0.058, 0.002); bolt.rotation.x = Math.PI / 2; }
  // ---- airbags: white nylon with seams
  const cloth = (seam, key) => { const m = new MeshPhysicalMaterial({ color: 0xe4e6e6, roughness: 0.86, sheen: 0.3, sheenRoughness: 0.6, side: DoubleSide }); m.customProgramCacheKey = () => key; m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vBag;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvBag = uv;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vBag;\n${NOISE}`).replace('#include <color_fragment>', `#include <color_fragment>\n{ float seam = ${seam}; diffuseColor.rgb *= (0.95 + 0.06 * lump(vec3(vBag * vec2(90.0, 60.0), 1.0))) * (1.0 - 0.30 * seam); }`); }; return m; };
  const line = (d, w) => `(1.0 - smoothstep(${w}, ${w} + fwidth(vBag.y) * 1.5, abs(${d})))`, pillow = createCloth(52, 30, cloth(`max(${line('vBag.y - 0.16', '0.0025')}, max(${line('vBag.y - 0.54', '0.003')}, ${line('vBag.y - 0.525', '0.001')}))`, 'bag'), true), curtain = createCloth(20, 49, cloth('0.0', 'curtain'), true);
  for (const m of [...belts, tail, pillow, curtain]) group.add(m.mesh); group.add(buckle, hoop); group.visible = false;
  const skins = SKIN.map(s => ({ ...s, m: parts[s.part].matrix, mid: s.at || s.a.map((k, i) => (k + s.b[i]) / 2), reach: s.half ? Math.hypot(...s.half) : s.r + Math.hypot(...s.a.map((k, i) => k - s.b[i])) / 2, c: [0, 0, 0] })), forBelt = skins.filter(s => !s.head && (!s.arm || s.part === 'upperarmL'));
  /** How far a place is from a skin; o gets the way out of it, along the world's axes. */
  const from = (s, x, y, z) => { const e = s.m.elements, px = x - e[12], py = y - e[13], pz = z - e[14], d = outside(s, e[0] * px + e[1] * py + e[2] * pz, e[4] * px + e[5] * py + e[6] * pz, e[8] * px + e[9] * py + e[10] * pz, o, sunk.value), [a, b, c] = o; o[0] = e[0] * a + e[4] * b + e[8] * c; o[1] = e[1] * a + e[5] * b + e[9] * c; o[2] = e[2] * a + e[6] * b + e[10] * c; return d; };
  const matrices = Object.fromEntries(Object.entries(parts).map(([name, m]) => [name, m.matrix]));
  let ride = null, k = 0, f = 0, all;
  const mix = (l, i) => { const a = l[k], b = l[Math.min(k + 1, l.length - 1)]; return a[i] + (b[i] - a[i]) * f; };

  /** A band of webbing along n points; which way is off the dummy follows from what is under it. sign: whether its marks count from the first point or from the last, which is at the buckle. */
  function band(c, at, sign, edge) {
    const n = c.h, P = new Float64Array(n * 3), U = new Float64Array(n * 3); for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) P[i * 3 + a] = mix(ride.web, at + i * 3 + a) + shift[a];
    for (let i = 1; i < n - 1; i++) { let near = 0.09; for (const h of forBelt) { const d = from(h, P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); if (d < near) { near = d; U.set(o, i * 3); } } }
    let known = -1; for (let i = 0; i < n; i++) if (U[i * 3] || U[i * 3 + 1] || U[i * 3 + 2]) { if (known < 0) for (let j = 0; j < i; j++) for (let a = 0; a < 3; a++) U[j * 3 + a] = U[i * 3 + a]; known = i; } else if (known >= 0) for (let a = 0; a < 3; a++) U[i * 3 + a] = U[known * 3 + a];
    // the lap belt runs around the edge of the cushion, not through it
    if (edge) for (let i = n >> 1; i < n; i++) { const c = [0, 1, 2].map(a => P[i * 3 + a] - edge.o[a]), [x, y, z] = [edge.x, edge.y, edge.z].map(e => c[0] * e[0] + c[1] * e[1] + c[2] * e[2]), top = edge.top(z), k2 = Math.max(0, Math.min(1, (top + 0.07 - y) / 0.07)), by = Math.max(0, edge.wide - x) * k2 * k2 * (3 - 2 * k2); if (by > 0) for (let a = 0; a < 3; a++) P[i * 3 + a] += edge.x[a] * by; }
    const far = [0]; for (let i = 1; i < n; i++) far.push(far[i - 1] + Math.hypot(P[i * 3] - P[i * 3 - 3], P[i * 3 + 1] - P[i * 3 - 2], P[i * 3 + 2] - P[i * 3 - 1])); const all = far[n - 1], B = new Float64Array(n * 3);
    for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1) * 3, b = Math.min(n - 1, i + 1) * 3, tx = P[b] - P[a], ty = P[b + 1] - P[a + 1], tz = P[b + 2] - P[a + 2]; let ux = 0, uy = 0, uz = 0; for (let j = Math.max(0, i - 2); j <= Math.min(n - 1, i + 2); j++) { ux += U[j * 3]; uy += U[j * 3 + 1]; uz += U[j * 3 + 2]; } let bx = ty * uz - tz * uy, by = tz * ux - tx * uz, bz = tx * uy - ty * ux; const l = Math.hypot(bx, by, bz) || 1; B[i * 3] = bx / l; B[i * 3 + 1] = by / l; B[i * 3 + 2] = bz / l; }
    for (let i = 0; i < n; i++) for (let j = 0; j < ACROSS; j++) {
      const s = (j / (ACROSS - 1) - 0.5) * WEB.wide, r = (i * ACROSS + j) * 3; let x = P[i * 3] + B[i * 3] * s, y = P[i * 3 + 1] + B[i * 3 + 1] * s, z = P[i * 3 + 2] + B[i * 3 + 2] * s;
      if (i && i < n - 1) for (let turn = 0; turn < 2; turn++) for (const h of forBelt) { const d = from(h, x, y, z); if (d < 0.0035 && d > -0.05) { x += o[0] * (0.0035 - d); y += o[1] * (0.0035 - d); z += o[2] * (0.0035 - d); } }
      c.pos[r] = x; c.pos[r + 1] = y; c.pos[r + 2] = z; c.uv[(i * ACROSS + j) * 2 + 1] = sign > 0 ? far[i] : all - far[i];
    }
    c.done(); return { P, B, n };
  }
  const shift = [0, 0, 0], X = new Vector3(), Y = new Vector3(), Z = new Vector3(), M = new Matrix4(), turnTo = (what, at, x, y) => { X.set(...x).normalize(); Y.set(...y); Z.crossVectors(X, Y).normalize(); Y.crossVectors(Z, X); M.makeBasis(X, Y, Z); what.quaternion.setFromRotationMatrix(M); what.position.set(...at); };

  /** Moves the points of a cloth out of the dummy along one way (into the cushion), and what is beside them with them, like a tent. */
  function dent(c, wx, wy, wz, most, list, slope) {
    const { pos, w, h } = c, n = w * h, D = dent.D ||= new Float32Array(4000), N = dent.N ||= new Float32Array(4000); let any = false;
    for (let i = 0; i < n; i++) { D[i] = 0; const p = i * 3, x = pos[p], y = pos[p + 1], z = pos[p + 2], top = most(i); if (top <= 0) continue; let s = 0; for (let step = 0; step < 28 && s < top; step++) { let near = 1; for (const q of list) near = Math.min(near, from(q, x + wx * s, y + wy * s, z + wz * s)); if (near >= 0.004) break; s += Math.max(0.003, (0.005 - near) * 0.8); any = true; } D[i] = Math.min(top, s); }
    if (!any) return;
    for (let turn = 0; turn < 7; turn++) { N.set(D.subarray(0, n)); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const a = j * w + i, p = a * 3; let best = N[a]; for (const b of [j ? a - w : -1, j < h - 1 ? a + w : -1, j * w + (i + 1) % w, j * w + (i + w - 1) % w]) if (b >= 0 && N[b] > best) { const e = b * 3, l = Math.hypot(pos[p] - pos[e], pos[p + 1] - pos[e + 1], pos[p + 2] - pos[e + 2]); best = Math.max(best, N[b] - slope * l); } D[a] = Math.min(best, Math.max(0, most(a))); } }
    for (let i = 0; i < n; i++) { const p = i * 3; pos[p] += wx * D[i]; pos[p + 1] += wy * D[i]; pos[p + 2] += wz * D[i]; }
  }
  const near = (x, y, z, r) => skins.filter(s => { const e = s.m.elements, [a, b, c] = s.mid; return Math.hypot(e[0] * a + e[4] * b + e[8] * c + e[12] - x, e[1] * a + e[5] * b + e[9] * c + e[13] - y, e[2] * a + e[6] * b + e[10] * c + e[14] - z) < r + s.reach; });

  function blow() {
    const one = ride.bag[k], two = ride.bag[Math.min(k + 1, ride.bag.length - 1)]; if (!one || !two || two[0] <= 0.02) { pillow.mesh.visible = false; return; }
    const g = i => one[i] + (two[i] - one[i]) * f, first = one[0] <= 0.02, size = first ? two[0] * f : g(0), press = g(1), full = g(2), m = [0, 1, 2].map(a => (first ? two[3 + a] : g(3 + a)) + shift[a]), W = i => mix(ride.wheel, i), at = [1, 2, 3].map((i, a) => W(i) + shift[a]), ax = [4, 5, 6].map(W), sd = [7, 8, 9].map(W), vy = [ax[1] * sd[2] - ax[2] * sd[1], ax[2] * sd[0] - ax[0] * sd[2], ax[0] * sd[1] - ax[1] * sd[0]];
    const { pos, w, h } = pillow, E = BAG.full, R = BAG.wide * size, D = BAG.deep * size, slack = Math.min(1, Math.max(0, 1 - press / 5000) * 0.5 + Math.max(0, 1 - full) * 0.6), low = Math.max(0, 0.97 - full) * (press < 400 ? 1 : 0.3), tall = [], lift = [0, 1, 2].reduce((q3, a) => q3 + (m[a] - at[a]) * ax[a], 0);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const y = Math.cos(Math.PI * j / (h - 1)), r = Math.sqrt(Math.max(0, 1 - y * y)), a = i / w * 2 * Math.PI, u = (r ** E + Math.abs(y) ** E) ** (-1 / E), fold = slack * 0.035 * size * (0.55 * Math.sin(a * 4 + y * 3 + 0.6) + 0.35 * Math.sin(a * 7 - y * 5 + 1.7) + 0.2 * Math.sin(y * 9 + a * 2)), A = r * Math.cos(a) * u * (R + fold), B = r * Math.sin(a) * u * (R + fold) - low * 0.16 * (1 + y) * R / BAG.wide, C = y * u * (D * (1 - low * 0.45) + fold * 0.7) - low * 0.4 * D, p = (j * w + i) * 3, off = lift + C, C2 = off > SEATED + 0.03 ? C : SEATED + 0.03 * Math.exp((off - SEATED - 0.03) / 0.03) - lift; // its back lies on the rim
      for (let q2 = 0; q2 < 3; q2++) pos[p + q2] = m[q2] + sd[q2] * A + vy[q2] * B + ax[q2] * C2; tall[j * w + i] = C2 + lift - SEATED - 0.012;
    }
    dent(pillow, -ax[0], -ax[1], -ax[2], i => tall[i], near(...m, R * 1.1), 0.75); pillow.done();
  }
  function drop() {
    const s = ride.curtain[k], s2 = ride.curtain[Math.min(k + 1, ride.curtain.length - 1)]; if (!s || !s2) { curtain.mesh.visible = false; return; }
    const g = i => s[i] + (s2[i] - s[i]) * f, open = Math.min(1, (g(0) + 0.002) / 0.018), fat = Math.min(1, g(0) / 0.03) ** 0.7, U = s[1], V2 = s[2], at = [3, 4, 5].map((i, a) => g(i) + shift[a]), e = [6, 7, 8].map(g), al = [9, 10, 11].map(g), n = [12, 13, 14].map(g), { pos, w, h } = curtain, deep = [], [NU, NV] = FOLDS, push = (e2, a2) => { const a = Math.max(0, Math.min(NU - 1.001, (e2 / U + 1) / 2 * (NU - 1))), b = Math.max(0, Math.min(NV - 1.001, (a2 / V2 + 1) / 2 * (NV - 1))), i = Math.floor(a), j = Math.floor(b), x = a - i, y = b - j, q = (c, d) => g(15 + (i + c) * NV + j + d); return (q(0, 0) * (1 - y) + q(0, 1) * y) * (1 - x) + (q(1, 0) * (1 - y) + q(1, 1) * y) * x; }; // what comes in from outside takes it along
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { // around: down the inner side, up the outer side; along: from front to back, with cells like a quilt
      const a = i / w * 2 * Math.PI, z = (j / (h - 1) * 2 - 1) * V2, cell = Math.abs(Math.sin((j / (h - 1)) * Math.PI * 6)) ** 0.55, end = Math.min(1, (1 - Math.abs(j / (h - 1) * 2 - 1)) * 7) ** 0.5, t = (0.012 + 0.040 * (0.35 + 0.65 * cell) * end) * (0.3 + 0.7 * fat), y = Math.cos(a), x = Math.sin(a), Y1 = U - (1 - Math.sign(y) * Math.abs(y) ** 0.45) * U * open, X1 = Math.sign(x) * Math.abs(x) ** 0.6 * t - 0.052 + push(Y1, z), p = (j * w + i) * 3;
      for (let b = 0; b < 3; b++) pos[p + b] = at[b] + e[b] * Y1 + al[b] * z + n[b] * X1; deep[j * w + i] = 0.09;
    }
    dent(curtain, -n[0], -n[1], -n[2], i => deep[i], near(...at, Math.max(U, V2)), 0.6); curtain.done();
  }

  return {
    group, parts, get ride() { return ride; },
    /** Whether one can look through the curtain airbag, from outside. */
    set clear(on) { const m = curtain.mesh.material; if (m.transparent !== on) { m.transparent = on; m.opacity = on ? 0.28 : 1; m.depthWrite = !on; m.needsUpdate = true; } },
    /** Its round bodies where they are now, for what gives way around it: press() of car.js. */
    bulk() { return all = bulk(matrices, sunk.value, new Set(ride.away[k].map(i => ride.owner[i])), all); },
    /** Where the frames of both seats are now, 24 numbers for seat() of car.js. */
    seats() { return ride.seat[k].map((_, i) => mix(ride.seat, i) + (i % 12 > 8 ? shift[i % 12 - 9] : 0)); },
    /** A new ride, or none. v: the car's speed before the crash. */
    wear(next, car) { ride = next; k = 0; group.visible = !!next; void car; },
    /** Lays all of it as it is at a time; place: where a spot of the car at rest is now. Returns where the steering wheel is. */
    show(t, film, cab, place) {
      if (!ride) return null; const ts = ride.times; { let a = 0, b = ts.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (ts[m] <= t) a = m; else b = m - 1; } k = a; } f = k + 1 < ts.length ? Math.max(0, Math.min(1, (t - ts[k]) / (ts[k + 1] - ts[k]))) : 0;
      const early = Math.min(0, t), A = ride.poses[k], B = ride.poses[Math.min(k + 1, ts.length - 1)]; for (let a = 0; a < 3; a++) shift[a] = film.v[a] * early; sunk.value = ride.sunk[k] + (ride.sunk[Math.min(k + 1, ts.length - 1)] - ride.sunk[k]) * f;
      ride.parts.forEach((name, i) => { const m = parts[name], p = i * 7; if (!m) return; v.set(...[0, 1, 2].map(a => A[p + a] + (B[p + a] - A[p + a]) * f + shift[a])); const s = A[p + 3] * B[p + 3] + A[p + 4] * B[p + 4] + A[p + 5] * B[p + 5] + A[p + 6] * B[p + 6] < 0 ? -1 : 1; q.set(...[3, 4, 5, 6].map(a => A[p + a] * (1 - f) + s * B[p + a] * f)).normalize(); m.matrix.compose(v, q, one); m.matrixWorldNeedsUpdate = true; });
      for (const m of [...belts.map(b => b.mesh), tail.mesh, buckle, hoop]) m.visible = ride.belted;
      if (ride.belted) {
        const a = band(belts[0], 0, -1), B0 = ride.body[k], seat = seatAt(cab), [p0, p1] = seat.pan, b = band(belts[1], WEBS[0] * 3, 1, { o: [0, 1, 2].map(i => mix(ride.body, i) + shift[i]), x: B0.slice(3, 6), y: B0.slice(6, 9), z: B0.slice(9, 12), wide: cab.x + (cab.edge || seat.wide), top: z => p0[1] + (p1[1] - p0[1]) * (z + cab.hip[1] - p0[0]) / (p1[0] - p0[0]) - cab.floor - 0.1 + (cab.sides || 0.02) }), e = i => mix(ride.ends, i) + shift[i % 3], last = (a.n - 1) * 3, pull = [0, 1, 2].map(i => (a.P[last - 9 + i] - a.P[last + i]) * 0.7 + (b.P[9 + i] - b.P[i]) * 0.5); turnTo(buckle, [e(3), e(4), e(5)], [0, 1, 2].map(i => -a.B[last + i]), pull);
        up.set(...place(cab.belt.ring[0], cab.belt.ring[1] - 0.6, cab.belt.ring[2])); const ring = [e(0), e(1), e(2)], side = [a.B[0], a.B[1], a.B[2]], floor = [up.x, up.y, up.z]; turnTo(hoop, ring, side, ring.map((c, i) => c - floor[i]));
        for (let i = 0; i < tail.h; i++) for (let j = 0; j < ACROSS; j++) for (let c = 0; c < 3; c++) tail.pos[(i * ACROSS + j) * 3 + c] = ring[c] + (floor[c] - ring[c]) * i / (tail.h - 1) + side[c] * (j / (ACROSS - 1) - 0.5) * WEB.wide; tail.done();
      }
      blow(); drop(); const w = i => mix(ride.wheel, i); return { at: [w(1) + shift[0], w(2) + shift[1], w(3) + shift[2]], axis: [w(4), w(5), w(6)], side: [w(7), w(8), w(9)] };
    },
  };
}
