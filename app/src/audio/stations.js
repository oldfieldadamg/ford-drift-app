// The radio's rules: which station fits, which songs it has and in what order. No browser here.
// As Adam wants it (Jan 1, 2027): eurobeat only on the touge, downhill; everywhere else the other songs, without the country ones.
export const STATIONS = {
  drift: { name: 'DRIFT FM', about: 'Eurobeat for the downhill touge' }, race: { name: 'NIGHT DRIVE FM', about: 'Jazz-rock and funk driving music' },
  lobby: { name: 'LOBBY LOUNGE', about: 'Smooth jazz for the menus' }, all: { name: 'CAR GAME RADIO', about: 'Every song' },
};
/** The mountain roads that go down. Irohazaka's other road goes up. */
const DOWNHILL = ['haruna', 'irohadown'];
export const isSong = file => /\.(mp3|m4a|aac|ogg|oga|opus|wav|flac|webm)$/i.test(file);

/** '01 - Artist - Title.mp3' gives { artist, title }. */
export function nameFromFile(file) {
  let s = file;
  try { s = decodeURIComponent(file); } catch { /* a real % in the name */ }
  s = s.replace(/\.[^.]+$/, '').replaceAll('_', ' ').replace(/^\s*\d{1,3}\s*[-.)]\s*/, '').trim();
  const [artist, ...title] = s.split(/\s+[-\u2013\u2014]\s+/);
  return title.length ? { artist: artist.trim(), title: title.join(' - ').trim() } : { artist: '', title: s };
}

/** files: paths in the music folder, such as 'drift/Artist - Title.mp3'. Songs outside a station's folder play on every station; those of a folder without a station, such as offroad, stay off the air. */
export function songList(files) {
  const folder = f => { const [first, ...rest] = f.split('/'); return rest.length === 1 && first !== 'all' && Object.hasOwn(STATIONS, first) ? first : rest.length ? undefined : ''; };
  return files.filter(f => isSong(f) && folder(f) !== undefined).sort((a, b) => a.localeCompare(b)).map(file => ({ file, station: folder(file), ...nameFromFile(file.split('/').pop()) }));
}

/** The station for a run: { track }, or for the menu: undefined. */
export function stationFor(run, songs, before) {
  if (run) return DOWNHILL.includes(run.track) ? 'drift' : 'race';
  if (songs.some(s => s.station === 'lobby')) return 'lobby';
  return before && !['all', 'lobby'].includes(before) ? before : 'race';
}

/** An empty folder is filled with the songs of the others, but never with eurobeat. */
export function songsOf(station, songs) {
  if (station === 'all') return songs;
  const own = songs.filter(s => s.station === station || !s.station), mix = songs.filter(s => s.station !== 'drift');
  const enough = station === 'race' || station === 'lobby' ? own.some(s => s.station) : own.length;
  return enough ? own : mix;
}

/** The songs that were played last, the latest at the end. store: { read(), write(text) }, so that the next visit knows them too. */
export function createHeard(store) {
  let files = [];
  try { files = JSON.parse(store.read()).filter(f => typeof f === 'string'); } catch { /* the first visit, or no storage */ }
  return {
    add(file) { files = [...files.filter(f => f !== file), file].slice(-60); try { store.write(JSON.stringify(files)); } catch { /* no room */ } },
    /** Of these songs, those that were heard, the latest at the end. */
    of: songs => files.map(f => songs.find(s => s.file === f)).filter(Boolean),
  };
}

/** Hands out songs: every one once, then again in a new order. It starts with one that was not among the last heard. Songs marked `bad` are left out. */
export function createQueue(random = Math.random, heard = createHeard()) {
  let list = [], waiting = [];
  return {
    /** Forgets the order, for example when shuffle changes. */
    clear() { waiting = []; },
    /** The song after `now`, or undefined. */
    next(songs, { shuffle = true, now } = {}) {
      if (songs.length !== list.length || songs.some((s, i) => s !== list[i])) { list = songs; waiting = []; }
      const good = songs.filter(s => !s.bad);
      waiting = waiting.filter(s => !s.bad);
      if (!waiting.length) {
        waiting = [...good];
        if (shuffle) for (let i = waiting.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [waiting[i], waiting[j]] = [waiting[j], waiting[i]]; }
        const last = heard.of(good);
        if (shuffle) { const late = last.slice(-Math.floor(good.length / 2)); if (late.length < good.length) waiting = [...waiting.filter(s => !late.includes(s)), ...waiting.filter(s => late.includes(s))]; }
        else { const i = waiting.indexOf(good.includes(now) ? now : last.at(-1)) + 1; waiting = waiting.slice(i).concat(waiting.slice(0, i)); }
        if (waiting.length > 1 && waiting[0] === now) waiting.push(waiting.shift()); // not the same song twice in a row
      }
      return waiting.shift();
    },
    /** The player picked this one: go on from there. */
    picked(song) { const i = waiting.indexOf(song); if (i >= 0) waiting.splice(i, 1); },
  };
}
