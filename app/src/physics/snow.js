// Snow under a truck: how far a tire sinks in, how much it pulls, what the snow holds back, and what happens when the truck's belly sits on it. Only numbers in and out; soil.js and low-range.js call this for the soils that have "snow".
// The formulas are fits to tests with army trucks by the U.S. Army's Cold Regions lab (CRREL Report 90-13, apps.dtic.mil ADA232866). Sources, checks and what is our own choice: docs/snow.md.
// Metres, seconds, kN and kPa, unless a name says something else. fresh: kg/m3, how dense the snow lies there untouched.
import { clamp } from './util.js';
import { digsIn, onSnow } from './tyre-snow.js';

export const FRESH = 180, HARD = 560; // kg/m3: snow a day or two old, and a road where it is packed hard. Both are among the snows tested
const KPA = 6.895;
/** How dense a tire presses snow at the most, kg/m3, and the highest pressure of that class, kPa. */
const CLASSES = [[500, 210], [550, 350], [600, 700], [650, Infinity]];
const share = (p, fresh) => { const [full, top] = CLASSES.find(([, most]) => p <= most); return Math.max(0, 1 - fresh / full) * Math.sqrt(p / Math.min(top, 1000)); };
const LOW = 20 * KPA, HIGH = 38 * KPA;
/** Share of the snow's depth that a tire with this pressure presses down. The formula jumps where one class ends; between 20 and 38 psi it goes straight here. */
export const pressesDown = (p, fresh = FRESH) => (p > LOW && p < HIGH ? share(LOW, fresh) + (share(HIGH, fresh) - share(LOW, fresh)) * (p - LOW) / (HIGH - LOW) : share(p, fresh));
/** How deep a wheel sinks into untouched snow of this depth. */
export const sinksIn = (deep, p, fresh = FRESH) => deep * pressesDown(p, fresh);

const DEEP = 0.08; // m of new sinkage from which the grip of loose snow counts in full
/** The most a tire pulls or brakes, as a share of its load. kind: 'loose', 'packed' or 'ice'. fresh: metres of snow that the wheel presses down for the first time here; in a rut that is packed already the grip is that of packed snow. id: of the tire (tyre-kinds.js). tyre: { lug, hollow }, its tread. */
export function pullsOn(kind, p, fresh = 0, id = 'dirt', tyre) {
  const own = onSnow(id);
  if (kind === 'ice') return ICE * own.ice;
  const packed = 0.321 * p ** -0.03 * own.packed;
  if (kind === 'packed') return packed;
  const k = clamp(fresh / DEEP, 0, 1);
  return packed + (0.851 * p ** -0.177 * (tyre ? digsIn(tyre) : 1) - packed) * k;
}
export const ICE = 0.093; // bare ice: the all-terrain tire stopped from 20 km/h in 17 to 18 m, so 5.56^2 / 2 / 9.81 / 17

/** What it takes to press a rut into untouched snow, N for one tire. from: how deep it is pressed already, to: how deep it gets. The fit is to the arc of the tire that is in the snow x its width x the snow's density. */
export function holds({ r, b }, from, to, fresh = FRESH) {
  if (!(to > from)) return 0;
  return 68.083 * (fresh * r * Math.acos(clamp(1 - to / r, -1, 1)) * b) ** 0.9135 * (to - from) / to;
}

const STEEL = 0.1; // friction of a smooth skid plate on snow, our own estimate; skis have 0.05, rough steel 0.2
/** The truck's belly in the snow, for each m2: { up, drag }, kPa. into: how deep, of: how deep the snow is there. The same law as for a tire, turned round: pressure grows with the square of the way, until the snow is as dense as it gets. */
export function bellyOn(into, of, fresh = FRESH) {
  const [full, top] = CLASSES[0], most = of * (1 - fresh / full), up = top * Math.min(into / most, 1.6) ** 2;
  return { up, drag: up * STEEL };
}
/** What stands in the way of the front edge that goes through untouched snow, kN for each metre of its width: the work of pressing it down. */
export const frontOn = (into, of, fresh = FRESH) => { const [full, top] = CLASSES[0], most = of * (1 - fresh / full); return top * into ** 3 / 3 / most ** 2; };
