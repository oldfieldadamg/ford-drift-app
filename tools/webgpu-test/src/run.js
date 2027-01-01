// One round with one renderer, in a frame of its own, so that everything it used is gone afterwards: run.html?with=webgl|webgpu|fallback. Tells the page around it how long a picture takes.
import { buildScene, loadScene } from './scene.js';

const ask = new URLSearchParams(location.search), WITH = ask.get('with'), SECONDS = +ask.get('seconds') || 4, SHARE = 0.6, AHEAD = 3, BATCH = 14; // SHARE: of the points across and down, as the game draws on phones. AHEAD: so many batches wait for the graphics chip. BATCH: ms each should take
const CASES = { game: { share: SHARE }, pixels: { share: 1 }, objects: { share: SHARE, many: true } };
const say = (what, more) => parent.postMessage({ what, with: WITH, ...more }, location.origin), pause = ms => new Promise(done => setTimeout(done, ms)), now = () => performance.now();

async function open(canvas) {
  const gpu = WITH !== 'webgl', THREE = gpu ? await import('three/webgpu') : await import('three');
  if (WITH === 'webgpu' && !navigator.gpu) throw new Error('This browser has no WebGPU');
  const renderer = gpu ? new THREE.WebGPURenderer({ canvas, antialias: false, powerPreference: 'high-performance', forceWebGL: WITH === 'fallback' }) : new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  if (gpu) await renderer.init();
  const device = renderer.backend?.device, gl = device ? null : gpu ? renderer.backend.gl : renderer.getContext();
  if (WITH === 'webgpu' && !device) throw new Error('WebGPU did not start'); // three.js then takes WebGL 2 without a word
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.5;
  /** Resolves when the graphics chip has finished all it was given so far. */
  const finished = device ? () => device.queue.onSubmittedWorkDone() : async () => {
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush();
    for (;;) { await pause(0); const s = gl.clientWaitSync(sync, 0, 0); if (s === gl.ALREADY_SIGNALED || s === gl.CONDITION_SATISFIED) break; if (s === gl.WAIT_FAILED || gl.isContextLost()) throw new Error('The graphics chip stopped'); }
    gl.deleteSync(sync);
  };
  const info = device ? renderer.backend.adapter?.info || device.adapterInfo : null, more = gl?.getExtension('WEBGL_debug_renderer_info');
  return { THREE, renderer, finished, chip: info ? [info.vendor, info.architecture, info.description].filter(Boolean).join(' ') : gl ? String(gl.getParameter(more ? more.UNMASKED_RENDERER_WEBGL : gl.RENDERER)) : '' };
}

async function main() {
  const canvas = document.querySelector('canvas'), ratio = Math.min(devicePixelRatio, 2), w = Math.round(innerWidth * ratio), h = Math.round(innerHeight * ratio), data = await loadScene();
  const { THREE, renderer, finished, chip } = await open(canvas), began = now(), world = buildScene(THREE, data, w / h);
  renderer.setPixelRatio(1); renderer.setSize(w, h, false);
  const target = (share, depth) => new THREE.RenderTarget(Math.round(w * share), Math.round(h * share), { type: THREE.HalfFloatType, depthBuffer: depth, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false });
  const small = { [SHARE]: target(SHARE, true), 1: target(1, true) }, full = target(1, false); // as in the game: the scene small, then over the whole screen
  const sheet = tone => { const s = new THREE.Scene(), m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ depthTest: false, depthWrite: false, toneMapped: tone, fog: false })); m.frustumCulled = false; s.add(m); return { s, m: m.material }; };
  const flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fills = {}, shows = sheet(true);
  for (const k of [SHARE, 1]) { fills[k] = sheet(false); fills[k].m.map = small[k].texture; }
  shows.m.map = full.texture;
  const draw = (i, { share, many }) => { world.look(i, many); renderer.setRenderTarget(small[share]); renderer.render(world.scene, world.camera); renderer.setRenderTarget(full); renderer.render(fills[share].s, flat); };
  const show = () => { renderer.setRenderTarget(null); renderer.render(shows.s, flat); };
  const count = (one = CASES.game) => { const { render } = renderer.info; renderer.info.autoReset = false; renderer.info.reset(); draw(0, one); const a = { draws: render.drawCalls ?? render.calls, triangles: render.triangles }; renderer.info.autoReset = true; return a; };

  // the first picture, with all shaders
  draw(0, CASES.game); show(); await finished();
  const first = now() - began, rows = {};
  if (ask.has('look')) { draw(+ask.get('look'), CASES[ask.get('case') || 'game']); show(); await finished(); const c = { ...count(), many: count(CASES.objects).draws, objects: world.objects }; draw(+ask.get('look'), CASES[ask.get('case') || 'game']); show(); return say('look', { ...c, chip, size: `${w} x ${h}` }); }
  say('first', { first });

  for (const [name, one] of Object.entries(CASES)) {
    for (let tries = 0; ; tries++) { // again if the page was out of sight
      let hidden = document.hidden; const hide = () => { hidden = true; };
      document.addEventListener('visibilitychange', hide);
      // how many pictures make a batch: short ones would leave the chip waiting for the page
      for (let i = 0; i < 16; i++) { draw(i, one); if (i % 4 === 3) await finished(); }
      let batch = 1;
      for (;;) { const t = now(); for (let i = 0; i < batch; i++) draw(i, one); await finished(); const ms = now() - t; if (ms >= BATCH || batch >= 64) break; batch = Math.min(64, Math.max(batch + 1, Math.ceil(batch * Math.min(4, BATCH / Math.max(ms, 1))))); }
      let i = 0, script = 0, done = 0, drawn = 0, shown = 0;
      const waiting = [], step = () => { const t = now(); for (let k = 0; k < batch; k++) draw(i++, one); script += now() - t; drawn += batch; if (t - shown > 250) { shown = t; show(); } waiting.push(finished()); };
      while (waiting.length < AHEAD) step();
      for (let warm = now(); now() - warm < 1000;) { await waiting.shift(); step(); await pause(0); } // the chip runs at full speed only after a moment
      await waiting.shift(); step(); script = drawn = 0;
      const start = now(); let end = start;
      while (end - start < SECONDS * 1000) { await waiting.shift(); end = now(); done += batch; step(); await pause(0); }
      await Promise.all(waiting); document.removeEventListener('visibilitychange', hide);
      if (hidden && tries < 3) { while (document.hidden) await pause(300); continue; }
      rows[name] = { ms: (end - start) / done, script: script / drawn, pictures: done, batch, ...(hidden && { hidden }) };
      break;
    }
    say('case', { name, row: rows[name] });
  }
  say('done', { first, rows, chip, size: `${w} x ${h}`, objects: world.objects, ...count(), drawsMany: count(CASES.objects).draws });
}
window.addEventListener('unhandledrejection', e => say('failed', { why: String(e.reason?.message || e.reason) }));
main().catch(e => { console.error(e); say('failed', { why: String(e.message || e) }); });
