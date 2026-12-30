// What the car can hit on a track that the player drew. The game's own tracks have a file for it in data/colliders/.
import { TEST } from '../physics/own-tracks.js';
import { METRE } from '../physics/smash.js';
import { createState } from '../physics/state.js';
import { prepTrack } from '../physics/track.js';
import { buildWorld } from './build/scene.js';
import { growth, grownIn } from './grown.js';

/** The solid things of a world from buildWorld, in the form of the collider files. */
export function solidOf(world) {
  const { solid, cones, walls, trunks, objects, loose = [] } = world, fell = fellOf(world);
  return {
    ...solid, cones, ...(walls.length && { walls }), ...(trunks.length && { trunks }),
    ...(loose.length && { loose }), ...(fell && { fell }),
    props: objects.map(({ kind, x, y, yaw, hx, hz, h }) => ({ kind, x, y, yaw, hx, hz, h })),
  };
}

const FOOT = 14, TRUNK = 0.03, MOST = 60; // units from a round thing to the tree that it is the trunk of; how wide a trunk is as a share of the tree's height, where its file does not say it (tools/trees/trunks.mjs); cm: no car breaks a thicker one
/** Trunk and height of the trees that a car can hit, in the form of the collider files (physics/standing.js), or nothing. */
export function fellOf({ solid, trunks, trees = [], grown }) {
  const wide = new Map(), trunkOf = t => { const set = t.set || grown, k = `${set} ${t.kind}`; if (!wide.has(k)) wide.set(k, growth(set)?.meta.kinds.find(q => q.id === t.kind)?.trunk || TRUNK); return wide.get(k); };
  const S = 60, squares = new Map(), at = (x, z) => `${Math.floor(x / S)} ${Math.floor(z / S)}`;
  for (const t of trees) if (!t.bush) { const k = at(t.x, t.z); if (squares.has(k)) squares.get(k).push(t); else squares.set(k, [t]); }
  const find = ([x, z]) => {
    let best, near = FOOT;
    for (const a of [-S, 0, S]) for (const b of [-S, 0, S]) for (const t of squares.get(at(x + a, z + b)) || []) { const d = Math.hypot(t.x - x, t.z - z); if (d < near) { near = d; best = t; } }
    const cm = best && Math.round(best.tall / METRE * trunkOf(best) * 100);
    return best && cm <= MOST ? [cm, Math.round(best.tall)] : 0;
  };
  const c = Object.fromEntries(solid.c.map((r, n) => [n, find(r)]).filter(([, t]) => t)), t = trunks.map(find), some = t.some(Boolean);
  return Object.keys(c).length || some ? { ...(Object.keys(c).length && { c }), ...(some && { t }) } : undefined;
}

/** Builds the scenery of a drawn track. Returns { world, colliders }; the world can be shown as it is. zones: with drift zones. lush: with grown trees, if their files are there. */
export function buildOwn(id, spec, zones, lush = false) {
  const sim = createState({ save: { custom: { [id]: spec } }, colliders: {}, real: {}, touge: { areas: {}, tracks: {} }, random: Math.random, now: () => 0, input: () => ({}), ghost: () => null, emit() {} });
  if (sim.broken[id]) throw new Error(`${id === TEST ? 'This track' : `\u201c${spec?.name || id}\u201d`} cannot be driven. ${sim.broken[id]}`);
  const track = prepTrack(sim, id), world = buildWorld({ key: id, track, pad: sim.SKID, zones, ...grownIn(track.theme, lush) });
  return { world, colliders: solidOf(world) };
}
