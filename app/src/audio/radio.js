// The radio: finds the songs of the website's music folder and plays them one after another. Which ones is in stations.js.
import { siteFolder } from '../core/site.js';
import { fetchTag } from './id3.js';
import { createQueue, songList, songsOf, stationFor } from './stations.js';

/** The music folder next to the game, and how to ask GitHub what is in it. The game itself may live in next/. */
export function musicFolder({ protocol, hostname, origin, pathname }) {
  if (!/^https?:$/.test(protocol)) return undefined;
  const site = siteFolder(pathname), owner = hostname.match(/^([\w-]+)\.github\.io$/i)?.[1], repo = site.split('/').filter(Boolean)[0] || `${owner}.github.io`;
  return { base: `${origin}${site}music/`, api: owner && `https://api.github.com/repos/${owner}/${repo}/git/trees/HEAD:music?recursive=1` };
}

/** The files in the music folder. A song added on GitHub plays without a new build; shipped, the list made by the build, is for other hosts and when GitHub does not answer. */
export async function listSongs(folder, shipped, get = fetch) {
  try {
    const r = folder.api && await get(folder.api, { headers: { Accept: 'application/vnd.github+json' }, signal: AbortSignal.timeout(5000) });
    if (r?.ok) return songList((await r.json()).tree.filter(f => f.type === 'blob').map(f => f.path));
  } catch { /* the network is off, or GitHub is busy */ }
  return songList(shipped);
}

/**
 * opts(): save.opts. where(): { mode, dirt } for a run, undefined in the menu. onSong(): another song, or its name was found.
 * audio: an <audio> element. folder: from musicFolder().
 */
export function createRadio({ audio, folder, opts, where, onSong, random, later = setTimeout, get }) {
  const queue = createQueue(random), tags = new Map(), kept = {}; // kept: where another station was left
  let songs = [], list = [], station, now, wanted = false;

  const url = s => folder.base + s.file.split('/').map(encodeURIComponent).join('/');
  function tune() { // the station that fits now
    const choice = opts().radioStation, key = ['drift', 'offroad', 'race', 'lobby', 'all'].includes(choice) ? choice : stationFor(where(), songs, station);
    if (key === station) return;
    if (now) kept[station] = { song: now, time: audio.currentTime };
    station = key;
    list = songsOf(station, songs);
    queue.clear();
    const old = kept[station];
    if (old && list.includes(old.song) && !old.song.bad) play(old.song, old.time);
    else if (!list.includes(now)) { audio.pause(); now = undefined; }
  }
  function play(song, from = 0) {
    now = song;
    audio.src = url(song);
    if (from) audio.addEventListener('loadedmetadata', () => { if (now === song) audio.currentTime = from; }, { once: true });
    if (wanted) go();
    onSong();
    if (!tags.has(song)) {
      tags.set(song, {});
      fetchTag(audio.src, get).then(({ art, ...t }) => {
        if (art?.data.length > 64) t.art = URL.createObjectURL(new Blob([art.data], { type: art.mime }));
        tags.set(song, t);
        if (now === song) onSong();
      });
    }
  }
  const go = () => audio.play().catch(() => {}); // the browser may want a tap first; the next tick tries again
  function next() {
    tune();
    const song = queue.next(list, { shuffle: opts().radioShuffle !== false, now });
    if (song) play(song);
  }
  audio.addEventListener('ended', next);
  audio.addEventListener('error', () => {
    const broken = now;
    if (!broken || broken.bad) return;
    broken.bad = true;
    later(() => { if (now === broken) { now = undefined; next(); onSong(); } }, 400);
  });
  return {
    audio,
    set songs(all) { songs = all; station = undefined; tune(); onSong(); },
    get songs() { return songs; },
    /** Is there anything to play on this station? */
    get works() { tune(); return list.some(s => !s.bad); },
    get station() { return station; },
    get list() { return list.map(s => ({ ...this.about(s), song: s, on: s === now })); },
    about(s = now) { const t = tags.get(s) || {}; return s && { title: t.title || s.title || 'Unknown song', artist: t.artist || s.artist, album: t.album || '', art: t.art }; },
    get now() { return now; },
    next,
    pick(song) { if (opts().radioShuffle === false) queue.clear(); else queue.picked(song); play(song); },
    shuffled() { queue.clear(); },
    /** A new run starts with a fresh song on its own station. */
    fresh() { for (const k of Object.keys(kept)) delete kept[k]; station = undefined; now = undefined; audio.pause(); tune(); },
    /** Called all the time. on: should it be heard? */
    tick(on) {
      wanted = on;
      if (!on) { if (!audio.paused) audio.pause(); return; }
      tune();
      if (!now) next(); else if (audio.paused && !audio.ended && !now.bad) go();
    },
  };
}
