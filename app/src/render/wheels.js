// Where a car's wheels go for the player's rim and tyre sizes, and the shapes of the wheel styles in the garage.
import { BufferAttribute, BufferGeometry, Matrix4, Vector3 } from 'three';
import { MeshB } from '../world/build/mesh.js';
import { measuring, mounted, sizesOf, tall } from '../physics/tyre-size.js';
import { LINEAR, METAL, PAINT, PLAIN } from './materials.js';

const WHEEL = 3.74; // wheel radius of a model that does not say
const MM = 0.0108; // ride height in millimetres to game units
const LIP = 17.5, OUT = 12, SEAT = 8; // mm: how high a rim's edge stands above its diameter, how far it reaches past the tyre's bead on each side, and how far up the drawn tyre ends, hidden behind that edge

/**
 * wheels: from the model. look: from lookOf(). id: of the car, for its sizes. ride: millimetres.
 * Returns { ride: how far the body goes up, sizes: from sizesOf(), w: [{ size, y centre, r radius, hw half width of the tyre, own and usual: the same and half the rim's width on the rim that the tyre is measured on, rim: where the tyre ends on it, bead: half the rim's width,
 * lip, out: radius and half width of the rim's edge, s and ws: scale of a model's wheel that keeps its own tyre, k: rim share of the radius }] }, in game units.
 */
export function wheelLayout(wheels, look, { id, ride = 0 } = {}) {
  const sizes = sizesOf(id, wheels, look);
  let up = 0;
  const w = wheels.map(wheel => {
    const axle = wheel.x > 0 ? 'front' : 'back', size = sizes.now[axle], [, , d, j] = size, u = sizes.unit[axle], r = tall(size) / 2 * u, disc = d * 12.7;
    up += r - (wheel.y || WHEEL);
    return { size, y: r, r, hw: mounted(size) / 2 * u, own: size[0] / 2 * u, usual: measuring(size) * 12.7 * u, rim: (disc + SEAT) * u, bead: j * 12.7 * u, lip: (disc + LIP) * u, out: (j * 12.7 + OUT) * u, s: r / (wheel.r || WHEEL), ws: mounted(size) / mounted(sizes.stock[axle]), k: (disc + SEAT) * u / r };
  });
  return { ride: wheels.length ? up / wheels.length + ride * MM : 0, sizes, w };
}

const DARK = [0.05, 0.05, 0.06], STEEL = [0.34, 0.35, 0.38], CHROME = [0.86, 0.87, 0.9], FINISH = [1, 1, 1];
const about = { x: a => new Matrix4().makeRotationX(a), y: a => new Matrix4().makeRotationY(a) };

/** Adds a copy of mesh b to a, moved by a matrix. */
function append(a, b, matrix) {
  const p = new Vector3();
  for (let i = 0; i < b.a.length; i += 12) {
    const v = b.a.slice(i, i + 12);
    a.a.push(...p.fromArray(v, 0).applyMatrix4(matrix), ...p.fromArray(v, 3).transformDirection(matrix), ...v.slice(6));
  }
}

function spoke(m, angle, width, y, r0, r1, thick, tilt) {
  const b = new MeshB(), matrix = about.y(angle).multiply(new Matrix4().makeTranslation((r0 + r1) / 2, y, 0));
  b.box(0, 0, 0, r1 - r0, thick, width, FINISH, PAINT);
  append(m, b, tilt ? matrix.multiply(tilt) : matrix);
}

/** What every style has, its edge at radius 1: a backing so you cannot see through, barrel, brake rotor, outer lip and hub. */
function common(m, { lip = true, hub = 0.66 } = {}) {
  m.cyl(0, -0.75, 0, 0.95, 0.03, 24, DARK, PLAIN);
  m.lathe([[0.97, -0.9], [0.97, 0.86]], 28, STEEL, METAL);
  m.cyl(0, -0.5, 0, 0.72, 0.12, 24, [0.55, 0.55, 0.58], METAL);
  if (lip) m.lathe([[0.97, 0.86], [1, 0.88], [1, 0.94], [0.9, 0.94], [0.88, 0.9]], 28, FINISH, PAINT);
  if (hub) {
    m.cyl(0, hub, 0, 0.21, 0.26, 14, FINISH, PAINT);
    m.cyl(0, hub + 0.26, 0, 0.11, 0.04, 12, CHROME, METAL);
  }
}

