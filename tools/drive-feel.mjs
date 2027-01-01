// Controller feel with a made-up DualSense behind WebHID: joined by a click, every sample of the page, a drive, and that it is let go in the menu, while paused, and when the page is left. Part of drive-next.mjs ("feel").
import { onPage } from './fake-dualsense.mjs';

const MODE = { 0x05: 'free', 0x21: 'firm', 0x26: 'beat' };

export async function feelChecks({ newPage, origin, check, shots }) {
  const { page, problems } = await newPage(1280, 720);
  await page.addInitScript(onPage);
  const last = () => page.evaluate(() => hid.sent.at(-1)), now = async () => { const d = await last(); return d && { light: d[2], heavy: d[3], gas: d[10], brake: d[21] }; };
  const until = (what, arg) => page.waitForFunction(what, arg, { timeout: 40000, polling: 50 }).then(() => true, () => false);
  await page.goto(origin() + '?track=skid&mode=ta#test');
  await page.waitForFunction(() => window.game?.sim?.state, null, { timeout: 60000 });
  const early = await page.evaluate(() => performance.getEntriesByType('resource').some(r => /dualsense|feel-page|\/feel/.test(r.name)) || !!game.feelings.feel);
  await page.evaluate(() => { game.toMenu('settings'); });
  for (const key of ['tab-controls', 'act-CONNECT AND TRY']) { await page.waitForSelector(`#menu [data-key="${key}"]`); await page.evaluate(k => document.querySelector(`#menu [data-key="${k}"]`).click(), key); }
  await page.waitForSelector('dialog.feel[open]');
  const before = await page.locator('.feel [role=status]').textContent();
  await page.click('.feel [data-key="feel-join"]');
  await until(() => document.querySelector('.feel [role=status]').textContent.startsWith('DualSense connected'));
  const after = await page.locator('.feel [role=status]').textContent();
  check('Controller feel: a DualSense is joined with one click, and nothing of it is loaded before', !early && /No controller yet/.test(before) && /by cable/.test(after), `${early ? 'LOADED EARLY, ' : ''}${before} -> ${after}`);
  const felt = {};
  for (const id of ['abs', 'spin', 'curb', 'rough', 'limit', 'hit']) {
    await page.evaluate(() => { hid.sent.length = 0; });
    await page.click(`.feel button[data-key="feel-${id}"]`);
    await until(() => !document.querySelector('.feel .tries [aria-pressed=true]'));
    felt[id] = await page.evaluate(() => hid.sent.map(d => [d[2], d[3], d[10], d[21], d[11] + d[12]]));
    if (shots && id === 'abs') await page.screenshot({ path: `${shots}/feel.png` });
  }
  const most = (id, k) => Math.max(0, ...felt[id].map(m => m[k])), has = (id, k, v) => felt[id].some(m => m[k] === v), ends = Object.values(felt).every(l => l.length && l.at(-1).slice(0, 4).join() === '0,0,5,5');
  check('every sample is felt where it belongs and ends by itself', ends && has('abs', 3, 0x26) && has('spin', 2, 0x21) && has('spin', 2, 5) && most('curb', 1) > 60 && most('rough', 0) > 20 && most('limit', 0) > 100 && most('hit', 1) > 150, Object.entries(felt).map(([k, l]) => `${k} ${l.length} messages, motors ${most(k, 1)} ${most(k, 0)}`).join('; '));
  await page.click('.feel button[data-key="feel-done"]');

  await page.setViewportSize({ width: 480, height: 270 });
  await page.goto(origin() + '?track=depot&mode=ta#test'); // no skid pad: the car always drifts there, without ABS
  await page.waitForFunction(() => window.game?.sim?.state, null, { timeout: 60000 });
  const again = await until(() => game.feelings.feel?.dual.on);
  await page.evaluate(() => { game.sim.state.cd = 0.01; hid.now.r2 = 255; });
  const moved = await until(() => game.sim.state.sp * 0.22 > 45), rolling = await now();
  await page.evaluate(() => { hid.now.r2 = 0; hid.now.l2 = 255; hid.sent.length = 0; });
  const beat = await until(() => hid.sent.some(d => d[21] === 0x26));
  check('on the next visit it is there without a question, drives the car, and ABS beats in the brake trigger', again && moved && beat && rolling.brake === 0x21, `${again}, ${moved}, ${beat}, ${MODE[rolling.brake]}`);
  await page.evaluate(() => { hid.now.l2 = 0; hid.now.r2 = 255; });
  await until(() => hid.sent.at(-1)[21] === 0x21);
  await page.evaluate(() => game.pause(true));
  const paused = await until(() => { const d = hid.sent.at(-1); return d[10] === 5 && d[21] === 5 && !d[2] && !d[3]; });
  await page.evaluate(() => game.pause(false));
  const back = await until(() => hid.sent.at(-1)[21] === 0x21);
  const hidden = await page.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); return hid.sent.at(-1)[21] === 5 && hid.sent.at(-1)[10] === 5; });
  check('the triggers are let go while paused and when the page is left', paused && back && hidden, `${paused}, ${back}, ${hidden}`);
  check('Controller feel: no errors on the page', !problems.length, problems[0] || 'none');
  await page.close();
}
