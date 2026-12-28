// The tyres: a round shape with a bulging sidewall, made to each car's real size, which gives way on the ground. Two forms, dirt and road; the treads they come with are in tread.js, the figures in docs/tyres.md.
// The bending is done by the graphics card: every tyre only gets how far the ground pushes it in, from which side, and how far the tread is pulled aside.
import { BufferAttribute, BufferGeometry, DataTexture, DoubleSide, InstancedBufferAttribute, InstancedMesh, MeshStandardMaterial } from 'three';
import { crossing, patternOf, treadOf } from './tread.js';

// The outline from the middle of the tread (d = 0) over its edge (1) to the rim (2): [d, share of half the width, share of the sidewall's height below the top]. The middle of the sidewall is the widest place.
const OUTLINE = {
  dirt: [[0, 0, 0], [0.6, 0.52, 0.01], [0.82, 0.71, 0.026], [0.94, 0.815, 0.05], [1.04, 0.885, 0.1], [1.18, 0.95, 0.2], [1.46, 1, 0.47], [1.65, 0.975, 0.67], [1.85, 0.9, 0.87], [2, null, 1]],
  road: [[0, 0, 0], [0.35, 0.33, 0.004], [0.65, 0.61, 0.012], [0.85, 0.795, 0.03], [0.96, 0.89, 0.07], [1.05, 0.945, 0.15], [1.2, 0.985, 0.32], [1.42, 1, 0.52], [1.65, 0.99, 0.73], [1.84, 0.965, 0.9], [2, null, 1]],
};
const WIDEST = 1.44, USUAL = 0.9; // d of the sidewall's widest place; half the rim against half the tyre in a usual pair
const ROUND = 72; // corners of a road tyre
const CUT = [[0.6, 0], [0.82, 0.9], [1.04, 1], [1.18, 0.75], [1.34, 0.45], [1.46, 0]]; // how much of the tread's depth is cut into the shape between the shoulder blocks, by d
const MM = 0.01017; // game units
const between = (list, x) => { let i = 1; while (i < list.length - 1 && x > list[i][0]) i++; const [a, b] = [list[i - 1], list[i]], t = Math.min(1, Math.max(0, (x - a[0]) / (b[0] - a[0]))); return a[1] + (b[1] - a[1]) * t; };

/**
 * The outline of a tyre: a list of { d, z, r, nz, nr } from the middle to the rim, and the length of the sidewall.
 * own and usual: half the tyre's width and half the rim's on the rim that the tyre is measured on. On another rim the tread stays as it is, and the sidewall keeps its length: a wide rim pulls it flat, a narrow one makes it bulge.
 */
export function outline(kind, { r, rim, half, bead, own = half, usual = bead }) {
  const list = OUTLINE[patternOf(kind).form].map(([d, z, down]) => ({ d, z: (z ?? USUAL) * own + (usual - USUAL * own) * Math.max(0, (d - WIDEST) / (2 - WIDEST)) ** 1.5, r: r - down * (r - rim) }));
  const edge = list.findIndex(p => p.d > 1), side = list.slice(edge), length = l => l.reduce((sum, p, i) => (i ? sum + Math.hypot(p.z - l[i - 1].z, p.r - l[i - 1].r) : 0), 0), long = length(side);
  if (Math.abs(bead - usual) > 1e-6) {
    const [a, b] = [side[0], side.at(-1)], line = (p, q) => { const z = q.z - p.z, down = q.r - p.r, l = Math.hypot(z, down); return [z / l, down / l, l]; };
    const [z0, r0, l0] = line(a, b), [z1, r1, l1] = line(a, { z: bead, r: b.r });
    const place = side.map(p => { const z = p.z - a.z, down = p.r - a.r; return [(z * z0 + down * r0) / l0, z * r0 - down * z0]; }); // how far along the straight line from shoulder to rim, and how far beside it
    const laid = k => place.map(([t, beside]) => ({ z: a.z + z1 * t * l1 + r1 * beside * k, r: a.r + r1 * t * l1 - z1 * beside * k }));
    let [low, high] = [0.06, 4];
    for (let n = 0; n < 24; n++) { const k = (low + high) / 2; if (length(laid(k)) > long) high = k; else low = k; }
    laid(low).forEach((p, i) => Object.assign(side[i], p));
  }
  list.forEach((p, i) => {
    const a = list[i - 1] || { z: -list[1].z, r: list[1].r }, b = list[i + 1] || p, z = b.z - a.z, down = b.r - a.r, l = Math.hypot(z, down) || 1;
    p.nz = -down / l; p.nr = z / l;
  });
  return { list, edge: side[0], long };
}

