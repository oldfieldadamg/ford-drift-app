// What the car is crashed into, as it looks: concrete wall, honeycomb, cart, pole, K-rail, rollover cart. And the text for the graphics card that keeps bent metal out of them.
import { BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CylinderGeometry, ExtrudeGeometry, Group, Mesh, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace, Shape, Vector4 } from 'three';
import { KRAIL } from '../../../app/src/crash/obstacles.js';

/** Metal flattened by something hard lies on it, layer on layer, instead of reaching through. uHard: 1 wall (z), 2 pole (x, z, radius), 3 K-rail; uGround: height of the floor. */
export const hard = { uHard: { value: new Vector4(0, 0, 0, 0) }, uHardAt: { value: new Vector4(0, 0, 0, 0) } };
export const SQUASH = `
uniform vec4 uHard, uHardAt;
float layer(float d) { return d < 0.015 ? d : 0.015 + 0.012 * (1.0 - exp(-(d - 0.015) / 0.12)); } // d: how deep; keeps the order of the layers
vec3 squash(vec3 p) {
  if (uHard.x == 1.0 && abs(p.x - uHardAt.x) < uHardAt.y && p.y < uHardAt.z) { float d = p.z - uHard.y + 0.03; if (d > 0.0) p.z = uHard.y - 0.03 + layer(d); }
  if (uHard.x == 2.0) { vec2 q = p.xz - uHardAt.xy; float r = length(q), d = uHardAt.z + 0.03 - r; if (d > 0.0 && r > 0.001) p.xz = uHardAt.xy + q / r * (uHardAt.z + 0.03 - layer(d)); }
  if (p.y > -40.0 && p.y < 0.006) p.y = 0.006 - 0.004 * (1.0 - exp((p.y - 0.006) / 0.05));
  return p;
}`;

