// The picture on the Shelby GT500's model: carbon fibre, the mesh of the grille and the screen in the middle of the dash. Drawn here, nothing copied.
const SIZE = 512;
/** Where each is in the picture: x, y, width, height as shares of it, and for a pattern the metres until it begins again. */
export const PLACES = { carbon: [0, 0, 0.5, 0.5, 0.128], mesh: [0.5, 0, 0.5, 0.5, 0.06], screen: [0, 0.5, 1, 0.5] };

/** page: of a browser. Returns the bytes of a .webp file. */
export async function drawPicture(page) {
  const data = await page.evaluate(SIZE => {
    const canvas = Object.assign(document.createElement('canvas'), { width: SIZE, height: SIZE }), c = canvas.getContext('2d'), half = SIZE / 2;
    // twill: each thread goes over two and under two, one further in each row
    const threads = 32, w = half / threads;
    for (let y = 0; y < threads; y++) for (let x = 0; x < threads; x++) {
      const over = (x + y) % 4 < 2, g = over ? c.createLinearGradient(x * w, 0, (x + 1) * w, 0) : c.createLinearGradient(0, y * w, 0, (y + 1) * w), [a, b] = over ? ['#1a1b1e', '#3b3d42'] : ['#0c0d0f', '#1e2023'];
      g.addColorStop(0, a); g.addColorStop(0.5, b); g.addColorStop(1, a);
      c.fillStyle = g;
      c.fillRect(x * w, y * w, w, w);
    }
    // the grille: flat six-sided holes, 3 cm wide and 1.5 high, with bars that catch some light at the top
    c.save(); c.beginPath(); c.rect(half, 0, half, half); c.clip();
    c.fillStyle = '#34363a'; c.fillRect(half, 0, half, half);
    const hole = (x, y, colour) => { c.fillStyle = colour; c.beginPath(); for (const [u, v] of [[-52, 0], [-26, -24], [26, -24], [52, 0], [26, 24], [-26, 24]]) c.lineTo(half + x + u, y + v); c.fill(); };
    for (let x = 0; x <= half; x += 64) for (let y = 0; y <= half; y += 32) if ((x / 64 + y / 32) % 2 === 0) hole(x, y, '#050506');
    c.restore();
    c.translate(0, half);
    const text = (s, x, y, size, colour, align = 'left', weight = 500) => { c.font = `${weight} ${size}px system-ui, sans-serif`; c.fillStyle = colour; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y); };
    const box = (x, y, w, h, colour) => { c.fillStyle = colour; c.beginPath(); c.roundRect(x, y, w, h, 6); c.fill(); };
    const sky = c.createLinearGradient(0, 0, 0, half);
    sky.addColorStop(0, '#13243c'); sky.addColorStop(1, '#070d17');
    c.fillStyle = sky; c.fillRect(0, 0, SIZE, half);
    text('72°', 18, 20, 20, '#e8eef7'); text('10:09', half, 20, 20, '#e8eef7', 'center'); text('72°', SIZE - 18, 20, 20, '#e8eef7', 'right');
    box(12, 42, 300, 158, '#0d1a2c'); // a map
    c.save(); c.beginPath(); c.rect(12, 42, 300, 158); c.clip();
    c.strokeStyle = '#2c4668'; c.lineWidth = 5;
    for (const [a, b, d, e] of [[0, 90, 320, 60], [0, 170, 320, 150], [70, 30, 110, 210], [240, 30, 210, 210]]) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); }
    c.strokeStyle = '#4da3ff'; c.lineWidth = 8; c.beginPath(); c.moveTo(150, 210); c.lineTo(160, 160); c.lineTo(222, 152); c.lineTo(240, 40); c.stroke();
    c.restore();
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(154, 176); c.lineTo(142, 200); c.lineTo(154, 193); c.lineTo(166, 200); c.fill();
    box(322, 42, 178, 74, '#16283f'); text('Drift FM', 336, 66, 21, '#ffffff', 'left', 600); text('On air', 336, 94, 16, '#8fa9c9');
    box(322, 126, 178, 74, '#16283f'); text('Phone', 336, 150, 21, '#ffffff', 'left', 600); text('Not connected', 336, 178, 16, '#8fa9c9');
    ['Audio', 'Climate', 'Phone', 'Nav', 'Apps', 'Settings'].forEach((s, i) => text(s, 43 + i * 85, 230, 17, i === 3 ? '#4da3ff' : '#b9c8dc', 'center'));
    return canvas.toDataURL('image/webp', 0.88).split(',')[1];
  }, SIZE);
  return Buffer.from(data, 'base64');
}
