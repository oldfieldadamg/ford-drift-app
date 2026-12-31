// What lies on the asphalt of the Drag Strip: the sprayed lanes with the rubber of many runs, the water boxes and the lines at the start, at 1/8 mile and at the finish. Where from: docs/drag-strip.md
import { STRIP } from '../../physics/burnout.js';

const START = 700, METRE = 10.17, MILE8 = 660 * 0.3048 * METRE, ASPHALT = 12, PAINT = 8, MIDDLE = 800, LANE = 24; // V4P_SX and V4P_LANE in modes/drag.js
export function buildStrip({ main, asp }) {
  const flat = (x0, x1, y0, y1, h, c, m = ASPHALT) => main.quad([x0, h, y0], [x1, h, y0], [x1, h, y1], [x0, h, y1], c, m, [0, 1, 0]), dark = k => asp.map(v => v * k);
  const from = START - 30 * 0.3048 * METRE, home = START + 2 * MILE8, step = 60, box = START - 42 - STRIP.back * METRE; // the compound is sprayed from 30 ft behind the line; the back wheels of a car stand 42 units behind it
  for (const s of [-1, 1]) {
    const y = MIDDLE + s * LANE;
    for (let x = from; x < home; x += step) {
      const far = (x - from) / (home - from), end = Math.min(home, x + step);
      flat(x, end, y - 21, y + 21, 0.32, dark(0.62 + 0.1 * far));
      for (const t of [-1, 1]) flat(x, end, y + t * 8.4 - 3.6, y + t * 8.4 + 3.6, 0.335, dark(0.3 + 0.32 * Math.min(1, far * 1.6))); // two black grooves, darkest where cars pull away
    }
    flat(box - 22, box + 20, y - 19, y + 19, 0.33, dark(0.5)); // water
    for (const t of [-1, 1]) flat(box + 6, from, y + t * 8.4 - 3.2, y + t * 8.4 + 3.2, 0.34, dark(0.34)); // and the marks of burnouts out of it
  }
  for (const [x, wide] of [[START, 1.2], [START + MILE8, 2], [home, 3]]) flat(x - wide / 2, x + wide / 2, MIDDLE - 62, MIDDLE + 62, 0.37, [0.92, 0.92, 0.92], PAINT);
}
