// The pedal bars on phones, as plain numbers: where the thumb is, and how much gas or brake that gives.
import { clamp } from '../physics/util.js';

const FULL = 0.06, REST = 0.92, BRAKE_FULL = 0.94; // shares of the bar's height, from the top

/** Bars or buttons, one bar or two. With opts.footTwo the brake gets its own bar on the other side, in every mode (Adam, Jan 1: in Drift too), to brake and accelerate together. On the Drag Strip there is always a bar for the gas and a plain button for the brake (Adam, Dec 31): a burnout and the start need both at once. */
export function pedalLayout(opts, mode) {
  if (opts.pedals === 'buttons') return 'buttons';
  if (mode === 'drag') return 'strip';
  return opts.footTwo ? 'two' : 'one';
}

/** The combined bar: gas above the line, brake below, nothing in the gap around it. */
export function barShape(opts) {
  const line = clamp(opts.sSplit == null ? 0.6 : +opts.sSplit, 0.3, 0.85), gap = clamp(opts.sDead == null ? 0.12 : +opts.sDead, 0, 0.3) / 2;
  return { line, gasFrom: line - gap, brakeFrom: line + gap };
}

/** at: 0 = top of the bar, 1 = bottom. bar: gas, brake or both. Returns { gas, brake }, 0 to 1. */
export function pedalAt(at, bar, opts) {
  const gas = v => Math.pow(clamp(v, 0, 1), clamp(opts.gCurve || 1, 0.4, 3)), brake = v => Math.pow(clamp(v, 0, 1), clamp(opts.bCurve || 1, 0.4, 3));
  const share = (REST - at) / (REST - FULL);
  if (bar === 'gas') return { gas: gas(share), brake: 0 };
  if (bar === 'brake') return { gas: 0, brake: brake(share) };
  const { gasFrom, brakeFrom } = barShape(opts);
  if (at < gasFrom) return { gas: gas((gasFrom - at) / Math.max(0.05, gasFrom - FULL)), brake: 0 };
  if (at > brakeFrom) return { gas: 0, brake: brake((at - brakeFrom) / Math.max(0.05, BRAKE_FULL - brakeFrom)) };
  return { gas: 0, brake: 0 };
}

/** Thumb steering: share of the stick's reach, -1 to 1, to steering. Gentle around the middle. */
export function stickAt(share) {
  const past = Math.max(0, (Math.abs(share) - 0.06) / 0.94);
  return Math.sign(share) * Math.pow(past, 1.25);
}
