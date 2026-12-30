// What flies over a run: the TV helicopter, or in Drift a camera drone, and birds. All in one draw.
import { BatchedMesh, Matrix4, Vector3 } from 'three';
import { clamp, mulberry, wrapPi } from '../physics/util.js';
import { MeshB } from '../world/build/mesh.js';
import { toGeometry } from '../world/objects.js';

const BLUE = [0.1, 0.2, 0.55], DARK = [0.12, 0.12, 0.13], GREY = [0.2, 0.2, 0.22], BLACK = [0.08, 0.08, 0.09], BIRD = [0.12, 0.12, 0.14];
const ARMS = [[1.9, 1.9], [1.9, -1.9], [-1.9, 1.9], [-1.9, -1.9]];

const MODELS = {
  helicopter(m) {
    m.box(0, 0, 0, 16, 7, 7, BLUE, 0);
    m.box(6, 0.6, 0, 5, 5, 6.2, [0.15, 0.18, 0.22], 4);
    m.box(-13, 1.2, 0, 14, 2, 2, BLUE, 0);
    m.box(-19.5, 4, 0, 3, 7, 1, [0.9, 0.9, 0.92], 0);
    for (const s of [3.6, -3.6]) { m.box(0, -5, s, 16, 0.6, 0.6, GREY, 10); for (const x of [3, -3]) m.box(x, -4, s, 0.6, 2, 0.6, GREY, 10); }
    m.box(0, 4.4, 0, 2, 1.6, 2, GREY, 10);
    m.box(4, -2, 4, 1.5, 1.5, 0.5, [1, 0.2, 0.1], 2);
  },
  rotor(m) { m.box(0, 0, 0, 34, 0.3, 1.4, DARK, 0); m.box(0, 0, 0, 1.4, 0.3, 34, DARK, 0); },
  tail(m) { m.box(0, 0, 0, 0.3, 7, 0.8, DARK, 0); m.box(0, 0, 0, 0.3, 0.8, 7, DARK, 0); },
  drone(m) {
    m.box(0, 0, 0, 3.2, 0.9, 2.2, [0.32, 0.33, 0.36], 10);
    m.box(0.2, 0.55, 0, 2.2, 0.35, 1.6, BLACK, 0); // battery
    for (const [x, z] of ARMS) {
      m.box(x / 2, 0.05, z / 2, Math.abs(x) * 0.95 + 0.3, 0.3, 0.3, BLACK, 0);
      m.box(x / 2, 0.05, z / 2, 0.3, 0.3, Math.abs(z) * 0.95 + 0.3, BLACK, 0);
      m.cyl(x, 0.2, z, 0.32, 0.5, 10, BLACK, 10); // motor
      m.box(x, -0.6, z, 0.15, 1.1, 0.15, BLACK, 0); // leg
    }
    m.box(1.75, -0.55, 0, 0.7, 0.7, 0.8, BLACK, 0); // camera
    m.box(2.12, -0.55, 0, 0.06, 0.36, 0.36, [0.05, 0.1, 0.2], 4);
    m.box(1.95, 0, 1.1, 0.2, 0.2, 0.2, [1, 0.1, 0.08], 2);
    m.box(1.95, 0, -1.1, 0.2, 0.2, 0.2, [0.1, 1, 0.2], 2);
  },
  prop(m) { m.box(0, 0, 0, 2.6, 0.05, 0.28, [0.15, 0.15, 0.16], 0); m.box(0, 0, 0, 0.28, 0.05, 2.6, [0.15, 0.15, 0.16], 0); },
  bird(m) {
    for (const s of [1, -1]) m.tri([0, 0, -0.5 * s], [0, 0, 0.5 * s], [-0.4, 0, 4 * s], BIRD, 0, [0, 1, 0]);
    m.box(0, 0, 0, 2.4, 0.7, 0.7, BIRD, 0);
  },
};
const BIRDS = 16;

