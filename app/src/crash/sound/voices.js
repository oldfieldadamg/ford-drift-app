// What one buckle, crack, tick or bang sounds like: noise in half octaves, each with its loudness and its fading, worked out from what rings.
// Sheet metal has so many tones close together (0.6 for each Hz in a hood) that a blow on it is noise, not a note; each fades by its frequency times the loss of the material.
import { BANDS, SR, noise } from './noise.js';
const N = 16384; let raw = null;
/** thick: mm. loss: how much of the motion each swing loses. speed: m/s of sound in the material. low, high: Hz between which it can ring. */
const BODY = {
  skin: { thick: 0.8, loss: 0.035, speed: 5200, low: 45, high: 14000 }, // outer sheet metal, with its paint and seams
  frame: { thick: 1.8, loss: 0.03, speed: 5200, low: 90, high: 9000 }, // rails and pillars
  cover: { thick: 3, loss: 0.09, speed: 1300, low: 70, high: 6000 }, // plastic
  screen: { thick: 5, loss: 0.12, speed: 5300, low: 300, high: 12000 }, // glass, plastic film, glass
  lens: { thick: 3, loss: 0.07, speed: 1400, low: 600, high: 9000 },
  part: { thick: 3, loss: 0.045, speed: 1300, low: 180, high: 7000 },
};
/** How well a plate gives a tone to the air: badly below the frequency where its waves are as fast as sound, 12 m/s times 1,000 over its thickness in mm for steel. */
const gives = (f, { thick, speed }) => Math.min(1, (f / (63000 / speed * 1000 / thick)) ** 0.5) * (1 + 450 / f); // the last part: whole panels between their folds, which boom. Fitted to the recordings
/** Made to an energy of 1: loud and T (s to fade by 60 dB) for each frequency. rise: s. */
function grain(loud, T, rise = 0, long = 0.5) {
  raw ??= [noise(N, 5), noise(N, 11), noise(N, 23)]; return raw.map(set => { const n = Math.min(N, Math.round(long * SR)), out = new Float32Array(n);
    BANDS.forEach((f, b) => { const a = loud(f) * Math.sqrt(f); if (a < 1e-4) return; const down = 6.91 / T(f) / SR, stop = Math.min(n, Math.round(9 / down)), l = set[b]; let e = 1; const k = Math.exp(-down); for (let i = 0; i < stop; i++) { out[i] += a * e * l[i]; e *= k; } });
    if (rise) { const m = Math.round(rise * SR); for (let i = 0; i < m && i < n; i++) out[i] *= i / m; } for (let i = 0; i < 64; i++) out[n - 1 - i] *= i / 64;
    let e = 0; for (const v of out) e += v * v; const k = 1 / Math.sqrt(e / SR); let last = n; const cut = 1e-3 * Math.max(...out.map(Math.abs)); while (last > 64 && Math.abs(out[last - 1]) < cut) last--; return out.subarray(0, last).map(v => v * k); });
}
/** A blow of so many seconds has no tones much above one over twice that. */
const blow = (f, s) => 1 / (1 + (2 * f * s) ** 1.2);
const struck = (body, s) => { const b = BODY[body]; return grain(f => (f < b.low ? (f / b.low) ** 2 : 1) * (f > b.high ? (b.high / f) ** 2 : 1) * Math.sqrt(gives(f, b)) * blow(f, s) / Math.sqrt(f) * Math.sqrt(f), f => Math.min(0.5, 2.2 / (f * b.loss))); };
/** How long a blow is: small buckles snap, large ones take their time. s */
export const BLOWS = [0.00004, 0.0001, 0.00025, 0.0006];
const kept = {}, MAKE = {
  skin: k => struck('skin', BLOWS[k]), frame: k => struck('frame', BLOWS[k] * 1.4), cover: k => struck('cover', BLOWS[k] * 2), rub: k => struck('skin', BLOWS[Math.min(2, k)] * 0.7), screen: k => struck('screen', BLOWS[k] * 0.6), lens: k => struck('lens', BLOWS[k] * 0.5), clip: k => struck('lens', BLOWS[k]), part: k => struck('part', BLOWS[k]),
  grit: () => grain(f => (f / 3000) ** 0.6 / (1 + (f / 5000) ** 2) / Math.sqrt(f), () => 0.012, 0, 0.03), // sheet metal over concrete
  tyre: () => grain(f => 1 / (1 + (f / 300) ** 2) / Math.sqrt(f), () => 0.07, 0.002, 0.12),
  // a pane of tempered glass is gone within a thousandth of a second; its cubes are too small to ring where one can hear it (70 kHz), so each only ticks
  pane: () => grain(f => (f / 2500) ** 0.5 / (1 + (f / 9000) ** 4) / Math.sqrt(f), f => 0.05 * (1000 / f) ** 0.2, 0, 0.12), cube: () => grain(f => (f / 6000) ** 1.5 / Math.sqrt(f), () => 0.006, 0, 0.012), chip: () => grain(f => (f / 2000) / (1 + (f / 3500) ** 3) / Math.sqrt(f), () => 0.012, 0, 0.025),
  thud: () => grain(f => 1 / (1 + (f / 160) ** 2.5) / Math.sqrt(f), () => 0.09, 0.003, 0.15), tap: () => grain(f => (f / 700) / (1 + (f / 1500) ** 3) / Math.sqrt(f), () => 0.03, 0, 0.05),
  belt: () => grain(f => (f / 1500) / (1 + (f / 4000) ** 2) / Math.sqrt(f), () => 0.025, 0, 0.05),
  // the gas: a roar of 40 ms up to 10 kHz; the cushion: 500 to 3,500 Hz (Hickling and others); from a few steps away what is left is a thump at 125 to 250 Hz
  gas: () => grain(f => (f / 900) / (1 + (f / 2500) ** 1.6) / Math.sqrt(f), f => 0.09 * (1000 / f) ** 0.15, 0.004, 0.2), push: () => grain(f => 1 / (1 + (f / 220) ** 2.2) / Math.sqrt(f), () => 0.06, 0.003, 0.12),
};
/** One of three of its kind. size: 0 to 3, for what is struck. */
export function voice(what, size = 0, which = 0) { const key = `${what}${size}`; return (kept[key] ??= MAKE[what](size))[which % 3]; }
