// Every setting of the player, as one table. No screen here, so that a test can compare it with v4.8. The help below each one: settings-help.js.
import { SONGS } from '../audio/melody.js';
import { CAMERAS } from '../render/camera.js';

const percent = v => `${Math.round(v * 100)}%`, times = v => `${(+v).toFixed(2)}x`;
const curve = v => (v === 1 ? '1.0 (straight)' : `${v.toFixed(1)} ${v > 1 ? '(gentle start)' : '(quick start)'}`);
const cameras = CAMERAS.filter(c => !c.around).map(c => [c.id, c.name[0] + c.name.slice(1).toLowerCase()]);

export const TABS = { drive: 'Driving', controls: 'Controls', view: 'View', sound: 'Sound', game: 'Game', dev: 'Developer' };

/**
 * key: the name in save.opts, as in v4.8. or: the value when nothing is saved. choices: [[value, text]]; min, max, step, show: a slider; neither: a tick box.
 * now: what a change needs at once. 'controls' lays out the phone controls again, 'numbers' works out the car again, 'track' draws the track again at the next start, 'sound' is heard, 'menus' draws the menus larger.
 */
export const SETTINGS = [
  { tab: 'drive', key: 'roll', or: 'on', label: 'Rollovers', choices: [['on', 'On (default)'], ['more', 'More often'], ['off', 'Off']] },
  { tab: 'drive', key: 'csHelp', or: 0.9, label: 'Counter-steer help', min: 0, max: 1, step: 0.05, show: percent },
  { tab: 'drive', key: 'sss', or: true, label: 'Speed-sensitive steering' },
  { tab: 'drive', key: 'line', or: 'full', label: 'Racing line', choices: [['full', 'Full line (default)'], ['brake', 'Braking zones only'], ['off', 'Off']] },
  { tab: 'drive', key: 'ghost', or: true, label: 'Ghost car' },
  { tab: 'drive', key: 'zones', or: true, label: 'Judged drift zones and clipping points', now: 'track' },
  { tab: 'drive', key: 'props', or: true, label: 'Track objects', now: 'track' },

  { tab: 'controls', key: 'gears', or: 'auto', label: 'Gears', choices: [['auto', 'Automatic (default)'], ['manual', 'Manual: sequential + / \u2212']], now: 'controls' },
  { tab: 'controls', key: 'padCurve', or: 1.3, label: 'Controller steering', min: 1, max: 2.5, step: 0.1, show: curve },
  { tab: 'controls', key: 'rumble', or: true, label: 'Controller vibration' },
  { tab: 'controls', key: 'touchMode', or: 'auto', label: 'On-screen touch controls', choices: [['auto', 'When you use them (default)'], ['on', 'Always show'], ['off', 'Off']], now: 'controls' },
  { tab: 'controls', key: 'steerMode', or: 'stick', label: 'Touch steering', choices: [['tilt', 'Tilt the phone'], ['stick', 'Drag your thumb'], ['buttons', 'Arrow buttons']], now: 'controls' },
  { tab: 'controls', key: 'tiltSens', or: 1, label: 'Tilt sensitivity', min: 0.5, max: 2, step: 0.05, show: times },
  { tab: 'controls', key: 'tiltInv', or: false, label: 'Invert tilt steering' },
  { tab: 'controls', key: 'tiltLevel', or: true, label: 'Keep the view level when tilting' },
  { tab: 'controls', key: 'pedals', or: 'slider', label: 'Touch pedals', choices: [['slider', 'Thumb slider (default)'], ['buttons', 'GAS and BRAKE buttons']], now: 'controls' },
  { tab: 'controls', key: 'footTwo', or: false, label: 'Separate brake slider', now: 'controls' },
  { tab: 'controls', key: 'sSplit', or: 0.6, label: 'Gas and brake split', min: 0.4, max: 0.8, step: 0.05, show: v => `${percent(v)} gas`, now: 'controls' },
  { tab: 'controls', key: 'tsize', or: 1, label: 'Touch control size', min: 0.7, max: 1.4, step: 0.05, show: percent, now: 'controls' },
  { tab: 'controls', key: 'swap', or: false, label: 'Left-handed layout', now: 'controls' },
  { tab: 'controls', key: 'fs', or: true, label: 'Full screen on phones' },

  { tab: 'view', key: 'camDr', or: 0, label: 'Camera in Drift', choices: cameras, now: 'camera' },
  { tab: 'view', key: 'camGr', or: 4, label: 'Camera in the other game types', choices: cameras, now: 'camera' },
  { tab: 'view', key: 'zoom', or: 1, label: 'Camera zoom', min: 0.6, max: 1.6, step: 0.05, show: times },
  { tab: 'view', key: 'mirrors', or: true, label: 'Cockpit mirrors' },
  { tab: 'view', key: 'cockpitIn', or: 'own', label: 'Cockpit interior', choices: [['own', 'The car\u2019s own, if any (default)'], ['generic', 'Always the general cockpit']] },
  { tab: 'view', key: 'detail', or: true, label: 'Detailed surfaces' },
  { tab: 'view', key: 'lush', or: true, label: 'Full forest', now: 'track' },
  { tab: 'view', key: 'shade', or: true, label: 'Shade of the trees' },
  { tab: 'view', key: 'sceneShade', or: true, label: 'Shadows of buildings and walls' },
  { tab: 'view', key: 'wornRoad', or: true, label: 'Sun and rubber on the asphalt' },
  { tab: 'view', key: 'poleLight', or: true, label: 'Street lamps light the cars' },
  { tab: 'view', key: 'puddles', or: true, label: 'Reflections on wet roads' },
  { tab: 'view', key: 'glow', or: true, label: 'Glow and sun rays' },
  { tab: 'view', key: 'clouds', or: true, label: 'Volumetric clouds' },
  { tab: 'view', key: 'mist', or: true, label: 'Mist in low places' },
  { tab: 'view', key: 'orbit', or: true, label: 'Moving camera in the menus' },
  { tab: 'view', key: 'shots', or: true, label: 'Camera shots before and after a run' },
  { tab: 'view', key: 'rush', or: true, label: 'Sense of speed' },
  { tab: 'view', key: 'photos', or: true, label: 'Photo textures' },
  { tab: 'drive', key: 'damage', or: true, label: 'Crash damage', choices: [[true, 'Full: looks and driving (default)'], ['looks', 'Cosmetic only'], [false, 'Off']] },
  { tab: 'view', key: 'dirt', or: true, label: 'Mud and dust on your car' },
  { tab: 'view', key: 'deepRuts', or: true, label: 'Real holes and heaps in dirt' },
  { tab: 'view', key: 'res', or: 1, label: 'Sharpness', min: 0.5, max: 1.5, step: 0.05, show: percent, now: 'sharpness' },
  { tab: 'view', key: 'rebuild', or: false, label: 'Sharp picture from fewer pixels' },
  { tab: 'view', key: 'hudStyle', or: 'clean', label: 'Phone screen layout', choices: [['clean', 'Clean: small readouts (default)'], ['top', 'Top: speed at the top'], ['min', 'Minimal: no rev counter or map'], ['classic', 'Classic: the old layout']], now: 'controls' },
  { tab: 'view', key: 'hudSize', or: 1, label: 'Size of the readouts', min: 0.8, max: 1.3, step: 0.05, show: percent, now: 'controls' },
  { tab: 'view', key: 'menuSize', or: 1, label: 'Size of the menus', min: 1, max: 1.5, step: 0.05, show: percent, now: 'menus' },
  { tab: 'view', key: 'minimap', or: 'auto', label: 'Minimap', choices: [['auto', 'Close up, zooms (default)'], ['north', 'Whole track, north up'], ['rotate', 'Whole track, heading up'], ['off', 'Off']], now: 'controls' },
  { tab: 'view', key: 'meters', or: true, label: 'Tyre load meters', now: 'controls' },
  { tab: 'view', key: 'help', or: true, label: 'Show the keys at the start of a run', now: 'controls' },

  { tab: 'sound', key: 'vol', or: 0.6, label: 'Master volume', min: 0, max: 1, step: 0.05, show: percent, now: 'sound' },
  { tab: 'sound', key: 'eng', or: 1, label: 'Engine volume', min: 0, max: 1.5, step: 0.05, show: percent, now: 'sound' },
  { tab: 'sound', key: 'motor', or: 'sim', label: 'Engine sound', choices: [['sim', 'Simulated engine (default)'], ['loops', 'Light: the earlier sounds']], now: 'sound' },
  { tab: 'sound', key: 'skid', or: 1, label: 'Tyre and road volume', min: 0, max: 1.5, step: 0.05, show: percent, now: 'sound' },
  { tab: 'sound', key: 'music', or: 0.6, label: 'Music volume', min: 0, max: 1, step: 0.05, show: percent, now: 'sound' },
  { tab: 'sound', key: 'mute', or: false, label: 'Mute all sound', now: 'sound' },
  { tab: 'sound', key: 'ambience', or: true, label: 'Crowds and ambience', now: 'sound' },
  { tab: 'sound', key: 'musicOn', or: true, label: 'Music', now: 'sound' },
  { tab: 'sound', key: 'menuMusic', or: false, label: 'Music in the menu', now: 'sound' },
  { tab: 'sound', key: 'musicSrc', or: 'radio', label: 'Music source', choices: [['radio', 'Radio (default)'], ['synth', 'Built-in eurobeat'], ['file', 'My own music file']], now: 'sound' },
  { tab: 'sound', key: 'radioStation', or: 'auto', label: 'Radio station', choices: [['auto', 'Fits the game type (default)'], ['drift', 'Drift FM (eurobeat)'], ['offroad', 'Backroad Country'], ['race', 'Night Drive FM (jazz-rock, funk)'], ['lobby', 'Lobby Lounge (smooth jazz)'], ['all', 'All songs']], now: 'sound' },
  { tab: 'sound', key: 'radioShuffle', or: true, label: 'Shuffle the radio', now: 'sound' },
  { tab: 'sound', key: 'musicTrack', or: 'auto', label: 'Built-in song', choices: [['auto', 'All, one after another'], ...SONGS.map((s, i) => [String(i), s.name])], now: 'sound' },

  { tab: 'game', key: 'units', or: 'metric', label: 'Units in the garage and the set-up', choices: [['metric', 'Metric: N/mm, Nm, kg, mm (default)'], ['us', 'US: lb/in, lb-ft, lb, in']] },
  { tab: 'game', key: 'air', or: 'psi', label: 'Tyre pressure', choices: [['psi', 'psi (default)'], ['bar', 'bar']] },
  { tab: 'game', key: 'fblPost', or: true, label: 'Post my results to the online boards' },
  { tab: 'game', key: 'fctShare', or: true, label: 'Share the tracks I save' },

  { tab: 'dev', key: 'fps', or: false, label: 'Show the frame rate' },
  { tab: 'dev', key: 'tyreModel', or: 'sim', label: 'Drift tyre model', choices: [['sim', 'Simulation: four wheels (default)'], ['new', 'Static and sliding grip (v4.0 to v4.6)'], ['classic', 'Classic (v3.9)']] },
  { tab: 'dev', key: 'wfeel', or: 1.3, label: 'Weight feel', min: 1, max: 1.8, step: 0.05, show: v => `x${(+v).toFixed(2)}`, now: 'numbers' },
  { tab: 'dev', key: 'acc', or: 'auto', label: 'Acceleration', choices: [['auto', 'Real (Drift on drift tyres)'], ['all', 'Real (Drift on road tyres)'], ['arcade', 'Arcade (except the Drag Strip)']] },
  { tab: 'dev', key: 'sDead', or: 0.12, label: 'Slider dead zone', min: 0, max: 0.3, step: 0.01, show: percent, now: 'controls' },
  { tab: 'dev', key: 'gCurve', or: 1, label: 'Gas curve', min: 0.5, max: 2.5, step: 0.1, show: curve, now: 'controls' },
  { tab: 'dev', key: 'bCurve', or: 1, label: 'Brake curve', min: 0.5, max: 2.5, step: 0.1, show: curve, now: 'controls' },
  { tab: 'dev', key: 'tyreSim', or: false, label: 'Tyre temperature and wear (experimental)' },
  { tab: 'dev', key: 'dirtGrip', or: 1, label: 'Grip on dirt', min: 0.4, max: 2, step: 0.05, show: times },
  { tab: 'dev', key: 'airG', or: 1, label: 'Gravity', min: 0.4, max: 2.5, step: 0.05, show: times },
  { tab: 'dev', key: 'jLand', or: 1, label: 'Landing impact', min: 0.3, max: 2.5, step: 0.05, show: times },
];

/** The settings that RESET JUMP PHYSICS puts back. */
export const JUMPS = ['airG', 'jLand'];
/** What v4.8 remembers by itself: how the menu was left, and defaults it has already given. cam and camV were replaced by camDr and camGr. clearGlass never had a switch. */
export const REMEMBERED = ['time', 'setTab', 'tgrid', 'timePrev', 'a2hs', 'cam', 'camV', 'map35', 'v37', 'vtc2', 'v510', 'v511', 'clearGlass', 'radioAuto', 'lobbyAuto'];

export const valueOf = (opts, s) => {
  const v = opts[s.key] ?? s.or;
  if (s.choices) return s.choices.some(c => c[0] === v) ? v : s.or;
  return s.show ? (Number.isFinite(+v) ? Math.min(s.max, Math.max(s.min, +v)) : s.or) : !!v;
};
