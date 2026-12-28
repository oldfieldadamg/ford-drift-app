// What the car can hit on a track that the player drew. The game's own tracks have a file for it in data/colliders/.
import { TEST } from '../physics/own-tracks.js';
import { createState } from '../physics/state.js';
import { prepTrack } from '../physics/track.js';
import { buildWorld } from './build/scene.js';
import { grownIn } from './grown.js';

/** The solid things of a world from buildWorld, in the form of the collider files. */
export function solidOf(world) {
  const { solid, cones, walls, trunks, objects } = world;
  return {
    ...solid, cones, ...(walls.length && { walls }), ...(trunks.length && { trunks }),
    props: objects.map(({ kind, x, y, yaw, hx, hz, h }) => ({ kind, x, y, yaw, hx, hz, h })),
  };
}

/** Builds the scenery of a drawn track. Returns { world, colliders }; the world can be shown as it is. zones: with drift zones. lush: with grown trees, if their files are there. */
export function buildOwn(id, spec, zones, lush = false) {
  const sim = createState({ save: { custom: { [id]: spec } }, colliders: {}, real: {}, touge: { areas: {}, tracks: {} }, random: Math.random, now: () => 0, input: () => ({}), ghost: () => null, emit() {} });
  if (sim.broken[id]) throw new Error(`${id === TEST ? 'This track' : `\u201c${spec?.name || id}\u201d`} cannot be driven. ${sim.broken[id]}`);
  const track = prepTrack(sim, id), world = buildWorld({ key: id, track, pad: sim.SKID, zones, ...grownIn(track.theme, lush) });
  return { world, colliders: solidOf(world) };
}