/** size: { r, rim, half, bead, own, usual } in game units, see outline(). The axle is Z, the outer side +Z. */
export function tyreGeometry(kind, size) {
  const { list, edge } = outline(kind, size), pattern = patternOf(kind), { period, half: wide, middle, lugs } = pattern;
  const times = Math.max(8, Math.round(2 * Math.PI * size.r / (period / wide * edge.z))), turn = 2 * Math.PI / times; // the pattern keeps its proportions on every width
  const place = [], normal = [], uv = [], side = [], index = [], deep = pattern.mm * MM * 0.9, tall = edge.r - size.rim;
  // One ring of points. where: list of [place around in periods, how deep it is cut]
  const ring = (p, sign, where) => {
    const from = place.length / 3, share = p.d <= edge.d ? 1 : Math.max(0, (p.r - size.rim) / tall), belly = p.d <= edge.d ? 0 : Math.sin(Math.PI * share), slope = p.d <= edge.d ? 0 : Math.PI * Math.cos(Math.PI * share) / tall;
    for (const [v, cut] of where) {
      const a = v * turn, r = p.r - cut * p.nr, z = sign * (p.z - cut * p.nz);
      place.push(Math.cos(a) * r, Math.sin(a) * r, z);
      normal.push(Math.cos(a) * p.nr, Math.sin(a) * p.nr, sign * p.nz);
      uv.push((sign * p.d + 2) / 4, v);
      side.push(share, sign * belly, sign * slope, Math.min(p.r, size.r) > edge.r ? p.r : edge.r);
    }
    return { from, where };
  };
  const tri = (a, b, c, sign) => (sign > 0 ? index.push(a, b, c) : index.push(a, c, b));
  // Between two rings: point by point where they have the same ones, else the nearest next
  const join = (a, b, sign) => {
    const n = a.where.length, m = b.where.length;
    if (n === m) { for (let i = 0; i + 1 < n; i++) { tri(a.from + i, a.from + i + 1, b.from + i, sign); tri(b.from + i, a.from + i + 1, b.from + i + 1, sign); } return; }
    for (let i = 0, j = 0; i + 1 < n || j + 1 < m;) {
      if (j + 1 >= m || (i + 1 < n && a.where[i + 1][0] <= b.where[j + 1][0])) { tri(a.from + i, a.from + i + 1, b.from + j, sign); i++; }
      else { tri(b.from + j, a.from + i, b.from + j + 1, sign); j++; }
    }
  };
  const even = (n, start = 0) => Array.from({ length: n + 1 }, (_, i) => [start + i * times / n, 0]);
  for (const sign of [-1, 1]) {
    let last;
    for (const p of list) {
      let where;
      if (!lugs) where = even(ROUND);
      else if (p.d < 0.7 || p.d > 1.5) where = even(times * 3);
      else {
        const cuts = (sign < 0 ? lugs.left : lugs.right).map(l => crossing(l, middle + sign * p.d * wide)).sort((a, b) => a[0] - b[0]), depth = between(CUT, p.d) * deep;
        const one = cuts.flatMap(([y, w]) => [[y - w / 2 - 6, 0], [y - w / 2 + 6, depth], [y + w / 2 - 6, depth], [y + w / 2 + 6, 0]]);
        where = Array.from({ length: times }, (_, k) => one.map(([y, c]) => [y / period + k, c])).flat();
        where.push([where[0][0] + times, where[0][1]]);
      }
      const now = ring(p, sign, where);
      if (last) join(last, now, sign);
      last = now;
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(place), 3));
  g.setAttribute('normal', new BufferAttribute(new Float32Array(normal), 3));
  g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2));
  g.setAttribute('side', new BufferAttribute(new Float32Array(side), 4)); // share of the give it takes, belly, its slope, height of the tread here
  g.setIndex(index);
  g.userData.times = times;
  return g;
}

