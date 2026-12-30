# Handoff

Overwrite this file at the end of each session. One page at most: what is in flight, not history.

**Updated:** Dec 30, 2026. **6.9 (with 6.8 in it) is live** (PR 33, main ecc38d22). **7.0 is on `/test/`**, put together on `claude/project-thread-ddwlg6`, and waits for Adam's own go-ahead. Adam wants to try each version from one page, not many.

## Now: 7.0

- In it: Michigan Central (`docs/michigan-central.md`; Adam on today's station: "Seems better let's call it done for now"), M1 Concourse (`docs/m1-concourse.md`; "Good frame rate good too"), the Burn Yard (`docs/burn-yard.md`; "Play test is fine add"), Woodward from 12 to 14 Mile (`docs/woodward.md`; "Fps is fine, and so far so good", "Great much improved" for the traffic cars; **the mile from 12 to 13 Mile is not judged**), the light (`docs/light.md`; "Looks great, the only consistent low I got was around 45fps, so serviceable"), things that break (`docs/destructible.md`; "track destruction checked"), the new people (`docs/people.md`; "A real upgrade, good") and gears that no longer overrev the engine under braking (`app/test/downshift.test.js`).
- Joined after Adam's "Yes" of Dec 30, 9:35 AM ET (to the question whether what they drove that morning goes into 7.0; it releases nothing): real grip in Drift, counter-steer help as caster (Adam: "it's much much more controllable now"), factory set-ups, caster, camber and pressure sliders, units (all in `docs/suspension.md`), from 1d110ce2 of `claude/project-thread-877kah`. With it came the two Dark Horses (`docs/dark-horse.md`); the SC is its second version (bf519857 of `hfadhh`), on which Adam still wants changes: wing, no lip on the deck lid, spokes, seats, softer edges in front.
- Tight courses with the real grip: the drift bot never spins, but slides about a third less on Michigan Central, M1 and the Burn Yard than before and gets stuck in the Burn Yard, also because it floors the gas in every bend. The thread on side changes knows. `burnyard.test.js` asks for wider doughnuts at a third of the gas since then.
- New in the join, not judged: parked cars, signs, bus shelters, containers' fences and tire walls of these maps give way too (`parkCar()` in `world/build/capture.js`, kinds `parked` and `motorhome`); shadows of broken things vanish. Nothing of the joined version has been measured on a phone.
- Before a release: every car and track in `drive-next.mjs`, `firebase/firestore.rules` published by hand in the Firebase console (shortest laps: mcentral 12 s, mctoday 15 s, m1concourse 31 s, burnyard 3 s).
- The new people were drawn twice in every picture (three.js does that with what is two-sided and see-through, unless `forceSinglePass`), now once. In Tandem with the AE86 every map stays under 520,000 triangles; with the heaviest cars Detroit takes up to 552,000. `drive-next.mjs` waits for the people since then.

## Waits for Adam's word, not in 7.0

- Side changes in Drift, the real turning resistance and the steering wheel that may be let go (`claude/project-thread-877kah` from 69712e37 on; on `/test-tires/`, there with the drift switch of `j9wfap`): for the version after 7.0. Adam on Dec 30, after driving it on the phone: "Let go wheel feels much more realistic." Open: whether the help should catch from 15 instead of 25 degrees (section 6 of `docs/drift-evidence.md`). Beside two nearly stock cars on film: section 5 of `docs/drift-evidence.md`. What it shows: at 80% help our cars cannot stand as deep in a slow turn as the real Mustang, at 20 to 50% they can, and our tyres smoke too much below 20 mph.
- MotorLand SP (`claude/project-thread-xffilb`, source only, with `j9wfap`, `ow8w11` and `877kah` merged in): the real course, Drift's default track from there on, with its judged run and the new tandem drivers (`docs/motorland.md`, `docs/tandem.md`). On trial on `/test-motorland/`, since Dec 30, 1:25 PM ET with 141 newly made parked cars (`tools/parked/`, `render/lot.js`; Adam: good), Practice without zones and the angle kit (neither judged yet, nor is tandem there). Tandem with the AE86 is its heaviest view, 504,000 of 520,000 triangles. Adam read 30 FPS and less in the cockpit in its infield (iPhone, Dec 30): since then what the cabin hides is not drawn and trees come nearest first (`docs/rebuilt-picture.md`), 27% less work per picture here, not read on the phone yet. The rule for its shortest lap in `firebase/firestore.rules` is not published. The branch also keeps the lap times of a new player's first visit, which the live game puts aside at the second (`FRESH` in `core/new-grip.js`).
- Tandem (`j9wfap`; on the let-go wheel, on trial on `/test-tandem/`), drift zones with Irwindale (`ow8w11`), the third round of the Dark Horse SC (`hfadhh`), smoke and skid marks (`iddwa8`), driver (`stypd4`), damage while driving (`hxqnjt`). Each branch has its own notes in `docs/`.
- One switch for drift, and the "Angle kit" in SETUP, Mode (`j9wfap`, `docs/drift-mode.md`): Adam asked for it on Dec 30 and has not driven it yet. On `/test-tires/` with the let-go wheel of `877kah`, which this branch has too.
- Adjustable Ackermann in the angle kit (in degrees at full lock, which Adam asked for on Dec 30), and every car's factory Ackermann without it (`claude/project-thread-l0id4v`, on `877kah` and `j9wfap`; "Ackermann" in `docs/suspension.md`): on `/test-ackermann/`, for the version after 7.0. Adam asked for it on Dec 30 and has not driven it yet. Only the Silvia S13's figure is published. bd8112d8 there fixes an error in 7.0: hitting a marker pole on MotorLand SP stopped the run.
- Shallow slides (Adam, Dec 30: below 15 degrees the car snaps back; grip cars should rotate): measured, nothing changed. Two fixes proposed: rear grip by tyre widths and weight instead of `ROAD.rear`, and a catch from 15 degrees in `CATCH`. Section 7 of `docs/drift-evidence.md`. The tandem thread wants to know when `CATCH` changes.
- 21 old test pages were removed from `main` on Dec 30 (459d238e); their last state is in bb005386.
- Not run yet for 7.0: `cockpit`, `replay`, `report`, `workshop`, `builder`, `screens`, and every car and track one by one. They are due before a release.
- The SHOP's prices, whether Simple is enough, and whether locked sliders are welcome.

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
