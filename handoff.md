# Handoff

Overwrite this file at the end of each session. One page at most: what is in flight, not history.

**Updated:** Dec 23, 2026. 5.5 is live.

## Now

- 5.5 is live: Ebisu Minami from laser heights, the AE86 from Martin Trafas's own file (CC BY 4.0, `tools/ae86.mjs`), our own interiors for the Raptor R and Dark Horse (`docs/interiors.md`), whole lakes. Adam: "Release everything".
- Japan's mapping agency (GSI) has not said whether a public game from its heights needs approval. Adam released Minami knowing that. If the agency asks, take the track out. Keep its credit in HELP and README.
- Going back to v4.8 takes one command and a push: "Releasing" in `CLAUDE.md`.
- 5.5 starts the online season `v5.5` empty. Lap and stage times on the device stay.

## Next

- For the next release, on trial at `/ford-drift-app/test/` (branch `claude/project-thread-4dhiu2`): online boards for Ebisu Minami (Adam: "Let's add for the next release"), and the radio's song card waits until the drag hint is gone. The test version has no online boards at all, so those can only be seen after a release. What's New for 5.5 says that Minami has none yet; say in the next entry that it has.
- Also on trial there: the Truck Proving Ground (`proving`, `docs/proving-ground.md`; no boards, trucks and SUVs only: `trucksOnly`, `mayDrive()` in `cars.js`), and on every dirt track less tyre load on slopes and a brake that holds the truck on steep dirt. What's New line: "Truck Proving Ground: a short off-road course with steep hills, side slopes, moguls, logs, rocks and water. Brakes now hold a truck on steep dirt." On phones the song card finds a free spot beside the controls.
- Also on trial: REPORT A BUG (pause panel, results, HELP, Settings > Game). Its `reports` rule is live since Dec 23 (Adam picked our own database), so it may go out with the release.
- Also on trial: soft ground (`docs/soft-ground.md`): tires press and dig real holes, earth heaps up, and wheels feel both, in high and low range. Only on dirt surfaces, also own tracks (Adam, Dec 23: not on touge or F1 circuits for now). Settings > View has "Real holes and heaps in dirt" for slow phones. Never seen on a real phone. Opponents leave no ruts yet. Two limits in `jumps.test.js` are a little wider for it (0.09 s, 32). What's New line: "Soft ground: on dirt, tires dig real holes and pile up earth, and your truck feels every one. Works on your own dirt tracks too."
- Also on trial: low range for the Bronco and the Raptor R with a crawling model of its own, lockers, a camera that turns around the truck, and the Sandstone Trail, for those two only (`docs/low-range.md`). What's New line: "Low range: the Bronco and the Raptor R can crawl over rocks. Try the new Sandstone Trail, lock the differentials and look around the truck with the new camera." The trail's last climb is loose earth, with ruts and clods. The release waits for this (Adam, Dec 23). Adam: "very satisfying so far". Full steering is now full lock at every speed there, and trucks and SUVs in high range keep the wheels turned into a corner on dirt too: the help lifts off the gas instead of steering against the slide (`TRUCK` in `dirt.js`). Adam, Dec 23: "I physically could not see the wheels turning more than a few degrees at higher speeds". Its dirt grip is the real 0.68, high range elsewhere has about 1 g: Adam is asked.
- Also on trial: water that lifts, slows and carries trucks (`docs/water.md`): the track River Crossing for the Bronco and the Raptor R, and 20 inches of it in the Truck Proving Ground, in high and low range. Adam drove the river on `/test-water/` on Dec 23: "Water is good". Not judged yet: the Proving Ground's basin. What's New line: "Real water: the new River Crossing and the Truck Proving Ground have fords that lift, slow and float your truck." Water in own tracks and on the other dirt tracks is still the old flat splash. Cost: about 1.3 ms more code per picture in the water on a cloud computer; no frame rate measured on a phone.
- Also on trial, for Adam to try: the clutch kick (`physics/clutch.js`). The engine keeps its revs and spins the wheels up, and in a slide the automatic gearbox shifts up instead of cutting the gas on the limiter. What's New line: "Clutch kicks: the engine keeps its revs and lights up the rear tires, and full gas in a drift no longer bogs or cuts out".
- Also on trial, after Adam saw an empty Raptor R from outside: seats, dash and wheel show through the windows of the Raptor R, Dark Horse and Corvette C8 (`cockpit/interiors/outside.js`), and the Raptor's windscreen reflects evenly. What's New line: "Look inside: the Raptor R, Dark Horse and Corvette now have an interior you can see through the windows."
- Also on trial: zoom and height of the cockpit camera, kept for each car: pause, ADJUST COCKPIT VIEW, or T and View; pinch or drag on the picture, wheel and mouse on a computer. Adam: "not right atm in some cars", so ask which numbers they end up with; they could become the usual ones. What's New line: "Set up your seat: zoom the cockpit view and raise or lower it, for each car."
- `drive-all.mjs proving` reports jumps up to 16 m high (full gas over the 60% hill) and RECOVER that does not help on it (road cars in Drift need a run-up there). Both are as they should be.
- The car files Adam added on Dec 22 appear to come from commercial games and are not used.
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
