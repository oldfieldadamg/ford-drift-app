// What the scripts for cars whose files have pictures share (tools/gtd.mjs, tools/mach1.mjs): reading them, the colours their pictures give, and views of their small things as one picture for the game.
import http from 'node:http';
import fs from 'node:fs';
import { readGlb, shellsOf } from './glb-full.mjs';
import { smoothGlass } from '../app/src/core/smooth-glass.js';
import { GLASS, PAINT, PICTURE, PLAIN, assemble, box, chunky, clothed, moved, only, pixels, roundTyre, seenOnly, thin } from './detailed-car.mjs';
import { writeCabin, writeCar } from './write-car.mjs';

const srgb = v => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055), light = v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);

/** The pieces of a file in metres, x forward, y up, z to the right. In these files x is to the left, y up and z forward, and 1 is 100 m. name(material): a short name for it. */
export function readCar(path, name, scale = 100) {
  const file = readGlb(path), turn = k => (x, y, z) => [z * k, y * k, -x * k];
  return { ...file, pieces: file.pieces.map(p => ({ ...moved(p, turn(scale), turn(1)), idx: p.idx, look: file.materials.find(m => m.name === p.material), kind: name(p.material) })) };
}

/** The colour of each triangle of a piece, on the screen from 0 to 1: what its picture shows in its middle, times the colour of its material. */
export function colours(page, file) {
  const known = new Map(), picture = i => { if (!known.has(i)) known.set(i, pixels(page, file.picture(i))); return known.get(i); };
  return async piece => {
    const { baseColorTexture: t, baseColorFactor: f = [1, 1, 1, 1] } = piece.look.pbrMetallicRoughness || {}, map = t && await picture(t.index), n = piece.idx.length / 3, out = new Float32Array(n * 3);
    for (let k = 0; k < n; k++) {
      let c = [1, 1, 1];
      if (map) {
        const uv = piece.uv[t.texCoord || 0], [u, v] = [0, 1].map(a => { const m = (uv[piece.idx[k * 3] * 2 + a] + uv[piece.idx[k * 3 + 1] * 2 + a] + uv[piece.idx[k * 3 + 2] * 2 + a]) / 3; return m - Math.floor(m); });
        const at = (Math.min(map.height - 1, Math.floor(v * map.height)) * map.width + Math.min(map.width - 1, Math.floor(u * map.width))) * 4;
        c = [0, 1, 2].map(j => light(map.data[at + j] / 255));
      }
      c.forEach((v, j) => { out[k * 3 + j] = srgb(v * f[j]); });
    }
    return out;
  };
}

/** A piece cut up by look. rule({ b: the box of the loose part it is in, count: its triangles, c: the triangle's middle, n: where it faces, col: its colour, light: how light that is, flat: whether all of it has the same place in its picture }) returns a look for each triangle, or nothing to leave it out. */
export function sorted(piece, col, rule) {
  const shell = shellsOf(piece), place = piece.uv[0], lists = new Map(), out = new Map(), { pos, nor, idx } = piece;
  shell.forEach((r, t) => { if (!lists.has(r)) lists.set(r, []); lists.get(r).push(t); });
  for (const tris of lists.values()) {
    const b = box(pos, tris.flatMap(t => [idx[t * 3], idx[t * 3 + 1], idx[t * 3 + 2]]));
    for (const t of tris) {
      const v = [0, 1, 2].map(j => idx[t * 3 + j]), mean = a => [0, 1, 2].map(j => (a[v[0] * 3 + j] + a[v[1] * 3 + j] + a[v[2] * 3 + j]) / 3), own = [col[t * 3], col[t * 3 + 1], col[t * 3 + 2]];
      const look = rule({ b, count: tris.length, c: mean(pos), n: mean(nor), col: own, flat: !place || [0, 1].every(a => { const at = v.map(i => place[i * 2 + a]); return Math.max(...at) - Math.min(...at) < 0.004; }), light: own[0] * 0.3 + own[1] * 0.6 + own[2] * 0.1 });
      if (!look) continue;
      const key = JSON.stringify(look);
      if (!out.has(key)) out.set(key, { look, idx: [] });
      out.get(key).idx.push(...v);
    }
  }
  return [...out.values()].map(({ look, idx: list }) => only({ node: piece.kind, uv: piece.uv[0] || new Float32Array(pos.length / 3 * 2), pos, nor, ...look }, list));
}

