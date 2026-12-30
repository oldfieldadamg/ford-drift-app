// Brings the driver into the pictures: fetches model and code after the first picture, so that the game starts as quickly as without.
import { Mesh } from 'three';
import { PLAIN } from '../render/materials.js';

let outfit, code; // what the player wears, and the code once somebody asked for it

const wearing = new Set(); // every driver on the screen, dressed again when the outfit changes
/** The player's outfit, see look.js. */
export function wear(look) {
  if (look === outfit) return;
  outfit = look;
  for (const f of wearing) f.dress(outfit).catch(e => console.info('The driver keeps the old outfit', e));
}

const load = () => (code ||= Promise.all([import('./figure.js'), import('./grip.js'), import('./files.js'), import('./feet.js'), import('./room.js'), import('./levers.js'), import('./shifting.js'), import('./handbrake.js'), import('./pulling.js')]).catch(e => { code = undefined; throw e; }));

/** A driver for materials like the cars': { figure, findRim, cushionOver, floorUnder, disc, controlsOf, roomIn }, dressed. options: see figure.js; ready(group): prepare() of the renderer. */
export async function bringDriver(kinds, options) {
  const [{ createFigure, shadeBelow }, { findRim }, { loadModel }, { cushionOver, floorUnder }, { measureRoom, roomOf }, { LEVERS, createLever, looseLever }, { createShifting }, { BRAKES, createHandbrake, looseBrake }, { createPulling }] = await load(), figure = createFigure(await loadModel(options.view !== 'car'), kinds, options);
  wearing.add(figure);
  const { dispose } = figure;
  figure.dispose = () => { wearing.delete(figure); dispose(); };
  await figure.dress(outfit);
  await options.ready?.(figure.group); // its shaders, one after the other: the run goes on meanwhile
  /**
   * What a hand works beside the wheel of a car: { lever: its gear lever, bar: its handbrake, each only if a hand moves it, drive(d, dt): what figure.steer() needs, from driveOf() }.
   * rim: its steering wheel. cabin, what: what is drawn around the driver, and which meshes of that count; the levers in there move with the hand then, and one that is not there stays alone.
   */
  function controlsOf(id, rim, cabin, what) {
    const has = table => Object.hasOwn(table, id ?? ''), lever = has(LEVERS) ? createLever(LEVERS[id]) : undefined, move = lever && cabin && looseLever(LEVERS[id], cabin, what), gears = lever && (move || !cabin) ? createShifting(lever.gate) : undefined;
    const raise = has(BRAKES) && cabin && looseLever(looseBrake(BRAKES[id]), cabin, what), bar = has(BRAKES) && (raise || !cabin) ? createHandbrake(BRAKES[id]) : undefined, pulling = createPulling();
    let lane, row, pull = 0;
    return {
      lever: gears && lever, bar,
      drive(d, dt) {
        const { free } = figure.hands, out = { ...d }; // the same hand does both, one after the other
        if (bar) {
          const { now } = pulling;
          pulling.update(d, dt, free && (gears?.now.share || 0) < 0.5);
          if (now.pull !== pull) { pull = now.pull; bar.to(pull * pull * (3 - 2 * pull)); raise?.(bar); }
          out.bar = { share: now.share, at: bar.at, up: bar.up, r: bar.r };
        }
        if (gears) {
          const { now } = gears;
          gears.update(d, dt, free && pull < 0.3);
          if (now.lane !== lane || now.row !== row) { ({ lane, row } = now); lever.to(lane, row); move?.(lever); }
          Object.assign(out, { share: now.share, clutch: now.clutch, knob: lever.knob, up: lever.up });
        }
        return out;
      },
    };
  }
  return { figure, findRim, cushionOver, floorUnder, disc: shadeBelow, controlsOf, roomIn: (...cabin) => roomOf(measureRoom(...cabin)) };
}
/** What the driver does, read off the run. revs: as a share of the redline. */
export const driveOf = (state, revs) => ({ gear: state.gear, revs, drift: state.gm === 'drift', hand: !!state.hand, gas: state.gas || 0, braking: !!state.braking, waiting: state.cd > 0, clutch: state.eng !== undefined && state.eng !== null, steady: !state.drifting && Math.abs(state.slip || 0) < 8 && Math.abs(state.vsteer || 0) < 0.2 });

