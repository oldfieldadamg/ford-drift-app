# Music (the in-game radio)

Songs in this folder play in the game like a radio station, for anyone playing on the website
(https://oldfieldadamg.github.io/ford-drift-app/). Each new song slides in a **NOW PLAYING**
card with its title, artist, album and cover art.

## Stations

Put each song in the folder for the kind of driving it fits. The game picks the station by game mode.

| Folder | Station | Plays in |
|---|---|---|
| `drift/` | **Drift FM** (eurobeat) | Drift mode |
| `offroad/` | **Backroad Country** (country) | Dirt and off-road tracks, any mode |
| `race/` | **Night Drive FM** (chill driving, drum and bass) | Time attack, Race and Drag. While this folder is empty it plays a mix of the other two. |

Songs left in `music/` itself play on every station. In the game, the **RADIO** button in the pause menu
lets players pick a station by hand (or "All songs"), skip, shuffle, change the volume and pick a song from the list.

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
- If the folder is empty, the game plays its built-in eurobeat instead.

## Good to know

- Songs stream as they play: players don't download the whole folder up front.
- GitHub rejects single files over 100 MB, and a GitHub Pages site should stay under 1 GB in total.
- This repository is public, so anything uploaded here can be downloaded by anyone. Only add music
  you have the right to share.
- `index.json` (like `{"drift": ["Artist - Title.mp3"], "offroad": [], "race": []}`) is only needed if the game is
  hosted somewhere other than GitHub Pages. On GitHub Pages the folder is read through the GitHub API.

## Songs in this folder

| File | Licence / source |
|---|---|
| `drift/ZTMusic - *.mp3` (4 songs) | Royalty-free, supplied by Adam |
| `offroad/*.mp3` (3 songs) | Royalty-free, supplied by Adam |