/** A colour rounded, so that neighbours with nearly the same one stay one piece. */
export const about = (c, step = 0.05) => c.map(v => +(Math.round(v / step) * step).toFixed(3));

/** Runs in the browser. For letters and emblems that a file only has in its relief: what the flat ground around them does not reach is theirs. relief: the picture. own and ground: their colours; without a ground it is left out. */
function carved(relief, own, ground) {
  const N = 1024, c = new OffscreenCanvas(N, N), g = c.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingQuality = 'high'; g.drawImage(relief, 0, 0, N, N);
  const d = g.getImageData(0, 0, N, N), a = d.data, flat = i => Math.abs(a[i * 4] - 128) < 14 && Math.abs(a[i * 4 + 1] - 128) < 14, out = new Uint8Array(N * N), list = [];
  for (let k = 0; k < N; k++) for (const i of [k, (N - 1) * N + k, k * N, k * N + N - 1]) if (!out[i] && flat(i)) { out[i] = 1; list.push(i); }
  while (list.length) { const i = list.pop(), x = i % N; for (const j of [x ? i - 1 : -1, x < N - 1 ? i + 1 : -1, i - N, i + N]) if (j >= 0 && j < N * N && !out[j] && flat(j)) { out[j] = 1; list.push(j); } }
  for (let i = 0; i < N * N; i++) { const [r, q, b] = out[i] && ground || own; a[i * 4] = r; a[i * 4 + 1] = q; a[i * 4 + 2] = b; a[i * 4 + 3] = out[i] && !ground ? 0 : 255; }
  g.putImageData(d, 0, 0);
  return c;
}

/**
 * Pictures of the file's small things (grilles, badges, lamps, plates), looked at straight on, with their reliefs lit from above: the game's cars have one picture and no reliefs. Everything into one .webp.
 * views: { [name]: { from: 'front', 'back', 'top', 'left' or 'right', low, high: what it shows, in metres of readCar(), at: [x, y, width, height] in the picture, kinds: the materials it shows } }.
 * weaves: places for carbon fibre, 64 threads wide.
 * mesh: materials (short names) whose holes the file only has in its relief: they get a honeycomb of two holes a repeat.
 * carve: { [material]: colour, 0 to 255 }: see carved().
 * sheets: { [name]: { at, material: its short name, times: brighter by this } }: a picture of the file as it is, with its relief, for surfaces that keep their own places in it.
 */
