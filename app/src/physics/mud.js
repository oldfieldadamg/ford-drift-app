// Soft mud: what carries a tyre in it, what holds it back, how much it pulls, and how mud packs a tread and flies off it. Only numbers in and out; soil.js calls this for the grounds that have "wet" (a goopy mud, stronger further down) or "sticky" (wet clay).
// Formulas, sources and what is our own choice: docs/mud.md. Metres, seconds, kN and kPa, unless a name says something else.
import { clamp } from './util.js';

const G = 9.81;
const LIQUID = 1.7, WEAKER = 36.5; // kPa: strength of any clay that is just liquid (at its liquid limit), and how many times stronger it is at its plastic limit (Vardanega and Gan 2023, vane tests)
const HOLDS = 7.35, DRAG = 1.06; // what mud puts up against something pushed through it: HOLDS x its strength + DRAG x density x speed squared / 2 (Sahdi and others 2014)
const STICKS = 2.4; // kPa: how hard wet clay clings to a smooth surface: 1.6 to 3.2 measured with kaolin at 50% water
const UNDER = { open: 0.39, full: 0.24 }; // grip on the firm clay below the mud: tyres with an open tread pulled 0.31 to 0.34 of their load on flooded clay, one whose tread filled up 0.19 (US Army WES, Miscellaneous Paper 4-942), and 0.05 more went into rolling
const RATE = 0.16, VANE = 0.1; // clay is this much stronger for each time that it is sheared ten times faster (kaolin, triaxial tests, Oxford); 1/s, about as fast as the vane that measured its strength turns
const SLICES = 8;
export const COAT = 0.02; // metres of mud that a slow wheel lifts out on top of its full tread. Our own choice

/** Strength of a mud this far down, kPa. wet: [liquidity index at the top, at the bottom, how deep that is]: 1 is just liquid, 0 just plastic, more than 1 runs. */
export function strength({ wet, holds }, z) {
  return wet ? LIQUID * WEAKER ** (1 - (wet[0] + (wet[1] - wet[0]) * clamp(z / wet[2], 0, 1))) : holds;
}
/** Weight of a mud this wet, kg/m3 (liquidity index of clay with a plastic limit of 25% water and a liquid limit of 60%, its grains 2.7 times as heavy as water, all its pores full): 1550 just runny, 1730 where it is stiff. */
export const density = index => { const water = 0.25 + 0.35 * index; return 2700 * (1 + water) / (1 + 2.7 * water); };
/** The same this far down: soil.heavy is it at the top and at the bottom of soil.wet. */
const heavy = ({ wet, heavy: h, dense }, z) => (h ? h[0] + (h[1] - h[0]) * clamp(z / wet[2], 0, 1) : dense);
/** What the mud above this depth weighs on it, kPa: that lifts, as water does. */
const lifts = (soil, z) => { const { wet, heavy: h, dense } = soil; if (!h) return dense * G * z / 1000; const d = Math.min(z, wet[2]); return G * (h[0] * d + (h[1] - h[0]) * d * d / 2 / wet[2] + h[1] * (z - d)) / 1000; };
/** How much stronger mud is when it is sheared this fast, 1/s. */
export const hurried = rate => 1 + RATE * Math.log10(Math.max(1, rate / VANE));
/** What it presses back with at this depth when something sinks in slowly, kPa. Runny mud also lifts, as water does. Wet clay has its measured numbers (Bekker). */
const presses = (soil, z, b) => (soil.wet ? HOLDS * strength(soil, z) + lifts(soil, z) : (soil.kc / b + soil.kf) * z ** soil.n);

/**
 * The mud under and in front of a round tyre: { up, back } kN. to: how deep its lowest point is, from: how deep the mud is already pressed in front of it, v: m/s it goes, firm: more for a tyre with less air, see tyre-pressure.js.
 * Each piece of the tread between the mud's surface and its lowest point pushes mud away square to itself, the faster the harder. That carries the truck and holds it back at once, so a fast wheel rides higher.
 */
