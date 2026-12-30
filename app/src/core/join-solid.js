/** What a car can hit on a track with a venue: the track's own things without the city blocks (city) and the billboards in front of the pits (gone) that are not there now, and the venue's. The lists of what can come loose (physics/standing.js) count places in b and c, so they follow. */
export function joinSolid(solid, { b, c, city, gone, loose }) {
  const left = (list, [from, to] = [0, 0]) => list.filter((_, i) => i < from || i >= to), stays = staying(gone), own = { b: left(solid.b, city?.b), c: left(solid.c, city?.c) };
  const place = ([from, to] = [0, 0]) => n => (n < from ? n : n >= to ? n - to + from : -1), inB = place(city?.b), inC = place(city?.c), there = (list, at) => list.map(at).filter(n => n >= 0);
  const mine = (solid.loose || []).flatMap(l => { // a wall in pieces names one box, everything else has lists of them
    if (l.length < 8) { const n = inB(l[1]); return n < 0 ? [] : [[l[0], n, ...l.slice(2)]]; }
    const p = there(l[7], inB), q = there(l[8], inC);
    return l[7].length + l[8].length && !p.length && !q.length ? [] : [[...l.slice(0, 7), p, q, ...l.slice(9)]];
  });
  const theirs = (loose || []).map(l => [...l.slice(0, 7), l[7].map(n => n + own.b.length), l[8].map(n => n + own.c.length), ...l.slice(9)]);
  const fell = solid.fell && { ...solid.fell, c: Object.fromEntries(Object.entries(solid.fell.c || {}).map(([n, t]) => [inC(+n), t]).filter(([n]) => n >= 0)) };
  return { ...solid, b: [...own.b, ...b], c: [...own.c, ...c], ...(gone && { props: solid.props.filter(stays) }), ...(mine.length + theirs.length && { loose: [...mine, ...theirs] }), ...(fell && { fell }) };
}
/** gone: [[x, y]]. The same test for the things of the physics and for their shapes: they are found by their place. */
export function staying(gone = []) {
  const at = (x, y) => `${Math.round(x)} ${Math.round(y)}`, list = new Set(gone.map(([x, y]) => at(x, y)));
  return o => !list.has(at(o.x, o.y));
}