export async function pictures(page, path, { size: [W, H], views = {}, sheets = {}, weaves = [], mesh = /^$/, carve = {}, kindOf, scale = 100, quality = 0.86 }) {
  const root = new URL('..', import.meta.url).pathname, server = http.createServer((q, s) => {
    if (q.url === '/') { s.setHeader('content-type', 'text/html'); s.end('<script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js"}}</script>'); return; }
    if (q.url === '/car.glb') { s.end(fs.readFileSync(path)); return; }
    s.setHeader('content-type', 'text/javascript');
    s.end(fs.readFileSync(root + q.url));
  }).listen(0);
  await page.goto(`http://localhost:${server.address().port}/`);
  const kinds = Object.fromEntries(Object.entries(views).map(([k, v]) => [k, v.kinds.source])), names = readGlb(path).materials.map(m => [m.name, kindOf(m.name)]);
  const out = await page.evaluate(async ({ W, H, views, sheets, weaves, mesh, carve, carving, kinds, names, scale, quality }) => {
    const T = await import('three'), { GLTFLoader } = await import('/node_modules/three/examples/jsm/loaders/GLTFLoader.js'), kind = new Map(names), OVER = 2;
    const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }), { scene } = await new GLTFLoader().loadAsync('/car.glb'), world = new T.Scene(), all = new OffscreenCanvas(W, H), draw = all.getContext('2d'), known = new Map();
    const comb = new T.CanvasTexture((() => {
      const N = 256, c = new OffscreenCanvas(N, N), g = c.getContext('2d');
      g.fillStyle = '#3c3c3e'; g.fillRect(0, 0, N, N); g.fillStyle = '#050506';
      for (const [x, y] of [[0.5, 0.5], [0, 0], [1, 0], [0, 1], [1, 1]]) { g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; g.lineTo((x + Math.cos(a) * 0.29) * N, (y + Math.sin(a) * 0.46) * N); } g.fill(); }
      return c;
    })());
    Object.assign(comb, { wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, colorSpace: T.SRGBColorSpace, anisotropy: 8 });
    const plain = old => { // no mirroring, nothing shiny: colour and relief
      const own = carve[kind.get(old.name)];
      if (own && !known.has(old)) known.set(old, new T.MeshLambertMaterial({ map: Object.assign(new T.CanvasTexture((0, eval)(`(${carving})`)(old.normalMap.image, own)), { flipY: false, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, colorSpace: T.SRGBColorSpace }), normalMap: old.normalMap, normalScale: old.normalScale, alphaTest: 0.5, side: T.DoubleSide }));
      if (!known.has(old)) known.set(old, new T.MeshLambertMaterial({ map: new RegExp(mesh).test(kind.get(old.name)) ? comb : old.map, color: old.color, normalMap: old.normalMap, normalScale: old.normalScale, alphaTest: old.transparent ? 0.4 : 0, side: T.DoubleSide }));
      return known.get(old);
    };
    const lights = [new T.AmbientLight(0xffffff, Math.PI * 0.42), new T.DirectionalLight(0xffffff, Math.PI * 0.82)];
    r.toneMapping = T.NoToneMapping;
    scene.scale.multiplyScalar(scale);
    world.add(scene, ...lights);
    world.updateMatrixWorld(true);
    const things = [];
    scene.traverse(o => { if (o.isMesh) things.push([o, kind.get(o.material.name)]); });
    for (const [o] of things) o.material = plain(o.material);
    const blurred = (canvas, [x, y, w, h]) => { // the edges of cut-out things keep their colour outwards, or small copies of the picture would get dark rims
      const c = new OffscreenCanvas(w, h), g = c.getContext('2d', { willReadFrequently: true });
      g.imageSmoothingQuality = 'high';
      g.drawImage(canvas, 0, 0, w, h);
      const d = g.getImageData(0, 0, w, h), a = d.data;
      for (let pass = 0; pass < 6; pass++) { const b = a.slice(); for (let i = 0; i < a.length; i += 4) { if (b[i + 3] > 0) continue; let n = 0; const s = [0, 0, 0]; for (const k of [-4, 4, -w * 4, w * 4]) if (b[i + k + 3] > 0) { n++; for (let j = 0; j < 3; j++) s[j] += b[i + k + j]; } if (n) { for (let j = 0; j < 3; j++) a[i + j] = s[j] / n; a[i + 3] = 1; } } }
      draw.putImageData(d, x, y);
    };
    for (const [name, { from, low, high, at, light = 1 }] of Object.entries(views)) {
      lights.forEach((l, i) => { l.intensity = Math.PI * [0.42, 0.82][i] * light; });
      const [, , w, h] = at, re = new RegExp(kinds[name]), mid = low.map((v, i) => (v + high[i]) / 2);
      for (const [o, k] of things) o.visible = re.test(k);
      // in the file's own directions: x to the left, z forward
      const way = { front: [0, 0, 1], back: [0, 0, -1], top: [0, 1, 0], left: [1, 0, 0], right: [-1, 0, 0] }[from], file = [-mid[2], mid[1], mid[0]], size = [high[2] - low[2], high[1] - low[1], high[0] - low[0]];
      const [wide, tall, deep] = from === 'top' ? [size[0], size[2], size[1]] : from === 'front' || from === 'back' ? size : [size[2], size[1], size[0]];
      const c = new T.OrthographicCamera(-wide / 2, wide / 2, tall / 2, -tall / 2, 0, deep);
      c.position.set(...file.map((v, i) => v + way[i] * deep / 2));
      if (from === 'top') c.up.set(0, 0, 1);
      c.lookAt(...file);
      const up = c.up.clone();
      lights[1].position.copy(c.position).add(new T.Vector3(...way)).add(up.multiplyScalar(0.9)); lights[1].target.position.copy(c.position); world.add(lights[1].target);
      r.setSize(w * OVER, h * OVER); r.setClearColor(0, 0);
      r.render(world, c);
      blurred(r.domElement, at);
    }
    for (const { at, material, times = 1 } of Object.values(sheets)) {
      const [, , w, h] = at, old = [...known.keys()].find(m => kind.get(m.name) === material), flat = new T.Scene(), g = new T.PlaneGeometry(2, 2), uv = g.getAttribute('uv');
      for (let i = 0; i < 4; i++) uv.setY(i, 1 - uv.getY(i));
      const sun = new T.DirectionalLight(0xffffff, Math.PI * 0.82), m = plain(old).clone(), c = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2);
      sun.position.set(0, -0.9, 1); // the pictures lie upside down
      m.color.multiplyScalar(times);
      m.normalScale = m.normalScale.clone().multiply(new T.Vector2(1, -1));
      flat.add(new T.Mesh(g, m), new T.AmbientLight(0xffffff, Math.PI * 0.42), sun);
      c.position.z = 1;
      r.setSize(w * OVER, h * OVER); r.setClearColor(0, 0);
      r.render(flat, c);
      blurred(r.domElement, at);
    }
    draw.fillStyle = '#fff'; draw.fillRect(0, 0, 6, 6); // for lacquer without a pattern, whose points have no place in the picture
    for (const [x, y, w, h] of weaves) { // twill: each thread goes over two and under two, one further in every row
      const N = 64, cell = w / N;
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        const along = (i + j) % 4 < 2, step = (along ? i + j : j + i) % 2, g = along ? draw.createLinearGradient(0, y + j * cell, 0, y + (j + 1) * cell) : draw.createLinearGradient(x + i * cell, 0, x + (i + 1) * cell, 0), top = along ? 255 : 96;
        for (const [at, k] of [[0, 0.55], [0.3, 1], [0.7, 1], [1, 0.55]]) { const v = Math.round(top * k * (step ? 0.94 : 1)); g.addColorStop(at, `rgb(${v},${v},${v})`); }
        draw.fillStyle = g; draw.fillRect(x + i * cell, y + j * cell, cell + 1, cell + 1);
      }
    }
    const blob = await all.convertToBlob({ type: 'image/webp', quality }), bytes = new Uint8Array(await blob.arrayBuffer());
    let s = '';
    for (let k = 0; k < bytes.length; k += 32768) s += String.fromCharCode(...bytes.subarray(k, k + 32768));
    return btoa(s);
  }, { W, H, views, sheets, weaves, mesh: mesh.source, carve, carving: carved.toString(), kinds, names, scale, quality });
  server.close();
  return Buffer.from(out, 'base64');
}

