// Bumpers, winch, sliders, plates, rack and what lies on it: what they do to a truck. Weight where it really sits, bumpers that touch the ground elsewhere, wind on the roof. The parts are in catalog.js (acc), where they are bolted on in truck-mounts.js.
import { backBumper, deck, frontBumper, intakeAt, MOUNTS, sliders } from './truck-mounts.js';

const M = 1000, UNIT = 10.168; // game units in a metre
/** Where the weight of an accessory sits, [x, y] in mm, for these mounts. */
const SITS = {
  front: m => [frontBumper(m).face - 90, m.front.top - 110],
  winch: m => [frontBumper(m).face - 120, frontBumper(m).hawse],
  back: m => [backBumper(m).face + 90, m.back.top - 110],
  sliders: m => [(m.sill.from + m.sill.to) / 2, m.sill.y - 40],
  skids: m => [(m.belly.line[1][0] + m.belly.line.at(-1)[0]) / 2, m.belly.line[1][1] - 10],
  snorkel: m => { const [a, b] = [m.intake.duct[4], intakeAt(m)]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; },
  rack: m => [(m.carrier.from + m.carrier.to) / 2, deck(m) - (m.carrier.on === 'bed' ? 200 : 40)],
  bar: m => [m.roof.bar[0] + 34, m.roof.bar[1] + 55],
  pods: m => [m.pods[0], m.pods[1] + 38],
  tent: m => [m.carrier.on === 'bed' ? m.carrier.to - 1090 : m.carrier.from + 1090, deck(m) + 82],
  awning: m => [m.awning[0] + 1005, m.awning[1]],
  boxes: m => [m.boxes[0] - 195, m.boxes[1] + 110],
  cans: m => m.side.at,
  boards: m => [(m.carrier.from + m.carrier.to) / 2, m.carrier.on === 'bed' ? m.carrier.y + 180 : deck(m) + 45],
  jack: m => [m.jack.at[0], m.jack.at[1] + (m.jack.up ? 500 : 0)],
  shovel: m => [(m.carrier.from + m.carrier.to) / 2, deck(m) - 60],
  ladder: m => [-1590, m.carrier.y - 200],
  flag: m => [m.flag[0], 1900],
  trailer: () => [0, 0], // it stands on its own wheels: what it does to the truck goes through the ball, see trailer.js
};
/** Wind: the area it shows to the front, m2, times a drag figure of about 1 for flat boxes. Our own estimates from the sizes. */
const WIND = { front: 0.05, rack: 0.08, bar: 0.1, tent: 0.21, boards: 0.02, snorkel: 0.02, pods: 0.01, awning: 0.015, boxes: 0.12, cans: 0.03, jack: 0.01, shovel: 0.01, ladder: 0.01, flag: 0.03 };

/** Where a part's weight sits on this car: { nose: its share on the front axle (more than 1 in front of it), tall: metres above the ground, wind }. Nothing for parts that say it themselves. */
export function seat(car, part) {
  const m = MOUNTS[car.id];
  if (!m || !part.acc) return null;
  const [x, y] = SITS[part.acc](m), [front, back] = m.axles;
  return { nose: (x - back) / (front - back), tall: y / M, wind: WIND[part.acc] || 0 };
}

/** The angles that Ford gives, worked out from where the truck touches: [approach, breakover, departure] in degrees. */
export function angles(truck, metre) {
  const r = truck.wheels.radius / metre, base = (truck.wheels.front - truck.wheels.back) / metre, deg = 180 / Math.PI;
  const over = ([out, high]) => (Math.atan((high - r) / out) + Math.asin(Math.min(1, r / Math.hypot(out, high - r)))) * deg; // the line from the bumper's edge that just touches the tyre
  const drop = r - truck.clear, half = base / 2; // from the lowest place, in the middle, to both tyres
  return [over(truck.bumpers.front), 2 * (Math.asin(r / Math.hypot(half, drop)) - Math.atan(drop / half)) * deg, over(truck.bumpers.back)];
}

/**
 * A truck of crawler.js with what is fitted to it. kit: from kitOf(), with kg, nose, tall, wind and on: the accessories. Without parts it is the same object.
 * rails: where sliders touch: [half their length, how far out, height], m.
 */
export function equipped(truck, id, kit) {
  const m = MOUNTS[id], on = kit?.on || [], up = truck.lifted || 0; // up: by tyres that are taller than its own
  if (!kit || (!kit.kg && !on.length)) return truck;
  const mass = truck.mass + kit.kg, cg = (truck.mass * truck.cg + kit.tall + kit.known * up + (kit.kg - kit.known) * truck.cg) / mass, now = { ...truck, mass, cg, front: (truck.mass * truck.front + kit.nose) / mass, cda: truck.cda + kit.wind };
  if (!m) return now;
  const bumpers = { ...truck.bumpers };
  if (on.includes('front')) { const b = frontBumper(m); bumpers.front = [(b.chin - m.axles[0]) / M, b.low / M + up]; }
  if (on.includes('back')) { const b = backBumper(m); bumpers.back = [(m.axles[1] - b.chin) / M, b.low / M + up]; }
  now.bumpers = bumpers;
  if (on.includes('sliders')) now.rails = [(m.sill.to - m.sill.from) / 2 / M, sliders(m).out / M, (sliders(m).y - 25) / M + up, (m.sill.to + m.sill.from) / 2 / M];
  if (on.includes('winch')) { const b = frontBumper(m); now.winch = [(b.face + 40 - m.axles[0]) / M, b.hawse / M + up]; }
  const above = on.includes('boxes') && m.carrier.on === 'roof' ? 238 : on.includes('tent') ? 165 : on.includes('boards') ? 105 : 0;
  if (on.includes('rack') && (m.carrier.on === 'roof' || above)) now.roof = Math.max(truck.roof || truck.tall, (deck(m) + above) / M + up);
  return now;
}

/** For the shop: how the truck stands over the ground with a kit: angles in degrees, cg: height of the centre of gravity, m, air: where the engine breathes, m. */
export function stands(truck, id, kit) {
  const now = equipped(truck, id, kit), [approach, over, departure] = angles(now, UNIT), m = MOUNTS[id];
  return { approach, over, departure, cg: now.cg, lean: Math.atan(truck.wheels.side / UNIT / now.cg) * 180 / Math.PI, air: m && (kit?.on.includes('snorkel') ? intakeAt(m)[1] + 120 : m.intake.wing[1]) / M };
}
