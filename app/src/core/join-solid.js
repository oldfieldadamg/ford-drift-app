/** What a car can hit on a track with a venue: the track's own things without the city blocks (city) and the billboards in front of the pits (gone) that are not there now, and the venue's. The lists of what can come loose (physics/standing.js) count places in b and c, so they follow. */
export function joinSolid(solid, { b, c, city, gone, loose }) {
  const left = (list, [from, to] = [0, 0]) => list.filter((_, i) => i < from || i >= to), stays = staying(gone), own = { b: left(solid.b, city?.b), c: left(solid.c, city?.c) };
  const place = ([from, to] = [0, 0]) => n => (n < from ? n : n >= to ? n - to + from : -1), inB = place(city?.b), inC = place(city?.c), there = (list, at) => list.map(at).filter(n => n >= 0);
  const mine = looseOf(solid).flatMap(l => { // a wall in pieces names one box, everything else has lists of them
    if (l.length < 8) { const n = inB(l[1]); return n < 0 ? [] : [[l[0], n, ...l.slice(2)]]; }
    const p = there(l[7], inB), q = there(l[8], inC);
    return l[7].length + l[8].length && !p.length && !q.length ? [] : [[...l.slice(0, 7), p, q, ...l.slice(9)]];
  });
  const theirs = (loose || []).map(l => [...l.slice(0, 7), l[7].map(n => n + own.b.length), l[8].map(n => n + own.c.length), ...l.slice(9)]);
  const fell = solid.fell && { ...solid.fell, c: Object.fromEntries(Object.entries(solid.fell.c || {}).map(([n, t]) => [inC(+n), t]).filter(([n]) => n >= 0)) };
  return { ...solid, many: undefined, b: [...own.b, ...b], c: [...own.c, ...c], ...(gone && { props: solid.props.filter(stays) }), ...(mine.length + theirs.length && { loose: [...mine, ...theirs] }), ...(fell && { fell }) };
}
/** gone: [[x, y]]. The same test for the things of the physics and for their shapes: they are found by their place. */
export function staying(gone = []) {
  const at = (x, y) => `${Math.round(x)} ${Math.round(y)}`, list = new Set(gone.map(([x, y]) => at(x, y)));
  return o => !list.has(at(o.x, o.y));
}

/** What can come loose, of a collider file (physics/standing.js). many: things that are alike, written once: [kind, half length, half depth, height, thing, [x, y, yaw, box or -1, x, y ...]], because these files are in the start download. */
export const looseOf = ({ loose = [], many = [] }) => (many.length ? [...loose, ...many.flatMap(([kind, hx, hz, h, thing, at]) => Array.from({ length: at.length / 4 }, (_, k) => { const [x, y, yaw, box] = at.slice(k * 4, k * 4 + 4); return [kind, x, y, yaw, hx, hz, h, box < 0 ? [] : [box], [], ...(thing ? [thing] : [])]; }))] : loose);
/** The list as { loose, many } for a file. */
export function packLoose(list) {
  const alike = new Map(), key = l => (l.length < 8 || l[7].length > 1 || l[8].length || l[9] >= 0 ? undefined : [l[0], ...l.slice(4, 7), l[9] || 0].join());
  for (const l of list) { const k = key(l); if (k) alike.set(k, [...alike.get(k) || [], l]); }
  const often = [...alike.values()].filter(g => g.length > 3), packed = new Set(often.flat());
  return { loose: list.filter(l => !packed.has(l)), many: often.map(g => [g[0][0], ...g[0].slice(4, 7), g[0][9] || 0, g.flatMap(l => [l[1], l[2], l[3], l[7][0] ?? -1])]) };
}
