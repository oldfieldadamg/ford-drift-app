// Where the floor is under the driver's boots, and the cushion under the thighs: read off the cabin's own shape, because both are somewhere else in every car.
import { Raycaster, Vector3 } from 'three';

const HEEL = 0.3, LONG = 7; // from the ankle to where the heel of a raised foot rests, along the car; how far down the floor is looked for
const OVER = 1; // how far above a thigh its cushion is looked for: below the wheel
/** A look straight down in a cabin: from(x, y, z, far) returns how high the first thing there is, or undefined. */
function lookDown(cabin) {
  cabin.updateWorldMatrix(true, true);
  const ray = new Raycaster(), back = cabin.matrixWorld.clone().invert(), down = new Vector3(0, -1, 0).transformDirection(cabin.matrixWorld);
  return (x, y, z, far) => { ray.set(new Vector3(x, y, z).applyMatrix4(cabin.matrixWorld), down); ray.far = far; return ray.intersectObject(cabin, true)[0]?.point.applyMatrix4(back).y; };
}
/** cabin: what is drawn around the driver, in the car's space. ankles: { L, R }, places in the car. Returns how high the floor is under each heel, or undefined: { L, R }. */
export function floorUnder(cabin, ankles) {
  const under = lookDown(cabin);
  return Object.fromEntries(Object.entries(ankles).map(([side, { x, y, z }]) => [side, under(x + HEEL, y + 3, z, LONG)]));
}
/** How far the cushion is above the thighs, on average, or 0 if they lie on it. tops: places along the top of both, in the car. */
export function cushionOver(cabin, tops) {
  const under = lookDown(cabin), sum = tops.reduce((n, { x, y, z }) => n + Math.max(0, (under(x, y + OVER, z, OVER * 2) ?? -99) - y), 0);
  return sum / tops.length;
}