/** A bit that shows one of the views: where each of its points is in the picture. */
export function onView(bit, name, { size: [W, H], views }) {
  const { from, low, high, at: [x, y, w, h] } = views[name], uv = new Float32Array(bit.pos.length / 3 * 2), share = (v, k, back) => { const s = (v - low[k]) / (high[k] - low[k]); return back ? 1 - s : s; };
  for (let i = 0; i < uv.length / 2; i++) {
    const [px, py, pz] = [bit.pos[i * 3], bit.pos[i * 3 + 1], bit.pos[i * 3 + 2]];
    const u = from === 'front' || from === 'top' ? share(pz, 2, true) : from === 'back' ? share(pz, 2) : share(px, 0, from === 'left'), v = from === 'top' ? share(px, 0, true) : share(py, 1, true);
    uv[i * 2] = (x + Math.min(1, Math.max(0, u)) * w) / W; uv[i * 2 + 1] = (y + Math.min(1, Math.max(0, v)) * h) / H;
  }
  return { ...bit, uv, shown: name };
}

/** A bit with a repeated pattern, cut where the pattern's place in the picture ends. repeats: how many of the bit's own repeats fit into it. */
export function onPattern(bit, [x, y, w, h], repeats, { size: [W, H] }) {
  const pos = [], nor = [], uv = [], idx = [];
  const side = (shape, a, edge, way) => { const out = [], over = q => (q[a] - edge) * way >= 0; shape.forEach((q, i) => { const next = shape[(i + 1) % shape.length]; if (over(q)) out.push(q); if (over(q) !== over(next)) { const t = (edge - q[a]) / (next[a] - q[a]); out.push(q.map((v, j) => v + (next[j] - v) * t)); } }); return out; };
  for (let k = 0; k < bit.idx.length; k += 3) {
    let list = [[0, 1, 2].map(j => { const i = bit.idx[k + j]; return [bit.uv[i * 2] / repeats, bit.uv[i * 2 + 1] / repeats, ...bit.pos.subarray(i * 3, i * 3 + 3), ...bit.nor.subarray(i * 3, i * 3 + 3)]; })];
    for (const a of [0, 1]) list = list.flatMap(shape => {
      const from = Math.floor(Math.min(...shape.map(q => q[a])) + 1e-6), to = Math.max(from + 1, Math.ceil(Math.max(...shape.map(q => q[a])) - 1e-6)), rows = [];
      for (let r = from; r < to; r++) { const c = to - from === 1 ? shape : side(side(shape, a, r, 1), a, r + 1, -1); if (c.length > 2) rows.push(c); }
      return rows;
    });
    for (const shape of list) {
      const start = pos.length / 3, base = [0, 1].map(a => Math.floor(Math.min(...shape.map(q => q[a])) + 1e-6)), inset = 0.5 / w;
      for (const q of shape) { const [u, v] = [0, 1].map(a => Math.min(1 - inset, Math.max(inset, q[a] - base[a]))); uv.push((x + u * w) / W, (y + v * h) / H); pos.push(...q.slice(2, 5)); nor.push(...q.slice(5)); }
      for (let i = 2; i < shape.length; i++) idx.push(start, start + i - 1, start + i);
    }
  }
  return { ...bit, pos: Float32Array.from(pos), nor: Float32Array.from(nor), uv: Float32Array.from(uv), idx: Uint32Array.from(idx) };
}

