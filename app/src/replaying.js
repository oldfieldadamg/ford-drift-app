// The drone replay after a Drift run: main.js tells it what happens, and it shows the run again from the air. What works out the drone's way is only downloaded when a run is worth a replay.
import { createRecording, createPlayback } from './replay/recording.js';
import { ask } from './ui/ask.js';
import { el } from './ui/dom.js';

const LEAST = 4; // seconds of driving that are worth a film
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

let coming;
const load = () => coming ||= Promise.all([import('./replay/flight.js'), import('./replay/obstacles.js')]).then(([flight, { obstacles }]) => ({ ...flight, obstacles }), e => { coming = undefined; throw e; });

/** stage, rivals, sound: what draws and sounds. panel: the results, which come back afterwards. calm: the player wants less motion, so the picture does not lean. */
export function createReplay({ page = document, stage, rivals, sound, panel, calm = false }) {
  const recording = createRecording();
  let sim, film, playback, flight, drone, time = 0, playing = false, shown;
  const bar = el('input', { type: 'range', min: 0, step: 0.1, 'aria-label': 'Moment of the replay' }), clockText = el('span'), play = el('button', { onclick: () => run(!playing) }), exit = el('button', { onclick: () => close() }, 'EXIT');
  const box = el('div', {}, el('strong', {}, 'DRONE REPLAY'), el('div.bar', {}, play, bar, clockText, exit));
  box.id = 'replay';
  box.hidden = true;
  page.body.append(box);
  bar.oninput = () => { time = +bar.value; shown = undefined; };

  function run(on) {
    if (on && time >= film.seconds) time = 0;
    playing = on;
    play.textContent = on ? 'PAUSE' : 'PLAY';
  }
  function close() {
    if (!film) return;
    film = playback = flight = undefined;
    box.hidden = true;
    page.body.classList.remove('replaying');
    sound.rest(0);
    panel.aside(false);
    panel.focus('replay');
  }
  return {
    get open() { return !!film; }, box, close,
    get time() { return time; }, set time(t) { time = t; shown = undefined; }, get film() { return film; }, get flight() { return flight; }, // for the checks
    /** A new run. */
    begin() { recording.clear(); },
    mark: (kind, d) => recording.mark(kind, d),
    /** After every step of a run. pose: the car as it is drawn. */
    step(now, pose) { recording.add(pose, now.state, now.clutch, rivals.lead); },
    /** Asked when the results are shown. */
    get ready() { const ready = recording.seconds >= LEAST; if (ready) load().catch(() => {}); return ready; },
    async show(now) {
      if (!this.ready) return;
      try { drone = await load(); } catch (e) { console.info(e); ask({ title: 'The replay could not be loaded', detail: 'Check your connection and press REPLAY again.', cancel: '' }); return; }
      if (film || !panel.open || !this.ready) return; // the player went on in the meantime
      sim = now;
      const seen = recording.film, { len } = sim.state.car;
      flight = drone.planFlight(seen.frames, { len, ...drone.obstacles(sim.track, sim.state.props) });
      film = seen; // only now: an error above must not leave a replay open that has nothing to show
      playback = createPlayback(film, { onMark: (kind, d) => stage.ground[kind](d), onStart: stage.ground.clear });
      // The rest of the game sees the run as it was at that moment.
      sim = Object.create(now, { state: { value: playback.state }, clutch: { get: () => shown?.clutch } });
      time = 0;
      shown = undefined;
      bar.max = film.seconds;
      panel.aside(true);
      page.body.classList.add('replaying');
      box.hidden = false;
      run(true);
      play.focus({ preventScroll: true });
    },
    pause() { if (film) run(false); },
    /** Once per picture of the screen. */
    frame(dt) {
      if (playing) {
        time = Math.min(film.seconds, time + dt);
        if (time >= film.seconds) run(false);
      } else if (shown) { sound.rest(dt); if (shown.size === size()) return; }
      shown = { ...playback.show(time), size: size() };
      const step = playing ? dt : 0;
      if (playing) { sound.step(dt, sim); sound.frame(sim.state); }
      rivals.replay(shown.lead, shown.pose);
      stage.draw(sim, shown.pose, drone.viewAt(flight, film.frames, time, stage.renderer.aspect, calm), step, sound);
      bar.value = time;
      const text = `${clock(time)} / ${clock(film.seconds)}`;
      if (clockText.textContent !== text) { clockText.textContent = text; bar.setAttribute('aria-valuetext', text); }
    },
  };
  function size() { return `${page.documentElement.clientWidth} ${page.documentElement.clientHeight}`; }
}
