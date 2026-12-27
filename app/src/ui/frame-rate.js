// The frame rate on screen, for finding out where the game bogs down. Settings, Developer; or ?fps in the page address, which adds what is drawn.
import { freeSpot, takenPlaces } from './free-spot.js';

const PART = 0.5, KEEPS = 20, AWAY = 2; // seconds in one part; parts that count for the slowest picture (10 seconds); a longer gap was a tab in the background
/** Counts pictures. frame(seconds since the last one) says { fps, low } twice a second: the last second's average, and how fast the slowest single picture of the last 10 seconds was. */
export function createFrameMeter() {
  let parts = [], now = { time: 0, frames: 0, longest: 0 };
  return {
    frame(seconds) {
      if (!(seconds > 0) || seconds > AWAY) return undefined;
      now.time += seconds; now.frames++; now.longest = Math.max(now.longest, seconds);
      if (now.time < PART) return undefined;
      parts = [now, ...parts].slice(0, KEEPS);
      now = { time: 0, frames: 0, longest: 0 };
      const [a, b = a] = parts;
      return { fps: Math.round((a.frames + b.frames) / (a.time + b.time)), low: Math.round(1 / Math.max(...parts.map(p => p.longest))) };
    },
  };
}

/** box: #fps. on(): the setting. always: ?fps. */
export function createFrameRate(box, on, always) {
  const meter = createFrameMeter();
  let spot, turns = 0;
  /** Off the notch, the readouts and the controls, as near to the top middle as there is room. */
  function place() {
    const area = document.getElementById('hud').getBoundingClientRect(), size = { width: box.offsetWidth, height: box.offsetHeight }, near = { x: (area.left + area.right - size.width) / 2, y: area.top };
    spot = freeSpot(size, area, takenPlaces(document, box), near, spot);
    const { x, y } = spot || near;
    box.style.left = `${x}px`; box.style.top = `${y}px`;
  }
  return {
    /** Only in a run: menus, the replay and the Track Builder draw at their own pace. */
    show(driving) { box.hidden = !(driving && (always || on())); },
    /** After every picture. sharp: of sharpness.js. info: of the renderer; its share: how many of the pixels are drawn, when rebuild.js puts the picture together. steady: false while a run is still loading its last things. */
    frame(seconds, sharp, info, steady) {
      const m = box.hidden || !steady ? undefined : meter.frame(seconds);
      if (!m) return;
      const three = v => String(v).padStart(3), phone = document.body.classList.contains('touchui'); // two short lines fit between a phone's controls
      box.textContent = `${three(m.fps)} FPS  LOW ${three(m.low)}${phone ? '\n' : '  '}${info.share ? `PIXELS ${three(Math.round(info.share * 100))}` : `SHARP ${three(Math.round(sharp.ratio / sharp.most * 100))}`}%${always ? `${phone ? '\n' : '  '}${info.draws} draws  ${Math.round(info.triangles / 1000)}k tri` : ''}`;
      if (turns++ % 2 === 0) place(); // once a second: controls can move, and looking costs time itself
    },
  };
}