const SHAPE = `
attribute vec4 side, size, press, pull; varying vec2 treadAt; varying vec3 around; varying vec2 fast;
// size: radius, rim, length of the sidewall, its width between tread and rim. press: which way the ground pushes, and how far. pull: how far the tread is pulled to the side and along, turn, how fast
vec2 groundIn(vec2 way, float z, float top) { // how far the ground pushes this part of the tread in, and the belly that makes in the sidewall
  float down = -dot(way, press.xy), over = down > 0.05 ? top - (size.x - press.w + z * press.z) / down : -size.x;
  float e = min(0.5 * (over + sqrt(over * over + 0.0016)) - 0.0004, 0.8 * (side.w - size.y)), tall = side.w - size.y;
  float c0 = length(vec2(tall, size.w)), c = length(vec2(tall - e, size.w));
  return vec2(e, sqrt(0.375 * size.z * max(size.z - c, 0.0)) - sqrt(0.375 * size.z * max(size.z - c0, 0.0))); // the sidewall keeps its length, so it has to go outwards
}`;
const BEND = `
float turnC = cos(pull.z), turnS = sin(pull.z); mat2 turned = mat2(turnC, turnS, -turnS, turnC);
vec2 flatWay = turned * position.xy; float far = length(flatWay); vec2 way = flatWay / far, along = vec2(-way.y, way.x);
float top = side.x < 1.0 ? side.w : far;
vec2 give = groundIn(way, position.z, top), next = groundIn(normalize(way + along * 0.04), position.z, top);
vec3 objectNormal = vec3(turned * normal.xy, normal.z);
float up = dot(objectNormal.xy, way), kept = side.x < 1.0 ? 1.0 - give.x / (side.w - size.y) : 1.0;
vec3 bent = vec3(way * (up - side.z * give.y * objectNormal.z), objectNormal.z * kept);
bent.xy += along * ((next.x - give.x) * side.x * up - (next.y - give.y) * side.y * objectNormal.z) / (0.04 * far);
objectNormal = normalize(bent);
float near = pow(max(-dot(way, press.xy), 0.0), 7.0) * side.x;
#ifdef USE_TANGENT
vec3 objectTangent = vec3(tangent.xyz);
#endif`;
const PLACE = 'vec3 transformed = vec3(way * (far - give.x * side.x) + vec2(pull.y * near, 0.0), position.z + side.y * give.y + pull.x * near);\ntreadAt = uv; around = normalize(normalMatrix * mat3(instanceMatrix) * vec3(along, 0.0)); fast = vec2(pull.w, clamp((dot(transformed, press.xyz) + size.x - press.w) / size.x * 3.0, 0.0, 1.0) * (1.0 - smoothstep(0.1, 0.9, -dot(way, press.xy)) * (position.z > 0.0 ? 0.5 : 0.85)));'; // fast.y: dark at the ground, and at the top, in the arch
const LOOK = `
float side = abs(treadAt.x * 4.0 - 2.0) - 1.0, outer = treadAt.x > 0.5 ? 1.0 : -1.0;
vec4 wall = mix(vec4(0.502, 0.502, 0.502, 0.6), texture2D(wallMap, vec2(-outer * treadAt.y * wallTurns, side)), smoothstep(0.02, 0.08, side) * (1.0 - fast.x)); // see tyre-wall.js
vec4 tread = mix(texture2D(treadSharp, treadAt), texture2D(treadFlat, vec2(treadAt.x, 0.5)), fast.x);
diffuseColor.rgb *= wall.b * 2.0 * tread.b * tread.a * (0.45 + 0.55 * fast.y); // dark in the grooves, where the tyre meets the ground, and in the arch
if (!gl_FrontFacing) diffuseColor.rgb *= 0.15;`;
const GROOVES = `#include <normal_fragment_maps>
{ vec3 t = normalize(around - normal * dot(around, normal)), m = cross(normal, t) * (gl_FrontFacing ? 1.0 : -1.0); vec2 s = (tread.rg - 0.502 + outer * vec2(wall.r - 0.502, 0.502 - wall.g)) * 3.2;
#ifdef DIRTY
s *= 1.0 - 0.85 * grimeMud; // the grooves are full
#endif
 normal = normalize(normal - m * s.x - t * s.y); }`;

