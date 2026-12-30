# Handoff

Overwrite this file at the end of each session. One page at most: what is in flight, not history.

**Updated:** Dec 29, 2026. **6.7 is released** after Adam's "Yes ship" (for 6.7 only). **6.9 (with 6.8 in it) is on `/test/`** and waits for Adam. Adam wants to try each version from one list, instead of many test pages.

## Now

- **6.8**, part of 6.9 now; **there is no go-ahead to release it**. In it: Endless Rockies with caves (`docs/endless.md`), the Rockies in the off-road park (`docs/offroad-park.md`), scenery drawn further where the camera looks, corrected lamps of all 17 cars (`docs/lamps.md`; Adam: "Looks good, it's improved") with the BEAMS coupe's headlight fix, and wildlife (`docs/wildlife.md`; Adam on the squirrel and how rare they are: "Perfect"). The Rockies and the further scenery are not judged by Adam. In the Rockies live mule deer and hawks, no squirrels: the pine squirrel there needs a model of its own. The park's parked trucks are visible again (solid but invisible since 5.9, also in the live 6.7). Nothing of it was measured on a phone.
- **Not joined, on trial**: Woodward (`claude/project-thread-ffovj9`), then on top of it the Michigan Central drift map (`claude/project-thread-jhvncy`, `/test-central/`, for a version after 6.8, not judged by Adam; since Dec 29 evening with today's station as a second map, `mctoday`, lit at night; its `firestore.rules` have shortest laps for both, 12 and 15 s, to be published by hand; `docs/michigan-central.md`), the crash lab, the exhaust tool. Both have their own fix for the parked cars (`rise` in `parked.js`): keep `standing()` from `contact.js`. A new `firing.wasm` must be built with 1dadb07 (the deeper BEAMS coupe) in it. A branch that changes a car's file: take that file, then `tools/lamps.mjs <id>` and `tools/squeeze.py <id>`.
- **6.9** is on this branch and on trial at `/test/`; **no go-ahead to release it, nor 6.8**. In it: 6.8, the clouds (`docs/clouds.md`; Adam: "Fps is fine on clouds, roll them in") and the repairs Adam agreed to before the Detroit maps: even Drift steering, stiffer truck tires, published turning circles, the racing line in dips, even slow motion, the phone test (`?phonetest`). **To release 6.8 alone, start from commit c5f117b.** The full release check of 6.9 passed on Dec 29 (all parts, screens only on an upright iPhone); after further joins run it again.
- **Burn Yard, for after 6.9** (`claude/project-thread-y5aru7` at e06d0fa7, `/test-burnyard/`, `docs/burn-yard.md` there). Adam, Dec 29, in its thread: "Play test is fine add" (cmsg_01BdFfoqpP9QiZupuZpwDjQNRo2FtRTQrU5enkcaeoQGXZ). That is for the Burn Yard only and releases nothing. Its branch also holds Woodward, Michigan Central and M1 Concourse, for which there is no word to join yet: ask before joining the whole branch. The yard needs Michigan Central's drawn core. Its thread's handover:
  - Take Michigan Central from `claude/project-thread-jhvncy` (e938354a, newer), Woodward from `claude/project-thread-ffovj9` (still being worked on), `still-shade.js` and its hooks from the light's branch (it keeps the yard's fixed box; never run together).
  - A trial merge with 9e58358b conflicts in 15 files: load.js, boards.js, session.js, car-mesh.js, life.js, materials.js, others.js, parked.js, stage.js, surface.js, track.js, venues.test.js, handoff.md, car-shade.mjs, venues.mjs. The thread offers to do the yard's part on a base we name.
  - After it: `circuits/solid.mjs` and `venues.mjs` for burnyard, `track-cards.mjs`, tests burnyard, venues, world; with the things that break also `node tools/loose.mjs burnyard` (its `CAP_KIND` lines are placeholders).
  - Triangles: Tandem from the GT40's cockpit takes 539,500 of 540,000, likely over with 6.8 and 6.9: tell the thread the number, it trims the yard. Rules: shortest lap 3 s, to publish by hand.