export function pushes(soil, { r, b }, from, to, v, firm = 1) {
  let up = 0, back = 0;
  if (to > from) {
    const top = Math.acos(clamp(1 - (to - from) / r, -1, 1)), step = top / SLICES, quick = hurried(v / (2 * b));
    for (let k = 0; k < SLICES; k++) {
      const a = (k + 0.5) * step, s = Math.sin(a), z = to - r * (1 - Math.cos(a)), p = (presses(soil, z, b) * firm * quick + DRAG * heavy(soil, z) * (v * s) ** 2 / 2000) * r * b * step;
      up += p * Math.cos(a); back += p * s;
    }
  }
  return { up, back };
}
/** How deep a wheel with this load rides in the mud at this speed, not deeper than it is soft. */
export function rides(soil, tyre, load, v, firm, deep) {
  if (!(load > 0)) return 0;
  if (pushes(soil, tyre, 0, deep, v, firm).up <= load) return deep;
  let lo = 0, hi = deep;
  for (let k = 0; k < 10; k++) { const m = (lo + hi) / 2; if (pushes(soil, tyre, 0, m, v, firm).up < load) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
/**
 * The most a tyre pulls in it, as a share of its load (Coulomb): strength of the mud x the area that the tread bites into + the load on it x its friction. What the mud does not carry stands on the firm ground below.
 * packed: 0 to 1, how full of mud the tread is where it comes into the ground, see enters(). A full tread is a smooth one: it only clings, and slips on the clay below.
 * turn, slip: m/s, how fast the tread runs, and how much faster than the ground. A tread that slips fast shears the mud faster, and an open one is a paddle: what its hollows take along is thrown back, and that pushes forwards.
 * give: how far the tyre is pressed flat. base: the ground under the mud, { open, full: grip of a clean and of a full tread on it, holds: its strength, kPa }: clay cannot hold a tyre back with more than that on each m2 of its flat spot.
 */
export function pulls(soil, { r, b, lug, hollow }, to, load, up, give, packed, turn = 0, slip = 0, base = UNDER) {
  const long = r * Math.acos(clamp(1 - to / r, -1, 1)) + Math.sqrt(2 * r * Math.max(0, give)), foot = 2 * b * Math.sqrt(2 * r * Math.max(0.01, give)), s = strength(soil, to * 2 / 3) * hurried(Math.abs(slip) / lug), carried = Math.min(up, load);
  const paddle = to > lug ? heavy(soil, to / 2) * b * lug * hollow * (1 - packed) * Math.abs(turn * slip) / 1000 : 0;
  return (b * long * (s + (Math.min(s, STICKS) - s) * packed) + carried * Math.tan(soil.phi / 57.3) + Math.min((load - carried) * (base.open + (base.full - base.open) * packed), foot * (base.holds ?? Infinity)) + paddle) / Math.max(load, 0.5);
}

/** The thickest layer that still clings to a tread that runs this fast, metres: anything thicker is too heavy for how hard mud sticks, and is thrown off. turn: m/s. holds: how much rubber the mud in a groove has to stick to, against the all-terrain tyre (tyre-kinds.js): wide grooves let go sooner. */
export const clings = (r, turn, holds = 1) => (STICKS * holds * 1000 * r) / (1800 * Math.max(turn * turn, 0.01));
const LETS_GO = 4, OUTSIDE = 0.7; // shares of what is too thick that fly off in one turn; share of a turn that the tread is out of the mud
/** How much mud is still on a tread that comes round again, metres: it fills up in the ground, and throws off what it cannot hold on the way round. */
export const enters = (r, lug, turn, holds) => { const full = lug + COAT, most = Math.min(full, clings(r, turn, holds)); return most + (full - most) * Math.exp(-LETS_GO * OUTSIDE); };
/** One step of the mud on a tread. h: how thick it is, lug: depth of the tread. in mud it fills up within a turn of the wheel. Returns { h, flung: m of thickness that flew off in this step }. */
export function pack(h, lug, r, turn, inMud, dt, holds) {
  const v = Math.abs(turn), full = lug + COAT, most = clings(r, v, holds), round = v * dt / (2 * Math.PI * r);
  if (inMud) h += (full - h) * Math.min(1, round * 1.5);
  const flung = h > most ? (h - most) * Math.min(1, round * LETS_GO) : 0; // it lets go within a quarter of a turn
  h -= flung;
  if (!inMud) h -= Math.max(0, h) * Math.min(1, round * 0.03); // the ground takes a little of it off
  return { h, flung };
}
/** What holds the bottom of a truck that sits in the mud, for each m2: { up, drag } kPa. deep: metres. */
export const belly = (soil, deep) => ({ up: 5.14 * strength(soil, deep / 2) + lifts(soil, deep), drag: Math.min(STICKS, strength(soil, deep / 2)) });
/** What stands in the way of a flat front that goes through it, kPa. */
export const front = (soil, deep, v) => HOLDS * strength(soil, deep / 2) + DRAG * heavy(soil, deep / 2) * v * v / 2000;
/** Runny mud closes over a rut. STANDS: metres, how deep a hole stays open by itself: a wall as high as 4 x strength / weight still stands. THICK: Pa s, how slowly it runs, our own choice. */
export const STANDS = 0.1, THICK = 1000;
/** Share of what is too deep that runs back in this time. deep: metres. */
export const closes = (soil, deep, dt) => 1 - Math.exp(-soil.dense * G * deep / (4 * THICK) * dt);
