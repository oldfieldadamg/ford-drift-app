// Models for the Car Workshop's tests. They are made here, so that v4.8 (tools/golden-workshop.mjs) and the new Workshop read the same ones.
const ring = (n, r) => Array.from({ length: n }, (_, i) => [Math.cos(i / n * Math.PI * 2) * r, Math.sin(i / n * Math.PI * 2) * r]);

/** A box: { pos, idx }. */
export function box([x, y, z], [w, h, d]) {
  const pos = [0, 1, 2, 3, 4, 5, 6, 7].flatMap(i => [x + (i & 1 ? w : -w) / 2, y + (i & 2 ? h : -h) / 2, z + (i & 4 ? d : -d) / 2]);
  return { pos, idx: [0, 2, 1, 1, 2, 3, 4, 5, 6, 5, 7, 6, 0, 1, 4, 1, 5, 4, 2, 6, 3, 3, 6, 7, 0, 4, 2, 2, 4, 6, 1, 3, 5, 3, 7, 5] };
}
/** A wheel around the z axis. */
export function drum([x, y, z], r, width, n = 16) {
  const pos = [-1, 1].flatMap(s => ring(n, r).flatMap(([a, b]) => [x + a, y + b, z + s * width / 2])), idx = [];
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; idx.push(i, j, n + i, j, n + j, n + i); if (i > 1) idx.push(0, i, i - 1, n, n + i - 1, n + i); }
  return { pos, idx };
}
const WHEELS = [[1.4, 0.35, -0.8], [1.4, 0.35, 0.8], [-1.3, 0.35, -0.8], [-1.3, 0.35, 0.8]];
const names = ['Wheel_FL', 'Wheel_FR', 'tyre back left', 'Rim.004'];
/** The parts of a small car, front to +x, in metres. named: with wheels one can tell by their name. */
export const smallCar = (named = true) => [
  { name: 'Chassis', mat: 'Car_Paint_Red', color: [0.8, 0.1, 0.1], ...box([0, 0.6, 0], [4.4, 0.6, 1.7]) }, { name: 'Cabin', mat: 'WindowGlass', color: [0.2, 0.3, 0.4], ...box([-0.2, 1.1, 0], [2, 0.4, 1.4]) },
  { name: 'Lamps', mat: 'Headlight', color: [1, 1, 0.9], ...box([2.2, 0.6, 0], [0.1, 0.2, 1.4]) }, { name: 'Back', mat: 'brake light', color: [0.9, 0, 0], ...box([-2.2, 0.6, 0], [0.1, 0.2, 1.4]) },
  ...WHEELS.map((c, i) => ({ name: named ? names[i] : `part${i}`, mat: 'Rubber', color: [0.05, 0.05, 0.05], ...drum(c, 0.35, 0.25) })),
  ...WHEELS.map((c, i) => ({ name: `part${i + 4}`, mat: 'Alloy', color: [0.7, 0.7, 0.7], ...drum(c, 0.2, 0.27, 8) })),
];

