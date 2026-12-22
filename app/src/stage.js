// Everything that is drawn: the track, the player's car, smoke, rain, light. main.js says what and when.
import { WFINS } from './physics/car-data.js';
import { elevAt } from './physics/terrain.js';
import { v30WallHit } from './physics/touge.js';
import { createCar } from './render/car.js';
import { createMarks, createSmoke } from './render/effects.js';
import { carMaterials } from './render/materials.js';
import { createRain } from './render/rain.js';
import { createRenderer } from './render/renderer.js';
import { createSurfaces } from './world/surface.js';
import { THEMES } from './world/themes.js';
import { createTrack, trackMaterials } from './world/track.js';
import { lampPower, skyFor } from './world/weather.js';

/** signs: from loadSigns(). */
export function createStage(canvas, signs) {
  const renderer = createRenderer(canvas), rain = createRain(canvas), surfaces = createSurfaces(), materials = trackMaterials(surfaces, signs);
  const marks = createMarks(), smoke = createSmoke(), kinds = carMaterials(null);
  let car, track, hills, lamps = 0, wet = false;
  renderer.scene.add(marks.mesh, smoke.mesh);
  return {
    renderer, marks,
    get hills() { return hills; }, // for the camera
    get crowd() { return track.crowd; }, // [[x, y]] where people stand
    /** key: track id. Returns the reflections, which the other cars need too. */
    setTrack(sim, key, weather, zones, world) {
      if (track) { renderer.scene.remove(track.group); track.dispose(); }
      const T = sim.track;
      track = createTrack({ key, track: T, pad: sim.pad, zones, world }, materials);
      renderer.scene.add(track.group);
      hills = T.elev && { height: (x, y) => elevAt(T, x, y), wall: (x, h, y) => v30WallHit(T, x, h, y) };
      return this.setLight(sim, weather);
    },
    /** Other weather or another time of day over the same track. Returns the reflections too. */
    setLight(sim, weather) {
      const sky = skyFor(THEMES[sim.track.theme], weather), env = renderer.setSky(sky);
      kinds.setEnv(env);
      wet = weather.sky === 'rain';
      surfaces.light(sky, wet ? 1 : 0);
      lamps = lampPower(weather);
      return env;
    },
    /** model: from loadCar(). If it is broken, this throws and the car before stays. extra: something that stands beside the car. */
    setCar(model, extra) {
      const made = createCar(model, kinds);
      if (extra) made.group.add(extra);
      if (car) { renderer.scene.remove(car.group); car.dispose(); }
      renderer.scene.add((car = made).group);
    },
    /** Paint, stripes, wheels and ride height: of the car in use, or of one in the Workshop. */
    dress(sim, { look, paint, ride, builtin } = sim.car) {
      car.dress({ look, paint, ride, builtin, finish: WFINS[look.wFin]?.[1], clearGlass: !builtin && sim.save.opts.clearGlass !== false });
    },
    /** pose: from pose.js. view: from the camera. still: the car is only being looked at, in the menu. */
    draw(sim, pose, view, dt, still = false) {
      const { state } = sim;
      car.update(pose, { lock: sim.lock, hand: state.hand, boosting: !still && state.boosting, braking: !still && (state.braking || state.cd > 0), cgHeight: state._g34?.h || 5 });
      track.update(state);
      smoke.update(state.parts);
      surfaces.lamps(lamps, pose, state.car.len);
      surfaces.see(sim.track.theme === 'touge', pose);
      rain.draw(wet, { speed: still ? 0 : Math.min(1.2, state.sp / 500), steer: Math.max(-1, Math.min(1, state.steer || 0)) }, dt);
      renderer.draw(view, [pose.x, pose.z, pose.y]);
    },
  };
}
