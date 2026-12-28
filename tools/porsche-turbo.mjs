// Makes the Porsche 911 Turbo S for the game from n.brizitskaya's own model: app/data/models/porsche_911_turbo_s_2021.* (the car), its small copy, and porsche_911_turbo_s_2021-cabin.*
// (the inside at full detail, only what the driver can see; the game loads it when the camera moves to the driver's seat).
//   node tools/porsche-turbo.mjs porsche_911_with_interior.glb && node tools/car-shade.mjs porsche_911_turbo_s_2021 porsche_911_turbo_s_2021-cabin
// The file (40.7 MB) is not in the repo. "Porsche 911 with interior" by n.brizitskaya, CC BY 4.0:
// https://sketchfab.com/3d-models/porsche-911-with-interior-877b1bc1739f4a2bb65d62fd7ffd9f75
// What is ours: the colours and materials, the pictures on the screens, the left door closed (it stands open in the file). Sources: docs/porsche-turbo.md.
import fs from 'node:fs';
import { chromium } from 'playwright';
import { readGlb } from './glb-full.mjs';
import { CLOTH, GLASS, K, LIGHT, METAL, PAINT, PICTURE, PLAIN, TAIL, assemble, box, chunky, cut, moved, pixels, ready, roundTyre, seenOnly, sideView, thin } from './detailed-car.mjs';
import { drawPictures, PLACES } from './porsche-turbo-picture.mjs';
import { writeCar, writeCabin } from './write-car.mjs';

const ID = 'porsche_911_turbo_s_2021', TELL = process.argv.includes('--tell');
await ready;
const file = readGlb(process.argv[2]), browser = await chromium.launch(), page = await browser.newPage();

// The file is in metres, x forward, y up, z to the right.
const MIDDLE = -2.2908, DOWN = -0.16, place = (x, y, z) => [(x - MIDDLE) * K, (y - DOWN) * K, z * K];
const EYE = [-2.6, 0.925, -0.352]; // the driver's
/** The left door stands open by 45 degrees around an upright axis: found by laying it over the right one, off by 0.5 mm on average. */
const HINGE = [-1.6268, -0.8307], OPEN = 0.78508, [C, S] = [Math.cos(OPEN), Math.sin(OPEN)];
const closed = p => (/door_2|body_all_Ext_3/.test(p.node) ? moved(p, (x, y, z) => { const [a, b] = [x - HINGE[0], z - HINGE[1]]; return [HINGE[0] + C * a + S * b, y, HINGE[1] - S * a + C * b]; }, (x, y, z) => [C * x + S * z, y, C * z - S * x]) : p);

const col = (r, g = r, b = r) => [r, g, b];
const RUBBER = { mat: PLAIN, col: col(0.07) }, MATT = { mat: PLAIN, col: col(0.085) }, SATIN = { mat: PLAIN, col: col(0.115, 0.113, 0.112) }, BLACK = { mat: PLAIN, col: col(0.02) }, GLOSS = { mat: METAL, col: col(0.03) }, IRON = { mat: METAL, col: col(0.13) };
const SILVER = { mat: METAL, col: col(0.62, 0.62, 0.63) }, CHROME = { mat: METAL, col: col(0.8) }, MIRROR = { mat: METAL, col: col(0.8, 0.8, 0.82), name: 'mirror' }, PANE = { mat: GLASS, col: col(0.1) }, SKIN = { mat: PAINT, col: col(1) };
const LEATHER = { mat: CLOTH.leather, col: col(0.175, 0.17, 0.167), tile: 0, name: 'leather' }, FACED = { ...LEATHER, tile: 1, col: col(0.165, 0.161, 0.158) }, HOLES = { ...LEATHER, mat: CLOTH.holes, name: 'holes' }, SEAM = { ...LEATHER, mat: CLOTH.seam, name: 'seam' };
const RUG = { mat: CLOTH.rug, col: col(0.13, 0.13, 0.132), tile: 0, name: 'rug' }, LINING = { mat: CLOTH.suede, col: col(0.2, 0.198, 0.196), tile: 0, dense: 0.5, name: 'lining' }, SPEAKER = { mat: CLOTH.mesh, col: col(0.12), tile: 0, name: 'speaker' }, CARBON = { mat: CLOTH.carbon, col: col(0.2), tile: 0, dense: 0.5, name: 'carbon' }, BELT = { mat: CLOTH.belt, col: col(0.09), tile: 0, name: 'belt' };
const LAMP = { mat: LIGHT, col: [1, 0.98, 0.95] }, RED = { mat: TAIL, col: [0.85, 0.05, 0.04] }, DEEP = { mat: PLAIN, col: [0.3, 0.015, 0.02] };

