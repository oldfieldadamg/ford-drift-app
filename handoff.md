# Handoff

Overwrite this file at the end of each session. One page at most: what is in flight, not history.

**Updated:** Dec 27, 2026. 6.1 is the current version (Adam: "Push this as it is", and for the wheels "roll it in").

## Now

- 6.1 on top of 6.0: the 12 real circuits and the Dearborn handling course from map and height data (`docs/real-circuits.md`), scenery, trees and surfaces of each region (`docs/own-scenery.md`, `docs/trees.md`), grown trees with shade, glow and sun rays (`docs/forest.md`), wet roads that mirror (`docs/wet-roads.md`), sense of speed (`docs/speed.md`), a sharp picture from fewer pixels, on by default on phones (`docs/rebuilt-picture.md`), wheels of real makers and real tires (`docs/wheels.md`, `docs/tyres.md`), real gears and specs (`docs/vehicle-specs.md`).
- It starts the online season `v6.1` empty. Lap times on the device stay, but the real circuits are other roads now, so old times and ghosts there do not compare.
- Start download 3.030 of 3.05 MB: the drawings of the tracks (`data/track-drawings.json`) and the workshop's tools (`workshop/tools.js`) are loaded when they are first needed.
- The tighter database rules (`firebase/firestore.rules`) still have to be published by hand in the Firebase console; the game works with the old ones too.
- Japan's mapping agency (GSI) has not said whether a public game from its heights needs approval. Adam released Minami knowing that. If the agency asks, take the track out. Keep its credit in HELP and README.
- Going back to v4.8 takes one command and a push: "Releasing" in `CLAUDE.md`.
- On trial, not in 6.1: the parts shop at `/test-shop/` (branch `claude/project-thread-ddwlg6`).
- On trial, not in 6.1: how the cars look (`docs/car-look.md`), at `/test-look/` (branch `claude/project-thread-lxtmr7`, source only). Before its release: `node tools/car-cards.mjs`, because the garage's small pictures still show the old look. It meets the parts shop's branch in `car.js`, `materials.js`, `renderer.js` and `stage.js`.
- On trial, not in 6.1: the Shelby GT500 (`docs/gt500.md`), at `/test-shelby/` (branch `claude/project-thread-y7chbl`, on top of the new car look, source only). Before its release: `node tools/car-cards.mjs`, What's New and README; planned for 6.3 with the other cars picked from Sketchfab.
- On trial, not in 6.1: the Ford GT40 (`docs/gt40.md`), at `/test-gtforty/` (same branch as the GT500), planned for 6.3. New for every car there: sun through the windows. `firing.wasm` has the GT40's engine as number 9; the trucks' cabins are 90 and 91.
- On trial, not in 6.1: the Porsche 911 Turbo S (`docs/porsche-turbo.md`) and the BMW 525i (`docs/bmw-525i.md`), with the GT40 and GT500, at `/test-cars/` (branch `claude/project-thread-4knvq6`, source only, has the GT40's branch in it), planned for 6.3. `firing.wasm` there has all engines, 10 and 11 are theirs. Garage pictures are new for all 15 cars. Before a release: What's New, README. Open: nobody has judged their engines by ear (compared with recordings on Dec 28 and the 911's corrected, `docs/engine-sound.md`), doors, hood and trunk are kept as `panels` but do not open yet, nothing is measured on a phone.
- On trial, not in 6.1: the Nissan Silvia S13 (`docs/silvia-s13.md`) on top of the four cars before it, at `/test-silvia/` (branch `claude/project-thread-0g45w6`, source only), planned for 6.3. `firing.wasm` has its engine as number 12. New for every car: a viscous differential to pick. Before a release: What's New, README. Open: nobody has judged its sound by ear, no wing on the trunk, not measured on a phone.
- `/test/` is put together on the branch `claude/project-thread-fi2ryi`: start it from `main` now, `npm run build:test`, and only `test/` goes to `main`.

## Next

- **Track scenery**, Adam on Dec 27: "Better, we can pick up further refinement later". Ideas: bridges over the track, painted run-off, full paddocks; Haruna and Irohazaka are 1.7% too small and Haruna is 9.8 m wide instead of 7. Frame rate of the rebuilt circuits on a phone is not known.
- **Forest and light**: Adam on an iPhone 17 Pro, before the last steps: "FPS is similar but feels smoother with less dips", about 45 in a spin in rain at golden hour. Not judged yet: trails gone, depth of the leaves, sense of speed.
- **Start screen** of 6.0 with On-road and Off-road and the camera shots behind it: not judged by Adam yet.
- Pinned by Adam: Haruna's surroundings from pictures or OpenStreetMap.
- **Driver aids**: opponents still use the simple limit; no figures from a phone.
- **Wheels**: Adam may supply rim models (what a file must be like: `docs/wheel-sizes.md`). Assumed: rim widths of the GTD, sizes of the RB22.
- **Left from Astra's review**: the tyre formula wants the outside diameter, not the rim (`tyre-pressure.js`), which moves the ramp travel; rut drag for each wheel; rolling resistance in Drift.
- **Photo textures**: a picture takes 25 to 50% longer on the software renderer. On Adam's iPhone 17 Pro, Dec 25: 60 pictures a second, LOW about 40; Adam pinned it ("40 is fine for now"). No loose rocks at Hell's Gate yet. `drive-next.mjs` takes about half as long again.
- **Tipping**: only where the crawling model drives (park, rock trail, river). Trees and rocks still do not trip a truck.
- Dunes: our own choices, not judged by Adam, are the piece of the dunes, the third whoops, sizes of the jumps and names.
- **Off-road park**, if Adam wants more: Granite Gully, a shelf road, Timber Run, Anvil Canyon, a gravel pit. Open: real grip in high range. Picture time in the park rose 17% in the middle on the software renderer; not measured on a phone.
- **Tyres**, pinned by Adam, Dec 24: the same tyres for opponents, tandem car and ghosts; how soft ground and tyre squish work together; counter-steer help and speed-sensitive steering as "driver aids", perhaps in TUNING, with good defaults off-road. An outside review by another AI (Astra) is done, see above. Adam wants to talk about how limits such as the 3 MB start download were set.
- **Simulated engine sounds** (`docs/engine-sound.md`), new in 5.7. Adam on the sample page: "a definite improvement"; not heard in the game yet. Ask how it runs on the phone: the cost was never measured there. Settings, Sound, Engine sound goes back to the earlier sounds.
- **Sound in the driver's seat**, on branch `claude/project-thread-6cdglw`, on `/test/` (`docs/engine-sound.md`). Adam, Dec 26: cartoon car great, trucks fine, Dark Horse "still sounds like the old sound inside". Its engine mounts drowned the exhaust; changed (the GTD too), Adam has not heard it yet. The Mach 1 has the same trait and is unchanged. Adam will listen to the wind later.
- Not judged by Adam yet: the water in the Proving Ground's crossing. Water in own tracks and on the other dirt tracks is still the old flat splash.
- Low range has the real dirt grip, 0.68; high range has about 1 g. Adam is asked which one to use.
- The cockpit view: Adam said "not right atm in some cars". Ask which zoom and height they end up with; they could become the usual ones.
- Opponents leave no ruts yet. Two limits in `jumps.test.js` are a little wider for the soft ground (0.09 s, 32).
- Counter-steer help only steers now, with the same numbers for every car and truck, and never touches the gas (Adam, Dec 27). So at full gas on dirt trucks slide at about 24 degrees with opposite lock again, instead of 9 with the wheels in the corner; Adam has not driven it yet. ABS, traction and stability control still do nothing on dirt.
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
