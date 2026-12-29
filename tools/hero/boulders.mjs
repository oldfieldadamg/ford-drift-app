// Where the Raptor R stands on the Sandstone Trail, and what it stands on. Metres: s along the trail, y to the right of its middle.
export const SPOTS = [143];
/** [s, y, radius, height] around a truck whose middle is at s: its right front wheel is up on a rock, the other three stand on the ground and all four carry weight (Adam, Dec 29: no wheel in the air; from about 0.6 m the right rear one hangs). The loose ones lie where they hide no tyre from the camera. */
const around = s => [[s + 2.0, 1.2, 1.5, 0.4], [s - 4.8, -3.0, 0.9, 0.45], [s - 5.4, 1.4, 0.7, 0.35], [s - 2.6, -4.6, 0.7, 0.3]];
export const BOULDERS = SPOTS.flatMap(around);
