// A photo studio for the cars of the traffic: the maker's own file beside our shapes, drawn with the game's material for other cars. Used by ../look.mjs.
import { ACESFilmicToneMapping, AmbientLight, BackSide, BoxGeometry, Color, DirectionalLight, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PCFSoftShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, ShaderMaterial, SphereGeometry, Vector3, WebGLRenderer } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createOthers } from '/app/src/render/others.js';

const canvas = document.getElementById('c'), W = 560, H = 330, renderer = new WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.toneMapping = ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFSoftShadowMap;
const sky = new Scene();
sky.add(new Mesh(new SphereGeometry(50, 32, 24), new ShaderMaterial({ side: BackSide, vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }', fragmentShader: 'varying vec3 d; void main(){ vec3 n = normalize(d); float h = n.y; vec3 c = h > 0. ? mix(vec3(.72,.82,.92), vec3(.14,.34,.75), pow(h,.55)) : mix(vec3(.34,.34,.33), vec3(.2,.2,.19), -h); c += smoothstep(.12,.0,abs(h-.03)) * .1; c += vec3(6.,5.6,5.) * smoothstep(.985,1.,dot(n, normalize(vec3(.5,.75,-.6)))); gl_FragColor = vec4(c,1.); }' })));
const env = new PMREMGenerator(renderer).fromScene(sky, 0.02).texture;
const scene = new Scene(); scene.background = new Color(0.55, 0.62, 0.7); scene.environment = env;
const sun = new DirectionalLight(0xfff2e0, 3); sun.position.set(50, 75, -60); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 250 }); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.05;
scene.add(sun, new AmbientLight(0xffffff, 0.35));
const ground = new Mesh(new PlaneGeometry(900, 900), new MeshStandardMaterial({ color: 0x55565a, roughness: 0.95 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
const VIEWS = { front: [[56, 15, -36], [0, 6.4, 0]], rear: [[-56, 17, -36], [0, 6.4, 0]], side: [[0, 12, -68], [0, 7, 0]], face: [[66, 11, 0], [0, 7, 0]], tail: [[-66, 12, 0], [0, 7, 0]], wheel: [[27, 7, -26], [14, 4.5, -8]], nose: [[34, 9, -17], [18, 6.5, -2]] };
const shoot = view => { const c = new PerspectiveCamera(25, W / H, 0.5, 600), [e, t] = VIEWS[view]; c.position.set(...e); c.lookAt(...t); renderer.render(scene, c); return canvas.toDataURL('image/jpeg', 0.92); };

const bytes = async url => new Response((await fetch(url)).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
/** The original: { url, turn: radians, k: game units a metre of the file, up, along, aside }, put where our car stands. */
window.original = async ({ url, turn, k, at }, views, paint) => {
  const { scene: s } = await new GLTFLoader().loadAsync(url), g = new Group(); g.add(s); s.rotation.y = turn; s.scale.setScalar(k); s.position.set(...at); s.traverse(o => { if (o.isMesh) { o.castShadow = !o.material.transparent; o.material.envMapIntensity = 0.8; } });
  scene.add(g); const out = views.map(shoot); scene.remove(g); return out;
};
/** Ours. shape: near, far or tiny. */
window.ours = async (id, shape, views, colour, folder = 'traffic') => {
  const skinOf = folder === 'traffic' && (await import('/app/src/render/skins.js').then(m => m.loadSkins(false)));
  const [meta, buffer] = await Promise.all([fetch(`/app/data/${folder}/${id}.json`).then(r => r.json()), bytes(`/app/data/${folder}/${id}.bin`)]);
  if (shape !== 'near') meta.parts = meta.parts.map(p => (p.name === 'far' ? { ...meta.parts.find(q => q.name === shape) || p, name: 'far' } : p)).filter(p => p.name !== 'tiny');
  const others = createOthers(); others.build({ [id]: { meta, buffer, skin: skinOf ? skinOf(id) : undefined } }, 1); others.setEnv(env); scene.add(others.group);
  others.update([{ id, colour, braking: false, cgHeight: 5, pose: { x: 0, y: 0, z: 0, a: 0, rise: 0, gr: 0, gp: 0, heave: 0, roll: 0, pitch: 0, vsteer: 0, spin: 0.3 } }], { x: 10, y: 0 }, 0.5, shape === 'near' ? 1 : 0);
  others.group.traverse(o => { if (o.isBatchedMesh) o.castShadow = true; });
  const out = views.map(shoot); scene.remove(others.group); others.build({}, 0);
  return { out, sizes: Object.fromEntries(meta.parts.map(p => [p.name, p.t])) };
};
window.ready = true;

// ---- the skin: the maker's own file seen straight from the front, rear, side and above, and a wheel ----
import { BufferAttribute, DoubleSide, OrthographicCamera, RepeatWrapping, TextureLoader, Vector4, NoColorSpace } from 'three';
import { partGeometry } from '/app/src/render/car-mesh.js';
import { CARS } from '../cars.mjs';
import { EDGE, ROOM, SKIN, TILES } from '/app/src/render/skin-tiles.js';

const srgb = v => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055), KIND = { none: 0, cover: 0, paint: 1, glass: 2 };
/** What a piece is for the picture: [kind: 0 not there, 1 paint, 2 glass, 3 anything else, its colour or undefined for that of the file, how much it may be told from the file]. */
function lookFor(car, node, material, m, end) {
  for (const [name, kind, col, only = 0, bake] of [...(car.bake || []), ...car.is]) if ((name.test(material) || name.test(node)) && only * end >= 0) return car.lamps && car.lamps !== 'glass' && (kind === 'light' || (car.lamps.test && (car.lamps.test(material) || car.lamps.test(node)))) ? [3, [0.42, 0.44, 0.47], 'light'] : [KIND[kind] ?? 3, bake === 'file' || (m.map && kind !== 'paint' && !(car.flat && (kind === 'light' || kind === 'tail'))) ? undefined : col || [0.5, 0.5, 0.5], kind];
  if (m.transparent) return m.opacity < 0.05 ? [0] : [2, [0, 0, 0]];
  return [3, undefined, 'plain'];
}
const bakeMaterial = ({ map, factor, looks, pass, lamp, low, own = false, half = false, clear = 0 }) => new ShaderMaterial({ side: DoubleSide, uniforms: { map: { value: map }, has: { value: !!map }, factor: { value: factor }, front: { value: new Vector4(...(looks[0][1] || [-1, 0, 0]), looks[0][0]) }, rear: { value: new Vector4(...(looks[1][1] || [-1, 0, 0]), looks[1][0]) }, pass, lamp, low, own: { value: own }, half2: { value: half }, clear: { value: clear } },
  vertexShader: 'attribute vec3 tint; varying vec3 vTint; varying vec2 vUv; varying vec3 at, n; void main() { vUv = uv; vTint = tint; vec4 w = modelMatrix * vec4(position, 1.0); at = w.xyz; n = normalize(normalMatrix * normal); gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform sampler2D map; uniform bool has; uniform vec3 factor; uniform vec4 front, rear; uniform int pass; uniform bool lamp, own, half2; uniform float low, clear; varying vec3 vTint; varying vec2 vUv; varying vec3 at, n;
void main() { vec4 look = at.x >= 0.0 ? front : rear; int kind = int(look.a + 0.5); if (kind == 0 || (kind == 2 && at.y < clear)) discard;
 vec3 c = look.r >= 0.0 ? look.rgb : own ? vTint : factor; if (kind == 3 && has) { vec4 t = texture2D(map, half2 ? vec2(vUv.x, vUv.y * 0.5) : vUv); if (t.a < 0.3) discard; if (look.r < 0.0) c = t.rgb * factor; }
 float face = abs(normalize(n).z); if (kind == 3) c *= 0.3 + 0.7 * face; if (kind == 2) c = vec3(0.05, 0.055, 0.065); if (kind == 1) c = vec3(1.0);
 float deep = clamp(gl_FragCoord.z, 0.0, 1.0) * 255.0;
 gl_FragColor = vec4(pass == 3 ? vec3(at.x > 0.0 && (lamp || (kind == 2 && at.y < low)) ? 1.0 : 0.0) : pass == 0 ? c : pass == 1 ? vec3(kind == 1 ? 1.0 : 0.0, kind == 2 ? 1.0 : 0.0, 0.0) : vec3(floor(deep) / 255.0, fract(deep), kind == 1 ? 1.0 : 0.0), 1.0); }` });
/** The gaps between panels: where the paint, or what is behind it, lies deeper than all around. deep: distances in game units, w x h. */
function gaps(deep, w, h, R) {
  const slide = (from, stepIn, count, stepOut, lines, pick) => { const out = new Float32Array(from.length); for (let l = 0; l < lines; l++) for (let i = 0; i < count; i++) { let v = from[l * stepOut + i * stepIn]; for (let k = Math.max(0, i - R); k <= Math.min(count - 1, i + R); k++) v = pick(v, from[l * stepOut + k * stepIn]); out[l * stepOut + i * stepIn] = v; } return out; };
  const both = (from, pick) => slide(slide(from, 1, w, w, h, pick), w, h, 1, w, pick);
  return both(both(deep, Math.min), Math.max).map((v, i) => deep[i] - v);
}
/** Without the short bits: only what is a line, at least so many points long. */
function longOnly(cut, w, h, least) {
  const known = new Uint8Array(cut.length), stack = [], own = [];
  for (let s = 0; s < cut.length; s++) {
    if (known[s] || cut[s] < 0.015) continue;
    let [x0, x1, y0, y1] = [w, 0, h, 0]; stack.push(s); known[s] = 1; own.length = 0;
    while (stack.length) { const i = stack.pop(), x = i % w, y = (i - x) / w; own.push(i); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const n = i + b * w + a; if (x + a >= 0 && x + a < w && n >= 0 && n < cut.length && !known[n] && cut[n] >= 0.015) { known[n] = 1; stack.push(n); } } }
    if (Math.max(x1 - x0, y1 - y0) < least) for (const i of own) cut[i] = 0;
  }
  return cut.map(v => (v < 0.015 ? 0 : v));
}
/** Headlights with two reflectors behind their glass, for files that have a plain grey pane there. mask: which points are lamps, w x h; drawn over them. */
function drawLamps(pen, mask, w, h) {
  const ink = pen.canvas;
  pen.clearRect(0, 0, w, h);
  for (const half of [0, 1]) {
    let [x0, x1, y0, y1] = [w, 0, h, 0]; for (let y = 0; y < h; y++) for (let x = half * w / 2; x < (half + 1) * w / 2; x++) if (mask[y * w + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (x1 <= x0) continue;
    const a = x1 - x0, b = y1 - y0, g = pen.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#3a3d42'); g.addColorStop(0.5, '#6b7077'); g.addColorStop(1, '#44484d'); pen.fillStyle = g; pen.fillRect(x0, y0, a, b);
    for (const t of [0.3, 0.62]) { // seen from the middle of the car
      const cx = half ? x0 + a * t : x1 - a * t; let top = y1, low = y0; for (let y = y0; y <= y1; y++) if (mask[y * w + Math.round(cx)]) { top = Math.min(top, y); low = Math.max(low, y); }
      const cy = (top + low) / 2, r = Math.max(4, (low - top) * 0.42), q = pen.createRadialGradient(cx - r * 0.2, cy - r * 0.3, r * 0.1, cx, cy, r); [[0, '#eef0f2'], [0.2, '#aeb3b9'], [0.45, '#4a4e53'], [0.75, '#8f949a'], [0.93, '#c9ccd0'], [1, '#26282b']].forEach(([v, c]) => q.addColorStop(v, c)); pen.fillStyle = q; pen.beginPath(); pen.arc(cx, cy, r, 0, 7); pen.fill();
    }
  }
  const d = pen.getImageData(0, 0, w, h); for (let i = 0; i < mask.length; i++) if (!mask[i]) d.data[i * 4 + 3] = 0; pen.putImageData(d, 0, 0);
  return ink;
}
/** A steel wheel with a chrome cap, or one with n spokes, for files that have only a plain or blurred one. */
function drawWheel(ink, [x, y, w, h], rim, spokes) {
  ink.save(); ink.translate(x + w / 2, y + h / 2); ink.scale(w / 2, h / 2);
  const ring = (r, c) => { ink.fillStyle = c; ink.beginPath(); ink.arc(0, 0, r, 0, 7); ink.fill(); }, round = (r, list, dx = 0.3) => { const g = ink.createRadialGradient(-r * dx, -r * dx, 0, 0, 0, r); list.forEach(([at, c]) => g.addColorStop(at, c)); return g; };
  ring(rim * 1.02, '#1a1a1c');
  if (spokes) {
    ring(rim, '#b4b6ba'); ring(rim * 0.93, '#17181a');
    for (let i = 0; i < spokes; i++) { ink.save(); ink.rotate(i / spokes * 2 * Math.PI); ink.fillStyle = '#8f9195'; ink.beginPath(); const a = rim * 0.95, b = 1.25 / spokes; ink.moveTo(-b * rim * 0.55, 0); ink.lineTo(-b * a * 0.95, -a); ink.lineTo(b * a * 0.95, -a); ink.lineTo(b * rim * 0.55, 0); ink.fill(); ink.fillStyle = '#c3c5c9'; ink.beginPath(); ink.moveTo(-b * rim * 0.4, 0); ink.lineTo(-b * a * 0.6, -a); ink.lineTo(b * a * 0.6, -a); ink.lineTo(b * rim * 0.4, 0); ink.fill(); ink.restore(); }
    ring(rim * 0.24, '#a9abaf'); ring(rim * 0.13, '#5c5e62');
  } else {
    ring(rim, '#d9dadb'); ring(rim * 0.9, '#77797c'); ring(rim * 0.87, round(rim * 0.87, [[0, '#e8e8e6'], [1, '#b9bab9']], 0));
    for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * Math.PI; ink.fillStyle = '#2a2b2d'; ink.beginPath(); ink.ellipse(Math.cos(a) * rim * 0.72, Math.sin(a) * rim * 0.72, rim * 0.05, rim * 0.09, a, 0, 7); ink.fill(); }
    ring(rim * 0.52, '#8b8d90'); ink.fillStyle = round(rim * 0.5, [[0, '#ffffff'], [0.45, '#c9ccd0'], [0.8, '#70747a'], [1, '#b8bcc2']]); ink.beginPath(); ink.arc(0, 0, rim * 0.5, 0, 7); ink.fill();
  }
  ink.restore();
}

window.bake = async (id, url, { file, dims, wheels }) => {
  const car = CARS[id], gltf = await new GLTFLoader().loadAsync(url), s = gltf.scene, g = new Group(), P = gltf.parser, pass = { value: 0 }, low = { value: car.lamps === 'glass' ? dims.h * 0.6 : 0 }, names = new Set();
  g.add(s); s.rotation.y = { '+z': Math.PI / 2, '-z': -Math.PI / 2, '+x': 0 }[car.front]; s.scale.setScalar(file.k); s.position.set(...file.at);
  s.traverse(o => {
    if (!o.isMesh) return;
    let n = o; while (n && P.associations.get(n)?.nodes === undefined) n = n.parent;
    const node = P.json.nodes[P.associations.get(n)?.nodes]?.name || '', { meshes, primitives } = P.associations.get(o), material = P.json.materials[P.json.meshes[meshes].primitives[primitives || 0].material].name, m = o.material, map = m.map;
    if (map) { map.colorSpace = NoColorSpace; map.needsUpdate = true; }
    names.add(`${material} @ ${node}${map ? ' (picture)' : ''}`);
    o.material = bakeMaterial({ map, factor: [m.color.r, m.color.g, m.color.b].map(srgb), looks: [1, -1].map(end => lookFor(car, node, material, m, end)), pass, lamp: { value: lookFor(car, node, material, m, 1)[2] === 'light' || !!car.lamps?.test?.(material) || !!car.lamps?.test?.(node) }, low });
    o.frustumCulled = false;
  });
  return { png: skinFrom(g, dims, wheels, car, pass), names: [...names] };
};
/** The same for a car of the garage, from its full model in data/models/. */
window.bakeOwn = async (id, { dims, wheels }) => {
  const read = v => (v[0] === 0x1f && v[1] === 0x8b ? new Response(new Blob([v]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : v.buffer), at = `/app/data/models/${id}`;
  const meta = await fetch(`${at}.json`).then(r => r.json()), buffer = await read(new Uint8Array(await fetch(`${at}.bin`).then(r => r.arrayBuffer()))), g = new Group(), pass = { value: 0 }, low = { value: 0 };
  const map = meta.picture ? await new TextureLoader().loadAsync(`${at}.webp`) : null; if (map) Object.assign(map, { flipY: false, colorSpace: NoColorSpace, wrapS: RepeatWrapping, wrapT: RepeatWrapping });
  for (const p of meta.parts) {
    const w = /^(?:wheel|cal)(\d)$/.exec(p.name), { geometry, materials } = partGeometry(buffer, p);
    geometry.setAttribute('tint', new BufferAttribute(new Uint8Array(buffer, p.col, p.v * 3), 3, true));
    const m = new Mesh(geometry, materials.map(k => bakeMaterial({ map: k === 11 || k === 15 ? map : null, factor: [1, 1, 1], own: k !== 11 && k !== 15, half: k === 15, looks: [1, -1].map(() => [k === 1 ? 1 : k === 4 ? 2 : 3, undefined]), pass, lamp: { value: false }, low, clear: dims.h * 0.52 })));
    m.scale.setScalar(p.sc); m.position.set(...p.c); if (w) { const q = meta.wheels[+w[1]]; m.position.add(new Vector3(q.x, q.y, q.z)); } m.frustumCulled = false; g.add(m);
  }
  return { png: skinFrom(g, dims, wheels, {}, pass), names: meta.parts.map(p => p.name) };
};
function skinFrom(g, dims, wheels, car, pass) {
  const world = new Scene(), back = new Mesh(new PlaneGeometry(dims.wid * 0.76, dims.h * 0.4), bakeMaterial({ map: null, factor: [0, 0, 0], looks: [1, -1].map(() => [3, [0.045, 0.045, 0.05]]), pass, lamp: { value: false }, low: { value: 0 } })); // what one sees through a grille with nothing behind it
  back.rotation.y = Math.PI / 2; back.position.set(0, dims.h * 0.36, 0); world.add(g, back); world.updateMatrixWorld(true);
  const S = 4, canvas2 = document.createElement('canvas'), [AW, AH] = SKIN; canvas2.width = AW; canvas2.height = AH * 2;
  const ink = canvas2.getContext('2d', { willReadFrequently: true }), long = dims.len / 2 * ROOM, wide = dims.wid / 2 * ROOM, tall = dims.h * ROOM, w = wheels.find(q => !q.front && q.z < 0), r = w.r * 1.0;
  const views = {
    front: { eye: [200, 0, 0], up: [0, 1, 0], box: [-wide, wide, 0, tall], clip: [0.1, 200] },
    rear: { eye: [-200, 0, 0], up: [0, 1, 0], box: [-wide, wide, 0, tall], clip: [0.1, 200] },
    side: { eye: [0, 0, -200], up: [0, 1, 0], box: [-long, long, 0, tall], clip: [200 - dims.wid / 2 * 1.005, 200] },
    top: { eye: [0, 200, 0], up: [0, 0, -1], box: [-long, long, -wide, 0], clip: [0.1, 200] },
    wheel: { eye: [w.x, w.y, -200], up: [0, 1, 0], box: [-r, r, -r, r], clip: [200 - dims.wid / 2 * 1.03, 200 - dims.wid / 2 + (w.width || w.r * 0.7) * 1.6] } };
  const lines = document.createElement('canvas'), pen = lines.getContext('2d', { willReadFrequently: true });
  for (const [name, v] of Object.entries(views)) {
    const [x, y, tw, th] = TILES[name], iw = tw - EDGE * 2, ih = th - EDGE * 2, c = new OrthographicCamera(v.box[0], v.box[1], v.box[3], v.box[2], ...v.clip), [cw, ch] = [iw * S, ih * S];
    c.position.set(...v.eye); c.up.set(...v.up); c.lookAt(name === 'wheel' ? w.x : 0, name === 'wheel' ? w.y : 0, 0);
    renderer.setSize(cw, ch); const tone = renderer.toneMapping; renderer.toneMapping = 0; renderer.outputColorSpace = 'srgb-linear'; ink.imageSmoothingQuality = 'high';
    const draw = p => { pass.value = p; renderer.setClearColor(p === 2 ? 0xffff00 : name === 'wheel' ? 0x0a0a0b : 0xffffff, 1); if (p === 1) renderer.setClearColor(0xff0000, 1); if (p === 3) renderer.setClearColor(0x000000, 1); renderer.render(world, c); };
    const both = (Y, from) => { ink.drawImage(from, x, Y, tw, th); ink.drawImage(from, x + EDGE, Y + EDGE, iw, ih); };
    draw(0); both(y, canvas); draw(1); both(y + AH, canvas);
    if (name !== 'wheel') {
      draw(2); lines.width = cw; lines.height = ch; pen.drawImage(canvas, 0, 0); const bits = pen.getImageData(0, 0, cw, ch), d = bits.data, deep = new Float32Array(cw * ch), reach = v.clip[1] - v.clip[0];
      for (let i = 0; i < deep.length; i++) deep[i] = (d[i * 4] + d[i * 4 + 1] / 255) / 255 * reach;
      const cut = longOnly(gaps(deep, cw, ch, 5), cw, ch, 110), mark = new ImageData(cw, ch);
      for (let i = 0; i < cut.length; i++) { const near = d[i * 4 + 2] > 128, a = near ? Math.min(1, Math.max(0, cut[i] - 0.01) / 0.07) : 0; mark.data[i * 4 + 3] = a * 205; }
      for (const [Y, tint] of [[y, 12], [y + AH, 0]]) { for (let i = 0; i < cut.length; i++) mark.data[i * 4] = mark.data[i * 4 + 1] = mark.data[i * 4 + 2] = tint; pen.putImageData(mark, 0, 0); both(Y, lines); }
    }
    if (name === 'front' && car.lamps) { draw(3); lines.width = cw; lines.height = ch; pen.drawImage(canvas, 0, 0); const d = pen.getImageData(0, 0, cw, ch).data, mask = new Uint8Array(cw * ch); for (let i = 0; i < mask.length; i++) mask[i] = d[i * 4] > 128 ? 1 : 0; ink.drawImage(drawLamps(pen, mask, cw, ch), x + EDGE, y + EDGE, iw, ih); pen.globalCompositeOperation = 'source-in'; pen.fillStyle = '#000'; pen.fillRect(0, 0, cw, ch); pen.globalCompositeOperation = 'source-over'; ink.drawImage(lines, x + EDGE, y + EDGE + AH, iw, ih); }
    if (name === 'side') for (const q of wheels.filter(q => q.z < 0)) { // the arches are empty: the wheels in them are drawn by themselves
      const u = x + EDGE + (0.5 - q.x / (2 * long)) * iw, h = y + EDGE + (1 - q.y / tall) * ih, a = q.r * 1.01 / (2 * long) * iw, b = q.r * 1.01 / tall * ih, box = [Math.floor(u - a), Math.floor(h - b), Math.ceil(2 * a) + 1, Math.ceil(2 * b) + 1];
      const col = ink.getImageData(...box), mask = ink.getImageData(box[0], box[1] + AH, box[2], box[3]);
      for (let i = 0; i < col.data.length; i += 4) { const px = box[0] + (i / 4) % box[2], py = box[1] + Math.floor(i / 4 / box[2]); if (((px - u) / a) ** 2 + ((py - h) / b) ** 2 < 1 && mask.data[i] < 128) { col.data.set([9, 9, 10], i); mask.data.set([0, 0, 0], i); } }
      ink.putImageData(col, box[0], box[1]); ink.putImageData(mask, box[0], box[1] + AH);
    }
    if (name === 'wheel') { ink.fillStyle = '#000'; ink.fillRect(x, y + AH, tw, th); if (car.spokes && car.drawn || car.cap) drawWheel(ink, [x + EDGE, y + EDGE, iw, ih], car.cap || 0.7, car.cap ? 0 : car.spokes); }
    renderer.toneMapping = tone; renderer.outputColorSpace = 'srgb';
  }
  renderer.setSize(W, H); scene.background = new Color(0.55, 0.62, 0.7); renderer.setClearColor(0, 1);
  return canvas2.toDataURL('image/png');
}

/** Cars of a parking lot (tools/parked/look.mjs). cars: for createLot() in app/src/render/lot.js without their pose, but with x, z, turn. view: { eye, target, fov }, w, h: size of the picture. level: only this shape. */
window.lot = async (cars, view, w, h, level) => {
  const { loadSkins } = await import('/app/src/render/skins.js'), { createLot } = await import('/app/src/render/lot.js'), skinOf = await loadSkins(false, true), ids = [...new Set(cars.map(c => c.id))];
  const open = async id => ({ meta: await fetch(`/app/data/parked/${id}.json`).then(r => r.json()), buffer: await bytes(`/app/data/parked/${id}.bin`), skin: skinOf(id) }), models = Object.fromEntries(await Promise.all(ids.map(async id => [id, await open(id)]))), rims = await open('rims');
  (await import('/app/src/world/still-shade.js')).createStillShade(renderer);
  const made = createLot(models, rims, cars.map(c => ({ ...c, pose: { x: c.x, y: c.z, z: 0, rise: 0, a: c.turn || 0, gp: 0, gr: 0, vsteer: c.steer || 0 } })));
  made.setEnv(env); scene.add(...made.meshes); renderer.setSize(w, h); renderer.info.autoReset = false; renderer.info.reset();
  const c = new PerspectiveCamera(view.fov || 40, w / h, 0.5, 3000); c.position.set(...view.eye); c.lookAt(...view.target); Object.assign(sun.shadow.camera, { left: -120, right: 120, top: 120, bottom: -120 }); sun.shadow.camera.updateProjectionMatrix();
  for (let i = 0; i < 12; i++) made.update(view); if (level !== undefined) made.force(level);
  renderer.render(scene, c); const out = canvas.toDataURL('image/jpeg', 0.93); scene.remove(...made.meshes); made.dispose(); return { out, triangles: renderer.info.render.triangles };
};