/** A spoke that follows a curve: a flat face with slanted sides. wide, top: r => half its width, height of its face. */
function arm(m, angle, [r0, r1], wide, top, thick, steps = 5) {
  const b = new MeshB(), rows = Array.from({ length: steps + 1 }, (_, i) => { const r = r0 + (r1 - r0) * i / steps, w = wide(r), y = top(r); return [[r, y - thick, -w], [r, y - 0.03, -w], [r, y, -w * 0.72], [r, y, w * 0.72], [r, y - 0.03, w], [r, y - thick, w]]; });
  for (let i = 0; i < steps; i++) for (let k = 0; k < 5; k++) b.quad(rows[i][k], rows[i][k + 1], rows[i + 1][k + 1], rows[i + 1][k], FINISH, PAINT);
  append(m, b, about.y(angle));
}
const mix = (a, b, t) => a + (b - a) * Math.min(1, Math.max(0, t));

const times = (n, f) => { for (let k = 0; k < n; k++) f(k); };
/** clear(r0, r1): how high the back of anything between two radii has to stay for the car's brake; below -1 where there is none. Real wheels for big brakes have a flatter face for the same reason. */
const STYLES = {
  five(m, clear) { const up = Math.max(0, clear(0.18, 0.92) - 0.7); common(m); times(5, k => { spoke(m, k * 1.25664, 0.26, 0.8 + up, 0.18, 0.92, 0.13); spoke(m, k * 1.25664, 0.4, 0.76 + up, 0.18, 0.52, 0.12); }); },
  ten(m, clear) { const up = Math.max(0, clear(0.2, 0.92) - 0.74); common(m); times(5, k => { for (const d of [-0.12, 0.12]) spoke(m, k * 1.25664 + d, 0.12, 0.8 + up, 0.2, 0.92, 0.12); }); },
  mesh(m, clear) {
    const up = Math.max(0, clear(0.2, 0.92) - 0.73);
    common(m);
    times(16, k => { spoke(m, k * 0.3927, 0.07, 0.8 + up, 0.2, 0.92, 0.08, about.y(0.32)); spoke(m, k * 0.3927 + 0.196, 0.07, 0.77 + up, 0.2, 0.92, 0.08, about.y(-0.32)); });
    m.lathe([[0.5, 0.84 + up], [0.6, 0.84 + up]], 28, FINISH, PAINT);
    m.lathe([[0.6, 0.84 + up], [0.5, 0.84 + up]], 28, FINISH, PAINT);
  },
  dish(m, clear) { // a deep polished lip, and a bolted center whose spokes fall away towards the hub
    const face = Math.max(0.4, clear(0.3, 0.92) + 0.11), deep = Math.max(face - 0.14, clear(0.1, 0.34) + 0.11), top = r => Math.max(mix(deep, face, (r - 0.24) / 0.5), clear(r - 0.1, r + 0.1) + 0.12);
    common(m, { lip: false, hub: deep - 0.25 });
    m.lathe([[0.97, 0.9], [1, 0.92], [1, 0.95], [0.965, 0.95], [0.945, 0.92], [0.925, face + 0.02]], 48, CHROME, METAL);
    m.lathe([[0.925, face + 0.02], [0.84, face + 0.02], [0.825, face - 0.1]], 48, FINISH, PAINT);
    times(6, k => arm(m, k * 1.0472, [0.16, 0.85], r => mix(0.15, 0.1, (r - 0.2) / 0.35) + mix(0, 0.05, (r - 0.66) / 0.2), top, 0.11, 7));
    times(18, k => m.cyl(Math.cos(k * 0.34907) * 0.882, face + 0.02, Math.sin(k * 0.34907) * 0.882, 0.014, 0.02, 6, CHROME, METAL));
  },
  fan(m, clear) {
    const face = Math.max(0.6, clear(0.2, 0.92));
    common(m, { hub: face + 0.02 });
    m.lathe([[0.92, face], [0.2, face]], 28, FINISH, PAINT);
    times(12, k => spoke(m, k * 0.5236, 0.2, face + 0.08, 0.24, 0.9, 0.05, about.x(0.75)));
  },
  steel(m, clear) {
    const face = Math.max(0.62, clear(0.15, 0.94));
    common(m, { hub: 0 });
    m.lathe([[0.97, 0.86], [0.9, face], [0.8, face + 0.06], [0.72, face], [0.15, face]], 28, FINISH, PAINT);
    times(8, k => { const b = new MeshB(); b.box(0, 0, 0, 0.17, 0.02, 0.17, DARK, PLAIN); append(m, b, about.y(k * 0.7854 + 0.39).multiply(new Matrix4().makeTranslation(0.55, face + 0.015, 0))); });
    m.cyl(0, face, 0, 0.3, 0.09, 16, CHROME, METAL);
  },
  bead(m, clear) {
    const face = Math.max(0.63, clear(0.18, 0.8) + 0.13);
    common(m, { lip: false, hub: face - 0.13 });
    m.lathe([[1.03, 0.97], [0.8, 0.97]], 30, [0.1, 0.1, 0.11], METAL);
    m.lathe([[0.8, 0.97], [0.78, face - 0.13]], 30, FINISH, PAINT);
    times(16, k => m.cyl(Math.cos(k * 0.3927) * 0.915, 0.97, Math.sin(k * 0.3927) * 0.915, 0.03, 0.05, 6, CHROME, METAL));
    times(6, k => arm(m, k * 1.0472, [0.16, 0.8], r => mix(0.17, 0.13, (r - 0.2) / 0.2) + mix(0, 0.05, (r - 0.55) / 0.25), () => face, 0.13, 3));
  },
};

