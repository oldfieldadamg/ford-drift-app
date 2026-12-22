// The pictures on flags, billboards, roadside signs and the banner over the start.
import { CanvasTexture, LinearMipmapLinearFilter, SRGBColorSpace } from 'three';
import billboard from '../../data/images/dark-horse.jpg?url';
import flag from '../../data/images/ford-racing.jpg?url';
import roadside from '../../data/images/go-like-hell.jpg?url';

async function picture(url) {
  const im = new Image();
  im.src = url;
  await im.decode();
  return im;
}
function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}
function texture(source) {
  const t = new CanvasTexture(source);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  t.minFilter = LinearMipmapLinearFilter;
  return t;
}
function banner(logo) {
  const [c, g] = canvas(1024, 256), shade = g.createLinearGradient(0, 0, 1024, 0), w = logo.width / logo.height * 256;
  g.fillStyle = '#0131fd'; g.fillRect(0, 0, 1024, 256);
  shade.addColorStop(0, 'rgba(0,10,80,0)'); shade.addColorStop(1, 'rgba(0,10,80,.55)');
  g.fillStyle = shade; g.fillRect(0, 0, 1024, 256);
  g.drawImage(logo, 10, 0, w, 256);
  g.textBaseline = 'middle';
  g.fillStyle = '#fff'; g.font = 'italic 900 74px "Segoe UI",Arial,sans-serif'; g.fillText('DRIFT APP', w + 40, 92);
  g.fillStyle = '#bcd7ff'; g.font = '700 34px "Segoe UI",Arial,sans-serif'; g.fillText('MUSTANG DARK HORSE SC', w + 44, 172);
  return c;
}
/** The lettering inside a wider blue margin, its edges feathered so no seam shows. */
function framed(im) {
  const [c, g] = canvas(1024, Math.round(1024 * im.height / im.width)), W = c.width, H = c.height, w = W * 0.72, h = H * 0.72, x = (W - w) / 2, y = (H - h) / 2, F = 48;
  g.fillStyle = 'rgb(26,64,243)'; g.fillRect(0, 0, W, H);
  g.drawImage(im, x, y, w, h);
  for (const [x0, y0, x1, y1, ...area] of [[x, 0, x + F, 0, x, y, F, h], [x + w, 0, x + w - F, 0, x + w - F, y, F, h], [0, y, 0, y + F, x, y, w, F], [0, y + h, 0, y + h - 10, x, y + h - 10, w, 10]]) {
    const fade = g.createLinearGradient(x0, y0, x1, y1);
    fade.addColorStop(0, 'rgba(26,64,243,1)'); fade.addColorStop(1, 'rgba(26,64,243,0)');
    g.fillStyle = fade; g.fillRect(...area);
  }
  g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 10; g.strokeRect(22, 22, W - 44, H - 44);
  return c;
}

/** Keys are the texture names used by world/build. */
export async function loadSigns() {
  const [fr, dh, glh] = await Promise.all([flag, billboard, roadside].map(picture));
  return { fr: texture(fr), dh: texture(dh), glh: texture(framed(glh)), arch: texture(banner(fr)) };
}
