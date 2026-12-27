# Handoff

Overwrite this file at the end of each session. One page at most: what is in flight, not history.

**Updated:** Dec 27, 2026. 6.0 is live (PR of Dec 27). Everything marked "on trial" below is in it. Now `/test/` also has the wheels and real specs of `claude/project-thread-vskbp8`.

## Now

- 5.9 on top of 5.8: road cars on asphalt outside Drift have four wheels that spin and lock, with ABS, traction control and stability control (`physics/road.js`, `docs/driver-aids.md`), set for each car under TUNING, Aids (`physics/aids.js`; none on the AE86, the F1 car keeps them, as Adam wants); tyres stand on the drawn ground (`render/contact.js`); real tyre and rim sizes in GARAGE (`physics/tyre-size.js`, `docs/wheel-sizes.md`), only for the picture.
- It starts the online season `v5.9` empty. Lap and stage times on the device stay, though laps are 1 to 5% slower now, so old times and ghosts are harder to beat.
- Japan's mapping agency (GSI) has not said whether a public game from its heights needs approval. Adam released Minami knowing that. If the agency asks, take the track out. Keep its credit in HELP and README.
- Going back to v4.8 takes one command and a push: "Releasing" in `CLAUDE.md`.

- **On trial: mud and dirt** (`docs/mud.md`). Adam, Dec 26: looks good, 45 to 50 pictures a second in the bog; sound since wheel speed counts, but "a little too easy to get through". So there are three mud tests in the park's Surface Lab now (START ELSEWHERE, Mud Tests and Deep Bog): Shallow Mud, the bog from before as Medium Bog, and a Deep Bog with a ramp down at both ends, two rutted paths that need wheel speed and a middle rut that hangs a truck up. Mud gets heavier with depth and grip follows the clay under it. Adam, Dec 26: "Mud bogs are great." Mud and dust stay on the player's car, and water and rain wash them off.
- The drone replay's flight is loaded when it is opened, which made room for this: start download 3.046 of 3.05 MB, also with the cluster, because the help below the settings is loaded with their page now.
- **On trial: one bar for gas and brake** by default, and one thumb for everything upright (from `claude/project-thread-k3y380`; setting "Separate brake slider").
- **On trial: the sports car cluster**, which Adam picked on Dec 26: new readouts everywhere (how they work: `CLAUDE.md`, "Readouts of a run"), with the warning lights, which Adam finds fine. New: live gap to the best lap, slip angle and chain at the car, a size setting for computers and tablets. With the phone upright the ring stands in front of the car, because the pedals are behind it. Never seen on a real phone. Pictures of the HUD in 5.9: `docs/hud/`.
- `/test/` is put together on the branch `claude/project-thread-fi2ryi`: join other branches there, `npm run build:test`, and only `test/` goes to `main`.

## Release 6.0, Dec 27: live

- Added on Adam's word just before it went out: off-road tracks only for trucks and SUVs ("We don't need to be taking the GTD off jumps"), a start screen that asks for on-road or off-road, and slow camera shots of the two cars behind it. How they work: `CLAUDE.md`, "Two sides". Not judged by Adam yet.
- Adam, Dec 27, after driving the tuning test page: "Ship ship ship". It holds everything on `/test/` plus suspension tuning and the tire meters. What's New is written in `app/data/whats-new.json`. The tighter database rules (`firebase/firestore.rules`) still have to be published by hand in the Firebase console; the game works with the old ones too.
- **New, from `claude/project-thread-vskbp8`: Volk Racing TE37** as a wheel style (`docs/te37.md`), shaped by size and offset, with an offset slider under GARAGE, Wheels. Adam, Dec 27: "Volks are decent"; since then the 14 and 15 inch ones have the shape Adam linked, and `te37v` is a second style. Those two are not judged yet.

## In the next release: on `/test/` since Dec 27, 11:18 AM ET, from `claude/project-thread-vskbp8`

- Adam, Dec 27, after trying it: "Good and good choice of other wheels roll it in". That is a yes to including it; ask before pushing a release. The start download is at 3.050 of 3.05 MB: something has to be loaded later first.

- **Wheels of real makers**: Enkei RPF1, RS Watanabe R-type, TE37 Gravel, BBS RS, Work Meister S1, all with their real sizes and offsets, darker tires with raised lettering that stretch or bulge with the rim (`docs/wheels.md`, `docs/tyres.md`). Adam asked for them on Dec 27.
- **Real specs of every car** (`docs/vehicle-specs.md`, `node tools/vehicle-specs.mjs`). Corrected from it, tried by Adam on `/test/`: the gears of the Dark Horse, Mach 1, Ford GT and Corvette are the real ones (their road tests are still met), and the Raptor R is the 2024 truck with 720 hp (`RATIOS` and `NEWER` in `physics/drivetrain.js`). The automatic gearbox leaves out a lower gear that spinning tires would have at its redline at once (`holdGear()`). The drift bot drives as before.
- What's New, three lines: ["Real wheels", "Enkei RPF1, RS Watanabe, BBS RS, Work Meister S1 and the TE37 Gravel join the TE37, each in the sizes and offsets it is really made in, with your car's number of lugs."], ["Real tires", "Darker rubber with raised letters and the size on the sidewall. Narrow tires stretch over wide rims, wide ones bulge."], ["Real gears", "The Dark Horse, Mach 1, Ford GT and Corvette have the gear ratios of the real cars, and the Raptor R has the 720 hp of the 2024 truck."]

## On trial on `/test-shop/` since Dec 27, from `claude/project-thread-ddwlg6` (6.0 with the wheels above; not in the live game)

- **SHOP and SETUP** (`docs/parts.md`; Adam picked "Shop and setup" on Dec 27): real parts for each car with their figures shown before you fit them, five simple settings, all sliders opened by parts, Free build off the online boards. Upgrades in levels are gone and paid back. Do not release without Adam's word.
- **Tuner shop** (`docs/tuner-shop.md`): the car stands in it on GARAGE, SHOP, SETUP and the Workshop. Adam, Dec 27: likes the figures before you fit a part, "we really need a tuner shop environment for that like the other games". Adam's first look, Dec 27: "a step in the right direction"; the truck seemed to float, no lift was to be seen, and settings were hit while swiping sideways. All three are changed; not judged again yet. v4.8's Workshop could raise the car on a lift, ours only has them standing there. Offered next: a camera that moves to the part, a dyno sheet, pictures of the parts.
- Before the next build of `/test-shop/`: merge `main` (6.1, c93ddd2) into the branch. Start download there is 3.033 MB, track drawings moved to `app/data/track-drawings.json`, and `src/crafting.js` loads the Workshop's functions from `workshop/tools.js`.
- To judge: prices (a fifth of the dollars, in credits), whether Simple is enough, and whether locked sliders are welcome.
- What's New, five lines: ["Tuner shop", "Your car stands in a workshop while you pick, build and set it up."], ["Parts shop", "Real parts for each car, from pulleys and coilovers to tires, each with what it does to the car before you fit it. Your old upgrades are paid back in credits."], ["Set the car up", "TUNING is SETUP now. Five simple settings, or every slider that your parts open, with a before-and-after test drive."], ["Free build", "Opens every slider without parts, as before. Those runs stay off the online boards."], ["Garage", "Cars, paint and wheels."]

## Next

- **Screen shake and mountain roads**, on the test version; Adam, Dec 27: "Much better.  Put it in next release": roads without steps, and only big hits, rollovers and real jumps shake the picture (`shakeView()` in `physics/events.js`). Pinned by Adam: Haruna's surroundings from pictures or OpenStreetMap.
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
