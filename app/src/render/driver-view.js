// The view from the driver's seat as the player set it up, for each car: how far it is zoomed in and how high the eyes are. No three.js here.
import { clamp } from '../physics/util.js';

export const INCH = 0.254, ZOOM = Object.freeze([0.7, 2]), UP = Object.freeze([-6, 6]); // ZOOM: 2 shows everything twice as big. UP: in inches
const USUAL = Object.freeze({ zoom: 1, up: 0 }), near = (v, parts) => Math.round(v * parts) / parts;

/** fov: in degrees, from top to bottom. */
export const zoomed = (fov, zoom = 1) => Math.atan(Math.tan(fov * Math.PI / 360) / zoom) * 360 / Math.PI;

/** save(): the player's save, id(): the car in use. */
export function createDriverView(save, id) {
  const own = () => save().seatBy?.[id()];
  return {
    get now() { return { ...USUAL, ...own() }; },
    get changed() { return !!own(); },
    set(change) {
      const next = { ...USUAL, ...own(), ...change }, zoom = near(clamp(next.zoom, ...ZOOM), 1000), up = near(clamp(next.up, ...UP), 10), all = save().seatBy ||= {};
      if (zoom === 1 && !up) delete all[id()]; else all[id()] = { zoom, up };
    },
    reset() { delete save().seatBy?.[id()]; },
  };
}

const START = 10; // pixels
/**
 * What fingers and the mouse do to it: a pinch or the wheel zooms, a drag up or down moves the eyes. Two fingers do one of the two at a time.
 * still(): the run waits, so one finger is enough. While driving, a single finger is more likely a thumb that missed its pedal.
 */
export function driverDrag(view, still, changed) {
  let at, went = 0, by = 1, doing;
  const begin = () => { at = view.now; went = 0; by = 1; doing = undefined; }, change = c => { view.set(c); changed(); };
  return {
    begin,
    drag(right, down, { pointerType }) { if (pointerType !== 'mouse' && !still()) return; went += down; change({ up: at.up - went * 0.03 }); },
    pair(right, down, spread) {
      went += down; by *= spread;
      doing ||= Math.abs(went) > START ? 'up' : Math.abs(by - 1) > 0.06 ? 'zoom' : undefined;
      if (doing) change(doing === 'up' ? { up: at.up - went * 0.03 } : { zoom: at.zoom * by });
    },
    wheel(share) { change({ zoom: view.now.zoom * share }); },
  };
}
