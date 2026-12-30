// The judged zones on the road, as they are painted on pro drift courses: a hatched band along the edge for the outside zones, a short box where the car only touches, a small one at the cone of an inner clip, and a line across the road where judging starts and ends.
// The paint turns green, stripe by stripe, where the car has filled it. One draw call, lit like the road (world/surface.js).
import { BufferAttribute, BufferGeometry, Mesh } from 'three';
import { M } from '../physics/drift-line.js';
import { terrainAt } from '../physics/terrain.js';

const WHITE = [236, 236, 230], DONE = [40, 214, 92], PAINT = 8; // PAINT: its number in world/build/mesh.js
const ABOVE = 0.42, LINE = 0.24 * M, SLANT = 1, GAP = 0; // units; lines at the sides of a zone, how far its stripes lean, and how far they stay from those lines
const STRIPES = { long: [2.8 * M, 0.85 * M], short: [1.7 * M, 0.55 * M] }; // from one to the next, and how wide

/** material: surfaces.shape. */
export function createZonePaint(material) {
  const mesh = new Mesh(new BufferGeometry(), material);
  Object.assign(mesh, { receiveShadow: true, frustumCulled: false, matrixAutoUpdate: false, visible: false, renderOrder: 2.3 }); // after the land and the rubber that lies on a road, world/speedway-art.js
  let layout, land, turned = -1, spots = []; // spots: for every four corners [zone's number or -1, the stretch of its points they colour with, from and to]
  return {
    mesh,
    /** judged: state.judged, or nothing. ground: track.land. */
    update(judged, T, ground) {
      mesh.visible = !!judged;
      if (!judged) return;
      if (layout !== judged.layout || land !== ground) { layout = judged.layout; land = ground; turned = -1; mesh.geometry.dispose(); mesh.geometry = paint(T, layout, land, spots = []); }
      if (turned === judged.turned) return;
      turned = judged.turned;
      const { array } = mesh.geometry.attributes.tint;
      spots.forEach(([zone, from, to], k) => {
        if (zone < 0) return;
        const fill = judged.fill[zone];
        let got = 0;
        for (let i = from; i <= to; i++) got = Math.max(got, fill[Math.min(fill.length - 1, i)]);
        const green = got > 0.02 ? 0.35 + 0.65 * got : 0;
        for (let v = k * 16; v < k * 16 + 16; v += 4) for (let j = 0; j < 3; j++) array[v + j] = WHITE[j] + (DONE[j] - WHITE[j]) * green;
      });
      mesh.geometry.attributes.tint.needsUpdate = true;
    },
    dispose() { mesh.geometry.dispose(); },
  };
}

function paint(T, { line: L, zones, runs }, land, spots) {
  const position = [], n = T.pts.length;
  // a place: q point of the track (with a fraction), d units inside the edge of that side
  const place = (q, side, d) => {
    const k = Math.floor(q), f = q - k, a = L.id(k), b = L.id(k + 1), at = i => { const off = side > 0 ? L.edges.hi[i] - d : L.edges.lo[i] + d; return [T.pts[i][0] + T.nrm[i][0] * off, T.pts[i][1] + T.nrm[i][1] * off]; }, p = at(a), r = at(b), x = p[0] + (r[0] - p[0]) * f, y = p[1] + (r[1] - p[1]) * f, h = terrainAt(T, x, y, a).h;
    return [x, (land?.under(x, y, h, 6, 6) ?? h) + ABOVE, y];
  };
  const four = (a, b, c, d, spot) => { position.push(...a, ...b, ...c, ...d); spots.push(spot); };
  /** A strip along the road, from q to p, between d and e units from the edge. */
  const along = (q, p, side, d, e, z) => { const steps = Math.max(1, Math.round((p - q) * L.spc / 14)); for (let k = 0; k < steps; k++) { const a = q + (p - q) * k / steps, b = q + (p - q) * (k + 1) / steps; four(place(a, side, d), place(b, side, d), place(b, side, e), place(a, side, e), [z.k, Math.floor(a - z.a), Math.ceil(b - z.a)]); } };
  /** A stripe from the edge inwards; lean: how far it moves along the road on its way. */
  const stripe = (q, wide, lean, side, from, to, z) => { const parts = Math.max(1, Math.round((to - from) / 11)), w = wide / L.spc, s = lean / L.spc, at = Math.round(q + s / 2 - z.a); for (let k = 0; k < parts; k++) { const f = k / parts, g = (k + 1) / parts, a = from + (to - from) * f, b = from + (to - from) * g; four(place(q + s * f, side, a), place(q + s * f + w, side, a), place(q + s * g + w, side, b), place(q + s * g, side, b), [z.k, at, at]); } };
  for (const z of zones) {
    const { a, b, side, depth } = z, [pitch, wide] = STRIPES[z.kind === 'o' ? 'long' : 'short'], thin = LINE / L.spc;
    along(a, b, side, depth - LINE, depth, z);
    along(a, b, side, 0, LINE, z);
    for (const q of [a, b - thin]) stripe(q, LINE, 0, side, LINE, depth - LINE, z);
    const lean = depth * SLANT, room = (b - a) * L.spc - 2 * LINE - 2 * GAP - lean - wide, count = Math.max(1, Math.round(room / pitch) + 1), gap = count > 1 ? room / (count - 1) : 0;
    if (room > 0) for (let k = 0; k < count; k++) stripe(a + (LINE + GAP + k * gap) / L.spc, wide, lean, side, LINE + GAP, depth - LINE - GAP, z);
  }
  // across the road: dashes where judging starts and ends
  for (const r of runs) for (const q of [r.a, r.b]) {
    const i = L.id(q), wide = L.edges.hi[i] - L.edges.lo[i], dash = M;
    if (T.open && (q < 1 || q > n - 2)) continue;
    for (let d = 0.3 * M; d + dash < wide; d += 2 * dash) { const parts = [0, 1].map(k => d + dash * k), w = 0.3 * M / L.spc; four(place(q, 1, parts[0]), place(q + w, 1, parts[0]), place(q + w, 1, parts[1]), place(q, 1, parts[1]), [-1]); }
  }
  const count = spots.length * 4, normal = new Int8Array(count * 4), tint = new Uint8Array(count * 4), index = new Uint32Array(spots.length * 6);
  for (let v = 0; v < count; v++) { normal[v * 4 + 1] = 127; tint.set([...WHITE, PAINT], v * 4); }
  for (let k = 0; k < spots.length; k++) index.set([0, 1, 2, 0, 2, 3].map(j => k * 4 + j), k * 6);
  return new BufferGeometry().setAttribute('position', new BufferAttribute(Float32Array.from(position), 3)).setAttribute('normal', new BufferAttribute(normal, 4, true)).setAttribute('phase', new BufferAttribute(new Uint8Array(count), 1)).setAttribute('tint', new BufferAttribute(tint, 4)).setIndex(new BufferAttribute(index, 1));
}
