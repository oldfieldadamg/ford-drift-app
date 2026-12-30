// The handbrake of a car that drifts: a tall lever of its own on the console, close beside the wheel, with a cylinder that works on the rear brakes only, as drift cars have it. Shown in Drift only; every car keeps what it came with. The shape is our own.
import { BoxGeometry, BufferAttribute, BufferGeometry, CylinderGeometry, Group, LatheGeometry, Matrix4, Mesh, Quaternion, Vector2, Vector3 } from 'three';
import { METAL, PLAIN } from '../render/materials.js';

/** How far below the middle of the wheel the console is where the lever stands, in the car's units, read off each cabin; beside: how far from the rim, if there is not room for the usual. A car without a line here has none, and the driver keeps both hands on the wheel. */
export const CONSOLES = {
  mustang: { deep: 2.55 }, ford_mustang_dark_horse_2024: { deep: 2.55 }, ford_mustang_gtd_2025: { deep: 2.65 }, ford_shelby_gt500_2020: { deep: 2.8 }, ford_mustang_mach1_2021: { deep: 3.1 }, ford_gt_2017: { deep: 2.4 }, ford_gt40_1968: { deep: 3.35 },
  chevrolet_corvette_c8: { deep: 2.5 }, porsche_911_gt3rs_992_2023: { deep: 1.9 }, porsche_911_turbo_s_2021: { deep: 2.5 }, toyota_ae86_trueno: { deep: 3.9 }, toyota_ae86_trueno_coupe_beams: { deep: 4.4 }, bmw_525i_e34_1990: { deep: 3.4 }, nissan_silvia_s13_1992: { deep: 3.6 }, cartoon_sports_car_orig: { deep: 5.3 },
  general: { deep: 3.2 }, // the cockpit of cars that are empty inside
};
const BESIDE = 1.1, BEHIND = 0.35, BELOW = 0.15; // where the middle of its grip is: from the rim to the middle of the car, from the wheel's middle to the driver, and below it
const LEAN = 0.38, PULL = 0.27, AXLE = 0.32; // how much further forward the grip is than the foot at rest; how far it is pulled (radians); how high its bolt is above the console
const LONG = 1.2, R = 0.165; // the grip: 12 cm long and 33 mm thick
const Z = new Vector3(0, 0, 1);

/** For one wheel. rim: from findRim() or rimOf(). way: 1 if the middle of the car is to the driver's right. Returns { at: the middle of its grip now, up: along it, r, foot, turn, axle, to(pull): 0 to 1 }. */
export function createHandbrake(rim, way, { deep, beside = BESIDE }) {
  const middle = new Vector3().setFromMatrixPosition(rim.straight), wide = rim.at(rim.homes.R).out;
  const rest = new Vector3(middle.x - BEHIND, middle.y - BELOW, middle.z + way * (wide + beside)), foot = new Vector3(rest.x - LEAN, middle.y - deep, rest.z), axle = foot.clone(), turn = new Quaternion();
  axle.y += AXLE;
  const axis = rest.clone().sub(axle).normalize(), bar = {
    at: rest.clone(), up: axis.clone(), r: R, foot, turn, axle, axis, long: rest.distanceTo(axle),
    to(pull) {
      turn.setFromAxisAngle(Z, pull * PULL);
      bar.at.copy(rest).sub(axle).applyQuaternion(turn).add(axle); bar.up.copy(axis).applyQuaternion(turn);
    },
  };
  return bar;
}

/** Several shapes as one, each with its colour (as light, 0 to 1). */
function joined(parts) {
  const all = parts.map(([g, color, m]) => { const one = g.index ? g.toNonIndexed() : g; if (m) one.applyMatrix4(m); return [one, color]; }), n = all.reduce((sum, [g]) => sum + g.attributes.position.count, 0), out = new BufferGeometry(), colors = new Float32Array(n * 3);
  for (const name of ['position', 'normal']) { const a = new Float32Array(n * 3); let i = 0; for (const [g] of all) { a.set(g.attributes[name].array, i); i += g.attributes[name].array.length; } out.setAttribute(name, new BufferAttribute(a, 3)); }
  let i = 0; for (const [g, c] of all) for (let k = 0; k < g.attributes.position.count; k++, i += 3) colors.set(c, i);
  out.setAttribute('color', new BufferAttribute(colors, 3));
  return out;
}
const BLACK = [0.02, 0.02, 0.022], RUBBER = [0.012, 0.012, 0.013], ALU = [0.55, 0.56, 0.58], STEEL = [0.3, 0.3, 0.31], RED = [0.42, 0.025, 0.02];
const put = (x, y, z) => new Matrix4().makeTranslation(x, y, z), lying = (x, y, z) => put(x, y, z).multiply(new Matrix4().makeRotationZ(Math.PI / 2));

/** The lever to look at. kinds: the materials of the cars there. Returns { group, update(): after bar.to() }. */
export function drawHandbrake(bar, kinds) {
  const group = new Group(), arm = new Group(), h = bar.long - LONG / 2, long = bar.long + LONG / 2, ribs = [];
  for (let k = 0; k <= 48; k++) { const t = k / 48, end = Math.min(1, Math.min(t, 1 - t) * 14); ribs.push(new Vector2(R * (0.72 + 0.28 * Math.sqrt(end)) - (k % 4 === 0 && k > 2 && k < 46 ? 0.012 : 0), h + t * LONG)); }
  const stand = new Mesh(joined([
    [new BoxGeometry(1.15, 0.05, 0.62), BLACK, put(0.12, 0.025, 0)], ...[-0.15, 0.15].map(z => [new BoxGeometry(0.85, 0.42, 0.045), BLACK, put(0.1, 0.25, z)]), // the plate on the console and two cheeks
    ...[[-0.33, -0.23], [-0.33, 0.23], [0.58, -0.23], [0.58, 0.23]].map(([x, z]) => [new CylinderGeometry(0.05, 0.05, 0.05, 6), STEEL, put(x, 0.07, z)]),
    [new CylinderGeometry(0.06, 0.06, 0.42, 12), STEEL, put(0, AXLE, 0).multiply(new Matrix4().makeRotationX(Math.PI / 2))],
    [new CylinderGeometry(0.125, 0.125, 0.62, 16), ALU, lying(0.72, AXLE - 0.05, 0)], [new CylinderGeometry(0.15, 0.15, 0.08, 16), STEEL, lying(0.44, AXLE - 0.05, 0)], [new CylinderGeometry(0.07, 0.07, 0.16, 6), RED, lying(1.1, AXLE - 0.05, 0)], // the brake cylinder and its hose
  ]), kinds[PLAIN]);
  const rod = new Mesh(joined([[new CylinderGeometry(0.075, 0.1, h + 0.02, 12), ALU, put(0, h / 2, 0)], [new BoxGeometry(0.24, 0.36, 0.2), STEEL, put(0, 0.02, 0)], [new CylinderGeometry(0.1, 0.12, 0.05, 20), ALU, put(0, long + 0.015, 0)]]), kinds[METAL]);
  const grip = new Mesh(joined([[new LatheGeometry(ribs, 24), RUBBER]]), kinds[PLAIN]);
  for (const m of [stand, rod, grip]) { m.frustumCulled = false; m.castShadow = m.receiveShadow = true; }
  stand.position.copy(bar.foot); arm.position.copy(bar.axle);
  const up = new Vector3(0, 1, 0), lean = new Quaternion().setFromUnitVectors(up, bar.axis);
  arm.add(rod, grip); group.add(stand, arm);
  const update = () => arm.quaternion.copy(bar.turn).multiply(lean);
  update();
  return { group, update };
}
