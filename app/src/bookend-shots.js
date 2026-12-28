// Before a run and after it: the camera goes round the car and the grid, with the track's name; after the finish the last seconds are shown again, slowly, with the result. Loaded with the first run by src/bookends.js.
import { clockOf } from './physics/scrape.js';
import { V26_SKY, V26_TOD } from './physics/weather.js';
import { typeName } from './core/sides.js';
import { SHOT, SHOTS } from './render/gimbal.js';
import { framed, glide, shotsAfter, shotsBefore, swing } from './render/bookend-views.js';
import { createPlayback } from './replay/recording.js';
import { obstacles } from './replay/obstacles.js';
import { createCard } from './ui/bookend-card.js';
import { trackName } from './ui/drive.js';

const EACH = 2.9, GLIDE = 1.5, DARK = 0.28; // seconds: a shot before the run, the way to the player's camera, the picture going dark between two shots
const LAST = 6, SLOW = 0.4, PARTS = 3; // the seconds of the run that are shown again, how fast, and in how many shots
const TOO_FAR = 80; // degrees: a longer way round the car would be a swoop, so the picture goes dark for a moment instead

export const ordinal = n => `${n}${n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'}`;

/** What the card before a run says. name, type: of track and run. */
export function introOf({ sim, run, type, name, place }) {
  const c = sim.state, { sky, tod } = run.weather, laps = c.gm === 'race' || c.gm === 'ta' ? c.laps : 0;
  const ahead = c.bots.filter(b => (b.x - c.x) * Math.cos(c.a) + (b.y - c.y) * Math.sin(c.a) > 0).length;
  return {
    place: place || type, name,
    facts: [
      [place && type, laps && !sim.track.open && !sim.track.endless && `${laps} lap${laps > 1 ? 's' : ''}`, V26_TOD[tod], sky !== 'clear' && V26_SKY[sky]],
      [c.car.name, c.gm === 'race' && c.bots.length && `Starting ${ordinal(ahead + 1)}`],
    ].map(line => line.filter(Boolean).join(' \u00b7 ')),
  };
}

/**
 * m: { sim, run, stage, rivals, sounds, replay, panel, screen, pose(): the car as it is drawn now, camera, go(): the run begins, does(name): a button of the game }.
 */
