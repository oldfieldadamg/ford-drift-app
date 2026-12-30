// The adventure trailer in the picture: a car of its own for car.js, with the truck's wheels, tyres and paint. Loaded with the first truck that has one. Its shape: accessories/trailer.js, its driving: physics/trailer.js.
import { packParts, readPart } from '../core/model.js';
import { equipped } from '../physics/accessories.js';
import { CRAWLERS, shod } from '../physics/crawler.js';
import { layout } from '../physics/trailer.js';
import { AS_SOLD } from '../physics/tyre-kinds.js';
import { wrapPi } from '../physics/util.js';
import { armOf, roofOf, shapeOfTrailer, spareAt } from './accessories/trailer.js';
import { UNIT, UNFOLDS } from './accessories/index.js';
import { createCar } from './car.js';
import { DRAWN, onRoad } from './contact.js';
import { carMaterials } from './materials.js';
import { TYRES } from './tyre-fit.js';
import { crawling, restFlex } from './flex.js';
import { readPose } from './pose.js';

const METRE = 1000 * UNIT, MIDDLE = 0.8; // MIDDLE: m in front of the axle, from where stripes count
const GIVE = 0.2; // units that the tyres of a parked trailer give way

/** A shape as a part of a car file. c, sc: middle and scale. */
function part(name, { positions, normals, colors, index, groups }, c, sc) {
  const mat = new Uint8Array(positions.length / 3);
  for (const [kind, start, count] of groups) for (let k = start; k < start + count; k++) mat[index[k]] = kind;
  return { name, c, sc, mat, pos: Int16Array.from(positions, (v, k) => Math.max(-32767, Math.min(32767, Math.round((v * UNIT - c[k % 3]) / sc)))), nor: Int8Array.from(normals, v => Math.round(v * 127)), col: Uint8Array.from(colors), idx: Uint32Array.from(index) };
}

/** The trailer as a model like those of the cars. truck: the truck's own model, whose front wheels it wears. o: from layout(). */
export function trailerModel(truck, o) {
  const { meta, buffer } = truck, ends = [0, 1].map(i => meta.wheels[i]), from = [ends.findIndex(w => w.z < 0), ends.findIndex(w => w.z > 0)], spare = spareAt(o);
  const wheel = (i, name) => ({ ...readPart(buffer, meta.parts.find(p => p.name === `wheel${from[i]}`)), name });
  const parts = [part('body', shapeOfTrailer(o), [MIDDLE * METRE, METRE, 0], 0.0006), wheel(0, 'wheel0'), wheel(1, 'wheel1'), wheel(1, 'wheel2'), ...[-1, 1].map((side, i) => part(`cal${i}`, armOf(o, side), [0, 0, 0], 0.001))];
  const own = i => ({ ...ends[from[i]], x: 0.001, front: 1 }), size = { len: (o.reach - o.tail) * UNIT, wid: 2 * o.out * UNIT, h: (o.top + 330) * UNIT }; // x: just in front, so that it gets the front tyres' size
  const file = packParts(parts);
  return { id: truck.id, mounts: roofOf(o), fit: { ...TYRES[truck.id], spare: undefined }, buffer: file.buffer, meta: { dims: size, towed: true, parts: file.parts, wheels: [own(0), own(1), { ...own(1), x: spare.x * UNIT, z: spare.z * UNIT, spare: spare.y * UNIT }] } };
}

/** light: { env, glare, sky, lamps }, what falls on it, from towing.js. */
export function createTrailer(light) {
  const kinds = carMaterials(null, true), two = [{}, {}], state = {}; // the same shaders as the truck's, with its own place and dirt
  let car, key, o, turn = 0, was;
  return {
    /** What falls on it has changed. */
    shine() { const { env, glare, sky, lamps, indoors } = light; kinds.setEnv(env, glare, indoors); kinds.setLamps(lamps || 0); if (sky) kinds.grime.light(sky); },
    get group() { return car?.group; }, get car() { return car; },
    /** For this truck, as it stands. sim: with the truck's parts and tyres. looks: what car.js's dress() got for the truck. Says whether there is a new one, to be put into the scene. */
    dress(truck, sim, looks) {
      const P = sim.params, on = equipped(shod(CRAWLERS[truck.id], P.size || AS_SOLD, P.kit || { rolls: 1 }), truck.id, P.kit), now = JSON.stringify([truck.id, on.tyre, on.wheels, on.lifted]), fresh = now !== key;
      if (fresh) {
        this.dispose();
        key = now; o = layout(on, truck.id);
        car = createCar(trailerModel(truck, o), kinds);
      }
      car.dress({ ...looks, extras: UNFOLDS, ride: 0, stands: null, builtin: false, clearGlass: false });
      return fresh;
    },
    /** After each step. t: the trailer's body, from createCrawler(), or nothing. Its pose goes into the truck's, as tow. */
    settle(pose, t, truck, track, contact, land, dt) {
      pose.tow = null;
      if (!t || !car) { was = null; return; }
      const [x, y, z] = t.middle(), { X, Y, Z } = t, to = two[turn ^= 1];
      if (was !== t) { was = t; state.a = truck.a; }
      if (Math.hypot(X[0], X[1]) > 0.05) state.a += wrapPi(-Math.atan2(X[1], X[0]) - state.a);
      Object.assign(state, { x: x * METRE, y: -y * METRE, z: z * METRE, gh: z * METRE, vx: truck.vx, vy: truck.vy, sp: truck.sp, gp: Math.asin(Math.max(-1, Math.min(1, X[2]))), gr: Math.atan2(-Y[2], Z[2]), crawl: t, gi: truck.gi });
      t.hubs.forEach((h, i) => { state[`hub${i}`] = h.u * METRE; state[`turn${i}`] = h.angle; });
      readPose(state, to).z += DRAWN;
      contact.settle(to, state, track, car.feet, land, dt);
      pose.tow = crawling(t, to);
    },
    /** Its tent and awning, 0 folded to 1 open. */
    unfold(amount) { car?.unfold(amount); },
    get tail() { return (o.ballAt - o.reach + o.tail - 140) * UNIT; }, // 140: its spare
    /** Behind a truck that stands on a floor. pose: the truck's. */
    park(pose) {
      const to = two[0];
      onRoad(restFlex(readPose({ x: pose.x + (o.ballAt - o.reach) * UNIT, crawl: true, hub0: -GIVE, hub1: -GIVE }, to), GIVE));
      return to;
    },
    /** t: as in settle(), or nothing where it only stands. dirt: is it to be seen? */
    update(pose, braking, t, dirt, dt = 0) {
      car.update(pose, { lock: 0, hand: false, boosting: false, braking, cgHeight: 5, inside: false, open: false });
      kinds.grime.update(dirt && t?.dirt?.grime, car.inner, car.wheels.slice(0, 2), dt, t?.dirt?.middle); // not its spare
    },
    /** For the ground around it: { x, y, a: where its rear bumper is, len, wid }. */
    behind(pose) { const back = o.tail * UNIT; return { x: pose.x + back * Math.cos(pose.a), y: pose.y + back * Math.sin(pose.a), a: pose.a, len: (o.front - o.tail) * UNIT, wid: 2 * o.box * UNIT }; },
    dispose() { if (car) { car.group.removeFromParent(); car.dispose(); car = null; } },
  };
}