/** What a style's shape has to clear, for wheelShape(). room: from roomIn() in wheels/brake-room.js, or nothing. size: as in tyre-size.js. */
export function clearOf(room, [, , d, j]) {
  const edge = j * 12.7 + OUT, lip = d * 12.7 + LIP;
  return room && ((r0, r1) => { let least = Infinity; for (let r = r0 * lip; r <= r1 * lip; r += 4) least = Math.min(least, room(r)); return 0.95 * (1 - least / edge); });
}

/** One wheel part as 12-number vertices, outer side to +Z, radius and half width 1. style: a wStyle, or 'tyre' with its rim share. clear: from clearOf(). */
export function wheelShape(style, k, clear = () => -9) {
  const m = new MeshB(), out = new MeshB();
  if (style === 'tyre') m.lathe([[k, -0.94], [0.95, -1], [1, -0.62], [1, 0.62], [0.95, 1], [k, 0.94]], 30, [0.045, 0.045, 0.05], PLAIN);
  else (STYLES[style] || STYLES.five)(m, clear);
  append(out, m, about.x(Math.PI / 2));
  return out.a;
}

/** The same as geometry with one group per material: { geometry, materials }. */
export function wheelGeometry(style, k, clear) {
  const a = wheelShape(style, k, clear), n = a.length / 12, materials = [...new Set(Array.from({ length: n }, (_, i) => a[i * 12 + 11]))];
  const geometry = new BufferGeometry(), position = new Float32Array(n * 3), normal = new Float32Array(n * 3), color = new Uint16Array(n * 3);
  let at = 0;
  materials.forEach((kind, g) => {
    const from = at;
    for (let i = 0; i < a.length; i += 12) {
      if (a[i + 11] !== kind) continue;
      for (let j = 0; j < 3; j++) {
        position[at * 3 + j] = a[i + j];
        normal[at * 3 + j] = a[i + 3 + j];
        color[at * 3 + j] = LINEAR[Math.round(a[i + 6 + j] * 255)];
      }
      at++;
    }
    geometry.addGroup(from, at - from, g);
  });
  geometry.setAttribute('position', new BufferAttribute(position, 3));
  geometry.setAttribute('normal', new BufferAttribute(normal, 3));
  geometry.setAttribute('color', new BufferAttribute(color, 3, true));
  return { geometry, materials };
}
