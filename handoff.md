# Handoff

Overwrite this file at the end of each session. One page at most: what is in flight, not history.

**Updated:** Dec 22, 2026, evening. 5.2 is live; its feedback round is on trial at `/test/`.

## Now

- 5.2 is live: 5.1 plus the drone replay and surface textures, both tried by Adam. 5.1 brought drive modes by race type, steering, upgrades that come off, controllers, hills, new menus, crowds, and the new drift tyres with body squat, which Adam tried and approved.
- Going back to v4.8 takes one command and a push: "Releasing" in `CLAUDE.md`.
- 5.2 starts the online season `v5.2` empty.

## Next

- `/ford-drift-app/test/` is for test versions (`npm run build:test`; only `test/` goes to `main`). On trial (main c1b24df, built from `claude/project-thread-4dhiu2`): calmer race opponents and tandem lead car, real cornering grip x 1.25 outside Drift, new truck jumps, racing line guide. Adam decides what is released. Then: `VERSION`, What's New, `npm run build`.
- Built and tested, source only, on `claude/project-thread-q0xcm7`: the off-road model with four wheels (suspension, desert shocks, roll bars, grip from wheel loads on dirt, 1 g on slopes). Adam wants it in the test version before 5.3 is released. Lap and stage times on dirt and hills change, so they need the fresh start that 5.3's records get anyway. Open: whether the handbrake on dirt should swing a truck further than about 27 degrees, and how high the whoops become.
- Pinned by Adam for a future version: opponents on the player's full physics (up to seven more cars to calculate, so check phones).
- Achievements: Adam said hold on Dec 22, so do not remind.

## Known gaps

- Controllers have only been simulated, never a real one, on a computer or a phone.
- Irohazaka downhill draws 234 of its 236: anything new there needs a saving first.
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
