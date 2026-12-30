// The car of the crash lab: one shape, drawn with a few materials that all bend with the soft body (app/src/crash/bend.js).
import { BufferAttribute, BufferGeometry, DoubleSide, Group, Matrix4, Mesh, MeshDepthMaterial, MeshPhysicalMaterial, MeshStandardMaterial, RGBADepthPacking, Vector3, Vector4 } from 'three';
import { BEND_HEAD, BEND_NORMAL, BEND_POINT, createBend } from '../../../app/src/crash/bend.js';
import { GLASS, LACQUER, LENS, METAL } from '../../../app/src/crash/car-file.js';
import { createMould } from '../../../app/src/crash/mould.js';
import { SQUASH, hard } from './things.js';

/** What the dummy pushes in: rods from a to b, in the world, with their radius in uRodA.w. uRodB.w: 0 nothing; 1 a knee with its shin, which shoves the dash (what lies ahead of uFront.w) toward the front, uFront.xyz; 2 a hand, which dents the body; 3 the head, which dents the seat as well. */
export const RODS = 5;
const DENT = `
uniform vec4 uRodA[${RODS}], uRodB[${RODS}], uFront;
vec3 dent(vec3 p, float held, float z) { for (int i = 0; i < ${RODS}; i++) {
  float how = uRodB[i].w, r = uRodA[i].w; if (how < 0.5 || held > (how > 2.5 ? 1.5 : 0.5)) continue; vec3 a = uRodA[i].xyz, ab = uRodB[i].xyz - a, d = p - a, f = uFront.xyz;
  if (how < 1.5) { if (z < uFront.w) continue; vec3 e = ab - f * dot(ab, f), q = d - f * dot(d, f); float h = clamp(dot(q, e) / max(dot(e, e), 1e-6), 0.0, 1.0), l = length(q - e * h); if (l < r) { float s = dot(a + ab * h - p, f) + sqrt(r * r - l * l); if (s > 0.0 && s < 0.24) p += f * s; } continue; }
  d -= ab * clamp(dot(d, ab) / max(dot(ab, ab), 1e-6), 0.0, 1.0); float l = length(d); if (l < r) p += d / max(l, 1e-4) * (r - l); } return p; }`; 
// Where a knee or shin is, the thin cover of the dash is gone.
const TORN = `bool torn(vec3 p) { for (int i = 0; i < ${RODS}; i++) if (uRodB[i].w > 0.5 && uRodB[i].w < 1.5) { vec3 a = uRodA[i].xyz, ab = uRodB[i].xyz - a, d = p - a; if (length(d - ab * clamp(dot(d, ab) / max(dot(ab, ab), 1e-6), 0.0, 1.0)) < uRodA[i].w + 0.014) return true; } return false; }`;

// Creases that are finer than the corners of the model, and paint that cracks off on them.
const CREASED = `#include <normal_fragment_maps>
{ float amp = 0.017 * smoothstep(0.08, 0.6, vStrain); if (amp > 0.0004) {
  const float e = 0.004; float h = fold(vRest); vec3 g = (vec3(fold(vRest + vec3(e, 0.0, 0.0)), fold(vRest + vec3(0.0, e, 0.0)), fold(vRest + vec3(0.0, 0.0, e))) - h) * amp / e; // how the crease rises, along the car's own axes
  vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1);
  vec3 up = (dot(g, dFdx(vRest)) * r1 + dot(g, dFdy(vRest)) * r2) * sign(det) / max(abs(det), 1e-12); float steep = length(up);
  normal = normalize(normal - up * min(1.0, 1.1 / max(steep, 1e-5))); } }`;