/** parts as a .glb. Each part is a node; turn: another direction for the whole car, as a quaternion; scale: its units. */
export function toGlb(parts, { turn = [0, 0, 0, 1], scale = 1, change } = {}) {
  const mats = [...new Set(parts.map(p => p.mat))], views = [], accessors = [], data = [];
  let size = 0;
  const put = (array, type, componentType, count) => { const b = Buffer.from(array.buffer); views.push({ buffer: 0, byteOffset: size, byteLength: b.length }); data.push(b); size += b.length; return accessors.push({ bufferView: views.length - 1, type, componentType, count }) - 1; };
  const meshes = parts.map(p => ({ name: 'mesh', primitives: [{ material: mats.indexOf(p.mat), attributes: { POSITION: put(Float32Array.from(p.pos), 'VEC3', 5126, p.pos.length / 3), ...(p.nor && { NORMAL: put(Float32Array.from(p.nor), 'VEC3', 5126, p.nor.length / 3) }), ...(p.col && { COLOR_0: put(Float32Array.from(p.col), 'VEC3', 5126, p.col.length / 3) }) }, indices: put(Uint32Array.from(p.idx), 'SCALAR', 5125, p.idx.length) }] }));
  const json = {
    asset: { version: '2.0' }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ name: 'Car', rotation: turn, scale: [scale, scale, scale], children: parts.map((_, i) => i + 1) }, ...parts.map((p, i) => ({ name: p.name, mesh: i }))], meshes,
    materials: mats.map(m => ({ name: m, pbrMetallicRoughness: { baseColorFactor: [...parts.find(p => p.mat === m).color.map(v => v ** 2.2), 1], metallicFactor: 0 } })), buffers: [{ byteLength: size }], bufferViews: views, accessors,
  };
  change?.(json);
  const text = Buffer.from(JSON.stringify(json)), pad = Buffer.alloc((4 - text.length % 4) % 4, 32), head = (n, kind) => { const b = Buffer.alloc(8); b.writeUInt32LE(n, 0); b.writeUInt32LE(kind, 4); return b; }, file = Buffer.alloc(12);
  file.write('glTF');
  file.writeUInt32LE(2, 4);
  file.writeUInt32LE(12 + 16 + text.length + pad.length + size, 8);
  return Buffer.concat([file, head(text.length + pad.length, 0x4E4F534A), text, pad, head(size, 0x004E4942), ...data]);
}
export const toMtl = parts => [...new Map(parts.map(p => [p.mat, p])).values()].map(p => `newmtl ${p.mat}\nKd ${p.color.join(' ')}\n${/glass/i.test(p.mat) ? 'd 0.4\n' : ''}`).join('');
/** back: count the points of a face from the end of the list, as some programs do. */
export function toObj(parts, back = false) {
  let n = 0;
  const all = parts.reduce((s, p) => s + p.pos.length / 3, 0), rows = [];
  for (const p of parts) for (let i = 0; i < p.pos.length; i += 3) rows.push(`v ${p.pos[i]} ${p.pos[i + 1]} ${p.pos[i + 2]}`);
  for (const p of parts) {
    rows.push(`o ${p.name}`, `usemtl ${p.mat}`);
    for (let k = 0; k < p.idx.length; k += 3) rows.push(`f ${p.idx.slice(k, k + 3).map(i => (back ? `${i + n - all}` : `${i + n + 1}//`)).join(' ')}`);
    n += p.pos.length / 3;
  }
  return `# test\n${rows.join('\n')}\n`;
}
/** z points up, as in most CAD programs. text: as readable text instead of numbers. */
export function toStl(parts, text = false) {
  const corners = parts.flatMap(p => p.idx.map(i => [p.pos[i * 3], -p.pos[i * 3 + 2], p.pos[i * 3 + 1]]));
  if (text) return Buffer.from(`solid car\n${corners.map(c => `vertex ${c.join(' ')}`).join('\n')}\nendsolid`);
  const b = Buffer.alloc(84 + corners.length / 3 * 50);
  b.writeUInt32LE(corners.length / 3, 80);
  corners.forEach((c, i) => c.forEach((v, j) => b.writeFloatLE(v, 84 + Math.floor(i / 3) * 50 + 12 + (i % 3) * 12 + j * 4)));
  return b;
}

const S = Math.SQRT1_2;
/** { name: { files: { name: Buffer }, sets } }: what both Workshops read. sets: changes to the setup they guess. */
export const MODELS = () => ({
  glb: { files: { 'small.glb': toGlb(smallCar()) }, sets: [{}, { wheels: 'shape' }, { wheels: 'off' }, { fwd: '-x', length: 5.2 }, { up: '+x' }] },
  'glb, turned, centimetres, no names': { files: { 'plain.glb': toGlb(smallCar(false), { turn: [0, S, 0, S], scale: 100 }) }, sets: [{}, { wheels: 'names' }] },
  obj: { files: { 'car.obj': Buffer.from(toObj(smallCar())), 'car.mtl': Buffer.from(toMtl(smallCar())) }, sets: [{}] },
  'obj, counted back': { files: { 'back.obj': Buffer.from(toObj(smallCar(false), true)) }, sets: [{}] },
  stl: { files: { 'car.stl': toStl(smallCar()) }, sets: [{}] },
  'stl as text': { files: { 'text.stl': toStl(smallCar(), true) }, sets: [{}] },
});
export const CAR_FILES = ['Cartoon_Sports_Car', 'Ford_GT_2017', 'Ford_F-150_Raptor_R'];
