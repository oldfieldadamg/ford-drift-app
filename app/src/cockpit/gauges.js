// Working gauges behind the wheel, drawn into one small picture. A car in gauge-faces.js gets a screen that looks like the real one;
// any other gets two round dials: a rev counter with the gear and a speedometer with the speed. Where they go is in gauge-places.js.
import { BufferAttribute, BufferGeometry, CanvasTexture, DoubleSide, Mesh, MeshBasicMaterial, SRGBColorSpace } from 'three';
import { clamp } from '../physics/util.js';
import { finer, LIVELY, lively } from '../render/finer.js';
import { HIGH, WIDE } from './gauge-places.js';

const SIZE = 256, MID = SIZE / 2, FROM = -2.36, TO = 2.36, FASTEST = 220; // angles from straight up, clockwise, as on the plain cockpit's dials
const WHITE = '#f2f3f5', HOT = '#ff3b2a', NEEDLE = '#ff5a1c';
/** Pictures a second at most: sending one to the graphics card costs more than drawing it. */
const RATE = 24;

/** What the gauges show, rounded to what can be seen: { rpm: a share of max, max, red, mph, gear, late }. late: at the redline, time to shift. top: the highest thousand on the car's own rev counter, if it is known. */
export function reading({ rpm, red }, mph, gear, top = 0) {
  const max = red <= top * 1000 ? top : Math.ceil(red / 1000) + 1; // another engine may need a longer scale
  return { rpm: Math.round(clamp(rpm / 1000 / max, 0, 1) * 400) / 400, max, red, mph: Math.max(0, Math.round(mph)), gear, late: rpm >= red * 0.96 };
}
export const angleOf = share => FROM + (TO - FROM) * clamp(share, 0, 1);

/** Two discs in one geometry, facing the driver. places: { rpm, mph }, each [x, y, z, radius]; lean: radians the faces are tilted up. */
export function discs({ rpm, mph, lean = 0 }, edges = 32) {
  const at = [], uv = [], index = [], s = Math.sin(lean), c = Math.cos(lean);
  [rpm, mph].forEach(([x, y, z, r], side) => {
    const first = at.length / 3, point = (up, right) => { at.push(x + up * r * s, y + up * r * c, z + right * r); uv.push((side + 0.5 + right * 0.5) / 2, 0.5 + up * 0.5); };
    point(0, 0);
    for (let i = 0; i <= edges; i++) { const a = i / edges * Math.PI * 2; point(Math.cos(a), Math.sin(a)); if (i) index.push(first, first + i + 1, first + i); }
  });
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(Float32Array.from(at), 3));
  g.setAttribute('uv', new BufferAttribute(Float32Array.from(uv), 2));
  g.setIndex(index);
  return g;
}

/** A flat screen that faces the driver. at: its middle, w and h: its size, lean: radians it is tilted up, turn: radians it is turned to the right. */
export function screen({ at: [x, y, z], w, h, lean = 0, turn = 0 }) {
  const g = new BufferGeometry(), s = Math.sin(lean), c = Math.cos(lean), points = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  g.setAttribute('position', new BufferAttribute(Float32Array.from(points.flatMap(([u, v]) => { const f = v * h / 2 * s, r = u * w / 2; return [x + f * Math.cos(turn) - r * Math.sin(turn), y + v * h / 2 * c, z + r * Math.cos(turn) + f * Math.sin(turn)]; })), 3));
  g.setAttribute('uv', new BufferAttribute(Float32Array.from([0, 0, 1, 0, 1, 1, 0, 1]), 2));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  return g;
}

const spot = (share, r) => { const a = angleOf(share); return [MID + Math.sin(a) * r, MID - Math.cos(a) * r]; };

/** The parts that do not move. steps: small marks; every: a number at each of these; hot: the share where the red begins. */
function face(ctx, left, { steps, every, name, hot = 2 }) {
  ctx.save();
  ctx.translate(left, 0);
  ctx.fillStyle = '#08090b';
  ctx.fillRect(0, 0, SIZE, SIZE);
  ctx.lineCap = 'butt';
  ctx.strokeStyle = '#3a3d44';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(MID, MID, MID - 4, 0, 7); ctx.stroke();
  if (hot < 1) {
    ctx.strokeStyle = HOT; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(MID, MID, 113, angleOf(hot) - Math.PI / 2, TO - Math.PI / 2); ctx.stroke();
  }
  ctx.font = '700 25px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let i = 0; i <= steps; i++) {
    const share = i / steps, big = every.at(i) !== undefined;
    ctx.strokeStyle = ctx.fillStyle = share >= hot ? HOT : WHITE;
    ctx.lineWidth = big ? 6 : 3;
    ctx.beginPath(); ctx.moveTo(...spot(share, 117)); ctx.lineTo(...spot(share, big ? 97 : 106)); ctx.stroke();
    if (every.at(i)) ctx.fillText(every.at(i), ...spot(share, 78));
  }
  ctx.font = '600 17px system-ui, sans-serif'; ctx.fillStyle = '#9aa0aa';
  ctx.fillText(name, MID, 207);
  ctx.restore();
}

