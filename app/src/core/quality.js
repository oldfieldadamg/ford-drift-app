// One choice of picture quality in place of a switch for every effect. And which settings of earlier versions are gone.
const EFFECTS = { detail: true, lush: true, shade: true, sceneShade: true, wornRoad: true, sheen: true, spin: true, beams: true, poleLight: true, puddles: true, glow: true, clouds: true, mist: true, photos: true, deepRuts: true };
const none = Object.fromEntries(Object.keys(EFFECTS).map(k => [k, false]));
/**
 * What each choice draws. rebuild: fewer pixels and a sharp picture from the last ones (render/rebuild.js). res: the most the game may use of the screen's own pixels; it goes lower by itself when the game runs slowly.
 * auto: everything, with fewer pixels on phones. low: patterns on the ground and simple trees, without the effects.
 */
const LOOKS = {
  auto: { ...EFFECTS, rebuild: false, res: 1 },
  phone: { ...EFFECTS, rebuild: true, res: 1 },
  high: { ...EFFECTS, rebuild: false, res: 1.5 },
  low: { ...none, detail: true, rebuild: true, res: 0.8 },
};
export const QUALITY = [['auto', 'Auto: fits this device (default)'], ['high', 'High: every effect, every pixel'], ['low', 'Low: smoother on slow devices']];

let tried;
/** What is drawn with these settings: { detail, lush, ... rebuild, res }. phone: on a phone. */
export function pictureOf(opts, phone) {
  const now = LOOKS[opts.quality === 'high' || opts.quality === 'low' ? opts.quality : phone ? 'phone' : 'auto'];
  return tried ? { ...now, ...tried } : now;
}
/** Draws with some of it changed, for measuring. Returns what puts it back. */
export function tryPicture(patch) {
  const was = tried;
  tried = { ...was, ...patch };
  return () => { tried = was; };
}

/** Settings up to 7.1 that are gone. Each now stays at what it was at the start. */
export const GONE = [...Object.keys(EFFECTS), 'rebuild', 'res', 'fs', 'tiltLevel', 'props', 'cockpitIn', 'help', 'motor'];
/** Settings of an earlier version, as this one has them. Whoever had switched off several effects, for a slow device, gets Low; a phone that drew every pixel gets High. */
export function simpler(opts, phone) {
  const o = { ...opts };
  if (o.quality === undefined && GONE.some(k => Object.hasOwn(o, k))) {
    const off = Object.keys(EFFECTS).filter(k => o[k] === false);
    if (o.detail === false || off.length > 3) o.quality = 'low'; else if (phone && o.rebuild === false) o.quality = 'high';
  }
  for (const k of GONE) delete o[k];
  if (!['clean', 'min'].includes(o.hudStyle)) delete o.hudStyle;
  if (typeof o.minimap === 'string') o.minimap = o.minimap !== 'off';
  if (o.musicSrc === 'file') o.musicSrc = 'radio';
  delete o.camCr; // the camera on the rock trail, while that was a track of its own
  for (const k of ['camDr', 'camGr']) if (o[k] === 1 || o[k] === 2) delete o[k]; // HIGH and TOP-DOWN
  return o;
}
