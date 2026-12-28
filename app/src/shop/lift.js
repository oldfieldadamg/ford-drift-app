// The lift in the floor of the tuner shop, under the car: two platforms on double scissors that take it by its sills and leave the wheels hanging. Loaded with the room (room.js).
// Sizes and rise are those of a real one, its speed is not: docs/tuner-shop.md.
import { BoxGeometry, CylinderGeometry, DoubleSide, Group, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial, Quaternion, Vector3 } from 'three';
import { springsOf } from '../physics/jumps.js';
import { clamp } from '../physics/util.js';
import { DRAWN, onRoad } from '../render/contact.js';
import { restFlex } from '../render/flex.js';

/** Metres. rise: as far as it could go. clear: it stops when the wheels are this far off the floor, enough to work on them; higher up one would only see that most models have nothing underneath. pit: half length, half width, how far its middle is from the car's, depth. */
export const LIFT = { rise: 1.79, clear: 0.3, pit: [0.74, 0.295, 0.757, 0.32] };
const [LONG, WIDE, OFF, DEEP] = LIFT.pit;
const ARM = 1.3, FOOT = -0.27, HEAD = -0.1, FIX = -0.63; // length of a scissor's arm between its pivots; their height above the floor below, and under the platform's top above; where the pivots that stay in place are
const PAD = [0.5, 0.05]; // rubber blocks: how far before and behind the middle, and how high at least
const GIVE = 0.2; // units that the tyres of a standing car give way
const PACE = 0.32, SOFT = 0.35; // metres a second, about eight times a real one; seconds in which it stops gently
const PARTS = ['body', 'drive']; // kinds of parts in the SHOP that sit under the car: it goes up for them by itself

/** Lowest points of a car's body over the platforms and over each block, in its own units, and the middle between its axles. */
function under(car, metre) {
  car.shell.updateMatrix(); // a car that was just chosen has not been drawn yet, and only drawing brings this up to date
  const { geometry, matrix } = car.shell, at = geometry.getAttribute('position'), index = geometry.index, x = car.wheels.map(w => w.x), mid = x.length ? (Math.max(...x) + Math.min(...x)) / 2 : 0;
  const blocks = [-1, 1].flatMap(a => [-1, 1].map(b => ({ x: mid + a * PAD[0] * metre, z: b * OFF * metre, y: Infinity }))), p = [new Vector3(), new Vector3(), new Vector3()];
  let low = Infinity;
  for (let i = 0, n = index ? index.count : at.count; i + 2 < n; i += 3) {
    for (let k = 0; k < 3; k++) {
      const v = p[k].fromBufferAttribute(at, index ? index.getX(i + k) : i + k).applyMatrix4(matrix);
      if (Math.abs(v.x - mid) < LONG * metre && Math.abs(Math.abs(v.z) - OFF * metre) < WIDE * metre) low = Math.min(low, v.y);
    }
    const [a, b, c] = p, d = (b.z - c.z) * (a.x - c.x) + (c.x - b.x) * (a.z - c.z);
    if (Math.abs(d) < 1e-9) continue;
    for (const o of blocks) { // the height of this face over the block's middle
      const u = ((b.z - c.z) * (o.x - c.x) + (c.x - b.x) * (o.z - c.z)) / d, v = ((c.z - a.z) * (o.x - c.x) + (a.x - c.x) * (o.z - c.z)) / d;
      if (u >= 0 && v >= 0 && u + v <= 1) o.y = Math.min(o.y, u * a.y + v * b.y + (1 - u - v) * c.y);
    }
  }
  low = Math.min(low, ...blocks.map(o => o.y));
  if (low > 1e6) low = 0.2 * metre; // nothing there
  for (const o of blocks) if (o.y > 1e6) o.y = low;
  return { mid, blocks: blocks.map(o => o.y), low };
}

