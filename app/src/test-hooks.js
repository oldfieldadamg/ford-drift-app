// What tools/drive-next.mjs can do with the running game: window.game, only when the page address ends in #test.
import { tryPicture } from './core/quality.js';
import { CAMERAS } from './render/camera.js';

/** app: the parts of main.js, with getters for what changes. */
export function createTestHooks(app) {
  const { renderer, touch, hud, rivals } = app;
  app.bookends.off = true; // the checks drive at once; those of the shots turn it on
  return {
    get sim() { return app.sim; }, get paused() { return app.paused; }, get choice() { return app.choice; }, get shown() { return app.shown; }, get sharp() { return app.sharp; }, set camera(id) { app.camera = CAMERAS.find(c => c.id === id); },
    renderer, touch, stage: app.stage, denting: app.denting, feelings: app.feelings, replay: app.replay, bookends: app.bookends, shopping: app.shopping, sounds: app.sounds, menu: app.menu, builder: app.builder, workshop: app.workshop, online: app.online, pause: app.pause, finish: app.finish, open: app.open, toMenu: app.toMenu, drawMenu: app.drawMenu,
    /** Where PAN-AROUND looks from: { turn, up, near }. Returns it, changed or not. */
    get camping() { return app.crawling.camping; },
    around(at) { return Object.assign(app.crawling.at, at); },
    /** Slip angle and chain at the places that they would glide to. */
    settle() { for (let i = 0; i < 6; i++) hud.follow(app.stage.spot()); },
    /** Shows the phone controls of another mode or gearbox. around: with the camera that turns around the truck. */
    layout(mode, manual = false, around = false) {
      const { state, track, save } = app.sim, all = { ...state, v39: null, gm: mode, noScore: mode !== 'drift', lap: state.lap || { n: 0, t: 0 }, rt: 0, pad: false, t: 90, bots: [], posN: 3, laps: 3, rp: { lap: 0 } };
      if (mode === 'drag') Object.assign(all, { low: null, dg: { dn: '1/4 mile', clk: 2, stageT: 1, amb: 3, green: 4, ft: 1320, half: 26, left: null, phase: 'box' } });
      if (mode === 'drift') Object.assign(all, { v39: all.low ? null : { on: true, tan: 12, gap: 180, b: { state: 'go' } }, judged: { fill: [[1], [0.6], [0], [0], [0]] }, za: { run: { zones: ['o', 't', 'i', 'o', 'o'].map((kind, k) => ({ kind, k })) } } });
      if (mode === 'race' && !all.low) all.aids = { abs: 1, tcs: 0, esc: 0 }; // on asphalt, where no truck has its low range
      if (!all.crawl) Object.assign(all, { s46: true, w46: { rest: 1, load: [1, 1, 1, 1], slip: [0, 0, 0, 0] } }); // the tyre meters
      if (mode === 'ta') all.track = 'offroad'; // with the slope readout
      touch.build({ show: true, opts: save.opts, mode, manual, low: !!all.low });
      touch.look(around);
      hud.start({ red: 7000, opts: save.opts, touch: true, track: { ...track, pad: false, dragStrip: mode === 'drag' } });
      hud.update(all, { track: { ...track, dragStrip: mode === 'drag' }, save, maxSpeed: 800, others: { dots: [] }, aids: all.aids && { abs: 1, tcs: 10, esc: 0 } }, 1);
      hud.follow(app.stage.spot());
    },
    drawOnce: (dt = 0) => app.draw(1, dt, 0), tryPicture,
    /** One picture from anywhere, for tools/hero. view: as renderer.draw() takes it. */
    stand: app.stand, drawAt(view, dt = 0) { app.denting.update(dt); app.stage.draw(app.sim, app.stand(), view, dt, app.sounds.sound); },
    step: app.advance, // (dt, input): one step without a picture
    /** Drives this many seconds without drawing, then draws one picture. driver(sim) gives the input. */
    async advance(seconds, driver) {
      for (let k = 0; k < seconds * 120 && app.sim.mode === 'play'; k++) app.advance(1 / 120, driver(app.sim));
      await new Promise(done => setTimeout(done, 500)); // a ghost may still be loading
      for (let k = 0; k < 60; k++) app.draw(1, 0.02, 0); // the camera settles
      return renderer.info;
    },
    /** Puts the car on the road at this share of the lap, with the other cars just ahead, and draws one picture. */
    look(share) {
      const { sim } = app, { state, track: T } = sim, i = Math.floor(share * (T.pts.length - 9)) + 4, [x, y] = T.pts[i], a = Math.atan2(T.tan[i][1], T.tan[i][0]);
      Object.assign(state, { x, y, a, z: null, vx: 0, vy: 0, gi: i });
      sim.step(1 / 240);
      const all = state.dg?.opp ? [state.dg.opp] : state.bots;
      all.forEach((b, k) => { const j = (i + 3 + 2 * k) % (T.pts.length - 1), p = T.pts[j], n = T.nrm[j], s = (k % 2 ? 1 : -1) * T.width * 0.2; Object.assign(b, { x: p[0] + n[0] * s, y: p[1] + n[1] * s, a: Math.atan2(T.tan[j][1], T.tan[j][0]), i: j }); });
      rivals.begin(sim, app.shown);
      Object.assign(sim.cam, { yaw: a, pull: 1 });
      const pose = app.stand();
      for (let k = 0; k < 40; k++) app.stage.look(sim, { ...pose, len: 52, maxSpeed: 1 }, { camera: app.camera, driver: app.seating.now }, 0.05); // let the camera settle
      app.draw(1, 0, 0);
      return renderer.info;
    },
  };
}
