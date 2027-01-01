// The helper: builds a part of the off-road park's scenery beside the game, on a thread and so on a processor core of its own. Several of them share the work (crew.js). Nothing here knows a screen or three.js.
// It makes the park's ground from the same file as the game, so trails and heights are the same.
import { SQUARES } from '../../data/park-squares.js';
import { openGround } from '../physics/park-door.js';
import * as park from '../physics/park.js';
import { prepTrack } from '../physics/track.js';
import { openPark, openSurveyed } from './build/door.js';
import { buildMeasured } from './build/measured.js';
import { buildPark, parkLook } from './build/park.js';
import { buildWorld } from './build/scene.js';
import { paintVenue, wallVenue } from './build/venue.js';
import * as countryside from './build/countryside.js';
import { joinPoints } from './join.js';

openPark({ SQUARES, buildPark, parkLook });
openGround(park);
openSurveyed({ buildMeasured, paintVenue, wallVenue });

let about, ground;
const buffers = c => [c.position.buffer, c.normal.buffer, c.tint.buffer, c.index.buffer];
/** A piece goes to the game with each point once: a fifth of the memory, and a few lists instead of tens of thousands, which take a browser half a second to hand over. */
const pack = chunks => { const packed = joinPoints(chunks); return [packed, buffers(packed)]; };
const does = {
  /** file: of the ground, dressed and guests: as for buildWorld(). Once, before anything else. */
  open({ file, dressed, guests }) { about = { key: 'park', track: prepTrack({ TRACK_DEFS: { park: park.offroadPark(file) } }, 'park'), dressed, guests, countryside }; },
  /** How many pieces the ground has. */
  many() { ground ||= buildWorld({ ...about, only: 'ground' }); return [{ many: ground.many }]; },
  /** One of them. */
  ground({ k }) { does.many(); const [packed, moved] = pack(ground.make(k)); return [{ packed }, moved]; },
  /** Everything that stands on it. */
  rest() { const { chunks, ...world } = buildWorld({ ...about, only: 'rest' }), [packed, moved] = pack(chunks); return [{ world, packed }, moved]; },
  /** all: what came of all pieces, in their order. */
  join({ all }) {
    ground = undefined; const by = {};
    for (const { blocks, ...points } of all) for (const { name, start, count } of blocks) (by[name] ||= []).push({ ...points, start, count });
    const land = joinPoints(by, all.reduce((n, c) => n + c.position.length / 3, 0)); return [{ land }, buffers(land)];
  },
};

self.onmessage = ({ data: d }) => {
  try { const [answer, moved] = does[d.what](d) || []; if (answer) self.postMessage({ what: d.what, k: d.k, ...answer }, moved || []); } catch (e) { self.postMessage({ error: String(e?.stack || e) }); }
};