const front = -1.0381, rear = -3.4895, WHEELS = [[front, -1, 1], [front, 1, 1], [rear, -1, 0], [rear, 1, 0]]; // x, side, front
/** Which wheel a loose part belongs to, or -1. */
const wheelOf = ({ mid: [x, y, z], size }) => (Math.abs(z) > 0.6 && size[0] < 0.75 ? WHEELS.findIndex(([at, side]) => Math.hypot(x - at, y - 0.19) < 0.27 && Math.sign(z) === side) : -1);

const HOOD = { low: [-1.57, 0.4, -0.72], high: [-0.1, 0.8, 0.72] }, LID = { low: [-4.47, 0.615, -0.73], high: [-3.84, 0.85, 0.73] };
const fits = (b, room) => [0, 1, 2].every(j => b.low[j] > room.low[j] && b.high[j] < room.high[j]);
/** The skin: bonnet and engine lid are loose parts of the body, like in the real car. */
const skin = b => ({ ...SKIN, panel: b.count > 1500 && fits(b, HOOD) ? 'hood' : fits(b, LID) ? 'trunk' : undefined });
/** A headlamp is looked at from close by: what is in it keeps more of its triangles. */
const inLamp = b => b.low[0] > -0.76 && b.high[0] < -0.37 && b.low[1] > 0.43 && Math.abs(b.mid[2]) > 0.55, finer = (look, b) => (look && inLamp(b) ? { ...look, name: 'lamp', keep: 0.62 } : look);
const onLid = look => b => finer({ ...look, panel: fits(b, LID) && b.mid[1] > 0.66 ? 'trunk' : undefined }, b);

/** What becomes of each piece of the file, by the name of its node. */
const LOOKS = [
  [/window_black/, () => null], // a pattern of dots at the edge of the windscreen
  [/service_black|invisible/, () => BLACK],
  [/^window.*edge/, () => ({ mat: METAL, col: col(0.035) })],
  [/mirror_door|mirror_middle/, () => MIRROR],
  [/mirror_cover/, () => null],
  [/monitors_seconds/, b => (b.count === 9 ? { mat: PICTURE, col: col(0.05, 0.06, 0.08), shown: 'centre' } : b.count === 35 ? { mat: PICTURE, col: col(0.02), shown: 'cluster' } : null)],
  [/^window/, () => PANE],
  [/lights_pattern/, b => (b.mid[0] < -4 ? RED : b.low[1] < 0.48 && b.count > 60 ? LAMP : null)],
  [/headlights_flash/, b => (b.count === 77 ? LAMP : { mat: GLASS, col: col(0.1) })],
  [/headlights_plastics/, () => ({ ...MATT, name: 'lamp' })],
  [/trans_covers/, b => (b.low[0] > -1.83 && b.high[0] < -1.79 ? null : finer(PANE, b))], // the glass of the rev counter would lie in front of the working one
  [/body_circles/, () => SKIN],
  [/^body_all_Ext|^body_door|^body__door/, () => SKIN],
  [/^body_all/, skin],
  [/plastic_exterior_bl/, onLid(MATT)],
  [/plastic_exterior/, () => ({ ...GLOSS, col: col(0.05) })],
  [/glossy_plastic/, onLid(GLOSS)],
  [/black_metal|screw/, () => IRON],
  [/^reisin/, () => RUBBER],
  [/brakes/, () => ({ mat: METAL, col: [0.86, 0.62, 0.03] })],
  [/discs/, () => ({ mat: METAL, col: col(0.36, 0.36, 0.365) })],
  [/rim_black/, () => ({ mat: METAL, col: col(0.045) })],
  [/wheel_rim_rim_chrome/, () => ({ mat: METAL, col: col(0.66, 0.66, 0.67) })],
  [/pipes/, () => ({ mat: METAL, col: col(0.42, 0.415, 0.41) })],
  [/chrom|metal_parts/, b => finer(SILVER, b)],
  [/number_plate/, () => ({ mat: PICTURE, col: col(0.05), shown: 'plate' })],
  [/reflector/, b => (b.mid[0] < -4 && b.mid[1] > 0.7 ? { ...RED, panel: 'trunk' } : DEEP)],
  [/red_light/, () => RED],
  [/carbon/, () => CARBON],
  [/dynamic/, () => SPEAKER],
  [/upholstery/, () => LINING],
  [/belts/, () => BELT],
  [/rug/, () => RUG],
  [/perforated/, () => HOLES],
  [/seam/, () => SEAM],
  [/^leather/, () => LEATHER],
  [/plast_leather|leath_?plast|steering_wheel_signs/, () => FACED],
  [/interior_grid/, () => ({ mat: METAL, col: col(0.16) })],
  [/^plastic/, () => SATIN],
];
const first = (list, name) => list.find(([re]) => re.test(name))?.[1];

