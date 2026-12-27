// What the menu shows of a track: a small drawing of its road and some facts. For the game's own tracks tools/track-cards.mjs writes them to a file.
import { spline, splineOpen } from '../physics/track-gen.js';

const SIZE = [240, 160], EDGE = 10, POINTS = 150; // of a road; a branch gets by with 60
const round = v => Math.round(v * 10) / 10;

/** Fits points into the picture. room: extra on every side, in track units. */
export function fit(points, room) {
  const [x0, x1, y0, y1] = points.reduce(([a, b, c, d], [x, y]) => [Math.min(a, x), Math.max(b, x), Math.min(c, y), Math.max(d, y)], [Infinity, -Infinity, Infinity, -Infinity]);
  const s = Math.min((SIZE[0] - 2 * EDGE) / (x1 - x0 + room), (SIZE[1] - 2 * EDGE) / (y1 - y0 + room));
  return { s, at: ([x, y]) => [round(SIZE[0] / 2 + (x - (x0 + x1) / 2) * s), round(SIZE[1] / 2 + (y - (y0 + y1) / 2) * s)] };
}
/** An SVG path. Written as steps from point to point, which is a third shorter than the places themselves: the cards are part of the start download. */
export function line(points, at, closed, most = POINTS) {
  const step = Math.max(1, Math.floor(points.length / most)), some = points.filter((_, i) => i % step === 0 || i === points.length - 1);
  let [x, y] = at(some[0]), steps = '';
  for (const p of some.slice(1)) {
    const [u, v] = at(p);
    for (const n of [u - x, v - y]) steps += ` ${round(n)}`;
    [x, y] = [u, v];
  }
  return `M${at(some[0]).join(' ')}l${steps.slice(1).replace(/ -/g, '-').replace(/\b0\./g, '.')}${closed ? 'Z' : ''}`;
}

/** road: { pts, more: [pts], width, open, len, area: a pad beside it, cones, unit: track units in a metre }. */
export function drawing({ pts, more = [], width, open, len, area, cones, unit = 10 }) {
  const edge = area ? [[area.x0, area.z0], [area.x1, area.z0], [area.x1, area.z1], [area.x0, area.z1]] : [], { s, at } = fit([pts, ...more, edge].flat(), width), card = { metres: Math.round(len / unit), width: Math.max(2.5, round(width * s)), road: line(pts, at, !open), start: at(pts[0]) };
  if (open) Object.assign(card, { open: true, end: at(pts.at(-1)) });
  if (more.length) card.more = more.map(b => line(b, at, false, 60));
  if (area) Object.assign(card, { pad: line(edge, at, true), cones: cones.map(at) });
  return card;
}

/** The road of a track from genTrack or of a drawn track in the sim, for drawing(). */
export const roadOf = ({ ctrl, branches = [], open, width, len }) => ({ pts: open ? splineOpen(ctrl) : spline(ctrl), more: branches.map(splineOpen), open, width, len });

const made = new WeakMap(); // a card for each sketch that did not change
/** { id: card } for the tracks that the player drew. tracks: sim.tracks, save: sim.save. */
export function ownCards({ tracks, save }) {
  const cards = {}, { good, broken } = tracks;
  for (const id of Object.keys(good)) {
    let card = made.get(good[id]);
    if (!card) {
      const T = tracks.def(id);
      card = { name: T.name, desc: T.desc, stars: T.stars, tags: tracks.tags(id), own: true, ...drawing(roadOf({ ...T, len: T.info.len })) };
      made.set(good[id], card);
    }
    cards[id] = card;
  }
  for (const [id, why] of Object.entries(broken)) cards[id] = { name: String(save.custom[id]?.name || 'Track without a name'), desc: why, stars: 1, tags: [], own: true, broken: why };
  return cards;
}
