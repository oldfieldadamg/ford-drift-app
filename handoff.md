# Handoff

Overwrite this file at the end of each session. One page at most: what is in flight, not history.

**Updated:** Dec 27, 2026. 5.9 is the current version (Adam: "Yes, let's do that").

## Now

- 5.9 on top of 5.8: road cars on asphalt outside Drift have four wheels that spin and lock, with ABS, traction control and stability control (`physics/road.js`, `docs/driver-aids.md`), set for each car under TUNING, Aids (`physics/aids.js`; none on the AE86, the F1 car keeps them, as Adam wants); tyres stand on the drawn ground (`render/contact.js`); real tyre and rim sizes in GARAGE (`physics/tyre-size.js`, `docs/wheel-sizes.md`), only for the picture.
- It starts the online season `v5.9` empty. Lap and stage times on the device stay, though laps are 1 to 5% slower now, so old times and ghosts are harder to beat.
- Japan's mapping agency (GSI) has not said whether a public game from its heights needs approval. Adam released Minami knowing that. If the agency asks, take the track out. Keep its credit in HELP and README.
- Going back to v4.8 takes one command and a push: "Releasing" in `CLAUDE.md`.

## On trial, branch claude/project-thread-1je4uf

- At `/test-scenery/` (Dec 27), source only (`next/` and `index.html` are 5.9's). Built on 5.9: 6.0 went live the same day, so main has to be merged in next, and the two together need a saving in the start download (3.0496 MB here, limit 3.05). Adam, Dec 27: "we really need to work on replicating track scenery", with leave to remove and replace anything, "special attention to elevation and track scale".
- The 12 real circuits and the Dearborn handling course are rebuilt from map and height data: real size, slopes, camber, width, woods, buildings, stands, walls, gravel, Suzuka's bridge (`docs/real-circuits.md`). Handling and lap times change there, so a release needs new boards and says so in What's New. Adam has not judged them yet; frame rate on a phone is not known.
- Its surfaces are Poly Haven photos chosen for each region (`OWN` in `tools/photos.py`, `photos` in `LOOK`), after Adam asked whether the textures fit. Adam, Dec 27: "Better, we can pick up further refinement later".
- Also there: scenery by region (`docs/own-scenery.md`; "the scenery is much better"), everything of `/test-forest/`, 56 kinds of trees (`docs/trees.md`).
- Next steps there: bridges over the track, Haruna and Irohazaka (1.7% too small, Haruna too wide).

## Next

- **On trial at `/test-forest/`**, branch `claude/project-thread-9sefg9`, not in 5.9: grown trees, shade, sun rays and glow on every track with trees (`docs/forest.md`), leaves with depth, wet roads that mirror (`docs/wet-roads.md`), a sharp picture from fewer pixels, on by default on phones (`docs/rebuilt-picture.md`), and a sense of speed (`docs/speed.md`). Adam on an iPhone 17 Pro, before the last three steps: "FPS is similar but feels smoother with less dips", about 45 in a spin in rain at golden hour. Waiting for Adam on: trails gone, leaves, speed, frame rate on the race tracks. Then it goes to the thread that puts the next release together, source only.
- **In other threads**, for the test version: soft mud and dirty trucks; whether the sound inside each car fits.
- **Driver aids**: opponents still use the simple limit; no figures from a phone.
- **Wheels**: Adam may supply rim models (what a file must be like: `docs/wheel-sizes.md`). Assumed: rim widths of the GTD, sizes of the RB22.
- **Left from Astra's review**: the tyre formula wants the outside diameter, not the rim (`tyre-pressure.js`), which moves the ramp travel; rut drag for each wheel; rolling resistance in Drift.
- **Photo textures**: a picture takes 25 to 50% longer on the software renderer. On Adam's iPhone 17 Pro, Dec 25: 60 pictures a second, LOW about 40; Adam pinned it ("40 is fine for now"). No loose rocks at Hell's Gate yet. `drive-next.mjs` takes about half as long again.
- **Tipping**: only where the crawling model drives (park, rock trail, river). Trees and rocks still do not trip a truck.
- Dunes: our own choices, not judged by Adam, are the piece of the dunes, the third whoops, sizes of the jumps and names.
- **Off-road park**, if Adam wants more: Granite Gully, a shelf road, Timber Run, Anvil Canyon, a gravel pit. Open: real grip in high range. Picture time in the park rose 17% in the middle on the software renderer; not measured on a phone.
- **Tyres**, pinned by Adam, Dec 24: the same tyres for opponents, tandem car and ghosts; how soft ground and tyre squish work together; counter-steer help and speed-sensitive steering as "driver aids", perhaps in TUNING, with good defaults off-road. An outside review by another AI (Astra) is done, see above. Adam wants to talk about how limits such as the 3 MB start download were set.
- **Simulated engine sounds** (`docs/engine-sound.md`), new in 5.7. Adam on the sample page: "a definite improvement"; not heard in the game yet. Ask how it runs on the phone: the cost was never measured there. Settings, Sound, Engine sound goes back to the earlier sounds.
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