const palette = await pixels(page, file.picture(28));
/** Badges and prints have their colours in one small picture: here each point gets its own. */
function printed(piece) {
  const cols = new Uint8Array(piece.pos.length);
  for (let i = 0; i < cols.length / 3; i++) {
    const [u, v] = [piece.uv[0][i * 2], piece.uv[0][i * 2 + 1]].map(a => a - Math.floor(a)), at = (Math.min(palette.height - 1, Math.floor(v * palette.height)) * palette.width + Math.min(palette.width - 1, Math.floor(u * palette.width))) * 4;
    for (let j = 0; j < 3; j++) cols[i * 3 + j] = palette.data[at + j];
  }
  return { ...piece, cols };
}
/** The rev counter's own numbers and its needle make room for the working one. */
const DIAL = { low: [-1.82, 0.635, -0.396], high: [-1.785, 0.75, -0.284] };
const print = b => (fits(b, DIAL) || wheelOf(b) >= 0 && Math.abs(b.mid[2]) > 0.872 && Math.max(...b.size) < 0.008 ? null : { mat: b.mid[0] > -0.6 || b.mid[0] < -4 || wheelOf(b) >= 0 ? METAL : PLAIN, keep: b.mid[0] < -4 ? 0.5 : undefined, col: col(0.6), panel: fits(b, HOOD) && Math.abs(b.mid[2]) < 0.06 ? 'hood' : undefined, name: `print ${Math.abs(b.mid[2]) > 0.89}` });

/** The steering wheel with its buttons and paddles: loose parts in this box. The levers behind it begin further forward. */
const STEER = { low: [-2.12, 0.45, -0.53], high: [-1.93, 0.83, -0.15] }, steers = b => fits(b, STEER) && b.low[0] < -1.985;
const ROUND = /tire|wheel_rim|discs|brakes|black_metal|service_black|^logo/;

