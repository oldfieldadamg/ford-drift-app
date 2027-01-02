// How a car travels to the other players: 44 bytes, thirty times a second. Nothing here knows of the game or of the network.
const TAU = 2 * Math.PI, SIZE = 44, PAIR = 17; // bytes; PAIR: for each car that is being touched
export const CAR = 1; // the first byte
const FLAGS = ['brake', 'hand', 'waits']; // waits: its player is not driving at the moment
// [name, kind, how many steps to one unit]. Angles in radians, the rest in units of the game and seconds.
const LIST = [
  ['x', 'Float32'], ['y', 'Float32'], ['vx', 'Int16', 20], ['vy', 'Int16', 20], ['av', 'Int16', 2000], ['ax', 'Int16', 8], ['ay', 'Int16', 8], ['aa', 'Int16', 400],
  ['front', 'Int16', 16], ['back', 'Int16', 16], // how fast the treads of the front and back wheels go round
  ['turned', 'Int16', 20000], // the front wheels
  ['roll', 'Int8', 500], ['pitch', 'Int8', 500], ['smoke0', 'Uint8', 150], ['smoke1', 'Uint8', 150], // how thick it is at the front and back tyres
  ['fps', 'Uint8', 1], ['run', 'Uint8', 1], // run: goes up when the car was put down somewhere, so that nobody draws the way there
];
const BYTES = { Float32: 4, Int16: 2, Int8: 1, Uint8: 1 }, MOST = { Int16: 32767, Int8: 127, Uint8: 255 };

/** s: { from: 0 to 3, n: counts up, t: seconds of the room, a, and what LIST and FLAGS name, touch: { [other player]: [push x, push y, turn of this car, turn of theirs]: all there was between the two, see touch.js } } */
export function packCar(s) {
  const touch = Object.entries(s.touch || {}), b = new DataView(new ArrayBuffer(SIZE + touch.length * PAIR));
  b.setUint8(0, CAR); b.setUint8(1, s.from); b.setUint16(2, s.n & 65535); b.setUint32(4, Math.round(s.t * 1e4));
  b.setUint16(8, Math.round(((s.a % TAU + TAU) % TAU) / TAU * 65536) & 65535);
  b.setUint8(10, FLAGS.reduce((sum, f, i) => sum + (s[f] ? 1 << i : 0), 0)); b.setUint8(11, touch.length);
  let at = 12;
  for (const [name, kind, by] of LIST) {
    const v = s[name] || 0;
    if (kind === 'Float32') b.setFloat32(at, v); else b[`set${kind}`](at, Math.max(kind === 'Uint8' ? 0 : -MOST[kind], Math.min(MOST[kind], Math.round(v * by))));
    at += BYTES[kind];
  }
  at = SIZE;
  for (const [who, four] of touch) { b.setUint8(at, +who); four.forEach((v, i) => b.setFloat32(at + 1 + i * 4, v)); at += PAIR; }
  return b.buffer;
}

/** The same again, or nothing when it is none of ours: whatever comes from outside may be broken. */
export function readCar(buffer) {
  if (!(buffer instanceof ArrayBuffer) || buffer.byteLength < SIZE) return undefined;
  const b = new DataView(buffer), pairs = b.getUint8(11);
  if (b.getUint8(0) !== CAR || b.getUint8(1) > 3 || pairs > 3 || buffer.byteLength !== SIZE + pairs * PAIR) return undefined;
  const s = { from: b.getUint8(1), n: b.getUint16(2), t: b.getUint32(4) / 1e4, a: b.getUint16(8) / 65536 * TAU, touch: {} }, flags = b.getUint8(10);
  FLAGS.forEach((f, i) => { s[f] = !!(flags & 1 << i); });
  let at = 12;
  for (const [name, kind, by] of LIST) { s[name] = kind === 'Float32' ? b.getFloat32(at) : b[`get${kind}`](at) / by; at += BYTES[kind]; }
  at = SIZE;
  for (let i = 0; i < pairs; i++, at += PAIR) s.touch[b.getUint8(at)] = [0, 1, 2, 3].map(k => b.getFloat32(at + 1 + k * 4));
  return [s.x, s.y, ...Object.values(s.touch).flat()].every(Number.isFinite) ? s : undefined;
}
/** Is number n newer than m? They start again after 65,535. */
export const newer = (n, m) => m === undefined || ((n - m) & 65535) < 32768 && n !== m;
