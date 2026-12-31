// The other car drives ahead: a run the player can follow, as Formula Drift asks of the lead car. docs/tandem.md.
import { inside, lineAt, onRoad, reaches, speedAt } from './drift-plan.js';
import { aims, drive } from './driver.js';
import { still } from './second-car.js';
import { toast } from '../physics/events.js';
import { ONE_G } from '../physics/terrain.js';
import { clamp, lerp } from '../physics/util.js';

const M = 10.17; // units in a meter
export const LEAD = {
  late: [0.15, 0.35], // s after GO: how quickly the driver leaves. Formula Drift gives them two counts
  easy: 0.85, usual: 0.95, hard: 1, // pace, as a share of the speed its tires allow: for a player who lost touch, who follows, and who sits on its door
  near: 8 * M, far: 38 * M, // between these distances it goes from hard to easy
  lost: 150 * M,      // further back it waits beside the road, on the next straight
  go: 38 * M,         // and drives off again when the player is this close
};

export function startLead(sim, b) {
  const r = sim.env.random;
  Object.assign(b, { late: lerp(...LEAD.late, r()), pace: LEAD.usual, waves: [r() * 6, r() * 6, r() * 6], waitAt: 0 });
}

/** me: the player, as partner.js sees them. */
export function driveLead(sim, c, line, b, { plan, angles, mu }, dt, me) {
  const gap = b.s - me.s, fast = me.v;
  if (c.cd > 0 || (b.holds && !me.moved)) return void (b.pedals = still());
  b.holds = false; // after RECOVER it stands until the player drives off
  b.late -= dt;
  if (b.late > 0) return void (b.pedals = still());
  const { s } = b;
  if (b.state === 'go' && gap > LEAD.lost) { b.state = 'wait'; b.waitAt = straight(line, s + 0.5 * b.v * b.v / (0.35 * ONE_G) + 20 * M); }
  const run = Math.max(0, fast * fast - b.v * b.v) / (2 * 0.5 * ONE_G); // what the player needs to slow down behind a car that starts from a standstill
  if (b.state === 'wait' && gap < LEAD.go + run) { b.state = 'go'; b.late = 0; toast(sim, 'LEAD CAR: GO', '#9fd0ff'); }
  // Pace follows the player slowly, so nobody sees it.
  const close = clamp((gap - LEAD.near) / (LEAD.far - LEAD.near), 0, 1), pace = close < 0.25 ? lerp(LEAD.hard, LEAD.usual, close * 4) : lerp(LEAD.usual, LEAD.easy, (close - 0.25) / 0.75);
  b.pace += (pace - b.pace) * Math.min(1, dt / 1.5);
  const [u, w, z] = b.waves, t = b.told = (b.told || 0) + dt, waits = b.state === 'wait', at = clamp((b.pace - 0.8) * 10, 0, 1.999), slow = at | 0, share = at - slow; // angles: at a pace of 0.8, 0.9 and 1
  drive(b, aims(b, line, {
    grip: mu * ONE_G, slow: 2, // a car that leaves a corner too slow pays for it all the way down the next straight
    speed: s => Math.min(speedAt(line, plan, s).v * b.pace, waits ? Math.sqrt(2 * 0.33 * ONE_G * Math.max(0, b.waitAt - s - 0.3 * M)) : Infinity),
    side: (s, h) => onRoad(line, s, inside(line, lineAt(line, s).i, waits && b.waitAt - s < 60 * M ? 6 * M : 3 * (Math.sin((t + h) * 0.7 + u) + 0.6 * Math.sin((t + h) * 1.7 + w))), 3 + reaches(b.car, b.beta)), // nobody drives two laps the same
    angle: (s, h) => lerp(speedAt(line, angles[slow], s).v, speedAt(line, angles[slow + 1], s).v, share) * clamp((b.v - 40) / 50, 0, 1) * (waits ? clamp((b.waitAt - s) / (40 * M) - 0.5, 0, 1) : 1) * (1 + 0.04 * Math.sin((t + h) * 1.3 + z)),
  }), dt);
}

/** The next place from s on where the road runs straight for 30 m, so that whoever comes sees the car in time. */
function straight(line, s) {
  for (let far = 0, free = 0; far < line.len; far += 2 * M) {
    free = Math.abs(lineAt(line, s + far).k) < 1 / (120 * M) ? free + 2 * M : 0;
    if (free >= 30 * M) return s + far;
  }
  return s;
}