const bits = file.pieces.map(closed).flatMap(p => {
  const door = p.above.includes('door_1') ? 'door_r' : p.above.includes('door_2') ? 'door_l' : undefined, logo = /^logo/.test(p.node), rule = logo ? print : /tire/.test(p.node) ? () => RUBBER : first(LOOKS, p.node);
  if (!rule) throw new Error(`no look for ${p.node}`);
  return cut(logo ? printed(p) : p, b => {
    const look = rule(b), w = ROUND.test(p.node) ? wheelOf(b) : -1;
    if (!look) return null;
    if (w >= 0) return { ...look, panel: undefined, part: `${/tire|wheel_rim/.test(p.node) || Math.abs(b.mid[2]) > 0.872 ? 'wheel' : 'cal'}${w}` };
    return { ...look, panel: door || look.panel, part: steers(b) ? 'steer' : 'body', ...(fits(b, DIAL) && { name: 'dial' }) }; // dial: the face and hand of the rev counter, for which the cabin has working ones
  });
});
/** Where on its picture each point of a screen or plate is: straight from the front, or from behind for the plate; either way z grows to the right. */
function shown(b, places) {
  if (!places[b.shown]) return b.mat === PICTURE && b.shown !== 'gauges' && b.part !== 'gauges' ? { ...b, mat: PLAIN, shown: undefined } : b;
  const [left, top, wide, high] = places[b.shown], { low, size } = box(b.pos);
  return { ...b, uv: Float32Array.from({ length: b.pos.length / 3 * 2 }, (_, i) => (i % 2 ? top + high * (1 - (b.pos[(i >> 1) * 3 + 1] - low[1]) / size[1]) : left + wide * (b.pos[(i >> 1) * 3 + 2] - low[2]) / size[2])) };
}
const pictures = await drawPictures(page, sideView(bits, b => (b.mat === PAINT ? 0.95 : /^window|tire|discs|headlights_plas|^reisin|plastic_exterior|glossy/.test(b.node) ? 0.07 : /rim_chrome|rim_black/.test(b.node) ? 0.8 : undefined)));
await browser.close();
const count = list => list.reduce((n, b) => n + b.idx.length / 3, 0), of = name => bits.filter(b => b.part === name), INSIDE = /plast_leather|leath|upholstery|belts|rug|^plastic_|carbon|dynamic|steering|monitors|mirror_middle|chrome_int|reisin_all|chrome_|screw|logo/;

/** The car from outside: what nobody can see from there goes, the cabin gets fewer triangles and plain colours, the skin keeps all of its own. */
const KEEP = [
  [/^body_circles/, 0.4], [/^body/, 1], [/trans_covers/, 0.45], [/^window|lights|red_light/, 1], [/reflector/, 0.5], [/mirror/, 0.8], [/plastic_exterior/, 0.14], [/glossy/, 0.15], [/black_metal|screw/, 0.1], [/^reisin/, 0.3], [/pipes/, 0.45], [/chrome_int/, 0.3], [/metal_parts/, 0.35],
  [/^plastic_/, 0.03], [/plast_leather|leath/, 0.1], [/upholstery/, 0.2], [/belts|rug|carbon|dynamic|steering|chrome/, 0.15], [/logo/, 0.1], [/service/, 0.15],
];
const plainer = b => (b.mat >= CLOTH.leather ? { ...b, mat: PLAIN, tiles: false } : b);
const around = v => {
  for (const [up, n, far] of [[-12, 10, 7], [6, 16, 6], [22, 16, 6], [45, 10, 6], [78, 4, 6]]) for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, u = up * Math.PI / 180; v.sees([MIDDLE + far * Math.cos(u) * Math.cos(a), 0.4 + far * Math.sin(u), far * Math.cos(u) * Math.sin(a)], [MIDDLE, 0.45, 0], 48, 1500); }
  for (const s of [-1, 1]) for (const [x, y] of [[-2.0, 1.15], [-2.6, 1.15], [-3.2, 1.3]]) v.sees([x, y, s * 1.7], [-2.4, 0.6, 0], 60, 1100);
  for (const [x, y] of [[-0.4, 1.4], [-4.4, 1.5]]) for (const z of [-0.5, 0.5]) v.sees([x, y, z], [-2.4, 0.6, 0], 60, 1100);
};
const slim = (list, keep) => list.map(b => thin(b, b.keep ?? first(keep, b.node) ?? 1, { error: b.keep ? 0.0008 : INSIDE.test(b.node) ? 0.02 : 0.004, hold: b.mat === PAINT || !!b.keep }));
const outer = slim(seenOnly([...of('body'), ...of('steer')], around, { always: b => b.name === 'lamp' || b.panel && (!INSIDE.test(b.node) || b.mat === GLASS) || b.mat === PAINT }).map(b => (b.keep ? b : INSIDE.test(b.node) ? chunky(b, /^plastic/.test(b.node) ? 0.08 : 0.05) : /black_metal|glossy|plastic_ext/.test(b.node) && !b.keep ? chunky(b, 0.02) : b)).filter(Boolean), KEEP).map(b => plainer(shown(b, PLACES.outside)));
const tell = (name, list) => { const by = {}; for (const b of list) by[b.node] = (by[b.node] || 0) + b.idx.length / 3; if (TELL) console.log(`${name}: ${Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 24).map(([k, n]) => `${k} ${n}`).join(', ')}`); };
tell('body', outer);

