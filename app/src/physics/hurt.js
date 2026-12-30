// What a crash does to the way the car drives: bent and flat wheels, a holed radiator, an engine that cuts out, a car that is done. From what damage/body.js says after each hit.
// Real figures, sources and what is our own choice: docs/crash.md, "Damage that you drive with". SI units. Wheels: 0 front right, 1 front left, 2 back right, 3 back left, angles to the right.
import { v26Sub } from './events.js';
import { clamp } from './util.js';

const MPH = 0.44704;
export const HURT = {
  toe: 0.009, most: 0.25,          // rad: what a wheel may stand aside before the car pulls (half a degree), and the furthest that counts
  flat: 0.5, torn: 0.95,           // bend of a struck wheel (damage/body.js: 0 at 5 mph straight into something, 1 at 26 mph) from which its tire is flat and from which its arms are broken and the car is done, as in the crash test of a pickup against concrete. Flat: own choice
  drag: { flat: 0.15, torn: 0.5 }, // share of the load on that wheel that holds the car back. Flat: measured, 0.03 to 0.08 g for a whole car with one flat front tire. Torn: steel on asphalt, own choice
  hold: { flat: 0.55, torn: 0.25 }, // what is left of its grip: own choice, no figure found
  leak: [0.05, 0.15], drains: 30,  // m that the radiator was pushed back: from here it leaks, from there it is open, and then it is empty after so many seconds
  room: 0.4,                       // m: for a car with its engine behind the seats, where the radiator meets no engine: from here on the front is folded up to the pedals
  engine: 0.12,                    // m: an engine pushed back so far has torn its mounts and stands in the gearbox tunnel
  shut: 15 * MPH, off: 3,          // m/s taken by a hit from which the fuel pump is shut off, and s until it runs again. A real one waits for the driver: ignition off, ten seconds, on
  done: 35 * MPH,                  // the speed of NHTSA's test against a wall. No car drives away from that
  warm: 95, hot: 125, stop: 150, cool: 120, // degrees C: as usual, half of the cylinders, engine off, and it may start again
  heat: 180e3, loses: 120, idle: 8e3, // J a degree: 200 kg of aluminum; W a degree that a block without water gives to the air; W at idle
  half: 0.5, fans: 0.6,            // fail-safe cooling: every other cylinder only pumps air, so half of the power and, cooled by that air, 0.6 of the heat that is left
};
/** Landings. holds: load on one wheel that its suspension takes on the stops, as a multiple of what it carries standing. takes: m/s that a wheel brings beyond that until rim and arms are done: steel that gives holds on with the same force, so what counts is how fast the car is still coming down then.
 * lies: m/s with which it comes down when the travel is over, from nothing to done. See "Hard landings" in docs/crash.md. */
export const LANDS = { holds: { truck: 9, car: 8, f150_raptor_r: 13 }, takes: { low: 10, jumps: 5 }, lies: [5, 10] }; // low: crawler.js, whose bottom catches the rest. jumps.js has no bottom, there the wheels take all of it. The Raptor's own figure: shocks with seven times the damping, stops and frame made for jumps; own choice
const NAMES = ['front right', 'front left', 'rear right', 'rear left'], RED = '#ff5a4d', AMBER = '#ffb14d';

/** After a hit. told: hurt() of damage/body.js. Says once what is new and matters most. */
export function hurtBy(sim, c, told) {
  if (sim.as48 || !told) return;
  const K = HURT, h = c.hurt ||= { toe: [0, 0, 0, 0], hold: [1, 1, 1, 1], drag: [0, 0, 0, 0], bend: [0, 0, 0, 0], leak: 0, water: 1, heat: K.warm, off: 0, dead: '', half: false, hot: false, told: 0, puff: 0 }, flat0 = h.bend.map(b => b >= K.flat), leak0 = h.leak, pull0 = h.toe[0] + h.toe[1], say = [];
  for (const w of told.wheels) {
    const i = (w.front ? 0 : 2) + (w.side > 0 ? 1 : 0), a = Math.max(0, Math.abs(w.toe) - K.toe);
    h.bend[i] = w.bend; h.toe[i] = Math.sign(w.toe) * Math.min(K.most, a);
    const kind = w.bend >= K.torn ? 'torn' : w.bend >= K.flat ? 'flat' : ''; h.hold[i] = kind ? K.hold[kind] : 1; h.drag[i] = kind ? K.drag[kind] : 0;
  }
  h.leak = Math.max(h.leak, clamp((told.stack - K.leak[0]) / (K.leak[1] - K.leak[0]), 0, 1));
  const torn = h.bend.findIndex(b => b >= K.torn);
  if (!h.dead) h.dead = told.jolt >= K.done ? 'The car is too damaged to drive' : told.stack > (told.room || K.room) || told.engine > K.engine ? 'The engine is damaged' : torn >= 0 ? `The ${NAMES[torn]} suspension is damaged` : '';
  if (h.dead) { say.push([`${h.dead}. RECOVER repairs the car`, RED, 6]); h.told = 0; }
  if (told.jolt >= K.shut && !h.dead) { h.off = K.off; say.push(['Fuel cut off by the crash, the engine restarts', AMBER, 3]); }
  h.bend.forEach((b, i) => { if (b >= K.flat && b < K.torn && !flat0[i]) say.push([`The ${NAMES[i]} tire is damaged`, AMBER, 4]); });
  if (h.leak > 0 && !leak0) say.push(['The radiator is damaged', AMBER, 4]);
  const pull = h.toe[0] + h.toe[1]; if (Math.abs(pull) > 0.02 && Math.abs(pull) > Math.abs(pull0) + 0.01) say.push([`The steering is damaged: it pulls to the ${pull > 0 ? 'right' : 'left'}`, AMBER, 4]);
  if (say.length) v26Sub(sim, ...say[0]);
}

