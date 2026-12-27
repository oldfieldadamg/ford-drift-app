// Every setting of the player, as one table. No screen here, so that a test can compare it with v4.8.
import { SONGS } from '../audio/melody.js';
import { CAMERAS } from '../render/camera.js';

const percent = v => `${Math.round(v * 100)}%`, times = v => `${(+v).toFixed(2)}x`;
const curve = v => (v === 1 ? '1.0 (straight)' : `${v.toFixed(1)} ${v > 1 ? '(gentle start)' : '(quick start)'}`);
const cameras = CAMERAS.filter(c => !c.around).map(c => [c.id, c.name[0] + c.name.slice(1).toLowerCase()]);

export const TABS = { drive: 'Driving', controls: 'Controls', view: 'View', sound: 'Sound', game: 'Game', dev: 'Developer' };

/**
 * key: the name in save.opts, as in v4.8. or: the value when nothing is saved. choices: [[value, text]]; min, max, step, show: a slider; neither: a tick box.
 * now: what a change needs at once. 'controls' lays out the phone controls again, 'numbers' works out the car again, 'track' draws the track again at the next start, 'sound' is heard.
 */
export const SETTINGS = [
  { tab: 'drive', key: 'time', or: 90, label: 'Session length', choices: [[60, '60 seconds'], [90, '90 seconds'], [180, '3 minutes'], [0, 'Unlimited (practice)']], help: 'Drift runs on circuits. Applies to your next run.' },
  { tab: 'drive', key: 'roll', or: 'on', label: 'Rollovers', choices: [['on', 'On (default)'], ['more', 'More often'], ['off', 'Off']], help: 'Hard sideways hits, sliding sideways off the road or landing a jump sideways can roll your car. It rights itself after it settles.' },
  { tab: 'drive', key: 'csHelp', or: 0.9, label: 'Counter-steer help', min: 0, max: 1, step: 0.05, show: percent, help: 'How much the front wheels follow a slide on their own. 0 = you catch every slide yourself. On dirt it also eases off the gas as the back comes round, by up to 60%, in trucks and SUVs up to 90%; from 30% on this slider all of that is on. In Drift it needs the Simulation tyre model.' },
  { tab: 'drive', key: 'sss', or: true, label: 'Speed-sensitive steering', help: 'In time attack, race and drag the wheels turn less the faster you go, as a driver would do it: 35 degrees up to 20 mph, 10 degrees at 150 mph, and on dirt 28 degrees at speed. Drift does not use this switch: at speed your own steering turns the wheels up to 15 degrees there, and the rest of the lock is for following the slide.' },
  { tab: 'drive', key: 'line', or: 'full', label: 'Racing line', choices: [['full', 'Full line (default)'], ['brake', 'Braking zones only'], ['off', 'Off']], help: 'In time attack and races the road shows the quickest way round. Green: full gas. Orange: get ready. Red: brake. Pink: too fast for the corner. Red starts earlier the faster you go, and follows your car, its tune and the weather.' },
  { tab: 'drive', key: 'ghost', or: true, label: 'Ghost car', help: 'Race a see-through replay of your best lap or stage run, per car and track. Applies to your next run.' },
  { tab: 'drive', key: 'zones', or: true, label: 'Judged drift zones and clipping points', now: 'track', help: 'Pink and white lines mark a zone. Red flags = inner clip (get close to the inside edge), blue = outer clip. Applies to your next run.' },
  { tab: 'drive', key: 'props', or: true, label: 'Track objects', now: 'track', help: 'Cones, oil drums, tyre stacks and water barriers you can knock around on circuits and stages. Applies to your next run.' },

  { tab: 'controls', key: 'gears', or: 'auto', label: 'Gears', choices: [['auto', 'Automatic (default)'], ['manual', 'Manual: sequential + / \u2212']], now: 'controls', help: 'Manual: shift with the + and \u2212 buttons on a phone, E and X on a keyboard, or Y and B on a gamepad. The Drag Strip has its own choice.' },
  { tab: 'controls', key: 'padCurve', or: 1.3, label: 'Controller steering', min: 1, max: 2.5, step: 0.1, show: curve, help: 'Above 1, the first part of the stick steers only a little, for finer control. Controllers work by cable or Bluetooth, on phones too: press any button to wake one up.' },
  { tab: 'controls', key: 'rumble', or: true, label: 'Controller vibration', help: 'You feel crashes, if the browser and the controller can do it.' },
  { tab: 'controls', key: 'touchMode', or: 'auto', label: 'On-screen touch controls', choices: [['auto', 'Auto (phones and tablets)'], ['on', 'Always show'], ['off', 'Off']], now: 'controls', help: '\u201cAlways show\u201d previews the phone layout on a computer (use the mouse).' },
  { tab: 'controls', key: 'steerMode', or: 'stick', label: 'Touch steering', choices: [['tilt', 'Tilt the phone'], ['stick', 'Drag your thumb'], ['buttons', 'Arrow buttons']], now: 'controls', help: 'Tilt needs permission for the motion sensor on iPhone. It is asked for when you start a run.' },
  { tab: 'controls', key: 'tiltSens', or: 1, label: 'Tilt sensitivity', min: 0.5, max: 2, step: 0.05, show: times, help: 'Higher = less tilt for full lock.' },
  { tab: 'controls', key: 'tiltInv', or: false, label: 'Invert tilt steering', help: 'Use this if tilting left steers right on your phone.' },
  { tab: 'controls', key: 'tiltLevel', or: true, label: 'Keep the view level when tilting', help: 'The picture turns against the phone, so the horizon stays level.' },
  { tab: 'controls', key: 'pedals', or: 'slider', label: 'Touch pedals', choices: [['slider', 'Thumb slider (default)'], ['buttons', 'GAS and BRAKE buttons']], now: 'controls', help: 'Thumb slider: slide up for gas and down for brake on one bar under your right thumb. The further you slide, the harder it pushes.' },
  { tab: 'controls', key: 'footTwo', or: true, label: 'Brake slider on the left', now: 'controls', help: 'In time attack, race and drag the brake has its own bar under your left thumb, so you can brake and accelerate together. Drift keeps one combined bar.' },
  { tab: 'controls', key: 'sSplit', or: 0.6, label: 'Gas and brake split', min: 0.4, max: 0.8, step: 0.05, show: v => `${percent(v)} gas`, now: 'controls', help: 'How much of the combined slider is gas. The rest is brake.' },
  { tab: 'controls', key: 'tsize', or: 1, label: 'Touch control size', min: 0.7, max: 1.4, step: 0.05, show: percent, now: 'controls' },
  { tab: 'controls', key: 'swap', or: false, label: 'Left-handed layout', now: 'controls', help: 'Pedals on the left, steering on the right.' },
  { tab: 'controls', key: 'fs', or: true, label: 'Full screen on phones', help: 'Goes full screen and locks landscape when a run starts (Android, iPad). On iPhone, add the game to your Home Screen.' },

  { tab: 'view', key: 'camDr', or: 0, label: 'Camera in Drift', choices: cameras, now: 'camera', help: 'Press C during a run to change it.' },
  { tab: 'view', key: 'camGr', or: 4, label: 'Camera in the other race types', choices: cameras, now: 'camera' },
  { tab: 'view', key: 'zoom', or: 1, label: 'Camera zoom', min: 0.6, max: 1.6, step: 0.05, show: times },
  { tab: 'view', key: 'mirrors', or: true, label: 'Cockpit mirrors', help: 'The mirrors show what is behind you. Turn them off if the cockpit view runs slowly.' },
  { tab: 'view', key: 'cockpitIn', or: 'own', label: 'Cockpit interior', choices: [['own', 'The car\u2019s own, if it has one (default)'], ['generic', 'Always the general cockpit']], help: 'Six cars have a dashboard and steering wheel of their own. The general cockpit has working dials and mirrors.' },
  { tab: 'view', key: 'detail', or: true, label: 'Detailed surfaces', help: 'Patterns on roads, grass, trees, walls and buildings. Turn them off if the game runs slowly.' },
  { tab: 'view', key: 'lush', or: true, label: 'Full forest', now: 'track', help: 'Grown trees, bushes, grass and ferns. Off, simple trees. Counts from the next run.' },
  { tab: 'view', key: 'shade', or: true, label: 'Shade of the trees', help: 'Sun and shade under the trees. Needs Full forest and Detailed surfaces.' },
  { tab: 'view', key: 'puddles', or: true, label: 'Reflections on wet roads', help: 'Trees, lights and the car mirror in puddles and on wet asphalt when it rains. Needs Detailed surfaces.' },
  { tab: 'view', key: 'glow', or: true, label: 'Glow and sun rays', help: 'Light around bright places and rays of the sun between trees. Off, the picture is drawn a little quicker. Needs Detailed surfaces.' },
  { tab: 'view', key: 'rush', or: true, label: 'Sense of speed', help: 'From about 50 mph the edges of the road streak past and the sides of the picture blur a little. The cars and the road ahead stay sharp. Always off if your device is set to reduce motion.' },
  { tab: 'view', key: 'photos', or: true, label: 'Photo textures', help: 'Photographed asphalt, grass, dirt, sand, rock and walls. Off, they are drawn patterns. Needs Detailed surfaces.' },
  { tab: 'view', key: 'deepRuts', or: true, label: 'Real holes and heaps in dirt', help: 'Wheels dig real holes and pile up earth. Off, ruts are only painted on the ground: turn it off if dirt tracks run slowly. Driving is the same.' },
  { tab: 'view', key: 'res', or: 1, label: 'Sharpness', min: 0.5, max: 1.5, step: 0.05, show: percent, now: 'sharpness', help: 'The most the game may use. It lowers the sharpness by itself when the game runs slowly.' },
  { tab: 'view', key: 'rebuild', or: false, label: 'Sharp picture from fewer pixels', help: 'Draws about a third of the pixels and puts a full picture together from the last few, like DLSS on a computer. Runs faster and smooths leaves and rails. On by default on phones.' },
  { tab: 'view', key: 'hudStyle', or: 'clean', label: 'Phone screen layout', choices: [['clean', 'Clean: small readouts (default)'], ['top', 'Top: speed at the top'], ['min', 'Minimal: no rev counter or map'], ['classic', 'Classic: the old layout']], now: 'controls' },
  { tab: 'view', key: 'minimap', or: 'auto', label: 'Minimap', choices: [['auto', 'Auto: follows on big tracks (default)'], ['follow', 'Follow: zooms with speed'], ['north', 'Whole track, north up'], ['rotate', 'Whole track, heading up'], ['off', 'Off']], now: 'controls' },
  { tab: 'view', key: 'help', or: true, label: 'Show the keys at the start of a run', now: 'controls' },

  { tab: 'sound', key: 'vol', or: 0.6, label: 'Master volume', min: 0, max: 1, step: 0.05, show: percent, now: 'sound', help: 'How loud the whole game is.' },
  { tab: 'sound', key: 'eng', or: 1, label: 'Engine volume', min: 0, max: 1.5, step: 0.05, show: percent, now: 'sound' },
  { tab: 'sound', key: 'motor', or: 'sim', label: 'Engine sound', choices: [['sim', 'Simulated engine (default)'], ['loops', 'Light: the earlier sounds']], now: 'sound', help: 'The game works out every stroke of the engine, and it sounds different from the driver\u2019s seat. If the sound crackles or your phone runs slowly, pick Light. On a device that cannot keep up, the game changes to Light by itself until you start it again. Your own cars keep the sound from the Workshop.' },
  { tab: 'sound', key: 'skid', or: 1, label: 'Tyre squeal volume', min: 0, max: 1.5, step: 0.05, show: percent, now: 'sound' },
  { tab: 'sound', key: 'music', or: 0.6, label: 'Music volume', min: 0, max: 1, step: 0.05, show: percent, now: 'sound' },
  { tab: 'sound', key: 'mute', or: false, label: 'Mute all sound', now: 'sound', help: 'The same as pressing M.' },
  { tab: 'sound', key: 'ambience', or: true, label: 'Crowds and ambience', now: 'sound', help: 'People beside the track, who get louder when you drift past, a TV helicopter (a camera drone in Drift), birds, and dust in the wind on dirt.' },
  { tab: 'sound', key: 'musicOn', or: true, label: 'Music', now: 'sound', help: 'The same as pressing B during a run. N plays the next song.' },
  { tab: 'sound', key: 'menuMusic', or: false, label: 'Music in the menu', now: 'sound' },
  { tab: 'sound', key: 'musicSrc', or: 'radio', label: 'Music source', choices: [['radio', 'Radio (default)'], ['synth', 'Built-in eurobeat'], ['file', 'My own music file']], now: 'sound', help: 'The built-in songs are made live by the game. They also play when the radio cannot be reached.' },
  { tab: 'sound', key: 'radioStation', or: 'auto', label: 'Radio station', choices: [['auto', 'Auto: follows the race type (default)'], ['drift', 'Drift FM (eurobeat)'], ['offroad', 'Backroad Country'], ['race', 'Night Drive FM (jazz-rock, funk)'], ['lobby', 'Lobby Lounge (smooth jazz)'], ['all', 'All songs']], now: 'sound' },
  { tab: 'sound', key: 'radioShuffle', or: true, label: 'Shuffle the radio', now: 'sound', help: 'Off: songs play in the order of their file names.' },
  { tab: 'sound', key: 'musicTrack', or: 'auto', label: 'Built-in song', choices: [['auto', 'All, one after another'], ...SONGS.map((s, i) => [String(i), s.name])], now: 'sound' },

  { tab: 'game', key: 'fblPost', or: true, label: 'Post my results to the online boards', help: 'Sends your driver name, car and time or score. Everybody can see them. Each version of the game starts new boards.' },
  { tab: 'game', key: 'fctShare', or: true, label: 'Share the tracks I save', help: 'A track that you save in the Track Builder also goes to Community tracks, with your driver name. Off: only when you press SHARE.' },
  { tab: 'game', key: 'online', or: true, label: 'Cars from the website', help: 'Shows every car that comes with the game in your garage. Off: only the Mustang and cars of your own.' },

  { tab: 'dev', key: 'fps', or: false, label: 'Show the frame rate', help: 'During a run. FPS: pictures a second. LOW: the slowest single picture of the last 10 seconds, so 60 with a LOW of 15 means one short hang. SHARP: below 100% the game draws fewer pixels to keep up. Low Power Mode on a phone can limit it to 30.' },
  { tab: 'dev', key: 'tyreModel', or: 'sim', label: 'Drift tyre model', choices: [['sim', 'Simulation: four wheels (default)'], ['new', 'Static and sliding grip (v4.0 to v4.6)'], ['classic', 'Classic (v3.9)']], help: 'Drift only. Simulation works out each tyre\u2019s grip from its load and slide, with weight transfer and real wheelspin. The v4.0 model lets the rear break loose sharply and snap back in line.' },
  { tab: 'dev', key: 'wfeel', or: 1.3, label: 'Weight feel', min: 1, max: 1.8, step: 0.05, show: v => `x${(+v).toFixed(2)}`, now: 'numbers', help: 'Higher = cars feel heavier: slower to rotate, more body roll. 1.0 is the v3.9 feel.' },
  { tab: 'dev', key: 'acc', or: 'auto', label: 'Acceleration', choices: [['auto', 'Real (Drift on drift tyres)'], ['all', 'Real (Drift on road tyres)'], ['arcade', 'Arcade (except the Drag Strip)']], help: 'Real: each car\u2019s gearbox, launch traction and drag are fitted to its tested 0-60, 0-100 and quarter mile. In Drift the car is on hard drift tyres, with more wheelspin and slower launches; the Simulation tyre model drives the same with both. Applies to your next run.' },
  { tab: 'dev', key: 'sDead', or: 0.12, label: 'Slider dead zone', min: 0, max: 0.3, step: 0.01, show: percent, now: 'controls', help: 'The gap in the middle of the combined slider that is neither gas nor brake.' },
  { tab: 'dev', key: 'gCurve', or: 1, label: 'Gas curve', min: 0.5, max: 2.5, step: 0.1, show: curve, now: 'controls', help: 'Above 1, the first part of the slide gives only a little gas, for finer control.' },
  { tab: 'dev', key: 'bCurve', or: 1, label: 'Brake curve', min: 0.5, max: 2.5, step: 0.1, show: curve, now: 'controls', help: 'Above 1, the first part of the slide brakes gently and the end brakes hard.' },
  { tab: 'dev', key: 'tyreSim', or: false, label: 'Tyre temperature and wear (experimental)', help: 'Tyres start cold, warm up as you slide and lose grip when they overheat or wear. The best range is about 75 to 100 \u00b0C. Resets every run. Applies to your next run.' },
  { tab: 'dev', key: 'dirtGrip', or: 1, label: 'Grip on dirt', min: 0.4, max: 2, step: 0.05, show: times, help: 'Outside Drift. Higher = tighter turns. 1 corners a truck with about 1 g; real dirt is about 0.6.' },
  { tab: 'dev', key: 'airG', or: 1, label: 'Gravity', min: 0.4, max: 2.5, step: 0.05, show: times, help: 'For jumps and the suspension. 1 is real; higher = shorter, heavier jumps.' },
  { tab: 'dev', key: 'jLand', or: 1, label: 'Landing impact', min: 0.3, max: 2.5, step: 0.05, show: times, help: 'How much a hard landing shakes and slows the car.' },
];

/** The settings that RESET JUMP PHYSICS puts back. */
export const JUMPS = ['airG', 'jLand'];
/** What v4.8 remembers by itself: how the menu was left, and defaults it has already given. cam and camV were replaced by camDr and camGr. clearGlass never had a switch. */
export const REMEMBERED = ['setTab', 'tgrid', 'timePrev', 'a2hs', 'cam', 'camV', 'map35', 'v37', 'vtc2', 'clearGlass', 'radioAuto', 'lobbyAuto'];

export const valueOf = (opts, s) => {
  const v = opts[s.key] ?? s.or;
  if (s.choices) return s.choices.some(c => c[0] === v) ? v : s.or;
  return s.show ? (Number.isFinite(+v) ? Math.min(s.max, Math.max(s.min, +v)) : s.or) : !!v;
};
