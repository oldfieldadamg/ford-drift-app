// What the HUD says, as plain text and numbers, so it can be tested without a screen.
import { shareOf } from '../physics/judging-door.js';
import { cruised } from '../core/results.js';
import { clock, lapTime, stageTime } from '../core/format.js';
import { v4pFt } from '../modes/drag.js';
import { V39 } from '../modes/tandem.js';
import { hurtOff } from '../physics/hurt.js';
import { ripe, warmth } from '../physics/burnout.js';
import { V4PU } from '../physics/drivetrain.js';
import { terrainAt } from '../physics/terrain.js';
import { tripOf } from '../physics/trip.js';
import { degrees } from '../physics/units.js';
import { clamp } from '../physics/util.js';

const MPH = 0.22;

/** The gear as one letter. */
export const gearOf = c => (c.crawl ? (c.crawl.back ? 'R' : String(c.crawl.gear + 1)) : c.gear === 0 ? 'R' : c.sp < 5 ? 'N' : String(c.v4p && c.v4pS ? c.v4pS.g + 1 : c.gear));

/** state: sim.state. track: sim.track. switches: which of the driver aids are on, from aidsOf(). opts: the settings. oneBar: gas and brake share one bar on the screen. */
export function readouts(state, track, switches, { opts, oneBar } = {}) {
  const c = state, L = c.lap, stage = !!c.stage, best = c.lbest ? lapTime(c.lbest.t) : '-', roam = track.crawl; // free roam has no clock, trails time themselves (trails.js)
  const out = {
    score: null, mode: null,
    clockLabel: 'TIME', clock: c.unl ? '∞' : clock(c.t),
    laps: '', // Drift only counts down
    speed: c.crawl && c.sp * MPH < 9.95 ? (c.sp * MPH).toFixed(1) : String(Math.round(c.sp * MPH)),
    gear: gearOf(c),
    angle: null, aids: null, zone: '', tyres: null, tree: null, tandem: null,
  };
  if (c.pad) Object.assign(out, { clockLabel: 'CONES HIT', clock: String(c.conesHit) });
  else if (stage) Object.assign(out, { clockLabel: `STAGE ${Math.round(clamp((c.prog - 4) / Math.max(1, track.pts.length - 10), 0, 1) * 100)}%`, clock: stageTime(c.t) });
  if (c.plain) Object.assign(out, { clock: null, angle: slide(c) }); // practice where nothing counts
  else if (c.noScore) {
    out.clock = stageTime(c.rt);
    if (c.gm === 'drag') Object.assign(out, { mode: strip(c), tree: tree(c, oneBar), clock: null, ...(c.dg.left == null && { tyres: { text: `TIRES ${degrees(warmth(c), opts)}`, heat: ripe(warmth(c)) } }) });
    else if (c.gm === 'race') out.mode = { label: 'RACE', big: `P${c.posN || c.bots.length + 1}/${c.bots.length + 1}`, small: stage ? `${Math.round(clamp((c.prog - 4) / Math.max(1, track.pts.length - 10), 0, 1) * 100)}% of stage` : `LAP ${clamp(c.rp.lap + 1, 1, c.laps)}/${c.laps}` };
    else if (track.endless) {
      const { miles, average, flips, air } = tripOf(c, track);
      Object.assign(out, { clock: null, mode: { label: (track.endless.roam && c.roam?.trail?.name || track.name).toUpperCase(), big: `${miles.toFixed(2)} MI`, small: track.endless.roam ? `Avg ${average.toFixed(0)} mph · ${Math.round(track.endless.elevation(c.z / 10.17)).toLocaleString('en-US')} ft` : [`Avg ${average.toFixed(0)} mph`, `${flips} flip${flips === 1 ? '' : 's'}`, air !== undefined && `${air.toFixed(1)} s air`].filter(Boolean).join(' · ') } });
    }
    else if (track.cruise) Object.assign(out, { mode: { label: 'CRUISE', big: `${cruised(c).toFixed(1)} MI`, small: stageTime(c.rt) }, clock: null });
    else if (roam) {
      const now = c.trail, strip = track.park?.strips.find(s => s.id === now?.strip), trail = track.park?.trails.find(t => t.id === now?.id) || track.park?.trails[0];
      const share = trail ? !trail.lap && now ? now.share : 0 : track.open ? (c.prog - 4) / Math.max(1, track.pts.length - 10) : 0, facts = [trail && `Rated ${trail.rated}`, share > 0.005 && `${Math.round(clamp(share, 0, 1) * 100)}%`];
      Object.assign(out, { clock: null, mode: strip ? { label: 'SURFACE LAB', big: strip.name.toUpperCase(), small: `Grip ${strip.grip.toFixed(2)}` } : { label: 'FREE ROAM', big: (trail || track).name.toUpperCase(), small: facts.filter(Boolean).join(' · ') } });
    } else {
      if (L) Object.assign(out, { clock: lapTime(L.t), laps: `${L.last != null ? `LAST ${lapTime(L.last)}\n` : ''}${c.laps > 1 ? `TOTAL ${stageTime(c.rt)}` : ''}` });
      out.mode = { label: c.practice ? 'PRACTICE' : 'TIME TRIAL', big: L ? `LAP ${c.laps ? `${Math.min(L.n + 1, c.laps)}/${c.laps}` : L.n + 1}` : stageTime(c.t), small: L ? `Best ${best}` : c.ghost ? `Record ${stageTime(c.ghost.t)}` : 'No record yet' };
    }
  } else {
    out.score = { total: Math.floor(c.score).toLocaleString('en-US'), chain: c.chain > 0 ? `+${Math.floor(c.chain).toLocaleString('en-US')}` : '', mult: c.chain > 0 ? `x${c.mult}` : '', grace: c.drifting ? 1 : clamp(c.grace, 0, 1) };
    out.angle = slide(c);
  }
  if (c.aids && switches) out.aids = [['ABS', 'abs'], ['TC', 'tcs'], ['ESC', 'esc']].map(([name, k]) => ({ name, state: !switches[k] ? 'off' : c.aids[k] > 0.3 ? 'works' : '' }));
  if (c.za?.run) out.zone = c.za.run.zones.map(z => ({ kind: z.kind, got: Math.round(shareOf(z, c.judged.fill[z.k]) * 20) / 20 })); // a judged run: how much of each zone is filled
  if (c.v39) {
    const { on, gap = 0, air = Math.abs(gap), tan, b } = c.v39, metres = air * V4PU; // air: between the two cars
    out.tandem = {
      on: !!on, title: on ? `TANDEM x${V39.bonus}` : b.chases ? 'YOU LEAD' : b.state === 'wait' ? 'LEAD CAR WAITING' : b.passed ? 'LET THEM BY' : 'YOU CHASE',
      detail: `${metres < 1.5 ? 'Door to door' : `${Math.round(metres)} m ${gap >= 0 ? 'behind' : 'ahead'}`} · ${tan.toFixed(1)} s`,
    };
  }
  if (c.ty) out.tyres = { text: `TYRES ${Math.round(c.ty.T)}°C  ·  ${Math.round((1 - c.ty.W) * 100)}%`, heat: c.ty.T < c.ty.lo ? 'cold' : c.ty.T > c.ty.hi ? 'hot' : 'good' };
  return out;
}

