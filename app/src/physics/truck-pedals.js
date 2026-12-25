// What a truck's two pedals do between the foot and the wheels: the brakes' hydraulics and the engine's throttle plate, for crawler.js.
// Figures, sources and what is our own choice: docs/low-range.md, "The pedals".

const PADS = 0.4; // friction of the pads on the discs, usual for road cars
const PAD = 0.026; // metres from the rim of the disc to the middle of the pad: about half its height

/** N m of one wheel's brake at a pressure of 1 bar, front and back: friction x 2 sides x area of the pistons x where the pads grip. brakes: [diameter of the disc, of a piston, how many], in metres. */
export const brakeTorque = truck => truck.brakes.map(([disc, piston, count]) => PADS * 2 * count * Math.PI * (piston / 2) ** 2 * (disc / 2 - PAD) * 1e5);

const TRAVEL = 100; // mm the pedal goes down in all
/** N on the pedal at so many mm of travel: the measured curve of a passenger car with a booster (World Electric Vehicle Journal 17(2):109, equation 1). */
const foot = x => 5.3425e-8 * x ** 5 - 2.52e-5 * x ** 4 + 0.003907 * x ** 3 - 0.1999 * x * x + 4.3499 * x + 2.2335;
const TAKES = 29, JUMPS = 7.8, PER_N = 124.2 / 361; // the booster takes hold at 29 N with 7.8 bar; from there to 390 N the pressure climbs to 132 bar in a straight line (measured on a test car, Politecnico di Torino)
/** Pressure in the brakes, bar. pedal: how far it is pressed, 0 to 1. The first tenth only takes up the clearance. */
export function pressure(pedal) {
  const x = Math.min(1, Math.max(0, pedal)) * TRAVEL, f = foot(x);
  return f > TAKES ? JUMPS + (f - TAKES) * PER_N : x < 5 ? 0 : JUMPS * (x - 5) / 5;
}

const SOFT = { low: [0.35, 5], high: [0.6, 3] }; // how much of the throttle plate's way goes evenly with the pedal, and how late the rest follows
/** How far the throttle plate is open, 0 to 1. In low range the pedal is soft for most of its way and catches up at the end, as Land Rover's patent RE46828 describes it for rock crawling. */
export function opening(pedal, range) { const [even, late] = SOFT[range]; return even * pedal + (1 - even) * pedal ** late; }

const WIDE = 1.3; // the open plate lets through more air than the engine can use at the redline
/** Share of its full torque that the engine makes. A plate that is a little open lets through a fixed flow of air: the faster the engine turns, the less of it each cylinder gets. So every place of the pedal has its own speed. */
export function charge(open, rpm, redline) {
  const air = (1 - Math.cos(open * Math.PI / 2)) * WIDE * redline / Math.max(rpm, 300);
  return air / (1 + air ** 4) ** 0.25;
}
