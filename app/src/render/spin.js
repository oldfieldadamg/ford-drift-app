// Wheels that turn too quickly to see their spokes. A camera mixes what passes a point while it is open: so a fast wheel is a smooth disc, in each ring the average of spokes and gaps. It is worked out once from the wheel's own shape and then pushed forward, out from between the spokes, as the wheel gets faster. docs/film-look.md
import { BufferAttribute, BufferGeometry, Color, Mesh, Vector3 } from 'three';
import { METAL, PLAIN } from './materials.js';

const RINGS = 12, ROUND = 32, FINE = 96, FROM = 28, TO = 75; // rings and corners of the disc; how finely a wheel is looked at, across; rad/s: from the first on a gap between two of five spokes blurs, at the second (about 55 mph) a spoke reaches the place of the next in 1/60 s
/** How far the disc is out, 0 to 1. turning: rad/s. */
export const blurOf = turning => { const t = Math.min(1, Math.max(0, (Math.abs(turning) - FROM) / (TO - FROM))); return t * t * (3 - 2 * t); };

/** Colours of a picture, coarsely: f(u, v) gives [r, g, b], linear. */
function coarse(map) {
  const side = 64, canvas = document.createElement('canvas'), c = new Color();
  canvas.width = canvas.height = side;
  const g = canvas.getContext('2d', { willReadFrequently: true });
  g.drawImage(map.image, 0, 0, side, side);
  const { data } = g.getImageData(0, 0, side, side);
  return (u, v) => { const x = Math.min(side - 1, Math.floor((u - Math.floor(u)) * side)), y = Math.min(side - 1, Math.floor((v - Math.floor(v)) * side)), i = ((map.flipY ? side - 1 - y : y) * side + x) * 4; return c.setRGB(data[i] / 255, data[i + 1] / 255, data[i + 2] / 255, 'srgb').toArray(); };
}

/** What stands furthest out at each place of a wheel, on a grid of FINE x FINE places over the rim. sources: [{ geometry, materials: [material for each group], matrix: to the hub }]. radius: of the rim. side: 1 or -1, which way is out along z. Returns { high: [height], tint: [r, g, b], shiny: [1 for metal], shade: [how little sky gets there, 0 to 255, see tools/car-shade.mjs] }; a height of -Infinity is a hole. */
export function look(sources, radius, side) {
  const many = FINE * FINE, high = new Float32Array(many).fill(-Infinity), tint = new Float32Array(many * 3), shiny = new Uint8Array(many), shade = new Float32Array(many);
  const a = new Vector3(), b = new Vector3(), c = new Vector3(), corners = [a, b, c], cell = 2 * radius / FINE;
  const first = (...v) => Math.max(0, Math.ceil((Math.min(...v) + radius) / cell - 0.5)), last = (...v) => Math.min(FINE - 1, Math.floor((Math.max(...v) + radius) / cell - 0.5));
  for (const { geometry, materials, matrix } of sources) {
    const at = geometry.getAttribute('position'), colour = geometry.getAttribute('color'), uv = geometry.getAttribute('uv'), shut = geometry.getAttribute('shut'), index = geometry.getIndex();
    const groups = geometry.groups.length ? geometry.groups : [{ start: 0, count: index ? index.count : at.count, materialIndex: 0 }];
    for (const { start, count, materialIndex } of groups) {
      const m = materials[materialIndex], picture = m.map?.image && uv ? coarse(m.map) : null, own = m.color || { r: 1, g: 1, b: 1 }, metal = m.metalness > 0.2 ? 1 : 0;
      for (let t = start; t < start + count; t += 3) {
        const [i, j, k] = [0, 1, 2].map(n => (index ? index.getX(t + n) : t + n));
        [i, j, k].forEach((n, q) => corners[q].fromBufferAttribute(at, n).applyMatrix4(matrix));
        const twice = (b.x - a.x) * (c.y - a.y) - (c.x - a.x) * (b.y - a.y);
        if (Math.abs(twice) < 1e-7) continue; // seen from its edge
        let tone;
        for (let q = first(a.y, b.y, c.y), qs = last(a.y, b.y, c.y); q <= qs; q++) for (let p = first(a.x, b.x, c.x), ps = last(a.x, b.x, c.x); p <= ps; p++) {
          const x = (p + 0.5) * cell - radius, y = (q + 0.5) * cell - radius, u = ((x - a.x) * (c.y - a.y) - (c.x - a.x) * (y - a.y)) / twice, v = ((b.x - a.x) * (y - a.y) - (x - a.x) * (b.y - a.y)) / twice;
          if (u < 0 || v < 0 || u + v > 1) continue;
          const z = (a.z + (b.z - a.z) * u + (c.z - a.z) * v) * side, to = q * FINE + p;
          if (z <= high[to]) continue;
          tone ||= picture ? picture(uv.getX(i), uv.getY(i)) : m.vertexColors && colour ? [colour.getX(i), colour.getY(i), colour.getZ(i)] : [1, 1, 1];
          high[to] = z; shiny[to] = metal; shade[to] = shut ? shut.getX(i) : 0;
          tint[to * 3] = tone[0] * own.r; tint[to * 3 + 1] = tone[1] * own.g; tint[to * 3 + 2] = tone[2] * own.b;
        }
      }
    }
  }
  return { high, tint, shiny, shade };
}

