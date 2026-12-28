// Behind the start screen the player's two cars are filmed, the one for the road and the one for off-road, in turns. The shots are in render/gimbal.js.
import { pickOf, sideOf } from './core/sides.js';
import { ROUNDS, SHOT, filmed } from './render/gimbal.js';

const EACH = 3, DARK = 0.45, SUN = { sky: 'clear', tod: 'golden' }; // shots of one car in a row; seconds that the picture takes to go dark

/** m, from main.js: { sim, stage, cars, choice, home, light(env) }; home: from ui/home.js while the start screen is shown. still(): the player has switched moving cameras off in the menus. */
export function createFilming(m, still) {
  let film; // { sim, models: { [side]: { id, model } }, side, shot, time }

  /** Puts one of the cars in front of the camera, in its own paint. What is picked does not change. */
  function stand({ id, model }) {
    const { sim, stage, cars } = m, { save } = sim, mine = save.car;
    cars.show(id, { model }).catch(e => console.info(e)); // done at once, as the model is there: this frame draws it
    if (cars.shown.id !== id) return;
    save.car = id;
    try { sim.park({ car: id, track: sim.state.track }); stage.dress(sim); } finally { save.car = mine; }
  }
  function begin() {
    const { sim, stage, cars, choice } = m, side = sideOf(choice.track, sim.tracks.good), mine = film = { sim, models: { [side]: cars.shown }, side, mine: side, shot: 0, time: 0 };
    m.light(stage.setLight(sim, SUN));
    if (still() || globalThis.navigator?.connection?.saveData) return;
    const other = side === 'on' ? 'off' : 'on', { car } = pickOf(sim, choice, other);
    if (car !== cars.shown.id) mine.wait = setTimeout(() => { if (film === mine && m.home) cars.load(car).then(({ model }) => { mine.models[other] = { id: car, model }; }, e => console.info(e)); }, 1500); // the first picture comes first
  }
  /** The menu goes on with the car and the light that are picked. A run that was started has seen to both itself. */
  function end() {
    const { sim, stage, cars, choice } = m, { models, wait } = film, same = film.sim === sim;
    clearTimeout(wait);
    film = undefined;
    if (!same) return;
    m.light(stage.setLight(sim, choice.weather));
    const back = Object.values(models).find(c => c.id === choice.car);
    if (cars.shown.id !== choice.car && back) stand(back);
  }

  return {
    /** For tools/drive-next.mjs: another moment. shot counts on without an end. */
    to(shot, share) { Object.assign(film, { shot, time: share * SHOT }); },
    get models() { return film?.models; },
    /** The camera of the start screen, or undefined on any other page. pose: from pose.js. */
    view(pose, screen, dt) {
      const { home, sim, cars } = m;
      if (film && (!home || film.sim !== sim)) end();
      if (!home) return undefined;
      if (!film) begin();
      const { len, h } = cars.shown.model.meta.dims;
      if (!still()) film.time += dt;
      home.dark = film.time > SHOT - DARK;
      if (film.time >= SHOT) {
        film.time = 0;
        film.shot += 1;
        const next = film.models[film.shot % (2 * EACH) < EACH ? film.mine : film.mine === 'on' ? 'off' : 'on'];
        if (next && next.id !== cars.shown.id && sim.state.over) stand(next); // a run that waits keeps its car
      }
      return filmed(ROUNDS[film.shot % ROUNDS.length], still() ? 0.5 : film.time / SHOT, pose, { len, h }, home.area.getBoundingClientRect(), screen);
    },
  };
}