const PLAIN_WALL = new DataTexture(new Uint8Array([128, 128, 128, 153]), 1, 1);
PLAIN_WALL.needsUpdate = true;
/** kind: a tread of tread.js. env: reflection texture. grime: from grime.js, if mud and dust stick to it. Its userData.write(picture, times around the tyre) puts letters on the sidewall. */
export function tyreMaterial(kind, env, grime) {
  const m = new MeshStandardMaterial({ color: 0x26282d, roughness: 0.82, envMap: env, envMapIntensity: 0.4, side: DoubleSide }), { sharp, flat } = treadOf(kind), wallMap = { value: PLAIN_WALL }, wallTurns = { value: 1 };
  m.userData.write = (map, turns) => { wallMap.value = map; wallTurns.value = turns; };
  m.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, { treadSharp: { value: sharp }, treadFlat: { value: flat }, wallMap, wallTurns });
    shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>${SHAPE}`).replace('#include <beginnormal_vertex>', BEND).replace('#include <begin_vertex>', PLACE);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D treadSharp, treadFlat, wallMap; uniform float wallTurns; varying vec2 treadAt; varying vec3 around; varying vec2 fast;')
      .replace('#include <color_fragment>', LOOK).replace('#include <roughnessmap_fragment>', 'float roughnessFactor = side > 0.0 ? wall.a : 0.92;').replace('#include <normal_fragment_maps>', GROOVES);
    grime?.into(shader);
  };
  if (grime) m.defines = { ...m.defines, TREAD: '', DIRTY: '' };
  m.customProgramCacheKey = () => (grime ? 'tyre, dirty' : 'tyre');
  return m;
}

/** Tyres of one size, for one or both axles. on: numbers of the wheels. */
export function createTyres(kind, size, material, on) {
  const geometry = tyreGeometry(kind, size), { edge, long } = outline(kind, size), n = on.length, mesh = new InstancedMesh(geometry, material, n);
  const set = name => { const a = new InstancedBufferAttribute(new Float32Array(n * 4), 4); geometry.setAttribute(name, a); return a; };
  const sizes = set('size'), press = set('press'), pull = set('pull');
  for (let i = 0; i < n; i++) sizes.setXYZW(i, size.r, size.rim, long, edge.z - size.bead);
  mesh.frustumCulled = false; // it is wherever the car is
  mesh.receiveShadow = true;
  return {
    mesh, on, size, long, times: geometry.userData.times,
    /** Tyre k: matrix: where its hub is, flipped: on the left side of the car, so that its outer side looks out. way: the direction the ground pushes, seen from the hub. give: how far. pull: { side, fore } of the tread. turn: of the wheel. fast: 0 to 1. */
    set(k, matrix, flipped, way, give, aside, turn, fast) {
      const f = flipped ? -1 : 1;
      mesh.setMatrixAt(k, matrix);
      press.setXYZW(k, way.x * f, way.y, way.z * f, give);
      pull.setXYZW(k, aside.side * f, aside.fore * f, turn * f, fast);
    },
    done() { mesh.instanceMatrix.needsUpdate = press.needsUpdate = pull.needsUpdate = true; },
    dispose() { geometry.dispose(); mesh.dispose(); },
  };
}