const WHEEL = [[/rim_black/, 0.47], [/rim_chrome/, 0.65], [/black_metal/, 0.1], [/logo/, 0.1]], BRAKE = [[/discs/, 0.08], [/brakes/, 0.3], [/black_metal/, 0.05], [/logo/, 0.09]];
const round = list => { const { low, high } = box(Float32Array.from(list.flatMap(b => Array.from(b.pos)))), a = place(...low), b = place(...high); return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, z: (a[2] + b[2]) / 2, r: (b[1] - a[1]) / 2 }; };
const wheels = WHEELS.map(([, , f], i) => ({ ...round(of(`wheel${i}`).filter(b => /tire/.test(b.node))), front: f }));
const rolling = wheels.map((w, i) => of(`wheel${i}`).map(b => (/tire/.test(b.node) ? roundTyre(b) : thin(/logo/.test(b.node) ? chunky(b, 0.0045) || b : b, first(WHEEL, b.node) ?? 1, { error: /logo|discs|black_metal/.test(b.node) ? 0.01 : 0.003 })))), still = wheels.map((w, i) => of(`cal${i}`).map(b => thin(b, first(BRAKE, b.node) ?? 1, { error: /brakes/.test(b.node) ? 0.003 : 0.01 })));
tell('wheel', rolling[0]); tell('brake', still[0]);
const parts = [], { part: body, panels } = assemble('body', outer, place, [0, 7, 0]);
parts.push(body);
wheels.forEach((w, i) => parts.push(assemble(`wheel${i}`, rolling[i], place, [w.x, w.y, w.z]).part));
wheels.forEach((w, i) => parts.push(assemble(`cal${i}`, still[i], place, [w.x, w.y, w.z]).part));
const skinBox = box(Float32Array.from(of('body').filter(b => b.mat === PAINT && !/mirror/.test(b.node)).flatMap(b => Array.from(b.pos)))), dims = { len: skinBox.size[0] * K, wid: 1.9 * K, h: (skinBox.high[1] - DOWN) * K };

/** Two points on the axis of each part that opens, and how far. The doors are measured in the file; bonnet and engine lid are set by eye, after photos. */
const HINGES = {
  door_l: { hinge: [[HINGE[0], 0, HINGE[1]], [HINGE[0], 1, HINGE[1]]], open: OPEN },
  door_r: { hinge: [[HINGE[0], 0, -HINGE[1]], [HINGE[0], 1, -HINGE[1]]], open: -OPEN },
  hood: { hinge: [[-1.5, 0.72, -1], [-1.5, 0.72, 1]], open: -1 },
  trunk: { hinge: [[-3.86, 0.86, -1], [-3.86, 0.86, 1]], open: 0.9 },
};
const list = Object.entries(panels).map(([name, [from, to]]) => ({ name, from, to, hinge: HINGES[name].hinge.map(p => place(...p).map(v => +v.toFixed(3))), open: HINGES[name].open }));
console.log(dims, wheels.map(w => Object.values(w).map(v => +v.toFixed(2)).join()), list.map(p => `${p.name} ${p.to - p.from}`).join(', '), parts.map(p => `${p.name} ${p.idx.length / 3}`).join(', '), 'total', parts.reduce((n, p) => n + p.idx.length / 3, 0));

writeCar(ID, { dims, wheels, parts, panels: list, picture: pictures.outside });
const settings = new URL(`../app/data/cars/${ID}.json`, import.meta.url); // the driving counts with the same size and wheels
fs.writeFileSync(settings, JSON.stringify({ ...JSON.parse(fs.readFileSync(settings, 'utf8')), dims, mesh: { wheels } }) + '\n');