const first = (list, name) => list.find(([re]) => re.test(name))?.[1];
const looking = v => { // from all around the car, and into it through its windows
  for (const [up, n, far] of [[-10, 12, 7], [6, 16, 6], [22, 16, 6], [45, 10, 6], [78, 4, 6]]) for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, u = up * Math.PI / 180; v.sees([far * Math.cos(u) * Math.cos(a), 0.5 + far * Math.sin(u), far * Math.cos(u) * Math.sin(a)], [0, 0.55, 0], 48, 1500); }
  for (const s of [-1, 1]) for (const [x, y] of [[0.5, 1.25], [-0.2, 1.25], [-0.8, 1.3]]) v.sees([x, y, s * 1.7], [-0.1, 0.7, 0], 60, 1100);
  for (const [x, y] of [[1.9, 1.5], [-2.4, 1.6]]) for (const z of [-0.5, 0.5]) v.sees([x, y, z], [-0.1, 0.7, 0], 60, 1100);
};

/** A flat dark piece behind something open: y and z from low to high, at x. */
export const plug = (x, [y0, z0], [y1, z1]) => ({ node: 'plug', mat: PLAIN, col: [0.02, 0.02, 0.02], inner: true, pos: Float32Array.of(x, y0, z0, x, y0, z1, x, y1, z1, x, y1, z0), nor: Float32Array.from({ length: 12 }, (_, i) => (i % 3 ? 0 : -1)), uv: new Float32Array(8), idx: Uint32Array.of(0, 1, 2, 0, 2, 3) });

/**
 * The whole car. looks: { [kind]: rule for sorted() }, a look may say inner: true (seen only through the windows). wheel: { rim: rule, share: how far the rim reaches }. brake, badge: rules. keep: [[name, share of its triangles]]. hinges: { [panel]: [two points on the axis, angle] }.
 * file: as from readCar(), if the car has a reader of its own (tools/bronco-read.mjs; pieces say with `on` what moves with a wheel). fixed: units in a metre, if the file already lies right.
 * The car keeps the size and the wheels it already has in app/data/cars/<id>.json, so that it drives as before; the file is laid on them.
 */
