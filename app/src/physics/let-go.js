// How fast the front wheels of a drifting car turn. A driver who holds the steering wheel is as slow as their hands. One who lets go is not: then the front tyres turn the wheels, as Adam (Dec 30) and every drift school say. What decides then is a balance of torques about the axis that a front wheel turns on:
//   turning force of the tyres x trail - friction = J x how much faster the wheels turn each second
// "When the driver lets go" in docs/suspension.md has the figures with their sources, and docs/drift-evidence.md two real cars beside it.
import { clamp } from './util.js';

/**
 * hands: rad/s at the front wheels, 115 degrees a second. NHTSA's test drivers reached 1,819 degrees a second at the steering wheel for a moment (about 15.5 to 1), and they held it.
 * J: kg m2 about the axis, all that turns along: two front wheels (1 each, an estimate) and the steering wheel (0.048) through 15.9 to 1. electric: with the motor of electric power steering (0.00021 at 0.36 mm of the rack for each radian), 0.14 m from the axis (an estimate).
 * friction: Nm, 210 N at the rack on the same 0.14 m.
 */
const FREE = { hands: 115 * Math.PI / 180, J: 14, electric: 46, friction: 29 };
/** Cars whose steering has an electric motor on the rack. The Ford GT of 2017 has an electric pump, no motor there. */
const ELECTRIC = new Set(['mustang', 'ford_mustang_dark_horse_2024', 'ford_mustang_mach1_2021', 'ford_mustang_gtd_2025', 'ford_shelby_gt500_2020', 'chevrolet_corvette_c8', 'porsche_911_gt3rs_992_2023', 'porsche_911_turbo_s_2021', 'ford_bronco_4dr_2022', 'f150_raptor_r']);
/** What turns along with the front wheels of a car, kg m2. */
export const alongWith = car => ELECTRIC.has(car?.id) ? FREE.electric : FREE.J;

/**
 * Front wheels that stand at S.front and should stand at `want`, h seconds later, rad. Hands bring them there at their own speed. Faster than that only the front tyres make them, as far as these push that way; hands catch them where the driver wants them.
 * S: { front, turns } is kept here: where they stand and how fast they turn. side: N, what the front tyres push across the wheels, to the side that y counts to. trail: m. J: alongWith().
 */
export function letGo(S, want, h, side, trail, J) {
  if (S.front == null) { S.turns = 0; return S.front = want; }
  const need = (want - S.front) / h, torque = -side * trail, same = need * (S.turns || 0) > 0 ? Math.abs(S.turns) : 0;
  const free = torque * need > 0 ? same + Math.max(0, Math.abs(torque) - FREE.friction) / J * h : 0;
  const most = Math.max(FREE.hands, free);
  S.turns = clamp(need, -most, most);
  return S.front += S.turns * h;
}
