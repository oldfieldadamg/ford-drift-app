// The pictures on the Porsche 911 Turbo S: the number plate and the screen in the middle of the dash. Drawn by us after Porsche's press photos (docs/porsche-turbo.md); the file has a photo of another plate and a dark screen.
const W = 1024, SCREEN = 362, PLATE = 224;
/** Where each lies in the picture: left, top, width, height, as shares of it. */
export const PLACES = { outside: { centre: [0, 0, 1, SCREEN / 592], plate: [0, 368 / 592, 1, PLATE / 592] }, cabin: { centre: [0, 0, 1, 1] } };

/** Runs in the browser. car: from sideView(). */
async function draw({ W, SCREEN, PLATE, car }) {
  const sheet = h => { const c = new OffscreenCanvas(W, h), x = c.getContext('2d'); x.textBaseline = 'middle'; return [c, x]; };
  const font = (x, size, weight = 400) => { x.font = `${weight} ${size}px "Helvetica Neue", Arial, "Liberation Sans", sans-serif`; };
  const text = (x, words, at, y, size, colour = '#e8eaed', align = 'left', weight = 400) => { font(x, size, weight); x.fillStyle = colour; x.textAlign = align; x.fillText(words, at, y); };
  const tile = (x, a, b, w, h, fill, edge) => { x.beginPath(); x.roundRect(a, b, w, h, 7); if (fill) { x.fillStyle = fill; x.fill(); } if (edge) { x.strokeStyle = edge; x.lineWidth = 1.5; x.stroke(); } };
  const [c, x] = sheet(SCREEN), back = x.createLinearGradient(0, 0, 0, SCREEN);
  back.addColorStop(0, '#0d0f12'); back.addColorStop(1, '#050607');
  x.fillStyle = back; x.fillRect(0, 0, W, SCREEN);
  // The menu down the left side, with the present page in white.
  const rows = ['Home', 'NAV', 'MEDIA', 'PHONE', 'CAR', 'CLIMATE'], step = SCREEN / rows.length;
  x.fillStyle = '#14171b'; x.fillRect(0, 0, 132, SCREEN);
  rows.forEach((name, i) => {
    const y = step * (i + 0.5), on = name === 'CAR', ink = on ? '#ffffff' : '#a7adb5';
    if (on) { x.fillStyle = '#2a2e34'; x.fillRect(0, step * i, 132, step); x.fillStyle = '#d5001c'; x.fillRect(0, step * i + 8, 4, step - 16); }
    x.strokeStyle = x.fillStyle = ink; x.lineWidth = 2.2; x.lineJoin = 'round'; x.beginPath();
    const p = (...l) => l.forEach(([a, b], k) => (k ? x.lineTo : x.moveTo).call(x, 28 + a, y + b));
    if (i === 0) p([-10, 0], [0, -10], [10, 0], [7, 0], [7, 9], [-7, 9], [-7, 0], [-10, 0]);
    if (i === 1) p([0, -11], [8, 10], [0, 5], [-8, 10], [0, -11]);
    if (i === 2) { p([-3, 7], [-3, -9], [8, -11], [8, 5]); x.moveTo(-1 + 28, y + 7); x.arc(28 - 6, y + 7, 3.5, 0, 7); x.moveTo(39, y + 5); x.arc(28 + 5, y + 5, 3.5, 0, 7); }
    if (i === 3) p([-7, -10], [-2, -10], [0, -4], [-3, -1], [3, 5], [6, 2], [11, 5], [10, 10], [2, 10], [-8, 0], [-7, -10]);
    if (i === 4) { p([-12, 4], [-11, -1], [-5, -3], [0, -8], [6, -7], [12, 0], [12, 4], [-12, 4]); x.moveTo(24, y + 5); x.arc(21, y + 5, 3, 0, 7); x.moveTo(38, y + 5); x.arc(35, y + 5, 3, 0, 7); }
    if (i === 5) { x.arc(28, y, 9, 0, 7); for (let k = 0; k < 3; k++) { const a = k * 2.094; x.moveTo(28, y); x.lineTo(28 + 9 * Math.cos(a), y + 9 * Math.sin(a)); } }
    x.stroke();
    text(x, name, 50, y + 1, 16, ink);
  });
  text(x, 'Drive', 160, 30, 21, '#ffffff', 'left', 600);
  text(x, '10:42', W - 24, 30, 21, '#ffffff', 'right', 600); text(x, '68 °F', W - 100, 30, 18, '#a7adb5', 'right');
  x.fillStyle = '#2a2e34'; x.fillRect(150, 52, W - 168, 1.5);
  // The driving modes.
  const modes = ['Normal', 'Sport', 'Sport Plus', 'Individual', 'Wet'], wide = 162;
  modes.forEach((m, i) => { const on = i === 2; tile(x, 156 + i * (wide + 9), 66, wide, 44, on ? '#d5001c' : '#1b1f24', on ? '#ff4a5a' : '#30353c'); text(x, m, 156 + i * (wide + 9) + wide / 2, 89, 18, '#ffffff', 'center', on ? 700 : 400); });
  // The car from the side: our own model.
  const gx = 346, least = (of, sign) => car.reduce((m, t) => of.reduce((n, i) => Math.min(n, t[i] * sign), m), 1e9), low = [least([0, 2, 4], 1), least([1, 3, 5], 1)], s = 396 / (-least([0, 2, 4], -1) - low[0]);
  const at = (a, b) => [gx + (a - low[0]) * s - 198, 312 - (b - low[1]) * s];
  for (const [a, b, d, e, f, g, light] of car) { x.fillStyle = x.strokeStyle = `rgb(${[1, 1.01, 1.03].map(k => Math.min(255, Math.round(light * 255 * k))).join()})`; x.lineWidth = 0.7; x.beginPath(); x.moveTo(...at(a, b)); x.lineTo(...at(d, e)); x.lineTo(...at(f, g)); x.closePath(); x.fill(); x.stroke(); }
  text(x, '911 Turbo S', gx, 146, 17, '#a7adb5', 'center');
  // What the mode does.
  [['Chassis', 'Sport Plus'], ['Rear wing', 'Performance'], ['Sport exhaust', 'On'], ['PSM', 'Sport'], ['Lift system', 'Off'], ['PDCC', 'On']].forEach(([name, value], i) => {
    const a = 566 + (i % 2) * 222, b = 128 + (i >> 1) * 74;
    tile(x, a, b, 212, 64, '#15181c', '#2b3036');
    text(x, name, a + 14, b + 21, 16, '#a7adb5'); text(x, value, a + 14, b + 44, 18, value === 'Off' ? '#7c838b' : '#ffffff', 'left', 600);
    if (value !== 'Off') { x.fillStyle = '#d5001c'; x.beginPath(); x.arc(a + 192, b + 32, 5, 0, 7); x.fill(); }
  });
  // The plate.
  const [n, y] = sheet(PLATE);
  y.fillStyle = '#e9eae6'; y.fillRect(0, 0, W, PLATE);
  y.strokeStyle = '#111315'; y.lineWidth = 9; y.beginPath(); y.roundRect(9, 9, W - 18, PLATE - 18, 24); y.stroke();
  y.save(); y.translate(W / 2, PLATE / 2 + 8); y.scale(0.86, 1); text(y, 'TURBO S', 0, 0, 178, '#15171a', 'center', 700); y.restore();
  const [all, z] = sheet(592);
  z.fillStyle = '#111'; z.fillRect(0, 0, W, 592); z.drawImage(c, 0, 0); z.drawImage(n, 0, 368);
  const small = new OffscreenCanvas(640, 370), t = small.getContext('2d');
  t.imageSmoothingQuality = 'high'; t.drawImage(all, 0, 0, 640, 370);
  const bytes = async canvas => { const b = new Uint8Array(await (await canvas.convertToBlob({ type: 'image/webp', quality: 0.86 })).arrayBuffer()); let s = ''; for (const v of b) s += String.fromCharCode(v); return btoa(s); };
  return { outside: await bytes(small), cabin: await bytes(c) };
}
export async function drawPictures(page, car) {
  const made = await page.evaluate(draw, { W, SCREEN, PLATE, car });
  return Object.fromEntries(Object.entries(made).map(([name, text]) => [name, Buffer.from(text, 'base64')]));
}
