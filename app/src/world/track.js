// The track on screen. Slice 2 builds the skid pad; circuits, touge and off-road come in slice 3.
import { CanvasTexture, Group, InstancedMesh, LatheGeometry, Mesh, MeshStandardMaterial, Object3D, RepeatWrapping, SRGBColorSpace, Vector2 } from 'three';
import { padPaint } from './pad-paint.js';
import { createShapes } from './shapes.js';

const ASPHALT = [0.16, 0.165, 0.18], WORN = [0.13, 0.135, 0.15], CONCRETE = [0.6, 0.6, 0.6], GROUND = [0.38, 0.4, 0.36], STEEL = [0.5, 0.52, 0.55];
const WALLS = [[0.62, 0.58, 0.52], [0.5, 0.53, 0.58], [0.68, 0.66, 0.62], [0.42, 0.46, 0.53], [0.56, 0.47, 0.42]];
const PARKED = [[0.72, 0.73, 0.75], [0.12, 0.13, 0.15], [0.45, 0.08, 0.07], [0.1, 0.2, 0.4], [0.35, 0.36, 0.38]];
const TURN = Math.PI * 2;

/** The surface's fine grain, as a texture that repeats every `size` units. */
function grain(size, strength) {
  const n = 256, canvas = document.createElement('canvas'), g = canvas.getContext('2d');
  canvas.width = canvas.height = n;
  const img = g.createImageData(n, n);
  let s = 7;
  for (let i = 0; i < n * n; i++) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const r = s / 4294967296, v = 255 * (1 - strength * (r > 0.96 ? -0.4 : r));
    img.data.set([v, v, v, 255], i * 4);
  }
  g.putImageData(img, 0, 0);
  const t = new CanvasTexture(canvas);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  t.repeat.setScalar(1 / size);
  return t;
}
/** Texture coordinates from the ground position. */
function groundUV(geometry) {
  const p = geometry.getAttribute('position'), uv = p.clone();
  uv.itemSize = 2;
  uv.array = new Float32Array(p.count * 2);
  uv.count = p.count;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i), p.getZ(i));
  return geometry.setAttribute('uv', uv);
}
const flat = (s, x0, z0, x1, z1, y, col) => s.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], col);

function layer(shapes, order, texture) {
  const g = shapes.geometry();
  if (texture) groundUV(g);
  const m = new Mesh(g, new MeshStandardMaterial({ vertexColors: true, map: texture || null, roughness: 0.92, polygonOffset: true, polygonOffsetFactor: -order, polygonOffsetUnits: -order }));
  m.receiveShadow = true;
  return m;
}

function pad(track, p) {
  const base = createShapes(), worn = createShapes(), paint = createShapes(), lines = padPaint(track.layout, p);
  flat(base, p.x0, p.z0, p.x1, p.z1, 0.3, ASPHALT);
  for (const q of [[p.x0 - 40, p.z0 - 40, p.x1 + 40, p.z0], [p.x0 - 40, p.z1, p.x1 + 40, p.z1 + 40], [p.x0 - 40, p.z0, p.x0, p.z1], [p.x1, p.z0, p.x1 + 40, p.z1]]) flat(base, ...q, 0.25, CONCRETE);
  const ring = (s, x, z, r, half, y, col) => {
    const n = Math.max(48, Math.round(r / 7)), at = (k, rr) => [x + Math.cos(k / n * TURN) * rr, y, z + Math.sin(k / n * TURN) * rr];
    for (let k = 0; k < n; k++) s.quad(at(k, r - half), at(k + 1, r - half), at(k + 1, r + half), at(k, r + half), col);
  };
  for (const [x, z, r, half, col] of lines.rings) {
    if (half > 2) ring(worn, x, z, r, 26, 0.42, WORN); // polished, darker driving line under the paint
    ring(paint, x, z, r, half, 0.6, col);
  }
  for (const [x0, z0, x1, z1, half, col] of lines.lines) {
    const l = Math.hypot(x1 - x0, z1 - z0) || 1, nx = -(z1 - z0) / l * half, nz = (x1 - x0) / l * half;
    paint.quad([x0 + nx, 0.6, z0 + nz], [x1 + nx, 0.6, z1 + nz], [x1 - nx, 0.6, z1 - nz], [x0 - nx, 0.6, z0 - nz], col);
  }
  for (const [x, z] of lines.boxes) for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) {
    flat(paint, x - 60 + c * 20, z - 30 + r * 20, x - 40 + c * 20, z - 10 + r * 20, 0.65, (r + c) % 2 ? [0.95, 0.95, 0.95] : [0.05, 0.05, 0.05]);
  }
  return [layer(base, 1, grain(90, 0.35)), layer(worn, 2, grain(90, 0.35)), layer(paint, 3)];
}

