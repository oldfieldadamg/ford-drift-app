// Squirrels, deer and hawks of the off-road tracks on screen. Loaded with the first picture of such a track (door.js). How they live: wild.js, deer.js, squirrel.js, hawk.js; where: habitat.js; their skeletons: rig.js. docs/wildlife.md.
import { Group, LinearFilter, LinearMipmapLinearFilter, Matrix4, SRGBColorSpace, Texture } from 'three';
import about from '../../data/wildlife/wildlife.json';
import bin from '../../data/wildlife/wildlife.bin?url';
import { bytes } from '../core/load.js';
import { poseDeer } from './deer.js';
import { createFigure, shapesOf } from './figure.js';
import { METRE, createHabitat } from './habitat.js';
import { poseHawk, posePerched } from './hawk.js';
import { createRig } from './rig.js';
import { poseSquirrel } from './squirrel.js';
import { createWildlife } from './wild.js';

const pictures = import.meta.glob('../../data/wildlife/*.webp', { import: 'default', query: '?url', eager: true });
const NEAR = { deer: 30, squirrel: 9, sitter: 9, hawk: 45, perched: 30 }, SHADE = 40, ROOM = 450000, FULL = 505000; // metres up to which each has its full shape; and throws a shadow; triangles of everything else in the picture from which on there is no room for that, and none for new animals
const secsOf = rig => Object.fromEntries(Object.entries(rig.clips).map(([k, c]) => [k, c.secs]));

