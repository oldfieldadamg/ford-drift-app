// Puts every tyre on the ground as it is drawn. The driving works with formulas for the ground, or with heights 1 m apart; the picture has triangles, and asphalt that lies 3 cm above the plain.
// Only for drawing. No three.js here.
import { lifted } from '../physics/jumps.js';
import { FEAT, terrainAt } from '../physics/terrain.js';

export const DRAWN = 0.3; // game units: asphalt and dirt roads are drawn this much above the ground of the physics
const HANGS = 0.15; // as in stance.js: a wheel this far off the ground hangs in the air
const MOST = [-2.4, 2]; // how far a wheel is moved, down and up
const FOLLOWS = 20; // per second: the body goes along with its wheels a little later, as on springs

/** Without a picture of the ground to measure on: the usual height of a road. */
export function onRoad(pose) { for (let i = 0; i < 4; i++) pose[`lift${i}`] = DRAWN; pose.rise = DRAWN; return pose; }
/** The pose of a car that has parked, for others.js: { x, y, z, a, steer: -1 to 1 }. */
export const standing = ({ x, y, z, a, steer = 0, gp = 0, gr = 0 }) => onRoad({ x, y, z, a, gr, gp, heave: 0, roll: 0, pitch: 0, vsteer: steer, spin: 0 });

export function createContact() {
  let body = null, was;
  return {
    /** pose: from stance.js; gets lift0 to lift3, how far each wheel goes up, and rise, the same for the body. feet: [{ x, z, of: number in the physics }], where the tyres are in the model. land: from land.js. */
    settle(pose, state, track, feet, land, dt) {
      if (state !== was) { was = state; body = null; }
      if (state.ro || !feet?.length || !land) { body = null; return onRoad(pose); }
      const c = Math.cos(pose.a), s = Math.sin(pose.a), nose = Math.sin(pose.gp), side = Math.cos(pose.gp) * Math.sin(pose.gr), up = !state.crawl && (state.air || lifted(state));
      let sum = 0;
      for (const { x, z, of } of feet) {
        const px = pose.x + x * c - z * s, py = pose.y + x * s + z * c, { h: ground, ty } = terrainAt(track, px, py, state.gi), drawn = (FEAT[ty]?.liq ? undefined : land.under(px, py, ground + DRAWN)) ?? ground + DRAWN, w = state.wheels?.[of];
        let lift; // in a mud pit or a splash the picture has only the surface, and the car is meant to sink in
        if (state.crawl) lift = drawn - ground - DRAWN; // crawler.js has set each wheel on the ground of the physics, and stance.js has added DRAWN
        else {
          const at = pose.z + x * nose - z * side + (x > 0 === z < 0 ? pose.twist : -pose.twist), gap = w?.gap > HANGS ? w.gap : 0;
          lift = drawn + gap - (land.soft && w?.deep || 0) - at;
          if (up) lift = Math.max(0, lift);
        }
        pose[`lift${of}`] = lift = Math.max(MOST[0], Math.min(MOST[1], lift));
        sum += lift / feet.length;
      }
      body = body == null || !dt ? sum : body + (sum - body) * Math.min(1, FOLLOWS * dt);
      pose.rise = body;
      return pose;
    },
  };
}
