// Brings the driver into the pictures: fetches model and code after the first picture, so that the game starts as quickly as without.
let outfit, code; // what the player wears, and the code once somebody asked for it

const wearing = new Set(); // every driver on the screen, dressed again when the outfit changes
/** The player's outfit, see look.js. */
export function wear(look) {
  if (look === outfit) return;
  outfit = look;
  for (const f of wearing) f.dress(outfit).catch(e => console.info('The driver keeps the old outfit', e));
}

const load = () => (code ||= Promise.all([import('./figure.js'), import('./grip.js'), import('./files.js'), import('./feet.js'), import('./room.js'), import('./levers.js'), import('./shifting.js')]).catch(e => { code = undefined; throw e; }));

/** A driver for materials like the cars': { figure, findRim, cushionOver, floorUnder, disc, leverOf, roomIn }, dressed. options: see figure.js. */
export async function bringDriver(kinds, options) {
  const [{ createFigure, shadeBelow }, { findRim }, { loadModel }, { cushionOver, floorUnder }, { measureRoom, roomOf }, { LEVERS, createLever, looseLever }, { createShifting }] = await load(), figure = createFigure(await loadModel(options.view !== 'car'), kinds, options);
  wearing.add(figure);
  const { dispose } = figure;
  figure.dispose = () => { wearing.delete(figure); dispose(); };
  await figure.dress(outfit);
  /** The gear lever of a car, or nothing if it has none that a hand moves: { knob, ..., drive(d, dt): what figure.steer() needs, loosen(cabin, what): makes the one in the cabin's model move with it }. */
  function leverOf(id) {
    if (!Object.hasOwn(LEVERS, id)) return undefined;
    const lever = createLever(LEVERS[id]), shifting = createShifting(lever.gate);
    let move, lane, row;
    return Object.assign(lever, {
      loosen(cabin, what) { move = looseLever(LEVERS[id], cabin, what); return !!move; },
      drive(d, dt) {
        const { now } = shifting;
        shifting.update(d, dt, figure.hands.free);
        if (now.lane !== lane || now.row !== row) { ({ lane, row } = now); lever.to(lane, row); move?.(lever); }
        return { ...d, share: now.share, clutch: now.clutch, knob: lever.knob, up: lever.up };
      },
    });
  }
  return { figure, findRim, cushionOver, floorUnder, disc: shadeBelow, leverOf, roomIn: (...cabin) => roomOf(measureRoom(...cabin)) };
}
/** What the driver does, read off the run. revs: as a share of the redline. */
export const driveOf = (state, revs) => ({ gear: state.gear, revs, gas: state.gas || 0, braking: !!state.braking, waiting: state.cd > 0, clutch: state.eng !== undefined && state.eng !== null, steady: !state.drifting && Math.abs(state.slip || 0) < 8 && Math.abs(state.vsteer || 0) < 0.2 });

const DOOR = 3.3; // from the driver's middle to the door, for somebody seen from outside

/** The driver behind the windows of the player's car. kinds: the materials of that car. after: resolves when the first picture is there. */
export function createPassenger(kinds, after, options) {
  const room = (p, z0, r) => Math.max(0, (p.z - z0) * Math.sign(z0) + r - DOOR);
  let figure, seats, rimOf, leverOf, lever, car, id, sits = '';
  function sit() {
    figure?.group.removeFromParent();
    sits = '';
    if (!figure || !car || !Object.hasOwn(seats, id)) return; // a car the player made: nobody knows where its seat is
    lever = leverOf(id);
    figure.sit(rimOf(seats[id]), seats[id].eye, { ...seats[id], room, lever });
    car.inner.add(figure.group);
    sits = id;
  }
  after.then(() => Promise.all([bringDriver(kinds, { ...options, view: 'car' }), import('./grip.js'), import('../../data/driver/seats.json')]))
    .then(([made, grip, file]) => { ({ figure, leverOf } = made); ({ rimOf } = grip); seats = file.default; sit(); }).catch(e => console.info('No driver', e));
  return {
    /** With a new car: from createCar(). */
    enter(next, name) { car = next; id = name; sit(); },
    /** visible: whether the windows let anybody see in, and the camera is not in there itself. drives: from driveOf(), nothing in the menu. */
    update(pose, visible, dt, drives) {
      if (!sits) return;
      figure.group.visible = visible;
      if (visible) figure.steer(pose.vsteer, dt || 0.016, drives && lever ? lever.drive(drives, dt || 0.016) : drives);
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
