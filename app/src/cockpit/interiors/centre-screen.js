// The big screen in the middle of the dash: one still picture, drawn once. No logos and no real maps.
import { BufferAttribute, BufferGeometry, CanvasTexture, Mesh, MeshBasicMaterial, SRGBColorSpace } from 'three';

const W = 768, H = 432;
const text = (c, words, x, y, size, colour, align = 'left', weight = 600) => { c.font = `${weight} ${size}px system-ui, sans-serif`; c.fillStyle = colour; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(words, x, y); };
const card = (c, x, y, w, h, colour) => { c.fillStyle = colour; c.beginPath(); c.moveTo(x + 14, y); c.arcTo(x + w, y, x + w, y + h, 14); c.arcTo(x + w, y + h, x, y + h, 14); c.arcTo(x, y + h, x, y, 14); c.arcTo(x, y, x + w, y, 14); c.fill(); };
const way = (c, points, wide, colour) => { c.strokeStyle = colour; c.lineWidth = wide; c.lineCap = c.lineJoin = 'round'; c.beginPath(); points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };

const SCREENS = {
  /** A map on the left, the radio and the off-road page on the right. */
  f150_raptor_r(c) {
    c.fillStyle = '#0b0d11'; c.fillRect(0, 0, W, H);
    text(c, '10:10', 24, 24, 22, '#e8eaee'); text(c, '72\u00b0F', W - 24, 24, 22, '#e8eaee', 'right');
    card(c, 14, 48, 452, 316, '#1a2320');
    c.save(); c.beginPath(); c.rect(18, 52, 444, 308); c.clip();
    way(c, [[10, 300], [120, 270], [200, 300], [330, 250], [480, 270]], 40, '#22313c');
    for (const [a, b] of [[[10, 120], [470, 90]], [[90, 40], [130, 370]], [[300, 40], [280, 370]], [[10, 210], [470, 190]]]) way(c, [a, b], 7, '#33403c');
    way(c, [[110, 370], [128, 240], [180, 200], [285, 196], [294, 110], [390, 92], [470, 60]], 11, '#ff7a2e');
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(180, 182); c.lineTo(196, 216); c.lineTo(180, 207); c.lineTo(164, 216); c.fill();
    c.restore();
    card(c, 480, 48, 274, 150, '#1b1e25');
    card(c, 496, 64, 74, 74, '#d9480f'); text(c, '\u266b', 533, 101, 40, '#fff', 'center');
    text(c, 'DRIFT FM', 586, 84, 24, '#fff'); text(c, 'Now playing', 586, 114, 17, '#9aa3b0');
    way(c, [[500, 168], [734, 168]], 5, '#3a404b'); way(c, [[500, 168], [610, 168]], 5, '#ff7a2e');
    card(c, 480, 212, 274, 152, '#1b1e25');
    text(c, 'OFF-ROAD', 496, 236, 18, '#ff7a2e');
    for (const [i, name] of [[0, 'ROLL'], [1, 'PITCH']]) {
      const x = 550 + i * 134;
      c.strokeStyle = '#4b5361'; c.lineWidth = 4; c.beginPath(); c.arc(x, 296, 40, 0, 7); c.stroke();
      way(c, [[x - 30, 296], [x + 30, 296]], 5, '#e8eaee'); way(c, [[x, 296], [x, 282]], 5, '#ff7a2e');
      text(c, name, x, 350, 15, '#9aa3b0', 'center');
    }
    c.fillStyle = '#14171c'; c.fillRect(0, 376, W, 56);
    ['Audio', 'Phone', 'Map', 'Apps', 'Truck'].forEach((n, i) => text(c, n, 78 + i * 153, 404, 20, i === 2 ? '#ff7a2e' : '#aab2bf', 'center'));
  },
  /** The radio on the left, a track page in the middle, a small map on the right; the climate along the bottom. */
  mustang(c) {
    c.fillStyle = '#090b10'; c.fillRect(0, 0, W, H);
    text(c, '10:10', 24, 24, 22, '#e8eaee'); text(c, '68\u00b0F', W - 24, 24, 22, '#e8eaee', 'right');
    card(c, 14, 48, 226, 310, '#171a24');
    card(c, 46, 68, 162, 162, '#2447a8'); text(c, '\u266b', 127, 150, 84, '#fff', 'center');
    text(c, 'DRIFT FM', 127, 258, 24, '#fff', 'center'); text(c, 'Now playing', 127, 288, 17, '#9aa3b0', 'center');
    way(c, [[40, 326], [214, 326]], 5, '#3a404b'); way(c, [[40, 326], [120, 326]], 5, '#5b8cff');
    card(c, 254, 48, 280, 310, '#171a24');
    text(c, 'TRACK', 394, 74, 20, '#5b8cff', 'center');
    for (const [i, name] of ['Oil temp', 'Coolant', 'Oil pressure'].entries()) {
      const y = 120 + i * 82;
      text(c, name, 276, y, 18, '#aab2bf'); text(c, ['212\u00b0', '196\u00b0', '62 psi'][i], 512, y, 22, '#fff', 'right');
      way(c, [[280, y + 28], [508, y + 28]], 9, '#2b303c'); way(c, [[280, y + 28], [280 + 228 * [0.55, 0.5, 0.62][i], y + 28]], 9, '#5b8cff');
    }
    card(c, 548, 48, 206, 310, '#16201f');
    c.save(); c.beginPath(); c.rect(552, 52, 198, 302); c.clip();
    for (const [a, b] of [[[540, 130], [760, 100]], [[600, 40], [620, 370]], [[540, 280], [760, 250]], [[700, 40], [690, 370]]]) way(c, [a, b], 7, '#33403c');
    way(c, [[618, 370], [612, 272], [694, 260], [698, 114], [760, 104]], 11, '#5b8cff');
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(613, 268); c.lineTo(629, 302); c.lineTo(613, 293); c.lineTo(597, 302); c.fill();
    c.restore();
    c.fillStyle = '#12151b'; c.fillRect(0, 372, W, 60);
    ['68\u00b0', 'A/C', 'Fan 2', 'Auto', '68\u00b0'].forEach((n, i) => text(c, n, 78 + i * 153, 402, i % 4 ? 20 : 26, i % 4 ? '#aab2bf' : '#fff', 'center'));
  },
};

/** centre: { frame: from kit.js, w, h }. canvas: () => a canvas element. */
export function centreScreen(id, { frame, w, h }, canvas = () => document.createElement('canvas')) {
  const paper = canvas(), g = new BufferGeometry();
  Object.assign(paper, { width: W, height: H });
  SCREENS[id](paper.getContext('2d'));
  g.setAttribute('position', new BufferAttribute(Float32Array.from([[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([a, b]) => frame.at(a * w / 2, b * h / 2, 0.01))), 3));
  g.setAttribute('uv', new BufferAttribute(Float32Array.from([0, 0, 1, 0, 1, 1, 0, 1]), 2));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  const map = Object.assign(new CanvasTexture(paper), { colorSpace: SRGBColorSpace, anisotropy: 4 }), mesh = new Mesh(g, new MeshBasicMaterial({ map, color: 0xd8d8d8 }));
  mesh.frustumCulled = false;
  mesh.userData.dispose = () => { map.dispose(); mesh.material.dispose(); };
  return mesh;
}