/** Fence, light towers, control tower, and a plain block for everything else the car can hit. */
function surroundings(p, colliders) {
  const s = createShapes();
  for (const x of [p.x0 - 70, (p.x0 + p.x1) / 2, p.x1 + 70]) for (const z of [p.z0 - 70, p.z1 + 70]) {
    s.box(x, 55, z, 5, 110, 5, STEEL);
    s.box(x, 112, z, 30, 10, 4, [0.25, 0.26, 0.3]);
  }
  const tx = p.x1 + 190, tz = (p.z0 + p.z1) / 2;
  s.box(tx, 40, tz, 60, 80, 60, [0.82, 0.83, 0.86]);
  s.box(tx, 88, tz, 74, 16, 74, [0.1, 0.13, 0.18]);
  s.box(tx, 98, tz, 80, 4, 80, [0, 0.2, 0.6]);
  const w = p.x1 - p.x0 + 220, d = p.z1 - p.z0 + 220;
  for (const y of [10, 19]) {
    for (const z of [p.z0 - 110, p.z1 + 110]) s.box((p.x0 + p.x1) / 2, y, z, w, 1, 1, STEEL);
    for (const x of [p.x0 - 110, p.x1 + 110]) s.box(x, y, (p.z0 + p.z1) / 2, 1, 1, d, STEEL);
  }
  colliders.b.forEach(([x, z, hx, hz, yaw], i) => {
    if (Math.max(hx, hz) < 1) s.box(x, 10, z, hx * 2, 20, hz * 2, STEEL, yaw); // fence posts
    else if (Math.min(hx, hz) < 7 && Math.max(hx, hz) === 16) s.box(x, 8, z, hx * 2, 16, hz * 2, PARKED[i % PARKED.length], yaw);
    else if (Math.min(hx, hz) > 31) s.box(x, 0, z, hx * 2, 120 + (i * 97) % 260, hz * 2, WALLS[i % WALLS.length], yaw);
  });
  const m = new Mesh(s.geometry(), new MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }));
  m.receiveShadow = true;
  return m;
}

const coneShape = new LatheGeometry([[4.4, 0], [4.4, 0.8], [3.4, 0.8], [2.3, 4.4], [1.8, 6.6], [0.35, 11], [0, 11]].map(q => new Vector2(...q)), 12);
function coneTexture() {
  const c = document.createElement('canvas'), g = c.getContext('2d');
  c.width = 1; c.height = 6;
  ['#ff6a10', '#ff6a10', '#f5f5f5', '#ff6a10', '#141416', '#141416'].forEach((col, i) => { g.fillStyle = col; g.fillRect(0, i, 1, 1); });
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.magFilter = 1003; // hard edges between the bands
  t.generateMipmaps = false;
  t.minFilter = 1003;
  return t;
}

/** track: sim.track, pad: sim.pad, colliders: the track's collider file. */
export function createTrack({ track, pad: p, colliders }) {
  const group = new Group(), ground = createShapes();
  flat(ground, p.x0 - 15000, p.z0 - 15000, p.x1 + 15000, p.z1 + 15000, 0, GROUND);
  group.add(layer(ground, 0, grain(420, 0.3)), ...pad(track, p), surroundings(p, colliders));

  const cones = new InstancedMesh(coneShape, new MeshStandardMaterial({ map: coneTexture(), roughness: 0.6 }), 400);
  cones.castShadow = true;
  cones.frustumCulled = false;
  const lamps = new InstancedMesh(lampShape(), new MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }), Math.max(1, colliders.props.length));
  lamps.frustumCulled = false;
  group.add(cones, lamps);

  const at = new Object3D(), tip = new Object3D();
  at.add(tip);
  const put = (mesh, i, thing, lift) => {
    at.position.set(thing.x, Math.sin(thing.tilt) * lift, thing.y);
    at.rotation.set(0, -thing.dir, 0);
    tip.rotation.set(0, thing.spin, -thing.tilt, 'ZYX');
    at.updateMatrixWorld(true);
    mesh.setMatrixAt(i, tip.matrixWorld);
  };
  return {
    group,
    /** state: sim.state. Cones and lamp posts can be knocked over. */
    update(state) {
      cones.count = Math.min(state.cones.length, 400);
      for (let i = 0; i < cones.count; i++) put(cones, i, state.cones[i], 3.6);
      lamps.count = state.props.length;
      state.props.forEach((q, i) => put(lamps, i, q, 2));
      cones.instanceMatrix.needsUpdate = lamps.instanceMatrix.needsUpdate = true;
    },
    dispose() { group.traverse(o => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose?.(); }); },
  };
}
function lampShape() {
  const s = createShapes();
  s.box(0, 36, 0, 3, 72, 3, STEEL);
  s.box(0, 73, 0, 16, 5, 4, [0.9, 0.9, 0.85]);
  return s.geometry();
}
