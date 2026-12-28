// The car's own small picture from outside: number plate, lit panel between the headlamps, clear and amber glass of the tail lamps. Drawn by us after photos of real cars (docs/silvia-s13.md).
const W = 1024, H = 640;
const AT = { front: [0, 0, 1024, 152], tail: [0, 158, 1024, 124], plate: [0, 290, 660, 330], white: [800, 400, 160, 160] };
/** Where each lies in the picture, as shares of it. */
export const OUTSIDE = Object.fromEntries(Object.entries(AT).map(([k, [x, y, w, h]]) => [k, [x / W, y / H, w / W, h / H]]));

async function draw({ W, H, AT }) {
  const c = new OffscreenCanvas(W, H), x = c.getContext('2d'), SANS = '"Helvetica Neue", Arial, "Liberation Sans", sans-serif';
  const within = (name, f) => { const [a, b, w, h] = AT[name]; x.save(); x.beginPath(); x.rect(a, b, w, h); x.clip(); x.translate(a, b); f(w, h); x.restore(); };
  const fade = (x0, y0, x1, y1, stops) => { const f = x.createLinearGradient(x0, y0, x1, y1); stops.forEach(([t, ink]) => f.addColorStop(t, ink)); return f; };
  x.fillStyle = '#101112'; x.fillRect(0, 0, W, H);
  // Smoked plastic full of small lenses, the name in brushed metal.
  within('front', (w, h) => {
    x.fillStyle = fade(0, 0, 0, h, [[0, '#4d5152'], [0.2, '#6f7472'], [0.75, '#5d6260'], [1, '#3a3e3e']]); x.fillRect(0, 0, w, h);
    for (let i = 0; i < w; i += 6) { x.fillStyle = 'rgba(12,14,14,.55)'; x.fillRect(i, 0, 1.6, h); x.fillStyle = 'rgba(215,222,216,.26)'; x.fillRect(i + 2.4, 0, 1.4, h); }
    for (let i = 0; i < h; i += 6) { x.fillStyle = 'rgba(12,14,14,.34)'; x.fillRect(0, i, w, 1.4); }
    // Letters with cut corners, as wide as in the photos: S I L V I A.
    x.save(); x.translate(w / 2 - 172, h / 2 - 25); x.transform(1, 0, -0.12, 1, 6, 0);
    const letter = (list, at) => { x.beginPath(); for (const l of list) { l.forEach(([a, b], i) => (i ? x.lineTo(at + a, b) : x.moveTo(at + a, b))); x.closePath(); } x.fill('evenodd'); };
    const S = [[[14, 0], [76, 0], [70, 13], [26, 13], [23, 19], [72, 19], [60, 50], [-6, 50], [0, 37], [46, 37], [49, 31], [0, 31]]], I = [[[0, 0], [16, 0], [16, 50], [0, 50]]], L = [[[0, 0], [16, 0], [16, 37], [56, 37], [50, 50], [0, 50]]], V = [[[0, 0], [17, 0], [36, 33], [55, 0], [72, 0], [44, 50], [28, 50]]], A = [[[28, 0], [48, 0], [78, 50], [60, 50], [52, 37], [18, 37], [25, 26], [45, 26], [38, 13], [15, 50], [-3, 50]]];
    for (const [ink, dx, dy] of [['rgba(6,8,8,.8)', 3, 4], [fade(0, 0, 0, 50, [[0, '#eef0ec'], [0.5, '#b6bbb7'], [1, '#dfe2de']]), 0, 0]]) { x.save(); x.translate(dx, dy); x.fillStyle = ink; [[S, 0], [I, 86], [L, 112], [V, 158], [I, 236], [A, 262]].forEach(([l, a]) => letter(l, a)); x.restore(); }
    x.restore();
    x.strokeStyle = '#15181a'; x.lineWidth = 5; x.strokeRect(1, 1, w - 2, h - 2);
  });
  within('white', (w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); }); // the lacquer of the lower half is its own colour times the picture
  // From the middle of the car to its side: clear, then amber.
  within('tail', (w, h) => {
    const at = w * 0.345;
    x.fillStyle = fade(0, 0, 0, h, [[0, '#b9bcba'], [0.4, '#dcdedb'], [1, '#a4a8a6']]); x.fillRect(0, 0, at, h);
    x.fillStyle = fade(0, 0, 0, h, [[0, '#d9780d'], [0.45, '#f08f16'], [1, '#c96a08']]); x.fillRect(at, 0, w, h);
    for (let i = 0; i < h; i += 5) { x.fillStyle = 'rgba(40,20,4,.2)'; x.fillRect(0, i, w, 1.6); x.fillStyle = 'rgba(255,246,220,.16)'; x.fillRect(0, i + 2.2, w, 1.2); }
    for (let i = 0; i < w; i += 9) { x.fillStyle = 'rgba(40,24,8,.12)'; x.fillRect(i, 0, 2, h); }
    x.fillStyle = 'rgba(60,64,64,.4)'; x.fillRect(at * 0.3, h * 0.24, at * 0.42, h * 0.62); x.fillStyle = 'rgba(255,214,120,.3)'; x.fillRect(w * 0.52, 0, w * 0.1, h);
    x.fillStyle = '#17181a'; x.fillRect(at - 4, 0, 8, h); x.fillRect(0, h - 5, w, 5);
  });
  // A plate of the Japanese size, without a real number.
  within('plate', (w, h) => {
    x.fillStyle = '#eceeea'; x.fillRect(0, 0, w, h); x.fillStyle = '#14532c'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = `700 62px ${SANS}`; x.fillText('FAN MADE', w / 2, 62);
    x.save(); x.translate(w / 2, 205); x.scale(0.8, 1); x.font = `700 210px ${SANS}`; x.fillText('S13-92', 0, 6); x.restore();
    x.strokeStyle = '#c9ccc8'; x.lineWidth = 7; x.beginPath(); x.roundRect(6, 6, w - 12, h - 12, 24); x.stroke();
    for (const a of [90, w - 90]) { x.fillStyle = '#7b7f80'; x.beginPath(); x.arc(a, 44, 10, 0, 7); x.fill(); }
  });
  const blob = await c.convertToBlob({ type: 'image/webp', quality: 0.9 });
  return Array.from(new Uint8Array(await blob.arrayBuffer()));
}
export const drawOutside = async page => Buffer.from(await page.evaluate(draw, { W, H, AT }));
