# Handoff

Overwrite this file at the end of each session. One page at most: what is in flight, not history.

**Updated:** Dec 22, 2026, version 5.1 built and waiting for Adam's go-ahead.

## Now

- 5.0 is live. 5.1 is on branch `claude/project-thread-p4y1wv`: drive modes by race type, steering, upgrades that come off, controllers, hills, menus with the tuning tray and loading screen, and the crowd. Merging it to `main` releases it; ask Adam first.
- Going back to v4.8 takes one command and a push: "Releasing" in `CLAUDE.md`.
- 5.1 starts the online season `v5.1` empty.

## Next

- A test version with 5.1 and the tyre fixes and body squat (`claude/project-thread-kkwkyg`, b121fbd) is at `/ford-drift-app/test/`, only in `main`'s `test/`. The physics go into 5.1 only if Adam likes them there. Make the next one with `npm run build:test`.
- Achievements were waiting for the new game: remind Adam.

## Known gaps

- Controllers have only been simulated, never a real one, on a computer or a phone.
- 90% counter-steer help keeps cars on the road better on Fairlane and DDC, and worse on Depot and Ridge, in the drift bot.
- Irohazaka downhill draws 229 of its 230: anything new there needs a saving first.
- The online part has been tried on a made-up server and on the real rules in the emulator, but not on the live server, because cloud sessions cannot open the published page.
- The Workshop opens car packs but cannot make one or remove a whole one. It has only been tried with made-up models and the game's own cars.
- The Track Builder's map has only been tried with made-up map pictures, because cloud sessions cannot reach the map servers.
- No tandem on the player's own tracks (as in v4.8).
- Rivals in a race have their own colours but no stripes or custom wheels.
- The cockpit with mirrors draws more than any other view (up to 264 draws on the mountain roads). If it is slow on a phone, make the mirrors draw every other frame or switch them off there by default.
- Paint looks deeper and less washed out than in the live game, because of the new lighting.
- Frame rate, tilt steering and full screen have only been seen in a simulated phone with a software renderer, never on a real phone or graphics card. Sound has been measured, but nobody has listened to it yet.

## Known broken or unfinished in v4.8

- Dark Horse sits on the rev limiter in 1st in Drift with automatic gears.
- The Simulation tyre model runs wide with the Corvette, Ford GT and 911 in the drift bot.
- The tandem drift bot works on 8 tracks only.
- The Bronco's model has flat black tyres without detail (the source file is like that, in both games).
- Phones have no boost button, so nitrous does nothing there (in both games).

## Waiting on Adam

- These were left out. Does he want any back: the car lift in the 3D view, making or removing whole car packs, "Cars from the website" and PLAY TEST SOUND?
- Should phones get a boost button? v4.8 has none, so for now the new game has none.
- A drive on his phone at `/?fps`: tilt direction and strength (iPhone asks for permission after START), level horizon, two thumbs at once, notch and home bar, full screen or Add to Home Screen, turning the phone mid-run, and the frame rate on `/?track=haruna&fps`, also in the cockpit (CAM).
- How does it sound, on his computer and his phone? On an iPhone the ring/silent switch may mute it.
- Does the map in the Track Builder load, and does AUTO-TRACE find a track he knows?
- Do the online boards work? Finish a run, pick a name, and look for it under ONLINE BOARDS.
- Does a 3D model of his own open well in the Car Workshop?
- Does it feel like the live game on his computer?
- Does he like the new DRONE camera, or did he only want the visible drone from v4.2?
- Remind him: he wants an achievements system later.