const slide = c => ({ text: `${Math.round(Math.min(c.slip, 180))}°`, drifting: !!c.drifting });

function strip(c) {
  const d = c.dg, home = d.fin != null, time = d.roll == null ? 0 : home ? d.et : d.clk - d.roll;
  return { label: `DRAG ${d.dn.toUpperCase()}`, big: `${time.toFixed(2)} s`, small: home ? `@ ${d.trap.toFixed(1)} mph` : `${Math.max(0, Math.round(d.ft - Math.max(0, v4pFt(c.x, d.half))))} ft to go` };
}

/** The start lights of the Drag Strip: rows of [your lane, their lane], and what to do. */
function tree(c, oneBar) {
  const d = c.dg, t = d.clk, brake = oneBar ? 'HAND BRAKE' : 'brake', heat = ripe(warmth(c)), both = on => [on, on], amber = k => both(d.pro ? t >= d.amb && t < d.green : t >= d.amb + k * 0.5 && t < Math.min(d.amb + k * 0.5 + 0.5, d.green));
  return {
    lights: { pre: both(t > 0.3), staged: both(t > d.stageT - 0.4), amber1: amber(0), amber2: amber(1), amber3: amber(2), green: [t >= d.green && !d.red, t >= d.green && !!d.opp], red: [!!d.red, false] },
    hint: d.left != null ? '' : d.phase === 'box' ? (!d.line && !d.burnt ? `Burnout: hold ${brake} and gas. Gas alone: skip` : heat === 'cold' ? 'WARMING THE TIRES' : heat === 'good' ? 'TIRES READY, let go' : 'TOO HOT, let go') : d.phase === 'roll' ? 'TO THE LINE' : t < d.stageT ? 'STAGING' : `Hold ${brake} and gas, let go of the brake on green`,
  };
}

