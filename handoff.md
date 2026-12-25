# Handoff

Overwrite this file at the end of each session. One page at most: what is in flight, not history.

**Updated:** Dec 25, 2026. 5.7 is the current version (Adam: "Yes, it should go live").

## Now

- 5.7 on top of 5.6: Red Fins Trail Park with its Surface Lab and water showcase (`docs/offroad-park.md`, `docs/surfaces.md`), new tyres and tyre pressure (`docs/tyres.md`), sparks, stones and dust, sliding on the roof (`docs/soft-ground.md`), wheels' mass counted right in low range, no more ruts turning up elsewhere (`render/hollows.js`), a smaller start download.
- It starts the online season `v5.7` empty. Lap and stage times on the device stay.
- Japan's mapping agency (GSI) has not said whether a public game from its heights needs approval. Adam released Minami knowing that. If the agency asks, take the track out. Keep its credit in HELP and README.
- Going back to v4.8 takes one command and a push: "Releasing" in `CLAUDE.md`.

## Next

- **Automatic gearbox**, on the test version, not released (Adam has not said yes): at full gas it went up and down between two gears, up to 18 times a second, because the tyres turn slower while a shift takes the drive away. `holdGear()` in `physics/clutch.js` now counts the slip of a pushing tyre. The GTD reaches 100 mph in 6.3 s instead of 7.7, and 190 mph in 30 s instead of 159. `test/gearbox-hunt.test.js`. What's New line: "The automatic gearbox no longer jumps between gears at full gas. Some cars are quicker for it, most of all the GTD."
- **Small fixes from Astra's review**, picked by Adam on Dec 24, for the test version (he paused the release while he is testing): stability control turned the car into a slide on the four-tyre model (Drift, dirt), now out of it; what a run leaves on a dirt track no longer stays in memory (12 MB each); rolling tyres throw a tenth of the dirt; ruts are complete after switching detailed ruts on; help texts of the two steering aids; no boost bar in low range. Not done, a change of its own: the tyre formula wants the outside diameter, not the rim (`tyre-pressure.js`), which moves the ramp travel; rut drag for each wheel; rolling resistance in Drift. What's New lines: "Stability control now calms a slide in Drift and on dirt. It used to make it worse." and "Rolling tires throw less dirt, and ruts stay when you switch detailed ruts off and on."
- **Pedals in low range**, asked for by Adam on Dec 24, for the test version: brakes from the trucks' real discs and pistons with a real pedal curve, a throttle plate that gives every place of the gas its own speed, no accidental reverse while creeping down, hill starts without rolling back (`physics/truck-pedals.js`, `docs/low-range.md`). `SOFT` there is the one free choice if Adam wants it softer or sharper. What's New line: "Low range has finer gas and brakes: inch down the steepest hills with your thumb."
- **Frame rate counter**, asked for by Adam on Dec 24, for the test version: Settings > Developer > Show the frame rate (`ui/frame-rate.js`): average, slowest single picture of the last 10 seconds, share of the full sharpness. Off by default. What's New line: "Settings, Developer can show the frame rate."
- **Dunes and Hell's Gate** in the off-road park, asked for by Adam on Dec 24, for the test version: real dunes of Silver Lake with whoops, climbs and jumps, a narrow fin and Hell's Gate, all from laser heights; START ELSEWHERE in the pause panel and "Start at" in the menu; far ground is drawn rougher (heaviest view 453,000 triangles instead of 517,000); no dark lines on crests any more (`surface.js`). Our own choices, not judged by Adam: which piece of the dunes, the third whoops, sizes of the jumps, names. After Adam's first drive (Dec 25): Hell's Gate is a tight V with a crack that has to be straddled, whoops also between the big dunes, and a ramp (Way Back Up) at the foot of the far dune, whose face stays 60%. What's New lines: "Silver Sands: real sand dunes from Michigan, with climbs, whoops and jumps. Air down first.", "Hell's Gate: a narrow fin and the famous V-shaped climb from Moab." and "Choose where to start in the off-road park."
- **Hell's Gate, a touch steeper**, asked for by Adam on Dec 25, for the test version: the climb has 49% over 100 ft instead of 40%, at the same height (`CLIMB` in `tools/park/make.py`), its two steps lie at 538 and 544 m. The camera no longer cuts into walls close beside it, which showed as a flat grey area (`nearOf` in `render/camera.js`).
- **Photo textures and generated rocks**, asked for by Adam on Dec 24, for the test version: Poly Haven photos on ground, roads, rock and walls, most of all on dirt, sand, gravel, mud and grass, which matter most to Adam; loose rocks worked out in two kinds. On the software renderer a picture takes 25 to 50% longer. Ask for the frame rate on the phone (`/test/?track=park&fps`) with "Photo textures" in Settings, View on and off; if it is too slow, leave them off on phones or draw fewer layers. No loose rocks at Hell's Gate yet. `drive-next.mjs` runs take about half as long again, so give them more time. What's New line: "Dirt, sand, gravel, mud, grass and roads now look like the real thing, and rocks have real shapes."
- **Dust, water and dirt through trucks, patches on the Bronco**, reported by Adam on Dec 25, for the test version: `render/cover.js`, `physics/under-body.js` ("The car in the way" in `docs/soft-ground.md`), and shadows on panels that face inwards in the model (`SUNLIT` in `render/materials.js`). Not judged by Adam yet, not measured on a phone. What's New line: "Dust, spray and dirt no longer show through the truck, and the Bronco's paint has no dark patches in the sun."
- **Tipping in soft ground, sand waves and body marks**, asked for by Adam on Dec 25, for the test version: soft ground pushes on the side of sliding tyres, so fast sideways slides in sand and mud can flip a truck; sand piles up in front of them as that force rises; roof, sides, bumpers and wheels leave marks (`physics/plough.js`, `physics/body-marks.js`, "slide or tip" in `docs/soft-ground.md`; tipped slightly too easily for Adam, so the push was put right the same day: loose sand from about 23 mph instead of 18, firm sand 45). Only where the crawling model drives: park, rock trail, river. Not judged by Adam yet, not measured on a phone. Trees and rocks still do not trip a truck. What's New line: "Slide sideways too fast in deep sand or mud and your truck can dig in and roll. Watch the sand pile up first."
- **Before the full check of the next release**: with the photo textures the skid pad runs at 2 pictures a second on a slow cloud machine, and its check then times out (Dec 25). `sharpness.js` ignores pictures that take over 0.25 s, so it never makes the picture smaller there. A run of such pictures should count, a single one not. The start download could not be measured that day either.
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
