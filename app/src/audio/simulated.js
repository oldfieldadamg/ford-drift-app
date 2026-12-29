// Which car has which simulated engine. The engines themselves: tools/engine-sound/src/firing/cars.h. No browser here.

/** Today's loops are this much quieter than the simulation at its own level: with it, an engine is as loud as the car's loops, on average over the cars (about -19 LUFS on a drive through the gears). */
const AS_LOUD = 0.68;

// at: its number in cars.h. settings: levels and idle air, from tools/engine-sound/settings.mjs. even: makes all engines equally loud to the ear, outside and from the driver's seat.
export const MOTORS = {
  coyote: { name: '5.0 V8', at: 0, settings: [0.0048896442052269035, 0.002089574445458209, 0.2534303600906806, 0.0053709168220525995], even: [0.673, 0.653] },
  itb: { name: '1.6 four with throttle bodies', at: 1, settings: [0.011983304305988197, 0.0012553913177925286, 0.3594048313860628, 0.0026992708012282033], even: [0.473, 0.335] },
  flat6: { name: '4.0 flat six', at: 2, settings: [0.0032558459090439866, 0.0016454563720636718, 0.1441379754073734, 0.005550835970373793], even: [0.593, 0.444] },
  predator: { name: '5.2 V8, supercharged', at: 3, settings: [0.0038358280737805645, 0.004522302302799339, 0.17365564755991175, 0.005245430363542329], even: [0.624, 0.661] },
  ecoboost: { name: '3.5 V6, two turbos', at: 5, settings: [0.003920529903515379, 0.009453739775229904, 0.18483279500754915, 0.006592218537251363], even: [0.724, 0.519] },
  f1: { name: '1.6 V6 turbo of 2026', at: 6, settings: [0.0011660696467052083, 0.006465447728668851, 0.024550056261297915, 0.014539707867585043], even: [0.495, 0.902] },
  gt40: { name: '4.9 V8 with crossover pipes', at: 9, settings: [0.000355782264990022, 0.0008519761756412323, 0.24863395179839368, 0.029], even: [0.519, 0.309] }, // idle air by hand: with its racing cam it would hardly be heard standing still
  lt2: { name: '6.2 V8', at: 8, settings: [0.0030214288289768317, 0.0029392010544481892, 0.28507389689489276, 0.005518427353752477], even: [0.668, 0.596] },
  turbos: { name: '3.7 flat six, two turbos', at: 10, settings: [0.005705178811849063, 0.009527929920851963, 0.2311296019686074, 0.005844129461723967], even: [0.648, 0.408] },
  m50: { name: '2.5 straight six', at: 11, settings: [0.005128025232123195, 0.004761532272338691, 0.3463058900419138, 0.005181492396125233], even: [0.754, 0.576] },
  sr20: { name: '2.0 four, one turbo', at: 12, settings: [0.01891445725759005, 0.002792555599774721, 0.370350505543287, 0.0065804615779504845], even: [0.7, 0.52] },
  beams: { name: '2.0 four with throttle bodies', at: 13, settings: [0.0032180783393944788, 0.0007963570747631996, 0.2728143214210678, 0.0035416722953774313], even: [0.481, 0.327] },
};

/** By the car's id. red: as in physics/drivetrain.js. cabin: a truck with a car's engine has a cabin of its own, by its number in cabinOf() of cars.h; seat: makes that one as loud as the others. exhaust: other parts than the engine's own, as the exhaust bench (tools/exhaust-bench/) gives them. The Bronco's 2.7 V6 is smaller than the 3.5, but of the same kind. The Cartoon Sports Car is a small 911, so it has a flat six (Adam, Dec 26, 2026). */
export const SIMULATED = {
  mustang: { motor: 'predator', idle: 750, red: 7500 },
  ford_mustang_gtd_2025: { motor: 'predator', idle: 750, red: 7500 },
  ford_shelby_gt500_2020: { motor: 'predator', idle: 750, red: 7500 },
  ford_mustang_mach1_2021: { motor: 'coyote', idle: 700, red: 7500 },
  ford_gt_2017: { motor: 'ecoboost', idle: 850, red: 7000 },
  ford_gt40_1968: { motor: 'gt40', idle: 900, red: 7000 },
  f150_raptor_r: { motor: 'predator', idle: 700, red: 7000, cabin: 90, seat: 0.8 },
  ford_bronco_4dr_2022: { motor: 'ecoboost', idle: 700, red: 5800, cabin: 91, seat: 0.54 },
  chevrolet_corvette_c8: { motor: 'lt2', idle: 650, red: 6500 },
  porsche_911_gt3rs_992_2023: { motor: 'flat6', idle: 900, red: 9000 },
  porsche_911_turbo_s_2021: { motor: 'turbos', idle: 700, red: 7200 },
  toyota_ae86_trueno: { motor: 'itb', idle: 850, red: 7600 },
  toyota_ae86_trueno_coupe_beams: { motor: 'beams', idle: 900, red: 7700 },
  bmw_525i_e34_1990: { motor: 'm50', idle: 700, red: 6500 },
  nissan_silvia_s13_1992: { motor: 'sr20', idle: 850, red: 7500 },
  redbull_rb22_2026: { motor: 'f1', idle: 4000, red: 12000 },
  cartoon_sports_car_orig: { motor: 'flat6', idle: 800, red: 7000 },
};

/** The simulated engine of a car, or undefined: a player's own car, or one that brings sounds of its own, keeps what its file says. sound: from readSound(). */
export function simulated(id, sound) {
  if (!Object.hasOwn(SIMULATED, id) || sound.type !== 'synth' || sound.fx) return undefined;
  const { motor, idle, red, cabin, seat, exhaust } = SIMULATED[id], { at, settings, even } = MOTORS[motor];
  return { motor, idle, red, engine: at, cabin, exhaust, settings, levels: [even[0], seat ?? even[1]].map(v => v * AS_LOUD) };
}

const HELD = 0.5; // seconds
/**
 * What the driver and the gearbox do to pedal and spark during a gear change. Call the result once per step: (dt, c, gas) => { gas, cut }. c: sim.state.
 * Only after a gear that was held for a while: the automatic gearbox sometimes jumps to and fro between two gears many times a second, which nobody should hear.
 */
export function createShifts() {
  let gear, held = 0, heard = false;
  return (dt, { v4pS: S, v4pM: M, cd }, gas) => {
    if (S?.g !== gear) { heard = held >= HELD && S?.g > gear; held = 0; gear = S?.g; }
    held += dt;
    if (!heard || !M || !(S.sh > 0) || cd > 0) return { gas, cut: false };
    if (M.shift > 0.2) return { gas: 0, cut: false }; // by hand, with the foot off the gas
    return M.tc > 1 ? { gas: gas * 0.6, cut: false } : { gas, cut: gas > 0.3 && S.sh > M.shift - 0.02 }; // an automatic takes back some gas; a dual clutch or a racing gearbox leaves out a few sparks, and the unburnt charge cracks in the exhaust
  };
}

const BUSY = 0.7, TIMES = 6;
/** Is the device too slow? Gets the share of the time that the simulation takes, every half second, and says true once it was too much six times in a row: loading a cockpit keeps a phone busy for a moment, and that is no reason. The first second does not count: the browser is still getting it ready. */
export function createWatch() {
  let seen = 0, bad = 0;
  return share => { bad = ++seen > 2 && share > BUSY ? bad + 1 : 0; return bad >= TIMES; };
}