// Round marks as on the cars of real crash tests, for judging the film: black and yellow quarters.
// Their places are the coupe's, stretched onto the car. to: of mould.js.
const targets = to => {
  const f = v => v.toFixed(3), side = (z, y, r) => { const p = to('shell', [0.8, y, z]); return `quarter(p.zy - vec2(${f(p[2])}, ${f(p[1])}), ${r}, c);`; }, top = (g, z, r) => `quarter(p.xz - vec2(0.0, ${f(to(g, [0, g === 'hood' ? 0.85 : 1.3, z])[2])}), ${r}, c);`, high = f(to('shell', [0, 1.25, 0])[1]), flank = f(to('shell', [0.7, 0.8, 0])[0]), lid = to('hood', [0, 0.7, 0.8]);
  return `
float quarter(vec2 p, float r, inout vec3 c) { float d = length(p); float in1 = 1.0 - smoothstep(r - 0.002, r + 0.002, d); c = mix(c, p.x * p.y > 0.0 ? vec3(0.9, 0.62, 0.0) : vec3(0.012), in1); return in1; }
void marks(vec3 p, vec3 n, inout vec3 c) {
  if (abs(p.x) > ${flank} && abs(n.x) > 0.5) { ${side(0.30, 0.73, '0.055')} ${side(-0.40, 0.73, '0.055')} ${side(1.62, 0.70, '0.045')} ${side(-1.72, 0.76, '0.045')} }
  if (p.y > ${high} && n.y > 0.5) { ${top('shell', -0.2, '0.07')} ${top('shell', -0.75, '0.07')} }
  if (p.y > ${f(lid[1])} && p.y < ${high} && n.y > 0.5 && p.z > ${f(lid[2])}) { ${top('hood', 1.1, '0.06')} ${top('hood', 1.55, '0.06')} }
}`;
};
// Cracks of laminated glass: rays from where it was hit, rings around it, and a fine net where it is bent.
const CRACKS = `
float cell(vec2 p) { vec2 i = floor(p), f = fract(p); float a = 9.0, b = 9.0; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), s = i + g; vec2 o = fract(sin(vec2(dot(s, vec2(127.1, 311.7)), dot(s, vec2(269.5, 183.3)))) * 43758.5453); float d = length(g + o - f); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return b - a; }
float cracks(vec3 p, float t) {
  vec2 q = vec2(p.x, (p.y - 0.9) * 1.8), at = vec2(0.22, 0.12); float r = length(q - at), a = atan(q.y - at.y, q.x - at.x), grown = 1.0 - smoothstep(t * 90.0, t * 90.0 + 0.05, r);
  float w = fwidth(r) + 0.0012, wob = 0.05 * sin(a * 3.0 + r * 9.0) + 0.03 * sin(r * 31.0 + a * 7.0), ray = abs(fract((a + wob) * 2.7) - 0.5) / 2.7 * r, ring = abs(fract(r * 5.0 + 0.25 * sin(a * 5.0) + 0.12 * sin(a * 13.0)) - 0.5) / 5.0;
  float net = cell(q * 5.0) / 5.0, fine = cell(q * 44.0) / 44.0, area = lumps(vec3(q * 3.1, 1.0)), glint = 0.55 + 0.45 * lumps(vec3(q * 23.0, 4.0));
  float c = max((1.0 - smoothstep(0.0, w * 1.1, ray)) * (1.0 - 0.5 * smoothstep(0.3, 1.0, r)), (1.0 - smoothstep(0.0, w, ring)) * step(r, 0.75) * smoothstep(-0.25, 0.25, area) * 0.8); c = max(c, 0.55 * (1.0 - smoothstep(0.0, w, net)));
  float dense = clamp(smoothstep(0.10, 0.5, vStrain) * smoothstep(-0.35, 0.45, area + 0.4) + smoothstep(0.26, 0.04, r), 0.0, 1.0); c = max(c, dense * (0.16 + 0.7 * (1.0 - smoothstep(0.0, w * 1.2, fine)))) * glint;
  return c * grown;
}`;