export async function makeCar(page, { id, path, kindOf, picture, looks, wheel, brake, badge = brake, axle = brake, keep, hinges, error = 0.0012, fixed, file = readCar(path, kindOf), tell }) {
  const settings = JSON.parse(fs.readFileSync(new URL(`../app/data/cars/${id}.json`, import.meta.url), 'utf8')), { dims, mesh: { wheels } } = settings, colour = colours(page, file);
  const turning = p => p.on || /Wheel1A/.test(p.material) || /Callipers/.test(p.material), of = wheels.map(() => ({ all: [], cal: [] }));
  for (const p of file.pieces.filter(p => turning(p) && p.on !== 'axle')) { const { mid } = box(p.pos), i = wheels.findIndex(w => w.x > 0 === mid[0] > 0 && w.z > 0 === mid[2] > 0); of[i][/Callipers/.test(p.material) || /^cal/.test(p.on) ? 'cal' : 'all'].push(p); }
  const tyreBox = o => box(Float32Array.from(o.all.flatMap(p => Array.from(p.pos)))), hubs = of.map(tyreBox), front = wheels.findIndex(w => w.x > 0), back = wheels.findIndex(w => w.x < 0);
  if (fixed) hubs.forEach((h, i) => { h.mid[2] = wheels[i].z / fixed; }); // the driving counts with its own middle across
  const K = fixed ?? (wheels[front].x - wheels[back].x) / (hubs[front].mid[0] - hubs[back].mid[0]), M = fixed ? 0 : hubs[front].mid[0] - wheels[front].x / K, D = fixed ? 0 : hubs[front].mid[1] - wheels[front].y / K, place = (x, y, z) => [(x - M) * K, (y - D) * K, z * K];
  wheels.forEach((w, i) => { const at = place(...hubs[i].mid); if (Math.max(Math.abs(at[0] - w.x), Math.abs(at[1] - w.y), Math.abs(at[2] - w.z)) > 0.06) console.log(`wheel ${i} moves: ${at.map(v => v.toFixed(2))}, was ${[w.x, w.y, w.z].map(v => v.toFixed(2))}`); });

  const bits = [];
  for (const p of file.pieces.filter(p => !turning(p))) {
    const rule = looks[p.kind];
    if (!rule) throw new Error(`no look for ${p.kind}`);
    bits.push(...sorted(p, await colour(p), rule));
  }
  const count = list => list.reduce((n, b) => n + b.idx.length / 3, 0), say = (name, list) => { if (!tell) return; const by = {}; for (const b of list) { const k = `${b.node}${b.inner ? ' inside' : ''}`; by[k] = (by[k] || 0) + b.idx.length / 3; } console.log(`${name}: ${Object.entries(by).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(', ')}`); };
  say('file', bits);
  const outer = seenOnly(bits, looking, { always: b => b.mat === PAINT }).map(b => (b.inner ? chunky(b, 0.05) : b)).filter(Boolean).map(b => (b.inner ? thin(b, 0.14, { error: 0.012 }) : thin(b, first(keep, b.node) ?? 1, { error, hold: b.mat === PAINT || !!b.shown }))).map(b => (b.woven ? onPattern({ ...b, shown: 'weave' }, picture.weaves[0], b.woven, picture) : picture?.sheets?.[b.shown] ? onPattern(b, picture.sheets[b.shown].at, 1, picture) : b.shown && picture ? onView(b, b.shown, picture) : b));
  say('body', outer);

  const parts = [], { part: body, panels } = assemble('body', outer, place, [0, 7, 0]);
  parts.push(smoothGlass(body));
  for (const [i, w] of wheels.entries()) {
    const hub = hubs[i].mid, r = (hubs[i].high[1] - hubs[i].low[1]) / 2, far = p => { let low = 9, high = 0; for (let k = 0; k < p.pos.length; k += 3) { const d = Math.hypot(p.pos[k] - hub[0], p.pos[k + 1] - hub[1]); low = Math.min(low, d); high = Math.max(high, d); } return [low / r, high / r]; };
    const isTyre = p => { const [low, high] = far(p); return high > 0.86 || low > wheel.share * 0.99; }, rim = [];
    for (const p of of[i].all.filter(p => !isTyre(p))) rim.push(...sorted(p, await colour(p), wheel.rim));
    const tyre = roundTyre({ pos: Float32Array.from(of[i].all.filter(isTyre).flatMap(p => Array.from(p.pos))) }, wheel.share);
    say(`wheel ${i}`, rim);
    parts.push(assemble(`wheel${i}`, [...joinedBits(rim).map(b => thin(b, 0.6, { error: wheel.error ?? 0.0008 })), tyre], place, place(...hub)).part);
  }
  for (const [i] of wheels.entries()) {
    const cal = [];
    for (const p of of[i].cal) cal.push(...sorted(p, await colour(p), /Badge/.test(p.material) ? badge : brake));
    parts.push(assemble(`cal${i}`, joinedBits(cal).map(b => thin(b, 0.6, { error: 0.001 })), place, place(...hubs[i].mid)).part);
  }
  const beam = file.pieces.filter(p => p.on === 'axle');
  if (beam.length) { const own = []; for (const p of beam) own.push(...sorted(p, await colour(p), axle)); parts.push(assemble('axle', joinedBits(own).map(b => thin(b, 0.6, { error: 0.001 })), place, [0, 0, 0]).part); }
  const list = Object.entries(panels).map(([name, [from, to]]) => ({ name, from, to, hinge: hinges[name][0].map(p => place(...p).map(v => +v.toFixed(3))), open: hinges[name][1] }));
  console.log(`1 m is ${K.toFixed(3)} units, the middle at ${M.toFixed(4)}, the ground at ${D.toFixed(4)}`, list.map(p => `${p.name} ${p.to - p.from}`).join(', '), parts.map(p => `${p.name} ${p.idx.length / 3}`).join(', '), count(outer));
  writeCar(id, { dims, wheels, parts, panels: list, picture: picture && await pictures(page, path, picture), lined: true });
  return { file, colour, bits, place, turning, plain: looks };
}