export function createShots(m, calm) {
  const card = createCard(document.body, name => press(name));
  let now, shots, shot, time, last, gliding, film, end, size;

  const screen = () => ({ width: m.screen.clientWidth, height: m.screen.clientHeight });
  const dims = () => { const { len, h } = m.sim.state.car; return { len: len || 52, h: h || 14 }; };
  const look = (s, share, pose) => above(framed(s, share, pose, dims(), card.free(), screen()));
  /** Never under the ground, on whatever hill. */
  function above(view) {
    const { hills } = m.stage;
    if (hills) view.eye[1] = Math.max(view.eye[1], hills.height(view.eye[0], view.eye[2]) + 5);
    view.plain = true;
    return view;
  }
  const air = () => obstacles(m.sim.track, m.sim.state.props);

  function before() {
    const pose = { ...m.pose() };
    card.before(introOf({ sim: m.sim, run: m.run, type: typeName(m.run), name: trackName(m.run.track, m.sim), place: card.placeOf(m.run.track) }), m.run.track);
    shots = shotsBefore({ pose, others: m.rivals.poses, look, air: air() });
    if (!shots.length) { card.hide(); return; }
    now = 'before';
    shot = time = 0;
    gliding = undefined;
    m.wait();
  }
  /** The end of the shots: the camera goes on to where the player sees the car from. */
  function go(way) {
    now = undefined;
    card.hide();
    gliding = last && { from: last, at: 0 };
    last = undefined;
    m.go(way);
  }

  function after(result, names) {
    const seen = m.replay.last, from = Math.max(0, seen.seconds - LAST);
    now = 'after';
    end = clockOf(m.sim.state);
    m.panel.aside(true); // the table stays behind More
    card.after({ ...result, name: trackName(m.run.track, m.sim) }, names);
    film = seen.seconds > 1.2 && !calm ? { ...seen, from, long: seen.seconds - from, play: createPlayback(seen) } : undefined;
    shot = time = 0;
    size = undefined;
    if (film) shots = shotsAfter({ parts: PARTS, at: (part, share) => { const { pose, others } = at((part + share) / PARTS); return { pose: { ...pose, a: heading((part + share) / PARTS) }, others }; }, look, air: air() });
  }
  const at = share => film.play.show(film.from + share * film.long);
  /** Where the car points, without the quick turns of a slide: the camera would swing about with them. */
  function heading(share) {
    const { frames } = film, i = Math.round((film.from + share * film.long) / film.seconds * (frames.length - 1));
    let sum = 0, n = 0;
    for (let k = Math.max(0, i - 24); k <= Math.min(frames.length - 1, i + 24); k++) { sum += frames[k].a; n++; }
    return sum / n;
  }
  function dark(long) { card.dark(time < DARK * 0.4 && shot > 0 ? 1 : Math.max(0, Math.min(1, (time - long + DARK) / DARK))); }

  function afterFrame(dt) {
    m.sounds.sound.rest(dt);
    if (!film) { // a car that stands, or a player who wants no motion
      const { width, height } = screen(), same = `${width} ${height}`;
      if (calm && size === same) return;
      size = same;
      time += dt;
      if (time > SHOT) { time = 0; shot++; }
      const pose = m.pose();
      if (!calm) dark(SHOT);
      m.stage.draw(m.sim, pose, above(framed(SHOTS[shot % SHOTS.length], calm ? 0.5 : time / SHOT, pose, dims(), card.free(), screen())), dt, m.sounds.sound);
      return;
    }
    const long = film.long / PARTS / SLOW;
    time += dt;
    if (time >= long) { time = 0; shot++; }
    const part = shot % PARTS, share = (part + time / long) / PARTS, { pose, state, clutch, others, lead } = at(share);
    state.soil.t = end - film.long * (1 - share); // thrown earth flies again where it flew
    dark(long);
    const then = Object.create(m.sim, { state: { value: state }, clutch: { value: clutch } });
    if (lead) m.rivals.replay(lead, pose); else m.rivals.show(others, pose);
    m.stage.draw(then, pose, look(shots[part], time / long, { ...pose, a: heading(share) }), dt * SLOW, m.sounds.sound);
  }

  function press(name) {
    if (!now) return;
    if (now === 'before') { if (name === 'tune') last = undefined; go(name); return; }
    if (name === 'more') { now = undefined; card.hide(); m.panel.aside(false); m.panel.focus('retry'); return; }
    m.does(name);
  }

  return {
    get now() { return now; }, box: card.box, before, after, press,
    get film() { return { shots, shot, time, film, gliding }; }, // for the checks
    /** For the checks too: another moment. */
    to(n, share) { shot = n; time = share * (now === 'before' ? EACH : film ? film.long / PARTS / SLOW : SHOT); },
    /** Once per picture of the screen while `now` says something. */
    frame(dt) {
      if (now === 'after') { afterFrame(dt); return; }
      time += dt;
      if (time >= EACH) { if (shot === shots.length - 1) { go('start'); return; } time = 0; shot++; }
      if (shot < shots.length - 1 || time < DARK) dark(EACH); else card.dark(0);
      const { shot: s, pose } = shots[shot];
      last = look(s, time / EACH, pose);
      m.stage.draw(m.sim, m.pose(), last, dt, m.sounds.sound);
    },
    /** The player's camera in the first moments of a run. */
    view(to, pose, dt) {
      if (!gliding) return undefined;
      const { from } = gliding;
      gliding.dark ??= !!(to.inside || to.up || swing(from, to, pose) > TOO_FAR);
      gliding.at += dt / (gliding.dark ? DARK * 1.6 : GLIDE);
      if (gliding.at >= 1) { gliding = undefined; card.dark(0); return undefined; }
      if (gliding.dark) { card.dark(1 - gliding.at); return undefined; }
      card.dark(0);
      return above({ ...glide(from, to, gliding.at, pose), ride: to.ride, roll: to.roll });
    },
    /** Another run, or the menu. */
    close() { now = film = gliding = last = undefined; card.hide(); card.dark(0); },
  };
}
