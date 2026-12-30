// The crash hall: what the floor, the walls and the roof send back. A microphone 5 m (16 ft) away hears about as much of the hall as of the car.
import { BANDS, SR, dice, noise } from './noise.js';
/** s until an octave has faded by 60 dB. 500 to 4,000 Hz: measured in a production hall of 6,000 m³ (DGUV); 125 and 250 Hz: from the fading of a crash test of the IIHS; 8,000 Hz: the air takes most of it. docs/crash.md, "Sound". */
export const ECHO = { 63: 3.4, 125: 3.4, 250: 3.5, 500: 3.5, 1000: 3.8, 2000: 3.3, 4000: 2.5, 8000: 1.3 };
const ROOM = { wide: 34, long: 60, high: 10, volume: 20400 }, FAR = 5, C = 343, LONG = 2.6, AIM = 0.45;
/** How much of each tone the hall gives back beside a room without a crash in it: little of the deep ones, which come straight from the car. Fitted to films of the IIHS and DEKRA. */
const gives = f => 0.15 + 0.25 * Math.max(0, Math.min(1, Math.log2(f / 160) / 2.2));
const fades = f => { const l = Object.entries(ECHO).map(([k, v]) => [Math.log2(k), v]), x = Math.log2(f); if (x <= l[0][0]) return l[0][1]; for (let i = 1; i < l.length; i++) if (x <= l[i][0]) return l[i - 1][1] + (l[i][1] - l[i - 1][1]) * (x - l[i - 1][0]) / (l[i][0] - l[i - 1][0]); return l.at(-1)[1] * (8000 / f); };
let kept = null;
/** What a single tick at the car sounds like at the microphone, left and right, without the straight sound itself. */
export function hall() {
  if (kept) return kept; const n = Math.round(LONG * SR), out = [new Float32Array(n), new Float32Array(n)], rnd = dice(17);
  // the first echoes, from the pictures of the car in floor, roof and walls: later by the longer way, weaker with it
  const car = [0, 0.7, 0], ear = [FAR, 1.6, 1]; for (let i = -2; i <= 2; i++) for (let j = -1; j <= 1; j++) for (let k = -2; k <= 2; k++) for (const up of [1, -1]) { if (!i && !j && !k && up === 1) continue; const at = [(i % 2 ? -1 : 1) * car[0] + i * ROOM.wide, up * car[1] + 2 * j * ROOM.high, (k % 2 ? -1 : 1) * car[2] + k * ROOM.long], hits = Math.abs(i) + Math.abs(k) + 2 * Math.abs(j); if (hits > 3) continue; const d = Math.hypot(...at.map((v, a) => v - ear[a])), late = Math.round((d - FAR) / C * SR), loud = FAR / d * 0.88 ** hits * (hits ? AIM : 1), pan = 0.5 + 0.35 * (at[2] - ear[2]) / d;
    if (late > 0) for (const [c, g] of [[0, Math.sqrt(1 - pan)], [1, Math.sqrt(pan)]]) { const soft = hits ? 2 + 3 * hits : 64; for (let q = 0; q < soft; q++) if (late + q < n) out[c][late + q] += loud * g * 1.3 / Math.sqrt(soft) * (1 - q / soft) * (rnd() < 0.5 && q ? -0.5 : 1); } } // a rough wall smears the tick; under the car the floor sends back each place of it at a different time
  // then all of them together: noise that fades as measured; as strong as a room of this size makes it at this distance
  const size = 2 ** Math.ceil(Math.log2(n)), both = noise(size, 31), own = noise(size, 47); // what both ears hear alike, and what one hears the other way round
  BANDS.forEach((f, b) => { const T = fades(f), edge = 0.057 * Math.sqrt(ROOM.volume / T), all = (FAR / edge) ** 2, down = 6.91 / T / SR, width = f * (2 ** 0.25 - 2 ** -0.25), share = 0.5 + 0.5 * Math.min(1, 200 / f), amp = gives(f) * Math.sqrt(all * 2 * down * 2 * width / SR); // energy of this half octave: its part of a tick
    for (let c = 0; c < 2; c++) for (let i = Math.round(0.012 * SR); i < n; i++) { const grow = Math.min(1, (i / SR - 0.012) / 0.07), end = Math.min(1, (n - i) / (0.4 * SR)); out[c][i] += amp * grow * end * Math.exp(-down * i) * (both[b][i] * Math.sqrt(share) + (c ? -1 : 1) * own[b][i] * Math.sqrt(1 - share)); } });
  return kept = out;
}
