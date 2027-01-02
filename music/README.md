# Music (the in-game radio)

Songs in this folder play in the game like a radio station, for anyone playing on the website
(https://oldfieldadamg.github.io/ford-drift-app/). Each new song slides in a **NOW PLAYING**
card with its title, artist, album and cover art.

## Stations

Put each song in the folder for the kind of driving it fits. The game picks the station by the road.

| Folder | Station | Plays in |
|---|---|---|
| `drift/` | **Drift FM** (eurobeat) | Only the downhill touge: Mt. Haruna and Irohazaka downhill |
| `offroad/` | none: country is off the air | Nowhere. To bring it back, give `offroad` a line in `STATIONS` and a place in `stationFor()` in `app/src/audio/stations.js` |
| `race/` | **Night Drive FM** (jazz-rock and funk driving music) | Every other run, on any road. Never eurobeat: if the folder is empty, the menu's songs play |
| `lobby/` | **Lobby Lounge** (smooth jazz) | The menus. When this folder has songs, **Music in menus** turns on once by itself. |

Songs left in `music/` itself play on every station. Each new track or run starts a fresh song on its own station, so nothing carries over from the last one. In the game, the **RADIO** button in the pause menu
is the one place for audio: music on/off, next song, station (or "All songs", the built-in eurobeat or your own music file),
shuffle, volume and the song list.

## Add a song

1. On GitHub, open the station's folder (for example `music/drift`) and choose **Add file → Upload files**.
2. Drop in your song files: `.mp3` works best (also `.m4a`, `.aac`, `.ogg`, `.opus`, `.wav`, `.flac`).
3. Commit. GitHub Pages republishes the site in a minute or two, and the songs play on the next visit.

To remove a song, delete its file.

## How the song name is found

- **MP3 tags first.** The title, artist, album and cover art are read from the file's ID3 tags
  (the same info a music player shows).
- **Otherwise the file name.** Name the file `Artist - Title.mp3` and it shows as *Title* by *Artist*.
  A leading track number like `01 - ` is ignored, and `_` becomes a space.

## In the game

- When this folder has songs, the radio becomes the game's music by itself (unless a player already
  picked their own music file). Players can switch under **Settings → Music source**.
- **N** skips to the next song, **B** turns music on or off. **Shuffle the radio** is in Settings
  (on by default; off plays songs in file-name order).
- While driving, all songs are equally loud and 12 dB below an engine at full gas, until the player turns off **Music in the background**
  in the RADIO panel or under Settings, Sound. For that each song needs a line with its loudness in `app/src/audio/loudness.js`.
- If no song can be reached, the built-in eurobeat plays on the downhill touge, and elsewhere there is no music.

## Good to know

- Songs in `lobby/` are calm and about equally loud, -16 to -17 LUFS. A louder one jumps out: measure it with
  `ffmpeg -i song.mp3 -af ebur128 -f null -`.
- Songs stream as they play: players don't download the whole folder up front.
- GitHub rejects single files over 100 MB, and a GitHub Pages site should stay under 1 GB in total.
- This repository is public, so anything uploaded here can be downloaded by anyone. Only add music
  you have the right to share.
- `index.json` (like `{"drift": ["Artist - Title.mp3"], "offroad": [], "race": [], "lobby": []}`) is only needed if the game is
  hosted somewhere other than GitHub Pages. On GitHub Pages the folder is read through the GitHub API.

## Songs in this folder

| File | Licence / source |
|---|---|
| `drift/ZTMusic - *.mp3` (4 songs) | Royalty-free, supplied by Adam |
| `offroad/Ikoliks_aj, Tatamusic, The Mountain` (3 songs) | Royalty-free, supplied by Adam |
| `lobby/Kevin MacLeod - *.mp3` (9) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), Kevin MacLeod (incompetech.com). The credit is required: [CREDITS.md](CREDITS.md) |
| `race/*.mp3` (10), `lobby/alex-morgan, u_ws28pxievn` (2), `drift/ZTMusic - Live on!`, `drift/ZTMusic - Monochrome Velocity`, `drift/kissan4 - Arcade Drift`, `offroad/Echobrainz, JonasBlakewood, LiteSaturation` | [Pixabay Content License](https://pixabay.com/service/license-summary/), from Pixabay Music. Credits with links: [CREDITS.md](CREDITS.md) |