/** Whether a ring looks the same all the way round, like a lip: its places lie as high as those an eighth or so of a turn further on. */
const even = (on, high, radius) => on.every(i => high[i] > -Infinity) && [0.65, 1.07].every(turn => on.reduce((sum, i) => {
  const x = i % FINE + 0.5 - FINE / 2, y = Math.floor(i / FINE) + 0.5 - FINE / 2, c = Math.cos(turn), s = Math.sin(turn), other = high[Math.floor(x * s + y * c + FINE / 2) * FINE + Math.floor(x * c - y * s + FINE / 2)];
  return sum + Math.min(0.2 * radius, Math.abs(high[i] - other));
}, 0) < 0.04 * radius * on.length);

/** The disc of a fast wheel: { geometry, deep: how far it is pushed back to begin with, metal: how much of it shines, 0 to 1 }. The same arguments as look(). */
export function spinFace(sources, radius, side) {
  const { high, tint, shiny, shade } = look(sources, radius, side), rings = Array.from({ length: RINGS }, () => ({ top: -Infinity, sum: [0, 0, 0], dark: 0, on: [] }));
  let metal = 0, seen = 0;
  for (let i = 0; i < high.length; i++) {
    const ring = rings[Math.floor(Math.hypot(i % FINE + 0.5 - FINE / 2, Math.floor(i / FINE) + 0.5 - FINE / 2) * 2 / FINE * RINGS)];
    if (ring) { ring.on.push(i); ring.top = Math.max(ring.top, high[i]); }
  }
  for (const ring of rings) for (const i of ring.on) {
    const light = high[i] === -Infinity ? 0 : Math.exp(-(ring.top - high[i]) / (radius * 0.3)); // less light gets to what lies deeper
    for (let c = 0; c < 3; c++) ring.sum[c] += tint[i * 3 + c] * light / ring.on.length;
    ring.dark += (high[i] === -Infinity ? 255 : shade[i]) / ring.on.length;
    if (light > 0.5) { seen++; metal += shiny[i]; }
  }
  const tops = rings.map(r => r.top).filter(Number.isFinite);
  if (!tops.length) return null;
  const most = Math.max(...tops), least = Math.min(...tops);
  rings.forEach((r, i) => { if (!Number.isFinite(r.top)) r.top = rings.slice(0, i).reverse().find(o => Number.isFinite(o.top))?.top ?? least; });
  // corners: the middle, and the outer edge of each ring, with the average of its two neighbours
  const edge = [0, ...rings.map((_, i) => i + 1)].map(i => { const p = rings[Math.max(0, i - 1)], q = rings[Math.min(RINGS - 1, i)]; return { r: i / RINGS * radius * 0.995, z: Math.max(p.top, q.top) + radius * 0.012, sum: p.sum.map((v, c) => (v + q.sum[c]) / 2), dark: (p.dark + q.dark) / 2 }; });
  let last = RINGS; // a lip has nothing to blur, and keeps its own polish
  while (last > RINGS / 3 && even(rings[last - 1].on, high, radius)) last--;
  edge.length = last + 1;
  const position = [], normal = [], color = [], index = [], shut = [];
  edge.forEach(({ r, z, sum, dark }, i) => {
    const p = edge[Math.max(0, i - 1)], q = edge[Math.min(last, i + 1)], slope = Math.max(-1.5, Math.min(1.5, (q.z - p.z) / (q.r - p.r)));
    for (let k = 0; k < ROUND; k++) {
      const a = k / ROUND * 2 * Math.PI, x = Math.cos(a), y = Math.sin(a), n = Math.hypot(1, slope);
      position.push(x * r, y * r, z * side); normal.push(-slope * x / n, -slope * y / n, side / n); color.push(...sum); shut.push(dark);
      if (i) { const o = (i - 1) * ROUND, l = (k + 1) % ROUND; index.push(o + k, o + ROUND + k, o + ROUND + l); if (i > 1) index.push(o + k, o + ROUND + l, o + l); }
    }
  });
  const geometry = new BufferGeometry().setIndex(index);
  for (const [name, v] of Object.entries({ position, normal, color })) geometry.setAttribute(name, new BufferAttribute(new Float32Array(v), 3));
  geometry.setAttribute('shut', new BufferAttribute(new Float32Array(shut), 1));
  return { geometry, deep: Math.max(most - least, radius * 0.12) + radius * 0.1, metal: seen ? metal / seen : 0 };
}

/** The discs of one car. hubs: [{ group: what steers and leans with the wheel, side, radius, sources() }]. Their materials are the car's own, so no new shader is made on the road. */
export function createSpin(hubs, kinds) {
  const faces = hubs.map(() => undefined);
  let next = 0;
  return {
    get ready() { return next >= hubs.length; }, faces,
    /** Works out one more wheel. */
    make() {
      const { group, side, radius, sources } = hubs[next], made = spinFace(sources(), radius, side);
      if (made) {
        const mesh = new Mesh(made.geometry, kinds[made.metal > 0.5 ? METAL : PLAIN]);
        mesh.receiveShadow = true; mesh.visible = false; mesh.userData = { deep: made.deep * side };
        group.add(mesh);
        faces[next] = mesh;
      }
      next++;
    },
    /** turning: rad/s of wheel i. eye: [x, height, z] of the camera, if known: a disc that shows it its back is left out, so from right behind the car there is none to draw. */
    turn(i, turning, shown, eye) {
      const mesh = faces[i];
      if (!mesh) return;
      const m = hubs[i].group.matrixWorld.elements, faced = !eye || ((eye[0] - m[12]) * m[8] + (eye[1] - m[13]) * m[9] + (eye[2] - m[14]) * m[10]) * hubs[i].side > 0;
      const out = shown && faced ? blurOf(turning) : 0;
      mesh.visible = out > 0.01;
      mesh.position.z = (out - 1) * mesh.userData.deep;
    },
    dispose() { for (const m of faces) if (m) { m.removeFromParent(); m.geometry.dispose(); } },
  };
}