const paint = (w, h, draw, repeat) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; if (repeat) { t.wrapS = t.wrapT = RepeatWrapping; } return t; };
let seed = 7; const rnd = () => (seed = seed * 48271 % 2147483647) / 2147483647;
const speckle = (g, w, h, base, spread, n) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { const v = Math.round(128 + (rnd() - 0.5) * spread), s = rnd() ** 4 * 5 + 0.6; g.fillStyle = `rgba(${v},${v},${v - 4},${0.05 + rnd() * 0.12})`; g.fillRect(rnd() * w, rnd() * h, s, s); } };
let made = null;
function materials() {
  if (made) return made;
  const stone = paint(512, 512, (g, w, h) => { speckle(g, w, h, '#a7a59f', 200, 14000); for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(60,58,54,${rnd() * 0.06})`; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 20 + rnd() * 90, 10 + rnd() * 40, rnd() * 3, 0, 7); g.fill(); } }, true);
  const board = paint(1024, 512, (g, w, h) => { speckle(g, w, h, '#8d9195', 120, 9000); g.strokeStyle = 'rgba(30,32,34,.55)'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * w / 4, 0); g.lineTo(i * w / 4, h); g.stroke(); } g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); for (let i = 0; i < 34; i++) { const x = (i - 1) * w / 32; g.fillStyle = i % 2 ? '#15161a' : '#d9a400'; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + w / 32, 0); g.lineTo(x + w / 16, 34); g.lineTo(x + w / 32, 34); g.fill(); } });
  const hex = paint(512, 443, (g, w, h) => { g.fillStyle = '#b9bdc2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#6a6f75'; g.lineWidth = 5; const a = w / 12; for (let r = -1; r < 6; r++) for (let q = -1; q < 7; q++) { const x = q * a * 2 * 0.866 * 1.155 + (r % 2 ? a : 0), y = r * a * 1.73; g.beginPath(); for (let k = 0; k < 6; k++) g.lineTo(x + a * 1.02 * Math.sin(k * Math.PI / 3), y + a * 1.02 * Math.cos(k * Math.PI / 3)); g.closePath(); g.stroke(); } }, true);
  const M = o => new MeshStandardMaterial(o);
  return (made = { stone: M({ map: stone, roughness: 0.93 }), board: M({ map: board, roughness: 0.7 }), hex: M({ map: hex, roughness: 0.42, metalness: 0.55 }), steel: M({ color: 0x9aa0a6, roughness: 0.38, metalness: 0.85 }), yellow: M({ color: 0xd9a400, roughness: 0.5 }), dark: M({ color: 0x202226, roughness: 0.6, metalness: 0.2 }), blue: M({ color: 0x2d4a6e, roughness: 0.5, metalness: 0.2 }), rubber: M({ color: 0x121213, roughness: 0.9 }) });
}
const shaded = o => { o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };
const box = (w, h, d, m, x = 0, y = 0, z = 0) => { const b = new Mesh(new BoxGeometry(w, h, d), m); b.position.set(x, y, z); return b; };

/** The face of a honeycomb block, that keeps the shape it was pressed into. */
function comb(s, M) {
  const { nx, ny, cell, low, wide, stands } = s, g = new BufferGeometry(), px = nx + 1, pos = new Float32Array(px * (ny + 1) * 3), uv = new Float32Array(px * (ny + 1) * 2), idx = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const k = j * px + i; pos[k * 3] = -wide / 2 + i * cell; pos[k * 3 + 1] = low + j * cell; uv[k * 2] = i * cell * 3.2; uv[k * 2 + 1] = j * cell * 3.7; if (i && j) idx.push(k - px - 1, k, k - px, k - px - 1, k - 1, k); }
  g.setAttribute('position', new BufferAttribute(pos, 3)); g.setAttribute('uv', new BufferAttribute(uv, 2));
  // sides down to the back plate
  const rim = []; for (let i = 0; i <= nx; i++) rim.push(i); for (let j = 1; j <= ny; j++) rim.push(j * px + nx); for (let i = nx - 1; i >= 0; i--) rim.push(ny * px + i); for (let j = ny - 1; j >= 0; j--) rim.push(j * px);
  g.setIndex(idx); const face = new Mesh(g, M.hex), sg = new BufferGeometry(), sp = new Float32Array(rim.length * 6), si = []; rim.forEach((_, q) => { if (q) si.push(q * 2 - 2, q * 2 - 1, q * 2, q * 2, q * 2 - 1, q * 2 + 1); }); sg.setAttribute('position', new BufferAttribute(sp, 3)); sg.setIndex(si);
  const sides = new Mesh(sg, new MeshStandardMaterial({ color: 0xaab0b6, roughness: 0.5, metalness: 0.5, side: 2 })); face.material.side = 2; face.frustumCulled = sides.frustumCulled = false;
  const set = front => { const at = (i, j) => { let sum = 0, c = 0; for (const [a, b] of [[i - 1, j - 1], [i, j - 1], [i - 1, j], [i, j]]) if (a >= 0 && b >= 0 && a < nx && b < ny) { sum += front[b * nx + a]; c++; } return sum / c; }; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) pos[(j * px + i) * 3 + 2] = -at(i, j); g.attributes.position.needsUpdate = true; g.computeVertexNormals(); rim.forEach((k, q) => { for (let a = 0; a < 3; a++) sp[q * 6 + a] = sp[q * 6 + 3 + a] = pos[k * 3 + a]; sp[q * 6 + 5] = 0; }); sg.attributes.position.needsUpdate = true; sg.computeVertexNormals(); };
  set(stands); const o = new Group(); o.add(face, sides); o.set2 = set; return o;
}

/** Shapes of a film as objects. show(k, q): picture k and the share q of the way to the next. */
export function createThings(film) {
  const M = materials(), group = new Group(), all = film.shapes.map(s => {
    const o = new Group();
    if (s.tray) { o.add(box(s.half[0] * 2, s.half[1] * 2, s.half[2] * 2, s.half[0] > 0.5 ? M.blue : M.yellow)); }
    else if (s.kind === 'block') { const [w, h, d] = s.half.map(v => v * 2); if (s.round > 0.05) { const f = new Shape(), r = s.round, a = w / 2, b = d / 2; f.moveTo(-a + r, -b); f.lineTo(a - r, -b); f.absarc(a - r, -b + r, r, -Math.PI / 2, 0); f.lineTo(a, b); f.lineTo(-a, b); f.lineTo(-a, -b + r); f.absarc(-a + r, -b + r, r, Math.PI, Math.PI * 1.5); const e = new ExtrudeGeometry(f, { depth: h, bevelEnabled: false, curveSegments: 10 }); e.rotateX(Math.PI / 2); e.translate(0, h / 2, 0); const m = new Mesh(e, M.steel); o.add(m); } else { o.add(box(w, h, d, [M.stone, M.stone, M.stone, M.stone, M.stone, w > 2 ? M.board : M.stone])); } o.add(box(w * 0.9, 0.12, 2.2, M.dark, 0, -h / 2 + 0.06, d / 2 + 0.6)); }
    else if (s.kind === 'pole') { const c = new Mesh(new CylinderGeometry(s.r, s.r, s.height, 40), M.yellow); c.position.y = s.height / 2; const p = new Mesh(new CylinderGeometry(0.4, 0.4, 0.03, 32), M.steel); p.position.y = 0.015; o.add(c, p); }
    else if (s.kind === 'krail') { const f = new Shape(), p = KRAIL.profile; p.forEach(([y, x], i) => (i ? f.lineTo(x, y) : f.moveTo(x, y))); [...p].reverse().forEach(([y, x]) => f.lineTo(-x, y)); const e = new ExtrudeGeometry(f, { depth: KRAIL.long - 0.05, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 1 }); e.translate(0, 0, -KRAIL.long / 2 + 0.025); e.attributes.uv.array.forEach((v, i, a) => { a[i] = v * 0.6; }); o.add(new Mesh(e, M.stone)); for (const z of [-1.9, 1.9]) o.add(box(0.64, 0.07, 0.35, M.dark, 0, 0.036, z)); for (const h of [0.2, 0.55]) o.add(box(0.03, 0.03, 0.16, M.dark, 0, h, KRAIL.long / 2 + 0.02)); }
    else if (s.kind === 'honeycomb') { o.comb = comb(s, M); o.add(o.comb); if (s.wide > 1.2) { o.add(box(1.72, 0.62, 0.06, M.steel, 0, 0.56, 0.03), box(1.5, 0.16, 3.3, M.blue, 0, 0.45, 1.75), box(1.66, 0.5, 0.5, M.blue, 0, 0.68, 0.36), box(0.9, 0.42, 1.0, M.dark, 0, 0.72, 1.9)); for (const [x, z] of [[-0.94, 0.95], [0.94, 0.95], [-0.94, 3.05], [0.94, 3.05]]) { const w = new Mesh(new CylinderGeometry(0.33, 0.33, 0.2, 28), M.rubber); w.rotation.set(0, film.id === 'side' ? 27 * Math.PI / 180 : 0, Math.PI / 2, 'YXZ'); w.position.set(x, 0.33, z); o.add(w); const c = new Mesh(new CylinderGeometry(0.19, 0.19, 0.21, 20), M.steel); c.rotation.copy(w.rotation); c.position.copy(w.position); o.add(c); } } else o.add(box(1, 0.8, 0.02, M.steel, 0, 0.55, 0.01)); }
    group.add(shaded(o)); return o;
  });
  const s0 = film.shapes[0], at = film.things[0]; hard.uHard.value.set(0, 0, 0, 0);
  if (s0.kind === 'block' && !s0.tray) { hard.uHard.value.set(1, at[2] - s0.half[2], 0, 0); hard.uHardAt.value.set(at[0], s0.half[0] - (s0.round > 0.05 ? 0.12 : 0), at[1] + s0.half[1], 0); }
  if (s0.kind === 'pole') { hard.uHard.value.set(2, 0, 0, 0); hard.uHardAt.value.set(at[0], at[2], s0.r, 0); }
  let was = -1;
  return { group, show(t, k, q) {
    const a = film.things[k], b = film.things[Math.min(k + 1, film.things.length - 1)], early = Math.min(0, t), t0 = film.things[1] || a, step = film.times[1] || 1;
    all.forEach((o, i) => { const [x, y, z, yaw] = [0, 1, 2, 3].map(j => a[i * 4 + j] + (b[i * 4 + j] - a[i * 4 + j]) * q + (early ? (t0[i * 4 + j] - film.things[0][i * 4 + j]) / step * early : 0)), s = film.shapes[i]; o.position.set(x, y, z); if (s.tray) { const r = s.rot; o.rotation.set(0, 0, Math.atan2(r[1], r[0])); } else o.rotation.set(0, yaw, 0); if (o.comb && was !== k) o.comb.set2(film.fronts[k][i]); }); was = k;
  }, dispose() { group.traverse(m => m.geometry?.dispose()); } };
}
