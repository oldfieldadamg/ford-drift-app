// What is heard in the driver's seat beside the engine: wind, tyres on the road, loose ground and water; and how much of the sounds outside the body lets in. No browser here.
// The engine has its own cabin, in the simulation (tools/engine-sound/src/firing/cabin.h). Sources and what is our own choice: docs/engine-sound.md.
import { clamp } from '../physics/util.js';

/**
 * By the car's id. at70: noise at a steady 70 mph, dB(A). full: engine at full gas, dB(A). Only their difference counts: the engine at full gas is always about as loud in the game.
 * wall: dB that the body takes off the treble of outside sounds, beyond what the listener turns up.
 * Measured: Bronco 73 and 80, 911 GT3 Touring 79 at 70 mph (Car and Driver); Ford F-150 64 to 66. The others are estimates between those.
 */
const CABINS = {
  mustang: { at70: 72, full: 87, wall: 22 },
  ford_mustang_gtd_2025: { at70: 78, full: 92, wall: 19 }, // no rear seats, hard mounts, tyres like a race car's
  ford_shelby_gt500_2020: { at70: 74, full: 89, wall: 21 }, // a Dark Horse on wider, stickier tires
  ford_mustang_dark_horse_2024: { at70: 73, full: 86, wall: 22 }, // the Mach 1's, on wider tires
  ford_mustang_mach1_2021: { at70: 72, full: 86, wall: 22 },
  ford_gt_2017: { at70: 78, full: 91, wall: 19 },
  ford_gt40_1968: { at70: 88, full: 104, wall: 9 }, // a bare race car: thin glass fibre, the engine behind one sheet of metal
  f150_raptor_r: { at70: 69, full: 84, wall: 22 }, // an F-150 on 37 inch all-terrain tyres
  ford_bronco_4dr_2022: { at70: 73, full: 80, wall: 17 },
  chevrolet_corvette_c8: { at70: 74, full: 87, wall: 20 },
  porsche_911_gt3rs_992_2023: { at70: 79, full: 93, wall: 19 },
  porsche_911_turbo_s_2021: { at70: 74, full: 91, wall: 22 }, // full gas measured by Car and Driver; quieter at a steady speed than a GT3: more damping, turbos in the exhaust
  nissan_silvia_s13_1992: { at70: 73, full: 84, wall: 20 }, // estimate: a light coupe of its time, between the BMW and the AE86
  bmw_525i_e34_1990: { at70: 69, full: 78, wall: 23 }, // estimate: a quiet sedan of its time, about 4 dB above today's
  cartoon_sports_car_orig: { at70: 74, full: 88, wall: 20 }, // a small 911 for the road
  toyota_ae86_trueno_coupe_beams: { at70: 78, full: 94, wall: 17 }, // estimate: the hatch with half a litre more and open trumpets
  toyota_ae86_trueno: { at70: 77, full: 91, wall: 17 }, // thin glass, mats taken out
  redbull_rb22_2026: { at70: 90, full: 105, wall: 6, open: true }, // no cabin at all: helmet and ear plugs
};
const OWN = { at70: 72, full: 86, wall: 20 };
export const cabinOf = id => (Object.hasOwn(CABINS, id) ? CABINS[id] : OWN);

const MPH = 0.22, WIND = 60, ROLL = 33, LOOSE = 20; // dB for ten times the speed: wind grows with the sixth power, tyre noise with about the third, loose ground by our own guess
/** Loose or rough ground, against asphalt. roll: dB on the tyres' rumble. stones: chips against the floor, 0 to 1. soft: rushing of sand, mud or water, in dB against the rumble on asphalt at 70 mph, and its pitch in Hz. */
const GROUNDS = {
  road: { roll: 0, stones: 0 },
  rock: { roll: 3, stones: 0 },
  loam: { roll: 5, stones: 0.25, soft: -4, hz: 420 },
  red: { roll: 5, stones: 0.4, soft: -4, hz: 420 },
  gravel: { roll: 7, stones: 1, soft: 0, hz: 700 },
  firm: { roll: -2, stones: 0, soft: 0, hz: 520 },
  sand: { roll: -5, stones: 0, soft: 2, hz: 480 },
  mud: { roll: -5, stones: 0, soft: 5, hz: 300 },
  snow: { roll: -9, stones: 0, soft: 3, hz: 380 }, // the three of physics/snow.js, by ear: loose snow swallows the tires' noise and crunches low
  packed: { roll: -6, stones: 0, soft: 1, hz: 850 },
  ice: { roll: -4, stones: 0 },
};
const WATER = { roll: -10, stones: 0, soft: 14, hz: 600 };
const NAMES = new Map();
/** What the wheels roll on: [[ground, share]]. soils: SOILS of physics/soil.js. */
export function under(c, soils) {
  if (!NAMES.size) for (const [name, soil] of Object.entries(soils)) NAMES.set(soil, name);
  if (c.water?.in || c.liq === 'water') return [[WATER, 1]];
  if (c.liq === 'mud') return [[GROUNDS.mud, 1]];
  const wheels = (c.soil?.wheels || []).filter(w => w?.ground);
  if (!wheels.length) return [[c.on === false ? GROUNDS.loam : GROUNDS.road, 1]];
  return wheels.map(({ ground: { soil, deep } }) => [deep > 0 ? GROUNDS[NAMES.get(soil)] || GROUNDS.loam : GROUNDS.rock, 1 / wheels.length]);
}

/**
 * The simulation's engine turns itself up while it is quiet, as a recorder does: 10 dB less become 4.5. The noises go through the same recorder, so that wind drowns an idling engine and not one at full gas, as in the car.
 * A little less than that, for the taste: it is a game about engines.
 */
const RECORDER = 0.55, TASTE = -3;
/** How loud the engine really is, dB against full gas at the redline: about 35 less when idling. share: of the redline. */
const engineAt = (share, gas) => -30 * (1 - clamp(share, 0, 1)) - 8 * (1 - clamp(gas, 0, 1));
const power = db => 10 ** (db / 10);

/** How loud each noise is in the seat, 1 = the engine at full gas: { wind, roll, stones, soft }, and the pitch hz and pace of the last two. c: sim.state. share, gas: the engine's. */
export function cabinNoise(c, id, soils, share, gas) {
  const { at70, full } = cabinOf(id), v = Math.max(0, c.sp * MPH || 0), rest = at70 - full - 3, far = Math.log10(Math.max(v, 1) / 70); // at 70 mph wind and tyres are equally loud
  const own = { wind: v < 1 ? 0 : power(rest + WIND * far), roll: 0, stones: 0, soft: 0 };
  let hz = 0;
  if (!c.air && v >= 1) for (const [{ roll, stones, soft, hz: pitch }, part] of under(c, soils)) {
    own.roll += part * power(rest + ROLL * far + roll);
    own.stones += part * stones * power(rest + 8 + LOOSE * far);
    if (soft === undefined) continue;
    const s = part * power(rest + LOOSE * far + soft);
    own.soft += s;
    hz += s * pitch;
  }
  const all = power(engineAt(share, gas)) + own.wind + own.roll + own.stones + own.soft, turn = 10 ** (TASTE / 20) * all ** (-RECORDER / 2);
  const out = { hz: own.soft ? hz / own.soft : 500, pace: clamp(v / 40, 0.5, 1.8) };
  for (const [name, p] of Object.entries(own)) out[name] = Math.sqrt(p) * turn;
  return out;
}
