// The five settings of the simple set-up. Each moves several sliders at once, as far as the parts on the car allow, and only sliders that the full set-up shows too. What the player set there by hand stays: a step here is added to it.
import { clamp } from './util.js';

export const STEPS = 5; // to each side of the car as the drive mode has it

/** ways: the first one whose sliders are all open is used. A way: { slider: 1, or -1 where more of the setting is less of the slider }. low, high: what the ends do. */
const FIVE = [
  { id: 'balance', name: 'Balance', low: 'Runs wide', high: 'Tail out', ways: [{ arbF: -1, arbR: 1 }, { sprF: -1, sprR: 1 }, { camF: -1, camR: 1 }], help: 'Which end of the car lets go first. It moves the roll bars if they can be set, or else the springs or the camber: stiffer in front makes the nose run wide, stiffer behind makes the tail come round.' },
  { id: 'firm', name: 'Stiffness', low: 'Softer', high: 'Firmer', ways: [{ sprF: 1, sprR: 1, dmpF: 1, dmpR: 1 }], help: 'Springs and shocks, front and rear together. Firmer: the car leans less and answers sooner. Softer: it rides bumps better and slides more gently.' },
  { id: 'height', name: 'Ride height', low: 'Lower', high: 'Higher', ways: [{ ride: 1 }], help: 'Lower: less load goes over to the outer wheels in a bend, which grips better. Higher: more room over curbs and dirt.' },
  { id: 'brakes', name: 'Brakes', low: 'To the rear', high: 'To the front', ways: [{ bbias: 1 }], help: 'Where the brakes work. To the rear: the car turns in on the brakes, too far and the tail comes round. To the front: steady, too far and the front wheels lock.' },
  { id: 'power', name: 'Power to the wheels', low: 'One wheel slips', high: 'Both push', ways: [{ lockP: 1, preload: 1 }, { lockP: 1 }], help: 'How hard the differential ties the two driven wheels together. Less: the inner wheel spins, and the nose turns in easily. More: it pulls harder out of bends, and full gas swings the tail out.' },
];

const ends = ({ back, def: { min, max, easy = [min, max] } }) => ({ min: Math.min(back, Math.max(min, easy[0])), max: Math.max(back, Math.min(max, easy[1])) });
/** The place of a slider between its ends, from -STEPS to STEPS, with 0 where the drive mode has it. */
const placeOf = s => { const { value, back } = s, { min, max } = ends(s); return (value >= back ? (max > back ? (value - back) / (max - back) : 0) : (back > min ? (value - back) / (back - min) : 0)) * STEPS; };
const valueAt = (s, at) => { const { min, max } = ends(s); return s.back + (at >= 0 ? max - s.back : s.back - min) * clamp(at, -STEPS, STEPS) / STEPS; };

/** tuning: from tuning.js. [{ id, name, low, high, help, value: -STEPS to STEPS, needs: the part that opens it, { id, n }, or null if there is none, note: why it cannot be set now, set(value) }]. needs and note are undefined where it can be set. What nothing opens is left out. */
export function simple(tuning) {
  const sliders = Object.fromEntries(tuning.sliders().map(s => [s.def.k, s])), shut = tuning.shut();
  return FIVE.map(({ ways, ...about }) => {
    const way = ways.find(w => Object.keys(w).every(k => sliders[k])), opens = shut.find(p => Object.keys(ways[0]).some(k => p.opens.includes(k)));
    if (!way && about.id === 'power' && tuning.diff) return { ...about, value: 0, note: `${tuning.diff.value === 'locked' ? 'The differential is locked' : 'The car has its own differential'}. Pick another type of differential under All to set this.` };
    if (!way) return opens && { ...about, value: 0, needs: opens };
    const keys = Object.entries(way), value = Math.round(keys.reduce((sum, [k, sign]) => sum + placeOf(sliders[k]) * sign, 0) / keys.length) || 0;
    return {
      ...about, value,
      set(to) {
        for (const [k, sign] of keys) tuning.set(k, valueAt(sliders[k], placeOf(sliders[k]) + (to - value) * sign)); // from where it was when the finger came down
      },
    };
  }).filter(Boolean);
}