/** material: the scenery's (surfaces.shape). */
export function createLife(material) {
  const shapes = Object.entries(MODELS).map(([name, build]) => { const m = new MeshB(); build(m); return [name, toGeometry(m.a)]; });
  const mesh = new BatchedMesh(8 + BIRDS, shapes.reduce((n, [, g]) => n + g.getAttribute('position').count, 0), 0, material);
  mesh.sortObjects = false;
  mesh.frustumCulled = false; // each one is checked on its own
  const ids = Object.fromEntries(shapes.map(([name, g]) => { const id = mesh.addGeometry(g); g.dispose(); return [name, id]; }));
  const add = name => mesh.addInstance(ids[name]), helicopter = ['helicopter', 'rotor', 'tail'].map(add), drone = [add('drone'), ...ARMS.map(() => add('prop'))];
  const rnd = mulberry(77), birds = Array.from({ length: BIRDS }, (_, k) => ({ id: add('bird'), high: k % 2, phase: rnd() * 6.28, out: rnd() * 90, up: rnd() * 30, speed: 0.9 + rnd() * 0.2 }));
  const base = new Matrix4(), turn = new Matrix4(), out = new Matrix4();
  const flyer = (x0, y0, z0, x1, y1, z1) => ({ matrix: new Matrix4(), from: new Vector3(x0, y0, z0), to: new Vector3(x1, y1, z1) }), flies = { heli: flyer(-24, -6, -18, 18, 9, 18), drone: flyer(-3.6, -1.6, -3.6, 3.6, 1.4, 3.6) }; // for render/rebuild.js: a box around each
  let time = 0, run, heli, cam, middle;

  function fly(c, dt, ground) { // orbits ahead of the car, banking into the turn
    const x = c.x + Math.cos(time * 0.12) * 1000, y = c.y + Math.sin(time * 0.12) * 1000, by = heli ? 1 - 0.98 ** (dt * 60) : 1;
    heli ||= { x, y };
    heli.x += (x - heli.x) * by;
    heli.y += (y - heli.y) * by;
    const above = Math.max(c.gh || 0, ground ? ground(heli.x, heli.y) + 60 : -Infinity); // over a slope it stays clear of the mountain
    heli.h = heli.h === undefined ? above : heli.h + (above - heli.h) * Math.min(1, dt * 1.5);
    base.makeTranslation(heli.x, heli.h + 80 + Math.sin(time * 0.3) * 10, heli.y).multiply(turn.makeRotationY(-Math.atan2(c.y - heli.y, c.x - heli.x)));
    base.multiply(turn.makeRotationX(0.12)).multiply(turn.makeRotationZ(-0.12)).multiply(turn.makeScale(3.5, 3.5, 3.5));
    mesh.setMatrixAt(helicopter[0], base);
    flies.heli.matrix.copy(base);
    mesh.setMatrixAt(helicopter[1], out.copy(base).multiply(turn.makeRotationY(time * 28).setPosition(0, 5.4, 0)));
    mesh.setMatrixAt(helicopter[2], out.copy(base).multiply(turn.makeRotationZ(time * 40).setPosition(-19.5, 4, 1.1)));
  }
  function film(c, dt) { // ahead of the car, off its front quarter, on the outside of the slide, looking back at it
    const sp = Math.hypot(c.vx, c.vy), way = sp > 40 ? Math.atan2(c.vy, c.vx) : c.a, slide = sp > 60 ? wrapPi(way - c.a) : 0, cos = Math.cos(way), sin = Math.sin(way);
    const side = Math.abs(slide) > 0.25 ? (slide > 0 ? -1 : 1) : cam?.side || 1, far = 80 + sp * 0.06;
    const x = c.x + cos * far - sin * 70 * side, y = c.y + sin * far + cos * 70 * side, h = c.gh + (c.z - c.gh) * 0.75 + 30 + Math.sin(time * 0.9) * 3;
    if (!cam || Math.hypot(x - cam.x, y - cam.y) > 1500) cam = { x, y, h };
    const vx = (x - cam.x) * 2.2, vy = (y - cam.y) * 2.2, by = Math.min(1, dt * 2.2);
    cam.side = side;
    cam.x += (x - cam.x) * by;
    cam.y += (y - cam.y) * by;
    cam.h += (h - cam.h) * Math.min(1, dt * 3);
    const yaw = Math.atan2(c.y - cam.y, c.x - cam.x), cy = Math.cos(yaw), sy = Math.sin(yaw), lean = v => clamp(v / 900, -0.35, 0.35);
    base.makeTranslation(cam.x, cam.h, cam.y).multiply(turn.makeRotationY(-yaw)).multiply(turn.makeRotationZ(-lean(vx * cy + vy * sy))).multiply(turn.makeRotationX(lean(vy * cy - vx * sy))).multiply(turn.makeScale(2.2, 2.2, 2.2));
    mesh.setMatrixAt(drone[0], base);
    flies.drone.matrix.copy(base);
    ARMS.forEach(([ax, az], i) => mesh.setMatrixAt(drone[i + 1], out.copy(base).multiply(turn.makeRotationY(time * (i % 2 ? -60 : 60) + i).setPosition(ax, 0.5, az))));
  }
  function flock(c, dt, ground) { // two loose flocks around a point that follows the car slowly
    middle ||= [c.x, c.y];
    const by = 1 - 0.998 ** (dt * 60);
    middle[0] += (c.x - middle[0]) * by;
    middle[1] += (c.y - middle[1]) * by;
    for (const b of birds) {
      const a = time * 0.08 * b.speed + b.phase * 0.15 + (b.high ? 3 : 0), far = (b.high ? 900 : 1300) + b.out, flap = 0.25 + 0.95 * Math.abs(Math.sin(time * 9 * b.speed + b.phase));
      const x = middle[0] + Math.cos(a) * far + Math.sin(time * 0.4 + b.phase) * 30, y = middle[1] + Math.sin(a) * far, above = Math.max(c.gh || 0, ground ? ground(x, y) - 80 : -Infinity);
      b.h = b.h === undefined ? above : b.h + (above - b.h) * Math.min(1, dt);
      out.makeTranslation(x, b.h + 260 + b.up + (b.high ? 60 : 0) + Math.sin(time * 0.7 + b.phase) * 12, y);
      mesh.setMatrixAt(b.id, out.multiply(turn.makeRotationY(-(a + Math.PI / 2))).multiply(turn.makeScale(3, 3, 3 * flap)));
    }
  }
  return {
    mesh,
    get drone() { return cam; }, get helicopter() { return heli; }, // for the tests
    /** state: sim.state, a new one for each run, or that of a replay. pose: where the car is drawn. on: false hides everything. ground(x, y): height of the ground, on tracks with hills. hawks: the birds of wildlife/ are there instead of these. street: no helicopter, it would fly between the shops. */
    update(state, pose, dt, on, ground, hawks = false, street = false) {
      mesh.visible = on;
      if (!on) return;
      if (run !== state) { run = state; heli = cam = middle = undefined; for (const b of birds) b.h = undefined; }
      time += dt;
      const drift = !state.gm || state.gm === 'drift';
      for (const id of helicopter) mesh.setVisibleAt(id, !drift && !street);
      for (const id of drone) mesh.setVisibleAt(id, drift && !state.filming); // in a replay the picture comes from the drone
      if (drift) film(pose, dt); else if (!street) fly(pose, dt, ground);
      mesh.userData.movers = (drift ? state.filming : street) ? [] : [drift ? flies.drone : flies.heli];
      if (birds.off !== hawks) { birds.off = hawks; for (const b of birds) mesh.setVisibleAt(b.id, !hawks); }
      if (!hawks) flock(pose, dt, ground);
    },
  };
}