- **Light, for after 6.9** (`claude/project-thread-t6jc3l` at 950a2f22, `/test-light/`, `docs/light.md` there): shadows of buildings, livelier asphalt, night lamps. Adam: "Looks great, the only consistent low I got was around 45fps, so serviceable"; no word yet to roll it in. Do not join before 6.9 is settled. Start download 3.037 MB there, so the next joins need savings. Of `still-shade.js` and the `CITY` list keep its versions, not those of the Burn Yard and Michigan Central. Its browser check of all cars and tracks has not run.
- **Things beside the tracks that break** (`claude/project-thread-iv2uxo`, `/test-smash/`, not judged by Adam) are ready for after 6.9: after joining run `node tools/loose.mjs`, then with `--check`; measure the start download, about 3.049 MB with the clouds by estimate.
- **6.7** (Adam, Dec 29: the long message on start page, halves, name, game types, lobby music and sound), put together on `claude/project-thread-ddwlg6`: the name "It's a Car Game", start screen in two halves with their own cars, tracks, game types and colours (`docs/start-page.md`), the BEAMS coupe, a quicker garage, sound that comes back after the background (`audio/awake.js`), another first song each time. Nothing of it was measured on a phone. Nine smooth jazz songs by Kevin MacLeod are in the lobby (CC BY 4.0: keep the credit in `music/CREDITS.md`, HELP and the tags); Adam has not commented on them yet. Off-road Race has one track so far. Start download 2.978 of 3.05 MB.
- **AE86 BEAMS coupe** (`docs/ae86-beams.md`; Adam, Dec 29: "Add the ae86 beams coupe we just added to the assets folder"), in 6.7. Adam on its sound, made slightly deeper: "Ae86 sounds great". A car of its own from Adam's file, the hatch stays. Weight, times and grip are estimates. Its engine is fitted to one recording from inside such a car; nobody has judged it by ear. Not measured on a phone. The engine in the file waits for hoods that open.
- **Start download 2.974 of 3.05 MB**: the Mustang's files are packed tighter (`tools/squeeze.py`; the other cars' could be too, about 8% each), and the engine simulation is 14 KB smaller, sounding the same.
- **6.6**, checked in full in groups; frame rate not measured on a phone: second round of truck accessories (`docs/accessories.md`), adventure trailer (`docs/trailer.md`; Adam on its pictures: "Good enough. Ensure the physics are correct in terms of weight and etc", checked since), calmer Drift turning at medium-low speed (`FAR` in `tyres-sim.js`; a slide held with part steering runs faster and wider now).
- **Drawing limit**: a fully equipped truck with trailer took up to 590,000 triangles in the park, now 518,000 of 520,000 (`docs/offroad-park.md`, last section). Water's look loads with its tracks, start download 3.044 of 3.05 MB.
- **Also in 6.6: Mustang GTD, Mach 1 and Bronco made again** from Adam's own files (`docs/file-cars.md`), with full cabins. Adam picked those files on Dec 28 knowing that they seem to come from other games, and looks for better ones: the three scripts are written so that another file can take their place. Size, wheels and mounts are the same as before. Not judged yet, not measured on a phone.
- **6.4** (Dec 28, after Adam's "Yes" for 6.4 as on `/test/`): the Nissan Silvia S13 (`docs/silvia-s13.md`; nobody has listened to its engine yet, and from the seat it is duller in the high notes than the recording; no wing on the trunk) and new tires and sizes (`docs/tyres.md`, `docs/wheel-sizes.md`). The off-road accessories and Timber Ridge are in it as well. Start download 3.028 of 3.05 MB.
- **Timber Ridge** (Adam, Dec 28: "Expand the off-road park with some technical wooded overlanding trails, and a snow area"), in 6.4: four trails, Snow Lab, snow physics (`docs/offroad-park.md`, `docs/snow.md`). Both simulated trucks finish every trail. Adam has seen pictures, not driven it. Not measured on a phone; on the software renderer a picture of the old trails takes up to 9% longer. Adam drove it on Dec 28 (trees lose detail early, trunks vanish, trails need edges, ruts and signs): all four done in 6.5, also for Endless Trail, where hidden trunks caused wrecks (`docs/forest.md`, `docs/offroad-park.md`); not judged yet. Next to do there: angular loose rocks in the creek, more undergrowth.
- **Endless Dunes and Endless Trail** (Adam, Dec 28: "Let's work on endless dunes and endless trails mode [...] average speed and distance traveled and number of flips and for dunes amount of airtime"), in **6.5**, live: `docs/endless.md`. Not measured on a phone. Own choices, not judged: names, sizes, the order of countries, 100 credits a mile, the second RECOVER that sets the truck past an obstacle. Start download 3.034 of 3.05 MB.
- **6.5 also has**, from Adam's playtest of 6.4 on Dec 28 ("Seems fine" on the test page): the shop's lift and the start screen's slow shots move with Reduce Motion on too (`docs/tuner-shop.md`), tree trunks and clearer trails, calmer Drift steering off the line (`tyres-sim.js`).
- All checks of 6.5 passed on Dec 28 (909 unit tests, every car and track, all parts, 16 screen sizes). The GT40's cockpit in a race on Haruna takes 530,000 to 535,000 triangles, in 6.4 as well: earlier checks measured it before its cabin had come. The check now waits for the cabin and allows 540,000 there, as from outside.
- **6.3** on top of 6.2: slow shots before and after a run (`docs/race-start-and-finish.md`), the GT40's cabin made again (`docs/gt40.md`), the RedCow livery (`docs/car-look.md`), nine fixes for controls and menus on every device ("Touch pedals" to "Size of the menus" in `CLAUDE.md`). Start download 3.042 of 3.05 MB.
- Adam said yes on Dec 28 to the nine device fixes in this version; tried on simulated devices only. Race start and finish: Adam picked the idea, not judged yet.
- 6.2 on top of 6.1: parts shop, setup page and tuner shop with a lift (`docs/parts.md`, `docs/tuner-shop.md`), the new look of the cars (`docs/car-look.md`), real dirt grip (`docs/soft-ground.md`), buttons beside a held pedal (`input/second-finger.js`), the F1 car's livery, and four cars: GT40, Shelby GT500, 911 Turbo S, BMW 525i (`docs/gt40.md`, `docs/gt500.md`, `docs/porsche-turbo.md`, `docs/bmw-525i.md`), with parts of their own.
- It starts the online season `v6.2` empty, and sets lap and stage times and ghosts on dirt aside once (`core/new-grip.js`, `save.before62`).
- The 911 Turbo S engine is corrected with recordings (`docs/engine-sound.md`); Adam has not heard it yet. The BMW on the gas is not compared. Doors, hoods and trunks of the new cars are kept as `panels` and do not open yet.
- **Off-road accessories** (`docs/accessories.md`), in 6.4. Adam, Dec 28: "good start", but snorkels and racks must fit and look right, and more parts such as awnings. Second round, in 6.6: snorkels, racks and lamp mounts made again beside photos, eight more parts, tent and awning that unfold when parked. Not judged yet.
- 6.1 on top of 6.0: the 12 real circuits and the Dearborn handling course from map and height data (`docs/real-circuits.md`), scenery, trees and surfaces of each region (`docs/own-scenery.md`, `docs/trees.md`), grown trees with shade, glow and sun rays (`docs/forest.md`), wet roads that mirror (`docs/wet-roads.md`), sense of speed (`docs/speed.md`), a sharp picture from fewer pixels, on by default on phones (`docs/rebuilt-picture.md`), wheels of real makers and real tires (`docs/wheels.md`, `docs/tyres.md`), real gears and specs (`docs/vehicle-specs.md`).
- Loaded when first needed: the drawings of the tracks (`data/track-drawings.json`) and the workshop's tools (`workshop/tools.js`), and the look of the park and the mountain roads (`world/build/door.js`).
- The tighter database rules (`firebase/firestore.rules`) are live in Firebase since Dec 26 and the same as the file here; they accept boards of 5.9 to 9.99.
- Japan's mapping agency (GSI) has not said whether a public game from its heights needs approval. Adam released Minami knowing that. If the agency asks, take the track out. Keep its credit in HELP and README.
- Going back to v4.8 takes one command and a push: "Releasing" in `CLAUDE.md`.
- `/test/` is put together on the branch `claude/project-thread-ddwlg6`: merge `main` first, `npm run build:test`, and only `test/` goes to `main`.

- **Tires** (Adam, Dec 28: real sizes are a priority, "find another tire or two and a mud terrain off road tire"), in 6.4: a mud-terrain for trucks, treads of their own for the RE-71RS and A055 of the SHOP, and a size that changes gears, grip and weight (`docs/tyres.md`, `docs/wheel-sizes.md`). Adam has not seen it. Times of cars on other sizes than their own change.

## Not judged yet: the shop, new in 6.2

- **SHOP and SETUP** (`docs/parts.md`; Adam picked "Shop and setup" on Dec 27): real parts for each car with their figures shown before you fit them, five simple settings, all sliders opened by parts, Free build off the online boards. Upgrades in levels are gone and paid back. 
- **Tuner shop** (`docs/tuner-shop.md`): the car stands in it on GARAGE, SHOP, SETUP and the Workshop. Adam, Dec 27: likes the figures before you fit a part, "we really need a tuner shop environment for that like the other games". Adam's first look, Dec 27: "a step in the right direction"; the truck seemed to float, no lift was to be seen, and settings were hit while swiping sideways. All three are changed; not judged again yet. v4.8's Workshop could raise the car on a lift, ours only has them standing there. Offered next: a camera that moves to the part, a dyno sheet, pictures of the parts.
- **Lift under the car** (Adam: "Yeah let's give it a try"): `shop/lift.js`; up by itself for Suspension and Drivetrain in the SHOP, elsewhere with the button at the car. Adam, Dec 27: "Make sure lift is appropriate animated, and doesn't go as high", so it now stops when the wheels are 0.3 m off the floor and the camera never looks under the car. First look on the iPhone, Dec 27, 9:10 PM: paint black, grey blocks in the floor, lift up without the car. Causes found and fixed (`docs/tuner-shop.md`); two later pictures from the phone (10:12 and 10:14 PM) show no black paint and no blocks, Adam: "appears to be more gone".
- To judge: prices (a fifth of the dollars, in credits), whether Simple is enough, and whether locked sliders are welcome.

## Next

- **Track scenery**, Adam on Dec 27: "Better, we can pick up further refinement later". Ideas: bridges over the track, painted run-off, full paddocks; Haruna and Irohazaka are 1.7% too small and Haruna is 9.8 m wide instead of 7. Frame rate of the rebuilt circuits on a phone is not known.
- **Forest and light**: Adam on an iPhone 17 Pro, before the last steps: "FPS is similar but feels smoother with less dips", about 45 in a spin in rain at golden hour. Not judged yet: trails gone, depth of the leaves, sense of speed.
- **Start screen** of 6.0 with On-road and Off-road and the camera shots behind it: not judged by Adam yet.
- Pinned by Adam: Haruna's surroundings from pictures or OpenStreetMap.
- **Driver aids**: opponents still use the simple limit; no figures from a phone.
- **Wheels**: Adam may supply rim models (what a file must be like: `docs/wheel-sizes.md`). Assumed: rim widths of the GTD and the RB22.
- **Left from Astra's review**: the tyre formula wants the outside diameter, not the rim (`tyre-pressure.js`), which moves the ramp travel; rut drag for each wheel; rolling resistance in Drift.
- **Photo textures**: a picture takes 25 to 50% longer on the software renderer. On Adam's iPhone 17 Pro, Dec 25: 60 pictures a second, LOW about 40; Adam pinned it ("40 is fine for now"). No loose rocks at Hell's Gate yet. `drive-next.mjs` takes about half as long again.
- **Tipping**: only where the crawling model drives (park, rock trail, river). Trees and rocks still do not trip a truck.
- Dunes: our own choices, not judged by Adam, are the piece of the dunes, the third whoops, sizes of the jumps and names.
- **Off-road park**, if Adam wants more: Granite Gully, a shelf road, Timber Run, Anvil Canyon, a gravel pit.  Picture time in the park rose 17% in the middle on the software renderer; not measured on a phone.
- **Tyres**, pinned by Adam, Dec 24: the same tyres for opponents, tandem car and ghosts; how soft ground and tyre squish work together; counter-steer help and speed-sensitive steering as "driver aids", perhaps in TUNING, with good defaults off-road. An outside review by another AI (Astra) is done, see above. Adam wants to talk about how limits such as the 3 MB start download were set.
- **Simulated engine sounds** (`docs/engine-sound.md`), new in 5.7. Adam on the sample page: "a definite improvement"; not heard in the game yet. Ask how it runs on the phone: the cost was never measured there. Settings, Sound, Engine sound goes back to the earlier sounds.
- **Sound in the driver's seat**, on branch `claude/project-thread-6cdglw`, on `/test/` (`docs/engine-sound.md`). Adam, Dec 26: cartoon car great, trucks fine, Dark Horse "still sounds like the old sound inside". Its engine mounts drowned the exhaust; changed (the GTD too), Adam has not heard it yet. The Mach 1 has the same trait and is unchanged. Adam will listen to the wind later.
- Not judged by Adam yet: the water in the Proving Ground's crossing. Water in own tracks and on the other dirt tracks is still the old flat splash.
- **Real dirt grip**, new in 6.2: high range has 0.68 too, for opponents and the racing line as well, plus the push of earth that piles up in front of a tyre sliding sideways ("The same earth in high range" in `docs/soft-ground.md`). Trucks turn about 45% wider at the same speed and lap Badlands 13 s slower. Adam has not driven it; in 5.3 they found that trucks with this grip did not turn enough. Lap times on dirt no longer compare with old ones.
- The cockpit view: Adam said "not right atm in some cars". Ask which zoom and height they end up with; they could become the usual ones.
- Opponents leave no ruts yet. Two limits in `jumps.test.js` are a little wider for the soft ground (0.09 s, 32).
- Counter-steer help only steers now, with the same numbers for every car and truck, and never touches the gas (Adam, Dec 27). So at full gas on dirt trucks slide at about 24 degrees with opposite lock again, instead of 9 with the wheels in the corner; Adam has not driven it yet. ABS, traction and stability control still do nothing on dirt.
- On phones, a truck with LOW and LOCK has its own places for messages, drift zone and grade (`:has(.ranges)` in `hud.css`); `drive-next.mjs screens --part=layouts` checks a car and a truck.
- Soft ground and water have no measured frame rate on a phone. Adam on the soft ground: "It works fine". Settings > View turns the holes off.
- `drive-all.mjs proving` reports jumps up to 16 m high (full gas over the 60% hill) and RECOVER that does not help on it (road cars in Drift need a run-up there). Both are as they should be.
- The car files Adam added on Dec 22 appear to come from commercial games and are not used.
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
