// START ELSEWHERE in the pause panel of the off-road park: a list of its places (PLACES in physics/park-door.js). The run begins again at the one that is pressed.
import { PLACES } from './physics/park-door.js';

/** panel: from ui/panel.js. get: { sim }, as it is now. restart(): begins the run again. changed(): the save has something new. Returns what the buttons do, by name. */
export function createStarting(panel, get, restart, changed) {
  const name = id => `start-${id}`;
  return {
    elsewhere() { panel.show({ title: 'Start elsewhere', names: ['resume', ...PLACES.map(p => name(p.id))], labels: Object.fromEntries(PLACES.map(p => [name(p.id), p.name.toUpperCase()])) }); },
    ...Object.fromEntries(PLACES.map(({ id }) => [name(id), () => { get.sim.save.parkStart = id; changed(); restart(); }])),
  };
}
