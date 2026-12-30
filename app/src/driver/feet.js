// Where the floor is under the driver's boots: read off the cabin's own shape, because every car's floor is somewhere else.
import { Raycaster, Vector3 } from 'three';

const HEEL = 0.3, LONG = 7; // from the ankle to where the heel of a raised foot rests, along the car; how far down the floor is looked for
/** cabin: what is drawn around the driver, in the car's space. ankles: { L, R }, places in the car. Returns how high the floor is under each heel, or undefined: { L, R }. */
export function floorUnder(cabin, ankles) {
  cabin.updateWorldMatrix(true, true);
  const ray = new Raycaster(), back = cabin.matrixWorld.clone().invert(), down = new Vector3(0, -1, 0).transformDirection(cabin.matrixWorld);
  return Object.fromEntries(Object.entries(ankles).map(([side, { x, y, z }]) => {
    ray.set(new Vector3(x + HEEL, y + 3, z).applyMatrix4(cabin.matrixWorld), down); ray.far = LONG;
    return [side, ray.intersectObject(cabin, true)[0]?.point.applyMatrix4(back).y];
  }));
}
