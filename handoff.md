# Handoff

Overwrite this file at the end of each session. One page at most: what is in flight, not history.

**Updated:** Jan 2, 2027. **7.2 is live** (PR 36, Jan 2, after Adam picked "Release 7.2 now"). That go-ahead was for 7.2 only. Nothing is on trial on `/test/`: it holds the same game as 7.2. New work starts from `main`. Adam wants to try each version from one page, not many.

Not in 7.2: the Endless Rockies' second round (`claude/project-thread-rvdlqy`, `/test-rockies/`), driving with friends (`/test-friends/`), `/test-controller/`, `/test-background/`.

## In 7.2, now live

The four parts below: the simpler game with real grip, the prepped Drag Strip, USAIR and Grange, and the drawing of the Ackermann angles (`ui/ackermann-view.js`).  `BOARDS` is 7.2: grip and drag times changed.

- Ford Racing is off everything (Adam, Dec 31 and Jan 1: "Just remove the ford racing specifically for now"): start banner, long signs, both towers, the flags beside the older tracks and the films of the start page's road car say the game's name. The Dark Horse billboards and the Go Like Hell signs stay.
- The F1 car is out of Drift, tandem and the angle kit (Adam, Jan 1: "Remove f1 from drift just in case"): `garage.drifts()`, `suited()` in `core/sides.js`, `drive-next.mjs menu --only=formula`.
- Joined on Jan 1: clear lanes at USAIR and MotorLand SP (`trbno4`), steady camera in tight drifts (`sdbngk`). The counter-steer help no longer steers tight drifts open (`DEEP` in `tyres-sim.js`, 1876d16b of the same branch; Adam picked "Add it to the test version", for the test version only). Not driven by Adam yet.
- The AE86 BEAMS coupe revs to 8,200 (Adam, Jan 1; b55eb026 of `vxa0g8`), and the Endless Rockies' frame rate fix is joined (fa10fc4f of `rvdlqy`). Neither read or driven on a phone.
- STOCK buttons, ride height to -50 mm or lower, the Ackermann slider below its drawing and starting at stock are joined (d2873bfe of `l0id4v`; Adam, Jan 1). Drift changes a little with stock Ackermann.
- Wheels (73b969b0 of `ow7lh2`; Adam, Jan 1, on the pictures of all changes: "Looks great"): calipers clear of every wheel, no wheel below stock diameter, Work Equip 01, 03 (asked for as "04", which Work does not make) and 40, SSR Longchamp XR-4, different wheels front and rear, lips as on the real ones, polished ones as mirrors. Not tried on a phone. `docs/wheels.md`.
- Film look (4c39e538 of `t6jc3l`; Adam, Jan 1: "Implement on high for the actual lift", and "Looks great" on its pictures and the wheels together): softer colors (setting "Film colors"), evening skies bright on the sun's side only, uneven road shine, headlights that show in rain and mist, smoke lit by the lamps, spokes that blur. About 3% more time per picture here, not measured on a phone. `docs/film-look.md`.
- Judged zones only at Irwindale and Road Atlanta (`claude/project-thread-xffilb`; Adam, Jan 1: "remove judging zones for now", "Maybe leave them for formula drift courses"). One word brings them back everywhere: "Where players meet them" in `docs/drift-zones.md`. Best drift scores start over on the other tracks.
- Separate brake slider works in Drift too (Adam, Jan 1: "was unable to separate the gas and brake sliders"; up to 7.1 `pedalLayout()` kept one bar there on purpose). `drive-next.mjs screens --part=layouts` checks two bars on every size.
- `firebase/firestore.rules` is live since Jan 1, 7:25 PM ET, with the shortest laps of all tracks up to USAIR and Grange, and rooms for friends: nothing is left to publish by hand.
- Ghost of the best run: off in Drift and Tandem by default (Adam, Jan 1), switch on DRIVE and in the pause menu (`ghostDr`, `ghost`; CLAUDE.md, "Ghost of the best run").
- Rows that go on sideways follow the mouse (`input/grab.js`; Adam, Jan 1: "allow the mouse to grab the track panes to scroll"). `drive-next.mjs menu --only=grab`.
- Close Chase keeps the tail in the picture whenever it is wider than high (`rise()` and `showTail()` in `render/camera.js`; Adam picked "Add it to /test/", Jan 1).
- Eurobeat 12 dB below the other music, with the switch `euroQuiet` (`BEHIND` in `audio/music.js`). The music switch for runs with friends (`friendsMusic`) is there but does nothing until `createSounds()` gets `friends()`.
- Database rules: nothing to publish for 7.2. `firebase/firestore.rules` is the file that is live since Jan 1, 7:25 PM ET (21677d99 of `08q6m9`, with Adam's "Publish it for me"): shortest laps of all tracks, and the rooms for friends of `/test-friends/`, whose code is not in 7.2. Never publish an older one, it would close those rooms.
- Adam on the kept lap and the differential, Jan 2: "Keep a lap works great and diff is fine".
- Everything is checked for 7.2 (unit tests, every part of `drive-next.mjs`, all 16 screen sizes, the cockpits one at a time); nothing on a phone yet. `/test/` was published again after the Drag Strip's controls were moved clear of each other on phones and tablets.
- **Other people's cars** (`claude/project-thread-0btg8c`, source only, on top of 7.2; Adam, Jan 1: "the GT has some serious poly issues"): the small copies of all 17 cars made anew, without torn panels, tires, windows and bars of light; "Everybody else's cars" in `docs/car-look.md`. Joined into 7.2 on `/test/`; `/test-rivals/` has them together with driving with friends. Data of all cars in `data/models-small/` changed: after a join that changes a car, `node tools/small-cars.mjs <id>`. About 9,900 triangles more with seven opponents, at most 4,600 more in the worst case; a race at Suzuka drew 517,926 of 540,000. Not judged by Adam, not measured on a phone.

## GARAGE in one place (`claude/project-thread-wthroz`, source only, joined into 7.2)

Adam picked "Everything under GARAGE" (Jan 1): Cars, Paint, Wheels, Parts, Tuning, Driver in place of 17 pages in three tabs; a missing part is fitted from the tuning list; on an upright phone the menu slides up. `docs/garage-menu.md`. Adam on `/test-garage/`, Jan 2: "New ui is much better". All tests, all menu checks and the 16 screen sizes pass; not tried on a phone. Drive modes, tunes, units and sharing open from the tune's name on the Tuning page. The lobby's button to the menu should just say GARAGE (`friends/page.js`).

## Your own lap as the lead car (`claude/project-thread-7c5csh`, joined into 7.2)

Adam, Jan 1: "let the player keep and store a solid single lap run (they can choose the lap) and store it to use as a live Tandem". KEEP A LAP in the pause menu, then Opponents, "Your kept lap". Adam on `/test-lap/`, Jan 2: "works great. and very smooth and easy to follow". Joined into 7.2 on `/test/`. `docs/tandem.md`.

## Driving with friends (`claude/project-thread-08q6m9`, source only, on top of 7.2)

Adam, Jan 1, after trying it with others: "Okay multiplayer seems to work great." On trial at `/test-friends/#friends`, second round: a lobby where the host picks the track and starts, garage and settings while the room is open, places on the grid that do not overlap, names and cars in the pause menu, music off online until switched on (`quiet-eurobeat`, which also makes eurobeat 12 dB quieter everywhere). `docs/friends.md`. Later, not now: damage between players (Adam: "I want it to in the future"). The second round is not judged, and not tried by us on a phone.

## Frame rate in the Endless Rockies (`claude/project-thread-rvdlqy`, source only, on top of 7.2)

Adam, Jan 1: "in endless Rockies mode I got gnarly drops in FPS, consistently in mid-low 30s". Ground and trails are worked out by a worker now, and the ground is in small buffers that an iPhone need not copy as a whole: "A second processor core" in `docs/endless.md`. On trial at `/test-rockies/`. Not measured on a phone.

## The Ford GT's cabin (`claude/project-thread-p8jank`, joined into 7.2)

Adam, Jan 1: "Also the Ford GT needs interior work BAD". Made new after 31 photos (`docs/ford-gt-cabin.md`), joined into 7.2 on `/test/`. Adam, Jan 1: "great ship". Not measured on a phone.

## The simpler game (`claude/project-thread-gh6wmu`)

Adam ticked 33 of 43 things to take out (Dec 31). What is gone: "What left the game on Dec 31" and "Picture quality is one choice" in `CLAUDE.md`.

- Adam drove both test pages and keeps the real grip outside Drift ("Real grip feels good, let's keep it", Dec 31). `/test-grip/` has the branch as it is, `/test-simple/` is gone. Lap and stage times on asphalt start over by themselves (`road72` in `core/new-grip.js`).
- Drift keeps leaning 20% less than real (`DRIFT_LEANS` in `chassis.js`), because the old 25% was in there too and Adam likes how Drift drives.
- Drive modes no longer change grip without a part (Adam, Dec 31). Stock, Sport / Track and Drag were the same car but for that, so they are one mode, Grip. Corners and launches stay as they were, stops now match the road tests: Dark Horse SC 70-0 in 132 ft (published 131), before 117.
- The racing line shows red sooner where bumps make the wheels light (`light` in `lineGround()`): up to 7.1 three cars that followed it left the road at the Nürburgring.
- Seen, not fixed: in about 1 of 1,000 simulated hits a piece of a fence or a stone stays 30 to 40 cm inside the Raptor's front for a moment (`physics/wreck.js`).
- v4.8's physics, its recordings and three tracks are out of the code (f02a43eb); 104 simulated runs came out exactly as before. Collider files of new tracks must not have `zflag` props, and `buildWorld()` has no `zones` option any more.
- River Crossing and the Sandstone Trail are trails of the off-road park, south of Hell's Gate (`river` and `sandstone` in `TRAILS` of `physics/park.js`; their ground is in `river.js` and `rock-trail.js`).

## USAIR and Grange

- Nobody and nothing on the road (Adam, Jan 1: "some are in the track on some layouts and there are other objects encroaching on the track as well"; `claude/project-thread-trbno4`, source only): a marshal stood in the road of USAIR's Intermediate and Full Course, rows of tires 0.6 m from the lane, MotorLand SP had cones and its pit wall in the lane. Moved, with `beside-the-lane.test.js`. MotorLand's lap runs up to 2.6 m further from the pit wall now (`docs/motorland.md`). Not judged by Adam.
- USAIR Motorsports Raceway with six layouts and Grange Motor Circuit (Apple Valley Speedway) with four, each both ways (`claude/project-thread-trbno4`; `docs/usair.md`, `docs/grange.md`). Not judged by Adam, not measured on a phone. `firestore.rules` has their shortest laps, live. The shapes of several layouts are our own conclusion: see the tables there.

## Prepped Drag Strip and burnouts (`claude/project-thread-coevhd`, on top of the simpler game)

On trial at `/test-drag/`. Adam: "Drag is good", and asked for a gas slider with a separate brake pedal, a smooth rival and one that can be beaten; all three are in since Dec 31, afternoon, not judged yet (with the shaders without `flat` values that ended the resets on the iPhone). The GT500 needs 10.61 s warm (real strips: 10.61 to 10.66) and 11.30 s cool. `docs/drag-strip.md`. Drag times get up to 0.7 s quicker. The strip's old made-up grip (x 2.2 in `effParams`) is out, no time changed with it. The stutter was in every other car, races and tandem too: `nextPose()` in `render/pose.js`; the live 7.0 has it.

## In 7.1

- **Driver** (050c61ec of `claude/project-thread-stypd4`, `docs/driver.md`): gloves, arms, legs and boots in every cockpit, a driver behind the windows, GARAGE, Driver with the outfit, hands that shift, drift hands, the Silvia's new steering wheel (Adam: "Perfect"). Joined with crash damage here: under a roof that was pushed down the driver leans aside (`duck()`).
- **Steering wheel that may be let go** (1f3144e8 of `claude/project-thread-877kah`, "When the driver lets go" in `docs/suspension.md`; Adam: "feels much more realistic"). With it come side changes from tires, weight and steering alone, and cars that resist turning as much as real ones.
- **MotorLand SP** (151a145f of `claude/project-thread-xffilb`, `docs/motorland.md`): the real course, the track that Drift starts on, with judged run and 141 parked cars. Adam read 30 FPS and less in the cockpit in its infield; with 27% less work per picture 36 to 39. Since then cabin and landscape share the small picture (`together()` in `render/renderer.js`), 28 to 39% less time per picture here, not read on the phone yet.
- **Reloads at MotorLand SP, solved** (`claude/project-thread-xffilb`, `docs/reloads.md`; Adam, Dec 31: "Keeps resetting in 7.1 on motorland even outside the car", report 8D69K-TW4A6): it was `flat` values in our shaders, for which Safari makes new memory with every piece drawn, 500 a picture there and 22 to 35 elsewhere. Now none on any track. Adam since: "Ran several laps no reset, fps in mid 40s now at the heaviest".
- **Tandem** (6f1461a5 of `claude/project-thread-j9wfap`, `docs/tandem.md`): the other car really drives, as lead or as chase car. **Practice without zones** (`save.gm.plain`). **One switch for drift** with the Angle kit (`docs/drift-mode.md`). None judged by Adam.
- **Ackermann** (f9c3b0c5 of `claude/project-thread-l0id4v`, "Ackermann" in `docs/suspension.md`): slider in degrees with the angle kit, factory figures without it (only the Silvia's is published). Not judged.
- **Slip angles** (e9782425 of `877kah`; Adam: below 15 degrees the car snaps back; grip cars should rotate; picked "Both fixes"): outside Drift the rear grip follows tyre widths and weight and the help eases the steering of a sliding car; in Drift the help catches from 15 degrees. Section 7 of `docs/drift-evidence.md`. Not driven by Adam yet.
- **Quicker loading** (59c5771a of `claude/project-thread-prw9sn`; "Nothing may hold up the page" in `CLAUDE.md`): shaders made one by one before they are seen, tracks built faster. The driver's and the parked cars' are made ahead too, since the join. Not measured on a phone.
- Irwindale (`ow8w11`, `docs/irwindale.md`): not judged.
- `firebase/firestore.rules` has shortest laps for irwindale (14 s) and motorland (24 s), live.
- On a phone only MotorLand SP was measured (mid 40s at the heaviest).
- Other cars no longer stutter at uneven frame rates (`nextPose()` in `render/pose.js`, from the drag strip's branch; not judged).
- A race at Suzuka draws 482,000 to 534,000 triangles, depending on which seven opponents come up; the driver in the player's car is 7,000 of it, everything else is as in 7.0. `drive-next.mjs` allows 540,000 there and 525,000 in tandem on the new DDC (520,140 measured).
- A hard hit on the roof lets something black from the cabin show through the SC's roof (since 7.0, not looked into).
- **Tandem with the Dark Horse SC draws 5 to 7% more than the limit of 520,000 triangles** in Detroit, at Irwindale and MotorLand SP (up to 554,000; 546,000 in 7.0). `drive-next.mjs modes` only tries the AE86 there, so it doesn't show. The SC and its wheels as seen from outside would have to get lighter.

## In 7.0

- In it: Michigan Central (`docs/michigan-central.md`; Adam on today's station: "Seems better let's call it done for now"), M1 Concourse (`docs/m1-concourse.md`; "Good frame rate good too"), the Burn Yard (`docs/burn-yard.md`; "Play test is fine add"), Woodward from 12 to 14 Mile (`docs/woodward.md`; "Fps is fine, and so far so good", "Great much improved" for the traffic cars; **the mile from 12 to 13 Mile is not judged**), the light (`docs/light.md`; "Looks great, the only consistent low I got was around 45fps, so serviceable"), things that break (`docs/destructible.md`; "track destruction checked"), the new people (`docs/people.md`; "A real upgrade, good") and gears that no longer overrev the engine under braking (`app/test/downshift.test.js`).
- Joined after Adam's "Yes" of Dec 30, 9:35 AM ET (to the question whether what they drove that morning goes into 7.0; it releases nothing): real grip in Drift, counter-steer help as caster (Adam: "it's much much more controllable now"), factory set-ups, caster, camber and pressure sliders, units (all in `docs/suspension.md`), from 1d110ce2 of `claude/project-thread-877kah`. With it came the two Dark Horses (`docs/dark-horse.md`); Adam on the SC: "Is good ship".
- **Dark Horse SC** in its newest state (1a651e1b of `claude/project-thread-hfadhh`) and **damage while driving** (263e1759 of `claude/project-thread-hxqnjt`, `docs/crash.md`) for both Dark Horses, the Ford GT and the Raptor R. The SC's new body has cuts of its own files since the join, and its bumper is screwed to the wheel arches (`shields` in `crash/plans.js`). The crash lab at `/test-crash/` still has the Mustang's 6.9 body and, not judged, the crash test dummy. Frame rate in a crash was never measured on a phone.
- Smoke and skid marks (`docs/smoke.md`, from `iddwa8`; Adam: "Excellent"). With the real grip a floored slide smokes as much as before, part gas less. The frame rate of a close, smoky tandem on the phone is not known.
- Tight courses with the real grip: the drift bot never spins, but slides about a third less on Michigan Central, M1 and the Burn Yard than before and gets stuck in the Burn Yard, mostly because it floors the gas in every bend. `burnyard.test.js` asks for wider doughnuts at a third of the gas since then.
- New in the join, not judged: parked cars, signs, bus shelters, containers' fences and tire walls of these maps give way too (`parkCar()` in `world/build/capture.js`, kinds `parked` and `motorhome`); shadows of broken things vanish. Nothing of the joined version has been measured on a phone.
- The new people were drawn twice in every picture (three.js does that with what is two-sided and see-through, unless `forceSinglePass`), now once. In Tandem with the AE86 every map stays under 520,000 triangles; with two heavy cars Detroit and the Burn Yard take 535,000 to 570,000 (two regular Dark Horses on today's Michigan Central are the most). `drive-next.mjs` waits for the people since then.

## Waits for Adam's word, not in 7.1

- Crash test dummy ("Tbd") and stiffer doors: only on `/test-crash/`, `claude/project-thread-hxqnjt`.
- 21 old test pages were removed from `main` on Dec 30 (459d238e); their last state is in bb005386.
- **Keep `/test-exhaust/` (the exhaust bench)** whenever test pages are cleaned up: Adam wants it pinned (Dec 30).
- Whether Simple is enough in the SETUP, and whether locked sliders are welcome.

## Next

- **Track scenery**, Adam on Dec 27: "Better, we can pick up further refinement later". Ideas: bridges over the track, painted run-off, full paddocks; Haruna and Irohazaka are 1.7% too small and Haruna is 9.8 m wide instead of 7. Frame rate of the rebuilt circuits on a phone is not known.
- **Forest and light**: Adam on an iPhone 17 Pro, before the last steps: "FPS is similar but feels smoother with less dips", about 45 in a spin in rain at golden hour. Not judged yet: trails gone, depth of the leaves, sense of speed.
- **Start screen** of 6.0 with On-road and Off-road and the camera shots behind it: not judged by Adam yet.
- Pinned by Adam: Haruna's surroundings from pictures or OpenStreetMap.
- **Driver aids**: opponents still use the simple limit; no figures from a phone.
- **Wheels**: Adam may supply rim models (what a file must be like: `docs/wheel-sizes.md`). Assumed: rim widths of the GTD and the RB22. Since Jan 2 the garage only lists sizes that clear brakes, struts, arms and wheel well, Adam said yes to the pictures the same night, and had our seven made-up styles removed: saves that have one get the car's own wheels.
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

## Waiting on Adam

- These were left out. Does he want any back: the car lift in the 3D view, making or removing whole car packs, "Cars from the website" and PLAY TEST SOUND?
- A drive on his phone at `/?fps`: tilt direction and strength (iPhone asks for permission after START), level horizon, two thumbs at once, notch and home bar, full screen or Add to Home Screen, turning the phone mid-run, and the frame rate on `/?track=haruna&fps`, also in the cockpit (CAM).
- How does it sound, on his computer and his phone? On an iPhone the ring/silent switch may mute it.
- Does the map in the Track Builder load, and does AUTO-TRACE find a track he knows?
- Do the online boards work? Finish a run, pick a name, and look for it under ONLINE BOARDS.
- Does a 3D model of his own open well in the Car Workshop?
- Does it feel like the live game on his computer?