/** metre: units in one. env: what steel mirrors. */
export function createLift(metre, env) {
  const group = new Group(), move = new Matrix4(), place = new Vector3(), turn = new Quaternion(), size = new Vector3(), Z = new Vector3(0, 0, 1);
  const paint = (color, metalness, roughness, more) => new MeshStandardMaterial({ color, metalness, roughness, envMap: env, envMapIntensity: 0.5, ...more });
  const steel = paint('#8b939c', 0.8, 0.4), blue = paint('#1b55b8', 0.2, 0.45), dark = paint('#2b3038', 0.4, 0.55), rubber = paint('#0c0d0f', 0, 0.9), yellow = paint('#d99a10', 0.1, 0.5), pit = paint('#1a1c1f', 0, 1, { side: DoubleSide });
  const many = (geometry, material, n) => { const m = new InstancedMesh(geometry, material, n); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; group.add(m); return m; };
  const block = new BoxGeometry(1, 1, 1), round = new CylinderGeometry(1, 1, 1, 14).rotateX(Math.PI / 2), upright = new CylinderGeometry(1, 1, 1, 18);
  const plates = many(block, dark, 2), edges = many(block, yellow, 4), arms = many(block, blue, 16), pins = many(round, steel, 16), rams = many(upright, steel, 4), barrels = many(upright, dark, 2), blocks = many(upright, rubber, 4), walls = many(block, pit, 10);
  group.scale.setScalar(metre);
  const put = (mesh, i, x, y, z, a, b, c, tilt = 0) => mesh.setMatrixAt(i, move.compose(place.set(x, y, z), turn.setFromAxisAngle(Z, tilt), size.set(a, b, c)));
  [-1, 1].forEach((s, k) => { // the hole in the floor; room.js leaves it open
    const y = -DEEP / 2, z = s * OFF;
    put(walls, k * 5, 0, -DEEP, z, LONG * 2, 0.02, WIDE * 2);
    for (const e of [-1, 1]) { put(walls, k * 5 + 1.5 + e / 2, e * LONG, y, z, 0.02, DEEP, WIDE * 2); put(walls, k * 5 + 3.5 + e / 2, 0, y, z + e * WIDE, LONG * 2, DEEP, 0.02); }
  });

  let high = 0, off = 0, top = 0, speed = 0, chosen, kind, body, seen, sill = 0, tall = [0, 0, 0, 0];
  /** Everything at its place, for platforms this high. */
  function build() {
    const half = (top - FOOT + HEAD) / 2, sin = clamp(half / ARM, 0, 1), tilt = Math.asin(sin), far = ARM * Math.cos(tilt), low = FOOT, on = top - 0.012;
    [-1, 1].forEach((s, k) => {
      const z = s * OFF;
      put(plates, k, 0, on - 0.03, z, LONG * 2 - 0.03, 0.06, WIDE * 2 - 0.03);
      for (const e of [-1, 1]) put(edges, k * 2 + (e + 1) / 2, 0, on - 0.029, z + e * (WIDE - 0.02), LONG * 2 - 0.028, 0.064, 0.012);
      for (let stage = 0; stage < 2; stage++) {
        const y = low + half * (stage + 0.5), x = FIX + far / 2;
        [-1, 1].forEach((side, n) => [-1, 1].forEach((lean, m) => put(arms, k * 8 + stage * 4 + n * 2 + m, x, y, z + side * (0.215 + m * 0.035), ARM + 0.07, 0.085, 0.026, lean * tilt)));
        put(pins, k * 8 + stage * 4, x, y, z, 0.022, 0.022, 0.55);
        put(pins, k * 8 + stage * 4 + 1, FIX, low + half * stage, z, 0.02, 0.02, 0.55);
        put(pins, k * 8 + stage * 4 + 2, FIX + far, low + half * stage, z, 0.03, 0.03, 0.55);
        put(pins, k * 8 + stage * 4 + 3, stage ? FIX + far : FIX, low + half * 2, z, 0.024, 0.024, 0.55);
      }
      // the ram pushes from the lower arms' foot against the upper arms
      const from = [FIX + 0.16, low + 0.03], to = [FIX + far * 0.3, low + half * 1.3], [dx, dy] = [to[0] - from[0], to[1] - from[1]], long = Math.hypot(dx, dy), lean = Math.atan2(dy, dx) - Math.PI / 2;
      const piece = (mesh, i, a, b, r) => put(mesh, i, from[0] + dx * (a + b) / 2 / long, from[1] + dy * (a + b) / 2 / long, z, r, Math.max(0.001, b - a), r, lean);
      piece(barrels, k, 0, Math.min(long, 0.42), 0.05);
      piece(rams, k * 2, 0, Math.min(long, 0.8), 0.037);
      piece(rams, k * 2 + 1, 0, long, 0.026);
    });
    for (let i = 0; i < 4; i++) put(blocks, i, (i < 2 ? -1 : 1) * PAD[0], top + tall[i] / 2, (i % 2 ? 1 : -1) * OFF, 0.075, tall[i], 0.075);
    for (const m of [plates, edges, arms, pins, rams, barrels, blocks, walls]) m.instanceMatrix.needsUpdate = true;
  }

  return {
    group, pit: walls,
    /** Units that the car's body is above where it stands, and its wheels above the floor. */
    get high() { return high; },
    get off() { return off; },
    get up() { return chosen ?? PARTS.includes(kind); },
    set up(on) { chosen = on; },
    get moving() { return speed !== 0; },
    /**
     * One picture on. car: from render/car.js. pose: gets where the lift holds it. part: the kind of parts that is looked at in the SHOP. calm: without a ride.
     * Returns high.
     */
    step(dt, car, sim, pose, part, calm) {
      if (part !== kind) { kind = part; chosen = undefined; }
      if (car !== seen) { seen = car; body = under(car, metre); }
      // First the blocks meet the sills, then the springs let the wheels hang, and then they leave the floor.
      const rest = car.ride + DRAWN - GIVE, at = [...body.blocks.map(y => (y + rest) / metre - PAD[1]), (body.low + rest) / metre - 0.01];
      sill = Math.max(0, Math.min(...at));
      const { droop } = springsOf(sim.params, false), goal = this.up ? Math.min(LIFT.rise, sill + droop / metre + LIFT.clear) : 0, left = goal - top;
      if (Math.abs(left) < 0.002 || calm) { speed = 0; top = goal; }
      else {
        speed = clamp(clamp(left / SOFT, speed - PACE * 2 * dt, speed + PACE * 2 * dt), -PACE, PACE);
        top = clamp(top + speed * dt, 0, LIFT.rise);
      }
      const out = Math.min(1, 2 * top / Math.max(0.05, sill)); // the blocks come up on their stems before they touch
      tall = body.blocks.map(y => PAD[1] + (clamp((y + rest) / metre - sill, PAD[1], 0.4) - PAD[1]) * out);
      high = Math.max(0, top - sill) * metre;
      const hung = Math.min(1, high / droop);
      off = Math.max(0, high - droop);
      pose.x = 0 - body.mid; // parked with the middle of its wheels over the lift
      restFlex(onRoad(pose), GIVE * (1 - hung));
      pose.rise += high;
      for (let i = 0; i < 4; i++) pose[`lift${i}`] += off;
      build();
      return high;
    },
  };
}
