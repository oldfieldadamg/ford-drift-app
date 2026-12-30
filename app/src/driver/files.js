// The driver's files (app/data/driver/, made by tools/driver/make.py), fetched when they are first needed.
import { CanvasTexture, LinearMipmapLinearFilter, NoColorSpace, Texture } from 'three';
import { bytes } from '../core/load.js';
import far from '../../data/driver/driver.bin?url';
import near from '../../data/driver/driver-near.bin?url';

const pictures = import.meta.glob('../../data/driver/*.webp', { import: 'default', query: '?url' });
const loads = new Map();
const load = (name, get) => { if (!loads.has(name)) loads.set(name, get().catch(e => { loads.delete(name); throw e; })); return loads.get(name); };
/** { meta, near, far, paint, relief, surface }: shapes and bones, and how to get the pictures. close: with the shapes for a driver seen from close by, `near`, which are most of it. */
export async function loadModel(close) {
  const [meta, a, b] = await Promise.all([load('meta', () => import('../../data/driver/driver.json')), load('far', () => bytes(far, null)), close && load('near', () => bytes(near, null))]);
  return { meta: meta.default, far: a, near: b, paint, relief, surface };
}

async function image(name) {
  const r = await fetch(await pictures[`../../data/driver/${name}.webp`]());
  if (!r.ok) throw new Error(`${r.status} loading ${name}`);
  return createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
}
const SMALL = { seat: 1024, glove: 512 }; // these have a second file, half as large
const kept = new Map();
const once = (key, make) => { if (!kept.has(key)) kept.set(key, make().catch(e => { kept.delete(key); throw e; })); return kept.get(key); };
const set = t => Object.assign(t, { flipY: false, colorSpace: NoColorSpace, minFilter: LinearMipmapLinearFilter, anisotropy: 4, needsUpdate: true });

/** A paint picture: red, green and blue are how much of the second and third color and of black there is. */
const paint = name => once(name, async () => set(new Texture(await image(name))));

/** A relief: in the file the slopes across and up and the shade lie below each other in gray, because color pictures lose their fine lines. Here they become red, green and blue. most: its largest size. */
const relief = (name, most = 2048) => once(`${name} ${most}`, async () => {
  const small = SMALL[name] >= most, from = await image(`${name}-relief${small ? '-small' : ''}`), size = Math.min(from.width, most), sheets = ['#f00', '#0f0', '#00f'];
  const [canvas, one] = [0, 1].map(() => Object.assign(document.createElement('canvas'), { width: size, height: size })), ctx = canvas.getContext('2d'), side = one.getContext('2d');
  sheets.forEach((color, i) => {
    side.globalCompositeOperation = 'copy';
    side.drawImage(from, 0, i * from.width, from.width, from.width, 0, 0, size, size);
    side.globalCompositeOperation = 'multiply';
    side.fillStyle = color; side.fillRect(0, 0, size, size);
    ctx.globalCompositeOperation = i ? 'lighter' : 'copy';
    ctx.drawImage(one, 0, 0);
  });
  from.close();
  return set(new CanvasTexture(canvas));
});
/** The helmet's relief comes as one picture. */
const surface = () => paint('helmet-surface');
