// A short drive that every voice is heard on: idle, two blips, three gears, the limiter, off the gas, idle.
const line = (points, t) => { for (let i = 1; i < points.length; i++) if (t <= points[i][0]) { const [a, x] = points[i - 1], [b, y] = points[i]; return x + (y - x) * (t - a) / (b - a || 1); } return points.at(-1)[1]; };
export function tour({ idle, red }) {
  const r = v => idle + (red - idle) * v;
  const revs = [[0, idle], [1.6, idle], [1.95, r(0.5)], [2.9, idle * 1.15], [3.2, idle * 1.1], [3.6, r(0.72)], [4.9, idle * 1.1], [5.4, r(0.2)], [7.4, red * 0.975], [7.55, r(0.6)], [10, red * 0.975], [10.15, r(0.66)], [13, red * 1.01], [13.8, red * 1.01], [16.4, r(0.22)], [17.4, idle], [18.4, idle]];
  const gas = [[0, 0], [1.6, 0], [1.62, 1], [1.95, 1], [1.97, 0], [3.2, 0], [3.22, 1], [3.6, 1], [3.62, 0], [4.9, 0], [5.0, 1], [7.4, 1], [7.41, 0], [7.53, 0], [7.55, 1], [10, 1], [10.01, 0], [10.13, 0], [10.15, 1], [13.8, 1], [13.83, 0], [18.4, 0]];
  return { seconds: 18.4, at: t => [line(revs, t), line(gas, t)] };
}
/** The revs of pieces of a real recording, from the engine-sound-synth project's docs/calibration.md: Ford Mustang GT S550. from: seconds into it. */
export const PULLS = [
  { from: 103.58, step: 0.3, k: 24, gas: 1, hz: [158, 174, 183, 195, 210, 222, 234, 246, 262, 275] },
  { from: 106.98, step: 0.3, k: 24, gas: 1, hz: [222, 229, 235, 245, 253, 264, 274, 283] },
  { from: 58.25, step: 0.5, k: 15, gas: 0, hz: [67, 65, 63, 62, 61, 60] },
  { from: 176.78, step: 0.3, k: 24, gas: 0, hz: [176, 170, 164, 164, 158, 152, 146, 141, 141, 135] },
];
export const pull = () => PULLS.map(({ step, k, gas, hz }) => ({ seconds: (hz.length - 1) * step, at: t => { const x = Math.max(0, t) / step, i = Math.min(hz.length - 2, Math.floor(x)); return [k * (hz[i] + (hz[i + 1] - hz[i]) * Math.min(1, x - i)), gas]; } }));
/** Runs a voice along a drive. revs: the game's rev model. */
export function run(revs, { seconds, at }, voice, red, lead = 0) {
  const dt = 1 / 120;
  let before = 0;
  for (let t = 0; t < seconds + lead; t += dt) {
    const [want, gas] = at(Math.max(0, t - lead));
    revs.turn(dt, want, gas, true);
    const cut = gas > 0.5 && want > red * 0.98 && revs.load < before; before = revs.load;
    voice.at(t, revs, gas, cut, want);
  }
}
