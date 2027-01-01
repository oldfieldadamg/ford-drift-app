// The language of Sony's DualSense (PS5) and DualSense Edge: what its buttons say, and how its motors and adaptive triggers are told what to do. Only bytes, no browser.
// Sony does not publish this. Layout as found by others and used by Linux's driver and by dualsense-ts, checked against both; sources: docs/controller-feel.md.
import { clamp } from '../physics/util.js';

export const SONY = 0x054c, MODELS = [0x0ce6, 0x0df2];
const CABLE = 0x02, AIR = 0x31, SIZE = { [CABLE]: 47, [AIR]: 77 }; // number of the output report by cable and by Bluetooth, and its bytes without that number

/** Ten zones along the way of a trigger, each from 0 (free) to 8: three bits a zone, and a bit for every zone that is not free. */
function zones(mode, list) {
  const out = new Uint8Array(11); let on = 0, hard = 0;
  list.forEach((s, i) => { if (s > 0) { on |= 1 << i; hard += (s - 1) * 8 ** i; } });
  if (!on) { out[0] = 0x05; return out; }
  out[0] = mode; out[1] = on & 255; out[2] = on >> 8;
  for (let i = 0; i < 4; i++) out[3 + i] = Math.floor(hard / 256 ** i) & 255;
  return out;
}
const eight = v => Math.round(clamp(v, 0, 1) * 8);

/** The eleven bytes for one trigger. pull: brake or gas of a feeling, see effects.js. */
export function trigger(pull) {
  if (pull?.firm) { const [a, b] = pull.firm; return zones(0x21, Array.from({ length: 10 }, (_, i) => (i ? eight(a + (b - a) * (i - 1) / 8) : 0))); } // the first zone stays free: a finger rests there
  if (pull?.beat > 0) { const out = zones(0x26, Array.from({ length: 10 }, (_, i) => (i ? eight(pull.beat) : 0))); if (out[0] === 0x26) out[9] = clamp(Math.round(pull.hz), 1, 255); return out; }
  return zones(0, []);
}

const TABLE = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
/** CRC-32, as in a zip file. */
export function crc32(bytes) { let c = ~0; for (const b of bytes) c = TABLE[(c ^ b) & 255] ^ (c >>> 8); return ~c >>> 0; }

/** The message for a feeling: { id, data } for sendReport(). air: connected by Bluetooth. */
export function report({ strong, weak, brake, gas }, air) {
  const id = air ? AIR : CABLE, data = new Uint8Array(SIZE[id]), from = air ? 1 : 0;
  if (air) data[0] = 0x02; // "this is for the controller's parts"
  data[from] = 0x01 | 0x02 | 0x04 | 0x08; // what the message is about: both motors, right trigger, left trigger. Lights and sound stay as they are
  data[from + 2] = Math.round(clamp(weak, 0, 1) * 255); // the right motor is the light one
  data[from + 3] = Math.round(clamp(strong, 0, 1) * 255);
  data.set(trigger(gas), from + 10);
  data.set(trigger(brake), from + 21);
  if (air) new DataView(data.buffer).setUint32(73, crc32([0xa2, id, ...data.subarray(0, 73)]), true); // without it the controller ignores a message that came through the air
  return { id, data };
}

/** Is it connected by Bluetooth? Only then it knows report 0x31. device: HIDDevice. */
export const byAir = device => device.collections.some(c => [...(c.inputReports || []), ...(c.outputReports || [])].some(r => r.reportId === AIR));

const stick = v => clamp((v - 127.5) / 127.5, -1, 1);
/** What the player does, in the order of the browsers' “standard” gamepad: { axes, buttons }, or null for a message about something else. id, data (DataView): of an input report. */
export function readInput(id, data) {
  let at; // where sticks, triggers and buttons are
  if (id === 0x31 && data.byteLength >= 11) at = [1, 5, 8];
  else if (id === 0x01 && data.byteLength >= 40) at = [0, 4, 7]; // by cable
  else if (id === 0x01 && data.byteLength >= 9) at = [0, 7, 4]; // by Bluetooth, before anyone has asked for more
  else return null;
  const [s, t, b] = at, u = i => data.getUint8(i), cross = u(b) & 15, main = u(b) >> 4, more = u(b + 1), last = u(b + 2), pulled = [u(t) / 255, u(t + 1) / 255];
  const held = [main & 2, main & 4, main & 1, main & 8, more & 1, more & 2, more & 4, more & 8, more & 16, more & 32, more & 64, more & 128, [7, 0, 1].includes(cross), [3, 4, 5].includes(cross), [5, 6, 7].includes(cross), [1, 2, 3].includes(cross), last & 1, last & 2];
  return { axes: [0, 1, 2, 3].map(i => stick(u(s + i))), buttons: held.map((h, i) => { const value = i === 6 || i === 7 ? pulled[i - 6] : +!!h; return { pressed: !!h || value > 0.1, touched: !!h || value > 0, value }; }) };
}