/** Hits that come from below or from a rock, which the colliders (collide.js) know nothing of. n: which way the ground pushes, v: how that place of the car moves, m/s, both [forward, left, up] in the car. */
export function blow(sim, n, v) {
  const speed = -(n[0] * v[0] + n[1] * v[1] + n[2] * v[2]), lab = q => [q[1], q[2], q[0]];
  if (speed > 0) sim.env.emit('struck', { speed: speed / MPH / 0.22, ground: { n: lab(n), v: lab(v) } });
}
/** Every step: over: what each wheel brought beyond what its suspension holds, m/s, since the last step. on: the highest load on a wheel now, as a multiple of standing. takes: see LANDS. belly: m/s with which the bottom hit the ground, or, from jumps.js, with which the body came down when the travel ended. Tells once, when the landing is over, which wheels it was too much for. */
export function pressed(sim, c, over, on, takes, belly = 0) {
  const p = c.lands ||= { over: [0, 0, 0, 0], belly: 0 }, [from, to] = LANDS.lies;
  over.forEach((q, i) => { p.over[i] += q; }); p.belly = Math.max(p.belly, belly);
  if (on > 3 || belly > 0) return;
  const land = p.over.map(q => { const b = q > 0 ? Math.max(q / takes, (p.belly - from) / (to - from)) : 0; return b < 0.05 ? 0 : Math.min(1, b); });
  if (land.some(q => q > 0) || p.belly > HURT.shut) sim.env.emit('struck', { speed: 0, land, belly: p.belly });
  p.over.fill(0); p.belly = 0;
}

/** What still reaches the wheels of what the driver does. */
export function hurtInput(h, inp) {
  const stopped = h.dead || h.off > 0 || h.hot;
  return { ...inp, throttle: stopped ? 0 : inp.throttle * (h.half ? HURT.half : 1), boost: stopped || h.half ? false : inp.boost };
}
/** Does the engine turn? */
export const hurtOff = h => !!h && !!(h.dead || h.off > 0 || h.hot);

/** One step: water, heat, steam. */
export function hurtStep(sim, c, dt) {
  const h = c.hurt, K = HURT; if (sim.mode !== 'play' || c.cd > 0) return;
  if (h.off > 0) h.off = Math.max(0, h.off - dt);
  const off = hurtOff(h);
  if (h.leak > 0 && h.water > 0) h.water = Math.max(0, h.water - h.leak / K.drains * dt);
  const power = off ? 0 : K.idle + (c.gas || 0) * (sim.P.power || 400) * 745.7 * (h.half ? K.fans : 1); // to the water goes about as much heat as power to the wheels
  h.heat = Math.max(25, h.heat + (power * (1 - h.water) - K.loses * (h.heat - 25) * (h.water > 0 ? Math.min(1, Math.max(0, h.heat - K.warm) / 10) : 1)) / K.heat * dt);
  if (!h.dead) {
    if (!h.half && h.heat > K.hot) { h.half = true; v26Sub(sim, 'Engine too hot: half power', RED, 5); }
    if (h.half && !h.hot && h.heat > K.stop) { h.hot = true; v26Sub(sim, 'The engine has shut down, too hot. RECOVER repairs the car', RED, 6); }
    if (h.hot && h.heat < K.cool) h.hot = false;
  }
  if ((h.dead || h.hot) && c.sp < 15 && (h.told += dt) > 9) { h.told = 0; v26Sub(sim, 'RECOVER repairs the car', RED, 4); } // it stands: how it goes on
  const steam = h.leak > 0 && (h.water > 0 || h.heat > K.hot - 10) ? h.leak : 0; // out of the grille
  if (steam && (h.puff += dt * 14 * steam) > 1 && c.parts.length < 500) {
    h.puff = 0; const some = () => sim.env.random() - 0.5, ahead = (c.car?.len || 48) * 0.42, ca = Math.cos(c.a), sa = Math.sin(c.a), side = some() * 10;
    c.parts.push({ x: c.x + ca * ahead - sa * side, y: c.y + sa * ahead + ca * side, h: (c.z || 0) + 9 + some() * 3, vx: c.vx * 0.7 + some() * 10, vy: c.vy * 0.7 + some() * 10, vh: 12 + sim.env.random() * 8, l: 0, m: 0.7 + sim.env.random() * 0.7, r: 4 + sim.env.random() * 4, c: [0.93, 0.94, 0.95], a: 0.6 });
  }
}
