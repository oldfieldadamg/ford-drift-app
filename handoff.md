# Handoff

Overwrite this file at the end of each session. One page at most: what is in flight, not history.

**Updated:** Dec 23, 2026. 5.3 is live; the bug hunt and polish is on trial.

## Now

- 5.3 is live: racing line guide, real cornering grip x 1.25 outside Drift, the off-road model with four wheels and real gravity, the Dirt Test Track, calmer opponents and tandem lead car, shorter menus. Adam drove it as a test version: "honestly good enough, let's run with it for now".
- Going back to v4.8 takes one command and a push: "Releasing" in `CLAUDE.md`.
- 5.3 starts the online season `v5.3` empty, and lap and stage times once more from zero (`core/new-grip.js`; the old ones stay in `save.before53`).

## Next

- On trial at `/ford-drift-app/test/`, from `claude/project-thread-4dhiu2`: the bug hunt and polish on top of 5.3 (saves and online, code review, simulated drivers, smoothness, looks, layout on 16 screen sizes, working dials in the six cars with their own interior). Goes live only after Adam approves it; then bump the version and write What's New.
- Adam has not yet decided on wall friction: touching a wall slows the car by how hard it presses. It is one commit, `cfcb77a`; revert it if Adam does not want it.
- On `claude/project-thread-8gz7ji`, not on trial yet: the Raptor R has an interior drawn by hand in its own body (`docs/interiors.md`), with the driver in the front seat; the Dark Horse is next, then a better AE86 from Martin Trafas's original (CC BY). The Ford gauge screens (`docs/gauges.md`) are on trial. Tried in a browser, not on a phone.
- Support for pictures on car models is in, but no car uses it. The car files Adam added on Dec 22 came from commercial games and are not used.
- Dirt grip is about 1 g, more than real dirt (0.6 to 0.7). Adam left it for now; `Grip on dirt` under Developer changes it.
- Whoops are 12 inches high; the Dirt Test Track also has 8-inch ones to compare. Adam has not picked.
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