/** The cabin: only what can be seen from the driver's seat, 6 inches up or down, with all its triangles nearby and with fine surfaces. */
const HEADS = [-0.152, -0.076, 0, 0.076, 0.152].map(up => [EYE[0], EYE[1] + up, EYE[2]]);
const UP = 0.01, DISPLAY = { low: [-1.86, 0.625, -0.565], high: [-1.77, 0.757, -0.115] }; // what the working gauges cover, see app/src/cockpit/gauge-faces.js
const onDisplay = (y, z) => [(z - DISPLAY.low[2]) / (DISPLAY.high[2] - DISPLAY.low[2]), (y - DISPLAY.low[1]) / (DISPLAY.high[1] - DISPLAY.low[1])];
/** The face of the rev counter: a disc just in front of the file's own. */
function dial() {
  const [x, y, z, r] = [-1.8022, 0.6925, -0.3402, 0.0535], N = 64, pos = [x, y, z], uv = [...onDisplay(y, z)], idx = [], lean = 0.115;
  for (let i = 0; i <= N; i++) { const a = i / N * 2 * Math.PI, u = r * Math.cos(a), v = r * Math.sin(a); pos.push(x + u * lean, y + u, z + v); uv.push(...onDisplay(y + u, z + v)); if (i) idx.push(0, i, i + 1); }
  return { node: 'dial', mat: PICTURE, col: col(0.02), shown: 'gauges', part: 'gauges', pos: Float32Array.from(pos), nor: Float32Array.from(pos, (_, i) => [-1, 0, 0][i % 3]), uv: Float32Array.from(uv), idx: Uint32Array.from(idx) };
}
const lit = bits.filter(b => (b.part === 'body' || b.part === 'steer') && b.name !== 'dial').map(b => {
  if (b.part === 'steer') return moved(b, (x, y, z) => [x, y + UP, z], (...n) => n); // the column is adjustable: like this its rim leaves the dials free
  if (b.shown === 'cluster') return { ...b, part: 'gauges', uv: Float32Array.from({ length: b.pos.length / 3 * 2 }, (_, i) => onDisplay(b.pos[(i >> 1) * 3 + 1], b.pos[(i >> 1) * 3 + 2])[i % 2]) };
  if (b.name === 'mirror') return { ...b, part: Math.abs(box(b.pos).mid[2]) < 0.5 ? 'mirror_rear' : box(b.pos).mid[2] < 0 ? 'mirror_l' : 'mirror_r' };
  return b;
});
const NEAR = [[/^body|^window|trans_covers/, 0.35], [/mirror|monitors/, 1], [/logo/, 0.5], [/black_metal|screw/, 0.3], [/rug/, 0.35], [/^leather/, 0.65], [/plast_leather|leath/, 0.6], [/^plastic_|glossy/, 0.55]];
const near = [...seenOnly(lit, v => HEADS.forEach(h => v.around(h, 1500))).map(b => thin(b, first(NEAR, b.node) ?? 0.7, { error: 0.0009, hold: b.mat === PAINT })), dial()].map(b => shown(b, PLACES.cabin));
tell('cabin', near);
const middleOf = list => box(Float32Array.from(list.flatMap(b => Array.from(b.pos)))).mid, rim = near.filter(b => b.part === 'steer' && /leather|leath/.test(b.node)), HUB = middleOf(rim), TILT = 12.9 * Math.PI / 180;
const cabin = ['cabin', 'steer', 'gauges', 'mirror_rear', 'mirror_l', 'mirror_r'].map(name => { const list = near.filter(b => (name === 'cabin' ? b.part === 'body' : b.part === name)).map(b => ({ ...b, panel: undefined })); return { ...assemble(name, list, place, place(...(name === 'steer' ? HUB : [-1.9, 0.6, 0]))).part, c: place(...(name === 'steer' ? HUB : [-1.9, 0.6, 0])) }; });
console.log('hub', HUB, cabin.map(p => `${p.name} ${p.idx.length / 3}`).join(', '));
writeCabin(ID, { eye: place(...EYE), wheel: { at: place(...HUB), axis: [Math.cos(TILT), -Math.sin(TILT), 0] }, anchor: place(-2.03, 0.94, 0), parts: cabin, picture: pictures.cabin });
