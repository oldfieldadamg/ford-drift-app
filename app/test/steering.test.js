// Every car answers the steering as it did in the last version that Adam agreed to: steering-curves.json. A change on purpose: node tools/steering.mjs --write, and show Adam the chart.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PLACES, SPEEDS, TILTS, cars, createHolder } from './steer-sweep.js';

const agreed = JSON.parse(fs.readFileSync(new URL('steering-curves.json', import.meta.url), 'utf8'));
const TRIED = [10, 20, 30, 50, 80]; // mph. tools/steering.mjs tries all of them

for (const place of Object.keys(PLACES)) {
  test(`${place}: the same tilt turns every car as hard as agreed, at every speed`, () => {
    const wrong = [];
    for (const car of cars(place)) {
      const hold = createHolder(car, place);
      if (!agreed[place][car]) { wrong.push(`${car} is new`); continue; }
      for (const mph of TRIED) for (const tilt of [0.1, 0.2]) {
        const was = agreed[place][car][SPEEDS.indexOf(mph)][TILTS.indexOf(tilt)], { g } = hold(mph, tilt);
        if (Math.abs(g - was) > Math.max(0.01, was * 0.08)) wrong.push(`${car} at ${mph} mph, ${tilt * 100}% steering: ${g.toFixed(2)} g, was ${was}`);
      }
    }
    assert.deepEqual(wrong, []);
  });

  test(`${place}: more steering turns more, and more speed never makes the car answer much less`, () => {
    for (const [car, rows] of Object.entries(agreed[place])) for (const [i, row] of rows.entries()) if (SPEEDS[i] <= 80) { // faster than that the lighter cars slide at 20% in Drift
      assert.ok(row[1] > row[0] * 1.45, `${car} at ${SPEEDS[i]} mph: twice the steering pulls ${row[1]} g instead of ${row[0]}`);
      if (i) assert.ok(row[0] > rows[i - 1][0] * 0.75, `${car} from ${SPEEDS[i - 1]} to ${SPEEDS[i]} mph: ${rows[i - 1][0]} g, then ${row[0]}`);
    }
  });
}
