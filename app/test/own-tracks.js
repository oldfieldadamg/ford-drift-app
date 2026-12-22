// The tracks, taps, files and picture that both builders get: v4.8's when tools/golden.mjs records, the new one in builder.test.js.
const loop = (n, cx, cy, rx, ry, bend = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, k = 1 + bend * Math.sin(a * 3); return [Math.round(cx + Math.cos(a) * rx * k), Math.round(cy + Math.sin(a) * ry * k)]; });
const taps = pts => pts.flatMap(([x, y]) => [['down', x, y], ['up']]);

export const TRACKS = {
  owncircuit: { name: 'Two ways round', theme: 'city', stars: 3, steps: [...taps(loop(14, 450, 300, 330, 210, 0.12)), ['close'], ['set', 'width', 200],
    ['mode', 'branch'], ['down', 710, 300, 6], ['down', 560, 330], ['down', 400, 290], ['down', 160, 300, 6], ['mode', 'click']] },
  ownstage: { name: 'Over the hill', theme: 'ridge', stars: 2, steps: [['type', 'stage'], ...taps([[80, 480], [220, 380], [300, 200], [430, 160], [520, 300], [640, 420], [830, 330]]), ['close'], ['set', 'reverse', true], ['set', 'minR', 160],
    ['mode', 'hills'], ['brush', 'raise', 160, 20], ...Array.from({ length: 30 }, (_, i) => ['paint', 380 + i * 4, 190 + i, i === 0])] },
  owndirt: { name: 'M\u00fcll & <b>Sand</b>', theme: 'dirt', stars: 1, steps: [...taps(loop(11, 450, 310, 300, 220, 0.08)), ['close'], ['set', 'surf', 'dirt'], ['set', 'jumps', 'some'], ['set', 'smooth', 6], ['set', 'start', 35],
    ['mode', 'hills'], ['brush', 'raise', 120, 18], ...Array.from({ length: 20 }, (_, i) => ['paint', 300, 200 + i, i === 0]), ['brush', 'lower', 90, 12], ...Array.from({ length: 12 }, (_, i) => ['paint', 600 + i, 420, i === 0]),
    ['brush', 'smooth', 100, 8], ['paint', 320, 210, true], ['brush', 'flat', 80, 9], ['paint', 600, 400, true],
    ['mode', 'jump'], ['down', 750, 310, 4], ['down', 450, 530, 4], ['down', 450, 530, 4], ['down', 450, 530, 4], ['mode', 'click']] },
  owntouge: { name: 'Night pass', theme: 'touge', stars: 3, steps: [['type', 'stage'], ...taps([[60, 300], [200, 120], [330, 420], [470, 140], [600, 430], [740, 150], [850, 400]]), ['close'], ['set', 'width', 120], ['set', 'size', 80], ['set', 'minR', 120]] },
};

const square = [[200, 150], [450, 120], [700, 150], [720, 300], [700, 450], [450, 480], [200, 450], [180, 300]];
export const EDITS = {
  'points and undo': [...taps(square), ['down', 200, 150], ['regen'], ['down', 450, 120], ['move', 470, 60], ['move', 2000, -50], ['up'], ['down', 700, 150], ['up'], ['del'], ['undo'], ['undo'], ['down', 575, 465, 2, true], ['move', 560, 520], ['up'],
    ['down', 180, 300], ['up'], ['down', 180, 300, 1, false, 200], ['undo'], ['undo'], ['undo'], ['undo'], ['undo']],
  'too few points': [['down', 10, 10], ['up'], ['down', 300, 200], ['up'], ['close'], ['del'], ['down', 300, 200], ['up'], ['down', 400, 300], ['up'], ['down', 100, 400], ['up'], ['close'], ['down', 100, 400], ['up'], ['del'], ['close'], ['undo']],
  'a route': [['mode', 'branch'], ['down', 450, 120], ['mode', 'click'], ...taps(square), ['close'], ['mode', 'branch'], ['down', 450, 300], ['down', 450, 125], ['down', 460, 200], ['undo'], ['down', 440, 300], ['down', 450, 478], ['mode', 'click'],
    ['down', 440, 300], ['move', 500, 310], ['up'], ['regen'], ['down', 450, 120], ['move', 450, 90], ['up'], ['down', 500, 310], ['up'], ['del'], ['undo'], ['undo'], ['undo']],
  'stage and back': [['type', 'stage'], ['down', 100, 100], ['up'], ['down', 500, 400], ['up'], ['down', 800, 100], ['up'], ['close'], ['down', 100, 100], ['up'], ['del'], ['down', 500, 400], ['up'], ['del'], ['type', 'loop'], ['undo'], ['undo']],
  jumps: [...taps(square), ['close'], ['mode', 'jump'], ['down', 450, 300], ['down', 450, 121], ['down', 452, 121], ['down', 452, 121], ['down', 452, 121], ['down', 452, 121], ['down', 452, 121], ['undo'], ['undo'], ['down', 700, 450]],
  hills: [...taps(square), ['close'], ['mode', 'hills'], ['down', 100, 100], ['paint', 130, 100], ['paint', 160, 110], ['brush', 'lower', 40, 20], ['down', 800, 500], ['brush', 'smooth', 200, 20], ['down', 120, 100], ['brush', 'flat', 60, 3], ['down', 780, 500], ['undo'], ['undo'], ['undo'], ['undo']],
};