/** plan: its line in plans.js. */
export function createCar(car, plan) {
  const { to } = createMould(car, plan), TARGETS = targets(to);
  const cut = { value: new Vector4(0, 0, 0, -99) }, half = { value: 99 }, steered = { value: new Matrix4() }, rigid = { value: 0 }, uniforms = { uBend: { value: null }, uStrain: { value: null }, uCut: cut, uHalf: half, uSteered: steered, uRigid: rigid, uRodA: { value: Array.from({ length: RODS }, () => new Vector4()) }, uRodB: { value: Array.from({ length: RODS }, () => new Vector4()) }, uFront: { value: new Vector4() }, ...hard }, geometry = new BufferGeometry(), n = car.count, linear = Uint16Array.from({ length: 256 }, (_, i) => Math.round((i / 255) ** 2.2 * 65535)), rough = [0.42, 0.62, 0.34, 0.05, 0.12, 0.86, 0.95], metal = [0, 0, 0.9, 0, 0, 0, 0];
  geometry.setAttribute('position', new BufferAttribute(car.pos, 3)); geometry.setAttribute('normal', new BufferAttribute(car.nor, 3, true)); geometry.setAttribute('color', new BufferAttribute(Uint16Array.from(car.col, v => linear[v]), 3, true));
  geometry.setAttribute('aKind', new BufferAttribute(Uint8Array.from({ length: n * 2 }, (_, i) => Math.round((i % 2 ? metal : rough)[car.kind[i >> 1]] * 255)), 2, true));
  geometry.setAttribute('aHeld', new BufferAttribute(car.held || new Uint8Array(n), 1));
  // one list of triangles for each material: lacquer, everything solid, lamps, glass
  const lists = [[], [], [], []], slot = k => (k === LACQUER ? 0 : k === LENS ? 2 : k === GLASS ? 3 : 1); void METAL;
  for (let t = 0; t < car.idx.length; t += 3) lists[slot(car.kind[car.idx[t]])].push(car.idx[t], car.idx[t + 1], car.idx[t + 2]);
  const into = (material, { creased, marked, kinds, cracked } = {}) => {
    material.customProgramCacheKey = () => `bent ${marked ? car.id : ''} ${car.single} ${[creased, marked, kinds, cracked].map(Boolean)}`; // the text of the function below is the same for all
    material.onBeforeCompile = s => {
      Object.assign(s.uniforms, uniforms);
      const flat = material.isMeshDepthMaterial; // it has no directions of its own
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute float aHeld; varying vec3 vNow; varying float vHeld; uniform mat4 uSteered; uniform float uRigid;\n${BEND_HEAD}\n${SQUASH}\n${DENT}\n${kinds ? 'attribute vec2 aKind; varying vec2 vKind;' : ''}`)
        .replace('#include <beginnormal_vertex>', flat ? '' : `#include <beginnormal_vertex>\n${BEND_NORMAL}\nif (aHeld * uRigid > 1.5) objectNormal = mat3(uSteered) * vec3(normal);`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${flat ? 'vec3 objectNormal = vec3(normal);\n' + BEND_NORMAL : ''}\n${BEND_POINT}\nif (aHeld * uRigid > 1.5) transformed = (uSteered * vec4(position, 1.0)).xyz;\nvHeld = aHeld; transformed = dent(transformed, aHeld, position.z); vNow = transformed;${kinds ? '\nvKind = aKind;' : ''}`);
      s.fragmentShader = s.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (vHeld < (uCut.x < -5.0 ? 1.5 : 0.5) && vRest.x > uCut.x && vRest.y < uCut.w && vRest.z > uCut.y && vRest.z < uCut.z) discard;\nif (vHeld < 0.5 && vRest.z > uFront.w && (vRest.x > uHalf || torn(vNow))) discard;').replace('#include <common>', `#include <common>\nuniform vec4 uCut, uRodA[${RODS}], uRodB[${RODS}], uFront; uniform float uHalf; varying vec3 vNow; ${TORN}\nvarying float vHeld, vStrain, vCrack; varying vec3 vRest; ${kinds ? 'varying vec2 vKind;' : ''}\n${BEND_HEAD.slice(BEND_HEAD.indexOf('float hash3('))}\n${marked ? 'varying vec3 vFace;' + TARGETS : ''}${cracked ? CRACKS : ''}`);
      if (creased) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', CREASED);
      if (marked) { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vFace;').replace('#include <beginnormal_vertex>', 'vFace = normal;\n#include <beginnormal_vertex>'); s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\nmarks(vRest, vFace, diffuseColor.rgb); { float bare = smoothstep(0.55, 0.8, fold(vRest * 1.9) * 0.5 + 0.42 * smoothstep(0.35, 1.2, vStrain)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.16, 0.16, 0.165), bare * 0.8 * smoothstep(0.3, 0.6, vStrain)); }${car.single ? '\nif (!gl_FrontFacing) diffuseColor.rgb = vec3(0.018, 0.019, 0.021);' : ''}`); } // panels with one face: their back is in the shade of the body
      if (kinds) s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vKind.x;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vKind.y;');
      if (cracked) s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nfloat broken = vCrack >= 0.0 ? cracks(vRest, vCrack) : 0.0; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.72, 0.78, 0.77), broken); diffuseColor.a = mix(diffuseColor.a, 0.88, broken);').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(roughness, 0.6, broken);');
    };
    return material;
  };
  const materials = [
    into(new MeshPhysicalMaterial({ vertexColors: true, roughness: 0.42, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.04, side: DoubleSide }), { creased: true, marked: true }),
    into(new MeshStandardMaterial({ vertexColors: true, side: DoubleSide }), { creased: true, kinds: true }),
    into(new MeshPhysicalMaterial({ vertexColors: true, roughness: 0.08, transparent: true, opacity: 0.82, side: DoubleSide }), {}),
    into(new MeshPhysicalMaterial({ vertexColors: true, roughness: 0.03, transparent: true, opacity: 0.3, depthWrite: false, side: DoubleSide }), { cracked: true }),
  ];
  const depth = into(new MeshDepthMaterial({ depthPacking: RGBADepthPacking, side: DoubleSide })), group = new Group(), meshes = lists.map((list, i) => {
    const g = new BufferGeometry(); for (const [k, a] of Object.entries(geometry.attributes)) g.setAttribute(k, a); g.setIndex(new BufferAttribute(Uint32Array.from(list), 1));
    const m = new Mesh(g, materials[i]); m.frustumCulled = false; m.castShadow = i < 3; m.receiveShadow = i < 2; m.customDepthMaterial = depth; m.renderOrder = i === 3 ? 3 : i === 2 ? 1 : 0; group.add(m); return m;
  });
  let bend = null;
  return {
    group, uniforms, to, get bend() { return bend; },
    /** Leaves out the driver's door and all beside it, so that one can look in: [from x outward, from z, to z, below y]. Nothing: the whole car. */
    open(box, x, ahead) { cut.value.set(...(ahead ? [-9, uniforms.uFront.value.w - 0.03, 99, 99] : box || [0, 0, 0, -99])); half.value = box && !ahead ? x : 99; },
    /** What the dummy pushes in: [{ a, b, r, how }], as RODS says; front: toward the front of the car, from: where the dash begins. */
    press(list, front, from) { if (front) uniforms.uFront.value.set(...front, from); for (let i = 0; i < RODS; i++) { const q = list[i]; uniforms.uRodB.value[i].w = q ? q.how : 0; if (q) { uniforms.uRodA.value[i].set(...q.a, q.r); uniforms.uRodB.value[i].set(...q.b, q.how); } } },
    /** The steering wheel with its column, which does not bend, where the dummy meets it: middle, way to the driver and way to the left, now and at rest; or null. */
    steer(now, rest) {
      rigid.value = now ? 1 : 0; if (!now) return; const frame = ({ at, axis, side }) => new Matrix4().makeBasis(new Vector3(...side), new Vector3().crossVectors(new Vector3(...axis), new Vector3(...side)), new Vector3(...axis)).setPosition(...at);
      steered.value.copy(frame(now)).multiply(frame(rest).invert());
    },
    /** A new film: the car hangs on its points from now on. */
    wear(film) {
      const next = createBend(car, film); bend?.dispose(); bend = next; for (const k in bend.uniforms) uniforms[k].value = bend.uniforms[k].value;
      const share = new BufferAttribute(bend.share, 4, true), at = new BufferAttribute(bend.at, 4), loose = new BufferAttribute(bend.loose, 1);
      for (const m of meshes) { for (const [k, a] of [['aAt', at], ['aShare', share], ['aLoose', loose]]) if (!m.geometry.attributes[k]) m.geometry.setAttribute(k, a); else if (m.geometry.attributes[k].array.length !== a.array.length) throw new Error('another car'); else { m.geometry.attributes[k].array.set(a.array); m.geometry.attributes[k].needsUpdate = true; } }
      return bend;
    },
  };
}
