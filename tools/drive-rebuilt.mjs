// The sharp picture from fewer pixels (render/rebuild.js): looks like the picture with every pixel, keeps nothing of another place, and leaves nothing behind when it is turned off.
export async function rebuiltChecks({ newPage, origin, check }) {
  const { page, problems } = await newPage(480, 270);
  await page.goto(`${origin()}?track=haruna#test`);
  await page.waitForFunction(() => window.game?.sim?.state, null, { timeout: 60000 });
  const s = await page.evaluate(async () => {
    const { renderer, sim } = game, canvas = document.querySelector('canvas'), gl = canvas.getContext('webgl2'), small = Object.assign(document.createElement('canvas'), { width: 96, height: 54 }).getContext('2d', { willReadFrequently: true });
    const rest = ms => new Promise(done => setTimeout(done, ms)), pixels = () => { game.drawOnce(); small.drawImage(canvas, 0, 0, 96, 54); return small.getImageData(0, 0, 96, 54).data; };
    const apart = (a, b) => a.reduce((n, v, i) => n + Math.abs(v - b[i]), 0) / a.length;
    game.pause(true);
    game.tryPicture({ rebuild: false });
    for (let k = 0; k < 60 && !game.stage.photos?.ready; k++) { game.drawOnce(0.05); await rest(50); }
    game.stage.photos?.now();
    for (let k = 0, more = 10; k < 200 && more; k++) { game.drawOnce(0.05); if (renderer.clouds) more--; else await rest(50); } // the clouds come after the first picture, with three pictures of their own
    const seen = share => { game.look(share); for (let k = 0; k < 12; k++) game.drawOnce(); return pixels(); }; // twelve pictures in the same place
    const full = [seen(0.1432), seen(0.6)];
    game.tryPicture({ rebuild: true });
    game.drawOnce();
    for (let k = 0; k < 100 && !renderer.info.share; k++) await rest(50);
    const share = renderer.info.share, now = [seen(0.1432), seen(0.6)];
    game.look(0.1432);
    const cut = apart(full[0], pixels()); // the second picture after a jump to another place
    const error = gl.getError();
    game.tryPicture({ rebuild: false });
    const off = apart(full[0], seen(0.1432));
    // On and off again until nothing more is added: on a slow computer pictures of the car, the driver and the trees still arrive during the first rounds. What is really left behind grows with every round
    let left = 1;
    for (let round = 0, count = renderer.info.textures; round < 5 && left > 0; round++) {
      game.tryPicture({ rebuild: true });
      for (let k = 0; k < 20; k++) { game.drawOnce(); await rest(50); }
      game.tryPicture({ rebuild: false }); seen(0.1432); seen(0.6);
      left = renderer.info.textures - count; count = renderer.info.textures;
    }
    // from the driver's seat: cabin and landscape come out of the same small picture, and the speed on the dials changes at once although nothing says that it moves
    const whole = Object.assign(document.createElement('canvas'), { width: canvas.width, height: canvas.height }).getContext('2d', { willReadFrequently: true }), all = () => { whole.drawImage(canvas, 0, 0); return whole.getImageData(0, 0, canvas.width, canvas.height).data; };
    game.camera = 3; game.look(0.6);
    for (let k = 0; k < 8; k++) { game.drawOnce(0.05); await game.stage.cockpit?.soon; await rest(50); }
    const drive = (mph, pictures) => { sim.state.sp = mph / 0.22; for (let k = 0; k < pictures; k++) game.drawOnce(); return all(); };
    const whole21 = drive(21, 2);
    game.tryPicture({ rebuild: true });
    for (let k = 0; k < 100 && !renderer.info.share; k++) { game.drawOnce(); await rest(50); }
    // the dials two pictures after the change, beside the same picture once it has settled
    const before = drive(21, 24), soon = drive(88, 2), settled = drive(88, 24), places = [];
    for (let i = 0; i < before.length; i += 4) if (Math.abs(before[i] - settled[i]) > 60) places.push(i);
    const differ = (a, b) => places.reduce((n, i) => n + Math.abs(a[i] - b[i]), 0) / places.length;
    const cabin = { apart: apart(whole21, before), places: places.length, new: differ(soon, settled), old: differ(soon, before) };
    game.tryPicture({ rebuild: false }); game.drawOnce();
    return { cabin, share, near: full.map((f, i) => apart(f, now[i])), other: apart(...full), cut, off, error, left };
  });
  const f = v => v.toFixed(1);
  // 4.6: since 6.8 more trees stand in the dots between real shape and picture (FADE in world/tree-shader.js). The full picture shows the dots, this one evens them out; with the narrower fade of 6.7 it is 3.2 and 3.9
  check('rebuilt picture: a third of the pixels, the same picture', s.share < 0.4 && s.near.every(v => v < 4.6) && !s.error, `${Math.round(s.share * 100)}% of the pixels, ${s.near.map(f).join(' and ')} of 255 apart; two different places are ${f(s.other)} apart`);
  check('rebuilt picture: nothing of another place after a cut', s.cut < 6, `${f(s.cut)} apart`);
  check('rebuilt picture: off again', s.off < 1 && s.left <= 0, `${f(s.off)} apart, ${s.left} textures left`);
  // so few points dance by 10 to 28 from one picture to the next anyway; with a needle that fades over it is 68 from the new speed and 29 from the old one
  check('rebuilt picture: the driver’s cabin comes out of it too, with new numbers on the dials at once', s.cabin.apart < 6 && s.cabin.places > 20 && s.cabin.new < s.cabin.old * 0.8, `${f(s.cabin.apart)} apart; two pictures after a change ${f(s.cabin.new)} from the new speed and ${f(s.cabin.old)} from the old one, at ${s.cabin.places} points`);
  check('rebuilt picture: no console errors', !problems.length, problems.slice(0, 3).join(' | ') || 'none');
  await page.close();
}