const gps = Array.from({ length: 60 }, (_, i) => { const a = i / 60 * Math.PI * 2; return [36.37 + Math.sin(a) * 0.004 * (1 + 0.2 * Math.cos(a * 2)), 140.93 + Math.cos(a) * 0.007]; });
const gpx = `<?xml version="1.0"?>\n<gpx version="1.1"><metadata><name>Lap &amp; more</name></metadata><trk><trkseg>\n${gps.map(([la, lo]) => `<trkpt lat="${la}" lon="${lo}"><ele>20</ele></trkpt>`).join('\n')}\n</trkseg></trk></gpx>`;
export const TEXTS = {
  'pairs of numbers': '0, 0\n100 -20\n 200;0\n2.2e2 90\n100 130\n-20 80\nno numbers here\n5',
  'a list of pairs': JSON.stringify(square),
  'a list of objects': JSON.stringify([{ x: 0, y: 0 }, { X: 50, Y: 10 }, { x: 60, z: 70 }, { x: 0, y: 60 }, { x: 'a', y: 1 }]),
  'points with settings': JSON.stringify({ name: 'A name that is much longer than the forty characters allowed', points: square, width: 900, size: 5, minR: 'x', smooth: 11, start: -4, reverse: 1, theme: 'nope', stars: 9, surf: 'dirt', jumps: 'many' }),
  'a stage with a route': JSON.stringify({ type: 'stage', points: [[0, 0], [500, 40], [900, 300]], branches: [[[100, 10], [300, 200], [700, 170]], 'x', [[1, 1]]], theme: 'ridge', stars: 1 }),
  gpx, 'a gpx route': gpx.replaceAll('trkpt', 'rtept'),
  kml: `<kml><Document><name>Hill</name><Placemark><LineString><coordinates>\n${gps.slice(0, 40).map(([la, lo]) => `${lo},${la},12`).join(' ')}\n</coordinates></LineString></Placemark><Placemark><Point><coordinates>1,2,3</coordinates></Point></Placemark></Document></kml>`,
  geojson: JSON.stringify({ type: 'FeatureCollection', features: [{ type: 'Feature', properties: { name: 'Bay' }, geometry: { type: 'Point', coordinates: [1, 2] } }, { type: 'Feature', properties: {}, geometry: { type: 'MultiLineString', coordinates: [gps.slice(0, 3).map(p => [p[1], p[0]]), gps.map(p => [p[1], p[0]])] } }] }),
  nothing: '  ', 'too few': '1 2\n3 4', 'no points in it': '{"name":"x"}', 'cut off json': '{"points":[[0,0],[1', 'not a track': 'hello', 'a gpx with nothing in it': '<gpx></gpx>',
};

/** 450 x 300 pixels: a grey ring road with a dead end and a car on it, over grass. */
export function picture() {
  const d = new Uint8ClampedArray(450 * 300 * 4);
  for (let y = 0; y < 300; y++) for (let x = 0; x < 450; x++) {
    const r = Math.hypot((x - 220) / 1.5, y - 150), dot = (x * 7 + y * 13) % 5;
    let c = [60 + dot * 3, 120 + dot * 4, 50];
    if (Math.abs(r - 95) < 8 || (Math.abs(y - 150) < 6 && x > 360 && x < 430)) c = [120 + dot, 121 + dot, 126];
    if (Math.abs(x - 220) < 5 && Math.abs(y - 55) < 3) c = [200, 20, 20];
    d.set([...c, 255], (y * 450 + x) * 4);
  }
  return d;
}
/** Where to tap in the 900 x 600 drawing, and the tolerance: road, beside the road, grass, grass with everything accepted. */
export const TRACES = [[440, 490, 34], [440, 505, 34], [440, 300, 34], [440, 300, 110]];