const OPEN = ['redbull_rb22_2026']; // nothing over the driver's head: only there one sees the driver's shadow, elsewhere it lies in the car's own
const DOOR = 3.3; // from the driver's middle to the door, for somebody seen from outside

/** The driver behind the windows of the player's car. kinds: the materials of that car. after: resolves when the first picture is there. */
export function createPassenger(kinds, after, options) {
  const room = (p, z0, r) => Math.max(0, (p.z - z0) * Math.sign(z0) + r - DOOR);
  let figure, seats, rimOf, rimShape, controlsOf, controls, ring, car, id, sits = '', roof, fits = true; // roof: of a car whose roof was hit, fits: whether anybody still has room under it
  function sit() {
    figure?.group.removeFromParent();
    ring?.removeFromParent(); ring?.geometry.dispose(); ring = undefined;
    sits = ''; roof = undefined; fits = true;
    if (!figure || !car || !Object.hasOwn(seats, id)) return; // a car the player made: nobody knows where its seat is
    const rim = rimOf(seats[id]);
    controls = controlsOf(id, rim);
    figure.sit(rim, seats[id].eye, { ...seats[id], room, lever: controls.lever, bar: controls.bar });
    figure.shade(OPEN.includes(id));
    car.inner.add(figure.group);
    if (seats[id].rimless) { ring = new Mesh(rimShape(rim), kinds[PLAIN]); ring.castShadow = ring.receiveShadow = true; car.inner.add(ring); }
    sits = id;
  }
  after.then(() => Promise.all([bringDriver(kinds, { ...options, view: 'car' }), import('./grip.js'), import('../../data/driver/seats.json')]))
    .then(([made, grip, file]) => { ({ figure, controlsOf } = made); ({ rimOf, rimShape } = grip); seats = file.default; sit(); }).catch(e => console.info('No driver', e));
  return {
    /** With a new car: from createCar(). */
    enter(next, name) { car = next; id = name; sit(); },
    /** turned: the steering wheel, from render/steering-wheel.js. visible: whether the windows let anybody see in, and the camera is not in there itself. drives: from driveOf(), nothing in the menu. */
    update(turned, visible, dt, drives) {
      if (!sits) return;
      if (car.roof !== roof) { roof = car.roof; fits = figure.duck(roof); }
      figure.group.visible = visible && fits;
      if (ring) ring.visible = visible;
      if (visible) figure.steer(turned, dt || 0.016, drives && controls.drive(drives, dt || 0.016));
    },
    get figure() { return sits && figure; }, // for the checks
  };
}

/** The driver on both feet, beside the car in the tuner shop, for the garage's page about the outfit. kinds: the materials of the car there. */
export function createStanding(kinds, options) {
  let figure, disc, scene, time = 0, show = 0, asked;
  const hang = () => { if (figure && scene) scene.add(figure.group, disc); };
  return {
    /** scene: of the room, or nothing to leave. Fetches the driver when first asked. */
    enter(next) {
      if (next === scene) return;
      figure?.group.removeFromParent(); disc?.removeFromParent();
      scene = next;
      if (scene && !asked) { asked = true; bringDriver(kinds, { ...options, view: 'stand' }).then(made => { ({ figure } = made); disc = made.disc(); hang(); }).catch(e => { asked = false; console.info('No driver', e); }); }
      hang();
    },
    /** at: [x, z] on the floor. turn: which way the driver looks, in radians. wears: the part of the outfit that is looked at. */
    update(at, turn, wears, dt) {
      if (!figure) return;
      figure.group.position.set(at[0], 0, at[1]); figure.group.rotation.y = -turn; disc.position.set(at[0], 0.04, at[1]);
      show += Math.sign((wears === 'gloves') - show) * Math.min(Math.abs((wears === 'gloves') - show), dt * 1.4);
      figure.stand(time += dt, show);
    },
    get figure() { return scene && figure; }, // for the checks
  };
}
