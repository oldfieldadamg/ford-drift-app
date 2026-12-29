// Where the Raptor R stands on the Sandstone Trail, and what it stands on. Metres: s along the trail, y to the right of its middle.
export const SPOTS = [143];
/** [s, y, radius, height] around a truck whose middle is at s: its right front wheel is up on a boulder, the left rear one on a low rock. */
const around = s => [[s + 2.35, 1.35, 1.65, 0.68], [s - 1.95, -1.1, 0.9, 0.22], [s + 4.6, -0.6, 0.8, 0.45], [s + 3.9, -2.3, 0.7, 0.35], [s + 0.3, 3.4, 0.9, 0.5], [s - 3.9, 2.4, 0.8, 0.4]];
export const BOULDERS = SPOTS.flatMap(around);