/**
 * The inside at full detail, for app/data/cabins/<id>.*: only what the driver's head can see, 6 inches up or down.
 * looks: { [kind]: rule }, as in makeCar(); the rest, and what it calls outside, looks as from there. A look may have shown: a name in sheets, where the triangle keeps its own place in the file's picture, or in flat; part: steer, mirror_rear, mirror_l or mirror_r.
 * sheets: { [name]: { at, of: the material (short name) whose picture and relief these are, carve: [colour, ground], see carved(), dim: [u0, v0, u1, v1, share]: a darker corner } }; flat: { [name]: { at, low, high (y and z of the face; without them all of it), draw(ctx, w, h) } }. gauges: { x: [bottom, top], y: [], z: [] } of the glass for the working ones. axis: what the wheel turns around. more: bits of our own.
 */
export async function makeCabin(page, { file, colour, bits, place, turning, plain }, { id, eye, looks, sheets, flat = {}, size, gauges, hub, axis, anchor, more = [], tell }) {
  const inside = [], heads = [-0.152, -0.076, 0, 0.076, 0.152].map(up => [eye[0], eye[1] + up, eye[2]]);
  for (const p of file.pieces.filter(p => !turning(p) && looks[p.kind])) inside.push(...sorted(p, await colour(p), q => { const look = looks[p.kind](q); return look?.outside ? plain[p.kind](q) && { ...plain[p.kind](q), outside: true } : look; }));
  const [W, H] = size, all = [...joinedBits(inside).map(b => ({ ...b, inner: !b.outside })), ...bits.filter(b => !looks[b.node]).map(b => ({ ...b, inner: false })), ...more];
  for (const [name, f] of Object.entries(flat)) if (!f.low) { const { low, high } = box(Float32Array.from(all.filter(b => b.shown === name).flatMap(b => b.idx ? Array.from(b.idx).flatMap(i => [...b.pos.subarray(i * 3, i * 3 + 3)]) : []))); Object.assign(f, { low: low.slice(1), high: high.slice(1) }); }
  const list = seenOnly(all, v => heads.forEach(h => v.around(h, 1500))).flatMap(b => {
    if (!b.inner) return [{ ...thin(b, 0.3, { error: 0.0008, hold: b.mat === PAINT }), shown: undefined, woven: undefined, mat: b.mat === PICTURE || b.woven ? PLAIN : b.mat }];
    if (sheets[b.shown]) return [onPattern(b, sheets[b.shown].at, 1, { size })];
    if (flat[b.shown]) { const { at: [x, y, w, h], low, high } = flat[b.shown]; return [{ ...b, uv: Float32Array.from({ length: b.pos.length / 3 * 2 }, (_, i) => { const k = 1 + (i + 1) % 2, v = (b.pos[(i >> 1) * 3 + k] - low[k - 1]) / (high[k - 1] - low[k - 1]), c = Math.min(1, Math.max(0, v)); return i % 2 ? (y + (1 - c) * h) / H : (x + c * w) / W; }) }]; }
    return clothed(thin(b, 0.85, { error: 0.0004 }));
  });
  const { x: [x0, x1], y: [y0, y1], z: [z0, z1] } = gauges;
  list.push({ node: 'gauges', mat: PICTURE, col: [0, 0, 0], shown: 'gauges', part: 'gauges', pos: Float32Array.of(x0, y0, z0, x0, y0, z1, x1, y1, z1, x1, y1, z0), nor: Float32Array.from({ length: 12 }, (_, i) => (i % 3 ? 0 : -1)), uv: Float32Array.of(0, 0, 1, 0, 1, 1, 0, 1), idx: Uint32Array.of(0, 1, 2, 0, 2, 3) });
  const parts = ['cabin', 'steer', 'gauges', 'mirror_rear', 'mirror_l', 'mirror_r'].map(name => { const own = list.filter(b => (b.part || 'cabin') === name).map(b => ({ ...b, panel: undefined })), c = place(...(name === 'steer' ? hub : [0, 0.7, 0])); if (!own.length) throw new Error(`nothing for ${name}`); return { ...assemble(name, own, place, c).part, c }; });
  if (tell) { const by = {}; for (const b of list) by[b.node] = (by[b.node] || 0) + b.idx.length / 3; console.log('cabin:', JSON.stringify(by), parts.map(p => `${p.name} ${p.idx.length / 3}`).join(', ')); }
  writeCabin(id, { eye: place(...eye), anchor: place(...anchor), wheel: { at: place(...hub), axis }, parts, picture: await cabinPicture(page, file, { size, sheets, flat }) });
}

