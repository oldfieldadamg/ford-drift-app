// The helper: works out the ground of an endless place beside the game, on a thread and so on a processor core of its own, while the game goes on drawing. Before, new ground and new trails took up to half of the time of every picture in the Rockies.
// It has the same mountains from the same seed. It sends tiles that the game has asked for (crew.js), and the ways of trails further off, which take longest to find.
import { endlessTrack } from '../../physics/endless.js';
import { createTiles } from './tile.js';
import { boxesOf, NEXT, viewOf } from './view.js';

const LAY = 6, OUT = 6; // ms for trails before it looks for messages again; tiles that are on their way to the game at most
let land, tile, at, tiles = [], later = [], spare = [], out = 0, told = 0, laid = 0, going = false; const known = new Set();
const { port1, port2 } = new MessageChannel(); port1.onmessage = () => { try { work(); } catch (e) { self.postMessage({ error: String(e?.stack || e) }); } };

/** d.open: { id, seed }. d.ways: [[number, way], ...] of trails that the game has laid itself. d.at: [x, z], where the truck is. d.tiles: [[level, i, j], ...] that are missing, the most urgent first; d.later: those that are there but have a trail more now. d.back: arrays of a tile that the game is done with. */
self.onmessage = ({ data: d }) => {
  try {
    if (d.open) { land = endlessTrack(d.open.id, d.open.seed).endless; tile = createTiles(viewOf(land)); }
    if (d.ways) { // laid here before the first tile, or that would lack them for good: nobody is told of them
      for (const [key, way] of d.ways) { known.add(key); land.net.ways.set(key, way); }
      while (land.ahead(...d.at, NEXT, 1000, true));
    }
    if (d.back) { out--; spare.push(d.back); }
    if (d.at) at = d.at;
    if (d.tiles) { ({ tiles, later } = d); }
    if (!going) { going = true; port2.postMessage(0); }
  } catch (e) { self.postMessage({ error: String(e?.stack || e) }); }
};

function work() {
  let next = out < OUT && tiles.shift();
  if (!next) { const more = land.roam && at && land.ahead(...at, NEXT, LAY); if (land.roam) tell(); if (!more) next = out < OUT && later.shift(); else if (!next) { port2.postMessage(0); return; } }
  if (!next) { going = false; return; }
  const made = tile(...next, spare.pop()); out++;
  self.postMessage({ tile: next, ...made }, [made.position.buffer, made.about.buffer, made.tint.buffer]);
  port2.postMessage(0);
}

/** New trails: their ways, and the boxes of the map in which the ground is another one now. */
function tell() {
  const { ways, changed } = land.net; let fresh, boxes;
  if (ways.size > told) { fresh = [...ways].slice(told).filter(([key]) => !known.has(key)); told = ways.size; }
  for (; laid < changed.count; laid++) if (!known.has(changed[laid].key)) (boxes ||= []).push(...boxesOf(changed[laid]));
  if (fresh?.length || boxes) self.postMessage({ ways: fresh || [], boxes: boxes || [] });
}
