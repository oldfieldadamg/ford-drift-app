// What the HUD says, as plain text and numbers, so it can be tested without a screen.
import { clock, lapTime, stageTime } from '../core/format.js';
import { clamp } from '../physics/util.js';

const MPH = 0.22;

/** state: sim.state. track: sim.track. */
export function readouts(state, track) {
  const c = state, L = c.lap, stage = !!c.stage, best = c.lbest ? lapTime(c.lbest.t) : '-';
  const out = {
    score: null, mode: null,
    clockLabel: 'TIME', clock: c.unl ? '∞' : clock(c.t),
    laps: L ? `LAP ${L.n + 1}  ${lapTime(L.t)}\n${L.last != null ? `LAST ${lapTime(L.last)}  ` : ''}BEST ${best}` : '',
    speed: String(Math.round(c.sp * MPH)),
    gear: c.gear === 0 ? 'R' : c.sp < 5 ? 'N' : String(c.v4p && c.v4pS ? c.v4pS.g + 1 : c.gear),
    angle: null, zone: '', tyres: null,
  };
  if (c.pad) Object.assign(out, { clockLabel: 'CONES HIT', clock: String(c.conesHit) });
  else if (stage) Object.assign(out, { clockLabel: `STAGE ${Math.round(clamp((c.prog - 4) / Math.max(1, track.pts.length - 10), 0, 1) * 100)}%`, clock: stageTime(c.t) });
  if (c.noScore) {
    out.clock = stageTime(c.rt);
    if (c.gm === 'drag') out.mode = { label: 'DRAG STRIP', big: c.dg?.et ? c.dg.et.toFixed(3) : c.dg?.dn || '', small: '' };
    else if (c.gm === 'race') out.mode = { label: 'RACE', big: `P${c.posN || c.bots.length + 1}/${c.bots.length + 1}`, small: stage ? '' : `LAP ${clamp(c.rp.lap + 1, 1, c.laps)}/${c.laps}` };
    else out.mode = { label: 'TIME ATTACK', big: L ? `LAP ${c.laps ? `${Math.min(L.n + 1, c.laps)}/${c.laps}` : L.n + 1}` : stageTime(c.t), small: L ? `Best ${best}` : '' };
  } else {
    out.score = { total: Math.floor(c.score).toLocaleString('en-US'), chain: c.chain > 0 ? `+${Math.floor(c.chain).toLocaleString('en-US')}` : '', mult: c.chain > 0 ? `x${c.mult}` : '', grace: c.drifting ? 1 : clamp(c.grace, 0, 1) };
    out.angle = { text: `${Math.round(Math.min(c.slip, 180))}°`, drifting: !!c.drifting };
  }
  if (c.za) {
    const { z, cl, td, ang } = c.za;
    out.zone = `DRIFT ZONE ${z.k}  ·  ${td > 0 ? Math.round(ang / td) : 0}° avg  ·  clips ${cl.filter(s => s.hit).length}/${z.clips.length}`;
  }
  if (c.ty) out.tyres = { text: `TYRES ${Math.round(c.ty.T)}°C  ·  ${Math.round((1 - c.ty.W) * 100)}%`, heat: c.ty.T < c.ty.lo ? 'cold' : c.ty.T > c.ty.hi ? 'hot' : 'good' };
  return out;
}

/** Boost is nitrous from the garage, and never in Drift. */
export const hasBoost = (state, save) => !!state.gm && state.gm !== 'drift' && (save.up?.turbo || 0) > 0;

/** The scale of the bar tach for an engine with this redline: { max, marks }, in revs per minute. */
export function tachScale(redline) {
  const step = redline > 10000 ? 2000 : 1000, max = Math.ceil((redline + 300) / step) * step;
  return { max, marks: Array.from({ length: max / step + 1 }, (_, i) => i * step) };
}

/** Revs to show now. shown: the last value, or undefined. */
export function revs(state, redline, maxSpeed, shown, dt) {
  const idle = Math.min(900, redline * 0.12), real = state.v4p && state.v4px != null;
  const share = real ? Math.min(state.v4px, 1.01) : 0.12 + 0.8 * clamp((state.sp || 0) / (maxSpeed || 800), 0, 1);
  const now = (state.sp || 0) < 5 && !(state.v4p && state.v4pspin) ? idle : Math.max(idle, share * redline);
  return shown == null ? now : shown + (now - shown) * Math.min(1, dt * 18);
}