/** A truck with a low range: { range, diffs, psi, wheels: [front left, front right, back left, back right], each up (in the air), slips, holds or '' in high range }. Null for other cars. */
export function lowRange({ low, crawl, rope }) {
  if (!low) return null;
  return { range: low.range === 'low' ? '4 LOW' : '4 HIGH', diffs: rope ? `WINCH ${(Math.round(rope.load / 4.44822 / 100) * 100).toLocaleString('en-US')} LB` : crawl ? ['OPEN', 'REAR LOCK', 'BOTH LOCKED'][low.lockers] : '', psi: `${Math.round(low.psi)} PSI` };
}

const slope = { along: 0, across: 0 };
/** Off-road: how steep the ground under the car is. dt: seconds since the last call, or undefined for a new run. Null on the road. */
export function incline(state, track, dt) {
  if (dt == null) slope.along = slope.across = 0;
  if (!(track.surf === 'dirt' || state.track === 'offroad')) return null;
  if (state.crawl) Object.assign(slope, { along: state.gp, across: state.gr }); // how the truck itself stands
  else if (!state.air) {
    const ca = Math.cos(state.a), sa = Math.sin(state.a), h = (f, s) => terrainAt(track, state.x + ca * f - sa * s, state.y + sa * f + ca * s, state.gi).h, k = 1 - Math.exp(-(dt ?? 1) * 30);
    slope.along += (Math.atan2(h(20, 0) - h(-20, 0), 40) - slope.along) * k;
    slope.across += (Math.atan2(h(0, 12) - h(0, -12), 24) - slope.across) * k;
  }
  const pitch = slope.along * 57.2958, roll = slope.across * 57.2958, up = Math.round(Math.abs(pitch)), side = Math.round(Math.abs(roll));
  return {
    label: state.air ? 'AIRBORNE' : 'GRADE', big: up ? `${pitch > 0 ? '▲' : '▼'} ${up}°` : '0°', percent: `${Math.round(Math.abs(Math.tan(slope.along)) * 100)}%`,
    detail: `ROLL ${side}°${side ? (roll > 0 ? ' R' : ' L') : ''}`, warn: Math.abs(pitch) > 25 || Math.abs(roll) > 20,
  };
}

/** The scale of the rev counter for an engine with this redline: { max, marks }, in revs per minute. */
export function tachScale(redline) {
  const step = redline > 10000 ? 2000 : 1000, max = Math.ceil((redline + 300) / step) * step;
  return { max, marks: Array.from({ length: max / step + 1 }, (_, i) => i * step) };
}

/** Revs to show now. shown: the last value, or undefined. engine: what is heard, as a share of the redline. */
export function revs(state, redline, maxSpeed, shown, dt, engine) {
  if (hurtOff(state.hurt)) return (shown || 0) * Math.max(0, 1 - dt * 6);
  if (state.crawl) return shown == null ? state.crawl.rpm : shown + (state.crawl.rpm - shown) * Math.min(1, dt * 18);
  const idle = Math.min(900, redline * 0.12), real = state.v4p && state.v4px != null;
  const share = real ? Math.min(state.v4px, 1.01) : engine ?? 0.12 + 0.8 * clamp((state.sp || 0) / (maxSpeed || 800), 0, 1);
  const now = (state.sp || 0) < 5 && state.revs == null && !(state.v4p && state.v4pspin) ? Math.max(idle, (engine || 0) * redline) : Math.max(idle, share * redline);
  return shown == null ? now : shown + (now - shown) * Math.min(1, dt * (state.revs == null ? 18 : 30)); // true revs (physics/clutch.js) are followed as closely as in the sound
}