/** surfaces: from createSurfaces(). */
export async function createWild(surfaces) {
  const names = Object.keys(pictures).map(f => f.match(/([\w-]+)\.webp$/)[1]);
  const [data, ...images] = await Promise.all([bytes(bin, null), ...names.map(async n => createImageBitmap(new Blob([await bytes(pictures[`../../data/wildlife/${n}.webp`], null)]), { colorSpaceConversion: 'none' }))]);
  const looks = Object.fromEntries(names.map((n, i) => {
    const t = Object.assign(new Texture(images[i]), { flipY: false, colorSpace: SRGBColorSpace, generateMipmaps: true, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, anisotropy: 4, needsUpdate: true }), m = surfaces.picture(t);
    if (n === 'hawk') m.alphaTest = 0.32;
    return [n, m];
  }));
  const rigs = Object.fromEntries(Object.entries(about).map(([k, a]) => [k, createRig(a, data)])), poses = Object.fromEntries(Object.entries(rigs).map(([k, r]) => [k, [r.pose(), r.pose()]]));
  const shapes = { deer: shapesOf(about.deer, data, [[0], [1], [0, 2], [1, 2], [0, 3], [1, 3]]), ...Object.fromEntries(['hawk', 'perched', 'squirrel', 'sitter'].map(k => [k, shapesOf(about[k], data, [[0], [1]])])) };
  const place = new Matrix4(), turn = new Matrix4(), idle = {}, used = new Map();
  let group, wild, off, own = 0, tight = false;

  function figure(d, kind, look) {
    let f = used.get(d);
    if (f?.kind !== kind) {
      if (f) give(d, f);
      const key = kind + look;
      f = (idle[key] ||= []).pop() || { ...createFigure(rigs[kind], about[kind].size, shapes[kind][0], looks[look]), key, kind };
      f.kind = kind; f.mesh.visible = true;
      group.add(f.mesh); used.set(d, f);
    }
    return f;
  }
  function give(d, f) { f.mesh.removeFromParent(); used.delete(d); (idle[f.key] ||= []).push(f); }

  function show(d, eye) {
    const far = Math.hypot(d.x - eye.x, d.z - eye.z), kind = d.kind === 'squirrel' && d.sits ? 'sitter' : d.kind === 'hawk' && d.perched ? 'perched' : d.kind;
    const f = figure(d, kind, d.kind === 'deer' ? `deer-${d.coat}` : d.kind === 'hawk' ? 'hawk' : d.sits ? 'squirrel-sits' : 'squirrel-runs'), [p, q] = poses[kind], rig = rigs[kind], less = tight || far > NEAR[kind] ? 1 : 0;
    f.mesh.geometry = shapes[kind][(d.buck ? (d.coat === 'mule' ? 4 : 2) : 0) + less];
    f.mesh.castShadow = !tight && far < SHADE;
    if (f.mesh.visible) own += f.mesh.geometry.index.count / 3 * (f.mesh.castShadow ? 2 : 1);
    place.makeTranslation(d.x * METRE, d.y * METRE, d.z * METRE);
    if (d.kind === 'squirrel' && d.on) { // on the trunk: its feet to the bark, its head up or down
      place.setPosition(d.x * METRE, (hab.ground(d.tree.x, d.tree.z) + d.up + 0.05) * METRE, d.z * METRE);
      place.multiply(turn.makeRotationY(-d.round)); // x points away from the trunk
      const lean = d.on * Math.PI / 2;
      place.multiply(turn.makeRotationY(Math.PI)).multiply(turn.makeRotationZ(lean)); // facing the trunk, then up it
      if (d.facing < 0) place.multiply(turn.makeRotationY(Math.PI));
      if (Math.abs(d.swing) > 0.3 && Math.abs(d.v) < 1.5) place.multiply(turn.makeRotationY(-Math.sign(d.swing) * d.facing * 0.7));
    } else {
      place.multiply(turn.makeRotationY(-d.a));
      if (d.kind === 'hawk') place.multiply(turn.makeRotationZ(d.perched ? -0.35 * d.crouch : Math.atan2(d.climb, Math.max(3, d.v)) * 0.8 + 0.05)).multiply(turn.makeRotationX(d.perched ? 0 : d.bank));
      else { if (d.tilt) place.multiply(turn.makeRotationZ(d.tilt)); if (d.roll) place.multiply(turn.makeRotationX(d.roll)); }
    }
    place.scale({ x: METRE * d.size, y: METRE * d.size, z: METRE * d.size });
    if (kind === 'deer') poseDeer(rig, d, p, q);
    else if (kind === 'squirrel') poseSquirrel(rig, d, p, q);
    else if (kind === 'sitter') { rig.sample(p, 'eat', d.eat); rig.bend(p, 'base', 'z', -0.5 * (1 - d.rear) / 0.45); } else if (kind === 'hawk') poseHawk(rig, d, p, q); else posePerched(rig, d, p);
    f.show(p); f.put(place);
  }

  let hab;
  return {
    get wild() { return wild; }, get hab() { return hab; }, rigs, about,
    /** The animals of a track. track: from createTrack() or createEndless(), T: sim.track. */
    start(track, T, key, seed = Math.random() * 2 ** 31) {
      this.stop();
      let s = seed >>> 0;
      const rnd = () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      hab = createHabitat(T, key, track.trees, (x, z, y) => track.land.under(x, z, y, 5, 5));
      wild = createWildlife(hab, rnd, { deer: secsOf(rigs.deer), squirrel: secsOf(rigs.squirrel) });
      group = new Group(); group.matrixAutoUpdate = false; track.group.add(group);
    },
    stop() { for (const [d, f] of [...used]) give(d, f); group?.removeFromParent(); group = wild = undefined; },
    /** pose: of the truck. view: of the camera, { eye, target }. weather: { sky, tod }. on: the setting. drawn: triangles of the picture before. */
    update(pose, view, weather, dt, on, drawn = 0) {
      if (!wild) return;
      const others = drawn - own; own = 0; // where the rest of the picture is already heavy, only simple shapes without shadows, and nobody new
      tight = others > (tight ? ROOM - 15000 : ROOM);
      if (!on) { if (!off) { wild.clear(); for (const [d, f] of [...used]) give(d, f); } off = true; return; }
      off = false;
      const [ex, ey, ez] = view.eye, [tx, , tz] = view.target, l = Math.hypot(tx - ex, tz - ez) || 1, eye = { x: ex / METRE, y: ey / METRE, z: ez / METRE, dx: (tx - ex) / l, dz: (tz - ez) / l };
      wild.light = { night: weather.tod === 'night', rain: weather.sky === 'rain', full: others > FULL };
      let left = Math.min(dt, 0.1);
      do { const by = Math.min(left, 1 / 30); wild.step(by, { x: pose.x / METRE, y: pose.z / METRE, z: pose.y / METRE, a: pose.a, vx: pose.vx / METRE, vz: pose.vy / METRE }, eye, dt > 0); left -= by; } while (left > 1e-4);
      const all = new Set(wild.all);
      for (const [d, f] of [...used]) if (!all.has(d)) give(d, f);
      for (const d of all) show(d, eye);
    },
  };
}