/** The picture of a cabin: what it shows in the upper half, its relief as directions in the lower one. The file's small letters are drawn four times as large with their edges made sharp again. */
async function cabinPicture(page, file, { size: [W, H], sheets, flat }) {
  const b64 = i => Buffer.from(file.picture(i)).toString('base64'), given = Object.values(sheets).map(({ at, of, sharp = true, carve, dim }) => { const { look } = file.pieces.find(p => p.kind === of); return { at, sharp, carve, dim, colour: b64(look.pbrMetallicRoughness.baseColorTexture.index), relief: look.normalTexture ? b64(look.normalTexture.index) : null }; }), drawn = Object.values(flat).map(({ at, draw }) => ({ at, draw: draw.toString() }));
  const out = await page.evaluate(async ({ W, H, given, drawn, carving }) => {
    const all = new OffscreenCanvas(W, H), g = all.getContext('2d', { willReadFrequently: true }), open = b => createImageBitmap(new Blob([Uint8Array.from(atob(b), c => c.charCodeAt(0))]), { colorSpaceConversion: 'none' });
    g.imageSmoothingQuality = 'high';
    g.fillStyle = '#111'; g.fillRect(0, 0, W, H / 2);
    g.fillStyle = 'rgb(128,128,255)'; g.fillRect(0, H / 2, W, H / 2);
    for (const { at: [x, y, w, h], sharp, carve, dim, colour, relief } of given) {
      const picture = carve ? (0, eval)(`(${carving})`)(await open(relief), ...carve) : await open(colour);
      g.clearRect(x, y, w, h);
      g.drawImage(picture, x, y, w, h);
      if (sharp && w > picture.width) { // blurred edges between two plain colours become steep ones: each point moves towards the nearer end of what lies around it
        const d = g.getImageData(x, y, w, h), a = d.data, b = a.slice(), r = Math.ceil(w / picture.width);
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) for (let k = 0; k < 4; k++) {
          let low = 255, high = 0;
          for (const [p, q] of [[-r, 0], [r, 0], [0, -r], [0, r], [-r, -r], [r, r], [-r, r], [r, -r]]) { const v = b[(Math.min(h - 1, Math.max(0, j + q)) * w + Math.min(w - 1, Math.max(0, i + p))) * 4 + k]; if (v < low) low = v; if (v > high) high = v; }
          const o = (j * w + i) * 4 + k;
          if (high - low > 24) { const t = Math.min(1, Math.max(0, ((b[o] - low) / (high - low) - 0.5) * 2.6 + 0.5)); a[o] = low + (high - low) * t; }
        }
        g.putImageData(d, x, y);
      }
      if (dim) { const [u0, v0, u1, v1, k] = dim; g.fillStyle = `rgba(0,0,0,${1 - k})`; g.fillRect(x + u0 * w, y + v0 * h, (u1 - u0) * w, (v1 - v0) * h); }
      if (relief) g.drawImage(await open(relief), x, y + H / 2, w, h);
    }
    for (const { at: [x, y, w, h], draw } of drawn) { g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, w, h); g.clip(); (0, eval)(`(${draw})`)(g, w, h); g.restore(); }
    const blob = await all.convertToBlob({ type: 'image/webp', quality: 0.9 }), bytes = new Uint8Array(await blob.arrayBuffer());
    let s = '';
    for (let k = 0; k < bytes.length; k += 32768) s += String.fromCharCode(...bytes.subarray(k, k + 32768));
    return btoa(s);
  }, { W, H, given, drawn, carving: carved.toString() });
  return Buffer.from(out, 'base64');
}

/** Bits of the same look as one: these files come in hundreds of small pieces. */
export function joinedBits(bits) {
  const by = new Map();
  for (const b of bits) { const k = JSON.stringify([b.mat, b.col, b.shown, b.panel, b.inner, b.node, b.part, b.woven, b.outside]); if (!by.has(k)) by.set(k, []); by.get(k).push(b); }
  return [...by.values()].map(list => {
    const all = k => Float32Array.from(list.flatMap(b => Array.from(b[k]))), idx = [];
    let from = 0;
    for (const b of list) { for (const i of b.idx) idx.push(i + from); from += b.pos.length / 3; }
    return { ...list[0], pos: all('pos'), nor: all('nor'), uv: all('uv'), idx: Uint32Array.from(idx) };
  });
}