function needle(ctx, left, share) {
  ctx.save();
  ctx.translate(left + MID, MID);
  ctx.rotate(angleOf(share));
  ctx.fillStyle = NEEDLE;
  ctx.beginPath(); ctx.moveTo(-4.5, -36); ctx.lineTo(-2, -110); ctx.lineTo(2, -110); ctx.lineTo(4.5, -36); ctx.fill();
  ctx.restore();
}

function middle(ctx, left, words, size, colour) {
  ctx.fillStyle = '#14161a';
  ctx.beginPath(); ctx.arc(left + MID, MID, 40, 0, 7); ctx.fill();
  ctx.fillStyle = colour; ctx.font = `800 ${size}px system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(words, left + MID, MID + 2);
}

/** The two round dials, as a face like those in gauge-faces.js. */
const ROUND = {
  back(ctx, now) {
    face(ctx, 0, { steps: now.max * 2, every: { at: i => (i % 2 ? undefined : String(i / 2)) }, name: 'RPM x1000', hot: now.red / 1000 / now.max });
    face(ctx, SIZE, { steps: FASTEST / 10, every: { at: i => (i % 2 ? undefined : i % 4 ? '' : String(i * 10)) }, name: 'MPH' });
  },
  front(ctx, now) {
    needle(ctx, 0, now.rpm);
    needle(ctx, SIZE, now.mph / FASTEST);
    middle(ctx, 0, now.gear, 58, now.late ? HOT : '#ffb02e');
    middle(ctx, SIZE, String(Math.min(999, now.mph)), 38, WHITE);
  },
};

/** canvas: () => a new canvas element. One for the whole game: put mesh into the car and take it out again; geometry comes from discs() or screen(). most: points across that a picture may have: it goes to the graphics card up to 30 times a second. */
export function createGauges(canvas = () => document.createElement('canvas'), most = Infinity) {
  const picture = canvas(), still = canvas(), ctx = picture.getContext('2d'), under = still.getContext('2d');
  const maps = [0, 1].map(() => Object.assign(new CanvasTexture(picture), { colorSpace: SRGBColorSpace, anisotropy: 4 })), changed = { value: 0 }, was = { value: maps[0] }; // the second one only for the gathered picture, which has to know what is new: finer.js
  const mesh = new Mesh(new BufferGeometry(), lively(finer(new MeshBasicMaterial({ map: maps[0], side: DoubleSide })), changed, was));
  mesh.frustumCulled = false;
  let look, drawn, shown, wait = 0, fine = 1, sent = 0;
  const clean = (c, draw, now) => { c.save(); if (fine !== 1) c.scale(fine, fine); draw(c, now); c.restore(); }, points = (w, h) => { fine = Math.min(1, most / w); return { width: Math.round(w * fine), height: Math.round(h * fine) }; };
  return {
    mesh,
    /** next: a face from gauge-faces.js, or nothing for the round dials. size: of its canvas. */
    face(next = ROUND) {
      if (look === next) return;
      look = next;
      for (const c of [picture, still]) Object.assign(c, look === ROUND ? points(SIZE * 2, SIZE) : points(look.size?.[0] || WIDE, look.size?.[1] || HIGH));
      for (const m of maps) m.dispose(); // the size of a picture on the graphics card cannot change
      drawn = shown = undefined;
    },
    /** now: from reading(). Draws only what changed, and not more often than can be seen. Returns whether it did. */
    show(now, dt) {
      if (!look) this.face();
      wait -= dt;
      changed.value = 0;
      const key = `${now.rpm}|${now.mph}|${now.gear}|${now.late}|${now.red}`;
      if (key === shown || (wait > 0 && shown && dt > 0)) return false;
      wait = 1 / RATE;
      shown = key;
      if (drawn !== now.red) { drawn = now.red; clean(under, look.back, now); }
      ctx.drawImage(still, 0, 0);
      clean(ctx, look.front, now);
      const next = LIVELY.on ? maps[mesh.material.map === maps[0] ? 1 : 0] : mesh.material.map;
      was.value = mesh.material.map; mesh.material.map = next; next.needsUpdate = true; sent += picture.width * picture.height * 4 / 1048576;
      changed.value = LIVELY.on ? 1 : 0;
      return true;
    },
    get shown() { return shown; }, // for the checks
    get sent() { return sent; }, // MB of pictures that went to the graphics card, for the note of report/black-box.js
  };
}
