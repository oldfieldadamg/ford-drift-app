# Handoff

Overwrite this file at the end of each session. One page at most: what is in flight, not history.

**Updated:** Dec 24, 2026. 5.6 is the current version.

## Now

- 5.6 (Adam, Dec 23: "Once water, soft terrain is in, finish the cockpit camera and ship"): low range and Sandstone Trail (`docs/low-range.md`), real water and River Crossing (`docs/water.md`), real holes in dirt (`docs/soft-ground.md`), Truck Proving Ground (`docs/proving-ground.md`), clutch kick (`physics/clutch.js`), cockpit view for each car, interiors seen from outside, REPORT A BUG, boards for Ebisu Minami.
- It starts the online season `v5.6` empty. Lap and stage times on the device stay.
- Japan's mapping agency (GSI) has not said whether a public game from its heights needs approval. Adam released Minami knowing that. If the agency asks, take the track out. Keep its credit in HELP and README.
- Going back to v4.8 takes one command and a push: "Releasing" in `CLAUDE.md`.

## Next

- **Off-road park** (branch `claude/project-thread-tfmi8n`, `docs/offroad-park.md`), on trial, for after 5.6: Red Fins Trail Park with base camp, Meadow Loop and Red Fins. Adam, Dec 24: "This is a great start." Second round, not judged yet: Surface Lab with eight grounds (`docs/surfaces.md`), trees made with EZ-Tree, grass, a livelier camp, and wheels' mass counted right in `crawler.js` (a1ba4ea: brakes and corners were 16% stronger than the grip allows; also changes Sandstone Trail, River Crossing and low range). Next, if Adam likes it: Granite Gully, a shelf road, Timber Run, Anvil Canyon, a gravel pit. Open: tire pressure, real grip in high range. Picture time on the software renderer rose 17% in the middle; not measured on a phone. What's New line: "Red Fins Trail Park: roam a whole off-road park in the Bronco or the Raptor R, over real sandstone fins from Moab, and feel eight kinds of ground in the Surface Lab."
- **Tyres and tyre pressure** (same branch, `docs/tyres.md`), not judged by Adam yet: KO3-like tyres on the trucks, Azenis-like on the road cars, all give by load; pressure (I, RB, PSI: 38, 20, 12) is real in the crawling model. Pinned by Adam, Dec 24: the same tyres for opponents, tandem car and ghosts; how soft ground and tyre squish work together; counter-steer help and speed-sensitive steering as "driver aids", perhaps in TUNING, with good defaults off-road. An outside review by another AI is planned. What's New line: "Tires that squish, with real tread. In the Bronco and the Raptor R you can let air out for sand, mud and rocks." The start download is 2.99 MB of 3: the Track Builder's page, HELP's text, the readers of 3D models and shared tracks now load when they are opened. Adam wants to talk about how such limits were set.
- **Simulated engine sounds** (branch `claude/project-thread-6cdglw`, `docs/engine-sound.md`), for 5.7. Adam on the sample page: "a definite improvement"; not heard in the game yet. Ask how it runs on the phone: the cost was never measured there. Settings, Sound, Engine sound goes back to the earlier sounds.
- **Stones, sparks and wind-blown dust** (branch `claude/project-thread-2tj4w4`, on top of the park; `docs/soft-ground.md`), for the park's next test version. Not judged by Adam yet. What's New line: "Stones bounce, steel strikes sparks on rock, and the wind blows dust over dry ground." Sparks only for a rolled car on asphalt, a truck's bottom on rock and concrete barriers (Adam, Dec 24). What's New lines: "Sparks fly when a rolled car slides on asphalt or a car scrapes a concrete barrier." and "Fixed: a car on its roof stopped dead; now it slides."
- Fixed after 5.6, on the same branch and not released: driving west or north on dirt, old ruts turned up again 51 m further on as cuts in the ground (`render/hollows.js`; Adam saw it in the park). 5.6 has the fault too. What's New line: "Fixed: old ruts could turn up as holes in the ground on dirt tracks."
- Not judged by Adam yet: the water in the Proving Ground's crossing. Water in own tracks and on the other dirt tracks is still the old flat splash.
- Low range has the real dirt grip, 0.68; high range has about 1 g. Adam is asked which one to use.
- The cockpit view: Adam said "not right atm in some cars". Ask which zoom and height they end up with; they could become the usual ones.
- Opponents leave no ruts yet. Two limits in `jumps.test.js` are a little wider for the soft ground (0.09 s, 32).
- Trucks and SUVs show their wheels turned at speed on dirt because Adam wants to see it; the help lifts off the gas instead of steering against the slide (`TRUCK` in `dirt.js`).
- On phones, a truck with LOW and LOCK has its own places for messages, drift zone and grade (`:has(.ranges)` in `hud.css`); `drive-next.mjs screens --part=layouts` checks a car and a truck.
- Soft ground and water have no measured frame rate on a phone. Adam on the soft ground: "It works fine". Settings > View turns the holes off.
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
- Frame rate, tilt steering and full screen have only been seen in a simulated phone with a software renderer, never on a real phone or graphics card. Sound in the game has been measured, but nobody has listened to it yet.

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
