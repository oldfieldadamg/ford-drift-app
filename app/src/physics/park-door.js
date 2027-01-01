// Stands in for park.js, the ground, trails and snow of the off-road park. It is loaded with the ground of that track (core/load.js), because the start download is full and only who drives there needs it.
let made;
/** module: park.js. Before a run in the park. */
export const openGround = module => { made = module; };
export const offroadPark = file => made.offroadPark(file);

/** The places where a run in the park may begin, for the menu and the pause panel: { id, name }. Where they are: STARTS in park.js, which south.test.js compares with this list. */
export const PLACES = [
  ['camp', 'Base Camp'],
  ['lab', 'Surface Lab'],
  ['bog', 'Mud Tests'],
  ['deepbog', 'Deep Bog'],
  ['fins', 'Red Fins'],
  ['dunes', 'Dune Whoops'],
  ['dunes2', 'Dune Climbs'],
  ['jumps', 'Jump Line'],
  ['gate', 'The Narrow Fin'],
  ['gate2', "Hell's Gate"],
  ['river', 'River Crossing'],
  ['sandstone', 'Sandstone Trail'],
  ['wagon', 'Wagon Road'],
  ['wagon2', 'Stump Squeeze'],
  ['creek', 'Cedar Creek'],
  ['creek2', 'Cedar Creek Boulders'],
  ['snowline', 'Snowline'],
  ['snowline2', 'Deep Snow'],
  ['down', 'Backside'],
  ['canyon', 'Valley Road'],
  ['veil', 'Bridal Veil Road'],
  ['veil2', 'Bridal Veil Hairpins'],
  ['steps', 'Black Bear Pass'],
  ['steps2', 'The Steps'],
  ['falls', 'Falls Trail'],
  ['snowlab', 'Snow Lab'],
].map(([id, name]) => ({ id, name }));
