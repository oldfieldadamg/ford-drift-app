/** What a car can hit on a track with a venue: the track's own things without the city blocks (city) and the billboards in front of the pits (gone) that are not there now, and the venue's. */
export function joinSolid(solid, { b, c, city, gone }) {
  const left = (list, [from, to] = [0, 0]) => list.filter((_, i) => i < from || i >= to), stays = staying(gone);
  return { ...solid, b: [...left(solid.b, city?.b), ...b], c: [...left(solid.c, city?.c), ...c], ...(gone && { props: solid.props.filter(stays) }) };
}
/** gone: [[x, y]]. The same test for the things of the physics and for their shapes: they are found by their place. */
export function staying(gone = []) {
  const at = (x, y) => `${Math.round(x)} ${Math.round(y)}`, list = new Set(gone.map(([x, y]) => at(x, y)));
  return o => !list.has(at(o.x, o.y));
}
