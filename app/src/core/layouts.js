// Raceways where one place has several courses. Each course is a track of its own for the game (records, ghosts, boards, drift line), but all of them share one file with the ground, data/tracks/survey-<place>.json, and one of what stands there.
// Its id with `rev` behind it is the same course driven the other way around.

/** { [place]: { name, of: { [track id]: name of the layout }, back: { [track id]: what the reversed one is called, where it has a name } } } */
export const RACEWAYS = {
  usair: { name: 'USAIR Raceway', of: { usair: 'Advanced', usairmid: 'Intermediate', usairfull: 'Full Course', usairoval: 'Oval', usairpits: 'Pit Side', usairpad: 'Skid Pad' }, back: { usair: 'Super D' } },
  grange: { name: 'Grange', of: { grange: 'Main Track', grangeeast: 'East Loop', grangewest: 'West Loop', grangepad: 'Skid Pad' }, back: {} },
};
const REV = 'rev', PLACE = Object.fromEntries(Object.entries(RACEWAYS).flatMap(([place, { of }]) => Object.keys(of).flatMap(id => [[id, place], [id + REV, place]])));
/** Whose files a track uses: the place of a layout, else its own. */
export const placeOf = track => (Object.hasOwn(PLACE, track) ? PLACE[track] : track);
export const isReversed = track => Object.hasOwn(PLACE, track) && track.endsWith(REV);
/** The course without its direction. What a car can hit is the same both ways: one file in data/colliders/. */
export const courseOf = track => (isReversed(track) ? track.slice(0, -REV.length) : track);
/** The same course the other way around, or as before. */
export const turned = (track, back) => (Object.hasOwn(PLACE, track) ? courseOf(track) + (back ? REV : '') : track);
/** { [track id]: name } of all of them, for the lists. */
export const LAYOUTS = Object.fromEntries(Object.entries(RACEWAYS).flatMap(([, { name, of, back }]) => Object.entries(of).flatMap(([id, n]) => [[id, `${name} ${n}`], [id + REV, `${name} ${back[id] || `${n} reversed`}`]])));
/** The track of one layout, from the file of its place. Each call gives a new one: a run writes into it. */
export function layoutFrom({ layouts, ...spec }, track) {
  if (!layouts) return spec;
  const { shut, ...own } = layouts[track], survey = { ...spec.survey }, circuit = { ...spec.circuit, shut, course: courseOf(track) };
  return { ...spec, ...own, name: LAYOUTS[track], survey, circuit };
}
/** All tracks in the file of a place: { [track id]: track }. */
export const tracksIn = (place, spec) => (spec.layouts ? Object.fromEntries(Object.keys(spec.layouts).map(id => [id, layoutFrom(spec, id)])) : { [place]: spec });
