# Three.js Rewrite Implementation Plan

> **For agentic workers:** Do one slice per session. REQUIRED SUB-SKILL: superpowers:executing-plans. The next slice is written out as tasks. At the end of each slice, write the next slice's tasks into this file in the same form, using what you learned.

**Goal:** Rebuild the game as small three.js modules that drive exactly like v4.8, while the live game keeps running.

**Architecture:** Source lives in `app/` and builds into `next/`, which Pages serves beside the live game. The driving model is copied out of `index.html` by script and checked number for number against the live game. The renderer, tracks and menus are rebuilt around it, one slice at a time.

**Tech stack:** three.js, Vite, plain JavaScript modules, Node's built-in test runner, Playwright (tests only).

**Spec:** the audit below.

## What the audit found (v4.8, commit f0aa9ba)

| Measured | Result | What it means |
|---|---|---|
| Size of `index.html` | 5.9 MB, of which 5.1 MB is embedded data on 11 long lines | About 820,000 characters is real code, very roughly 275,000 tokens. No session can afford to read it all |
| Structure | 960 shared names; 73 functions wrapped 135 times | Retyping by hand would lose behaviour hidden in the layers |
| Old releases in the repo root | 16 near copies | Every unscoped search returns each hit up to 17 times |
| Driving model | About 180,000 characters with its data tables; one step takes 0.1 ms or less | Small enough to move as one unit |
| Repeatability | Same inputs give identical results on two runs (Drift, Time attack, off-road) | Exact comparison is a valid test |
| **Trial copy of the driving model** | Copied by script and run without a browser: **zero difference** from the live game over 10 s in Drift and 10 s in Time attack | The riskiest part can be done by script, for few tokens |
| Drawing load per frame | 160-230 draws and 245,000-520,000 triangles on normal tracks; 1.07 million on the Haruna touge | Budgets for the new renderer |
| three.js download | 133 KB compressed. The live page is 2.4 MB compressed | The new game can load much faster once cars and terrain are separate files |

The trial used the built-in Mustang on Dearborn Depot and the Fairlane test track with trackside collisions off. Collisions were the known gap, because the live game works out what you can hit while it draws the scenery; slice 1 closed it.

### Changes to the framework first suggested

| First idea | Now | Why |
|---|---|---|
| Renderer first, then physics | Physics first | It is proven, and the first thing you see will already drive correctly |
| `?new=1` on the live page | A separate address, `/next/` | Needs no change to the live file |
| Source in `src/` at the root | `app/` | Vite needs its own `index.html`, and the root one is the live game |
| Port the code by hand | Copy by script, then split into small files | Cheaper, and nothing gets lost |

Modules are what save tokens. Three.js itself buys better looks (shadows, reflections, standard materials) and less home-made renderer code: the renderer is only about 4% of the code.

## Decisions (Adam, Dec 21, 2026)

- The live game gets bug fixes only until the switch. New features, achievements included, wait for the new game.
- The switch comes early: after slice 5, once Adam is happy with driving, tracks, cars and phone controls. v4.8 stays playable at its own address, and slices 6 to 11 ship as updates to the new game.

## Global constraints

- `index.html` is not edited by rewrite work. Fixes to the live game are separate changes.
- `app/src/physics/` never imports three.js or touches the page. It must run in Node.
- Every hand-written file stays under 400 lines.
- No wrapping of functions from other files. Change the function where it lives.
- three.js and Vite are pinned to exact versions in `package.json`. The audit used three 0.188.0 and Vite 8.4.5.
- `/next/` shares browser storage with the live game. It reads `ford_racing_drift_v2` but writes only `ford_racing_drift_next`, also after the switch, so v4.8 keeps working, and opens both IndexedDB stores at version 1, because raising the version would lock players out of the live game.
- `/next/` posts nothing to live leaderboards or community tracks until slice 10 is done. Test season: `v0.0`.
- Only one thread at a time runs the build and commits `next/`, so threads don't conflict over built files.

## Module map

```
app/                      (files marked + do not exist yet)
  index.html
  src/main.js             puts it together
  src/core/      loop.js  save.js  load.js
  src/input/     keyboard.js  +gamepad.js  +touch.js
  src/physics/   sim.js (the interface)  state.js  session.js  step.js  settings.js  events.js  cars.js  presets.js
                 tyres.js  tyres-sim.js  weather.js  drivetrain.js  gearbox.js  brakes.js  collide.js  props.js  rollover.js
                 score.js  track.js  track-gen.js  pad.js  terrain.js  touge.js  car-data.js  track-data.js  util.js
  src/modes/     race.js  drag.js  tandem.js
  src/render/    renderer.js  camera.js  pose.js  car.js  car-mesh.js  materials.js  effects.js  +cockpit.js
  src/world/     track.js  shapes.js  pad-paint.js  +scenery.js  +touge.js  +weather.js
  src/audio/     +engine.js  +radio.js  +music.js
  src/ui/        hud.js  +menu.js  +garage.js  +tuning.js  +settings.js  +whatsnew.js
  +src/builder/  +src/workshop/  +src/online/
  data/          cars/  tracks/  colliders/  models/  (JSON and binary, never pasted into code)
  test/          golden/  *.test.js
next/            built output, never edited by hand
```

Physics tells the rest of the game what happened through `physics/events.js` ("tyre mark", "banked", "hit something"). It never calls the screen or sound directly.

## Slices

Sizes are characters of today's code, to show where the work is. They are rounded and overlap a little.

| # | Slice | Today's size | Done when |
|---|---|---|---|
| 1 | Setup and driving model (**done Dec 22**) | 180k | The tests match the live game to 6 decimals, collisions included |
| 2 | First drive: three.js, one car, flat pad, chase camera, keyboard; driving model split into files (**done Dec 22**) | 45k | You can drive the Mustang at `/next/`, and the slice 1 tests still pass |
| 3 | Tracks: circuits, elevation, touge, off-road, weather | 100k | All 23 built-in tracks load within the drawing budgets above |
| 4 | Cars: online cars, packs, paint, wheels, glass, brake lights | 45k | All 11 cars load and match side-by-side pictures |
| 5 | HUD, gamepad, phone controls, cameras | 75k | Adam has driven it on his phone and is happy. **Then the switch:** with his go-ahead, the new game becomes the main page and v4.8 moves to its own address |
| 6 | Modes: zones, laps, ghosts, race bots, drag, tandem | 100k | The drift bot passes, and drag times match `tools/perf-regression.js` |
| 7 | Menus, garage, tuning, settings, What's New | 85k | Every v4.8 setting is there or dropped with Adam's agreement |
| 8 | Engine sound, music, radio | 50k | Stations follow the game mode as they do today |
| 9 | Track Builder and Car Workshop | 115k | Tracks and cars saved in v4.8 open correctly |
| 10 | Online boards, driver names, community tracks | 48k | The rules test passes, and nothing is posted to a live season |
| 11 | In-car view, crowds and scenery life | 45k | Adam approves, and nothing he wants from v4.8 is missing |

Slices 6 to 10 can run in separate threads after the switch, except that 10 needs 9's track format. Each owns its own folder.

## Keeping token use low

1. One slice per session, in a fresh thread. Start from `CLAUDE.md`, `handoff.md` and the slice's section here.
2. Move code with the script, not by reading and retyping it. Read only what the tests say is wrong.
3. Tests print one line per check. Screenshots only for looks, one per question.
4. Large data goes in files that sessions never open.
5. End each session by overwriting `handoff.md`.

A handoff file and a fresh session do help, because a long session carries its whole history into every later step. Small modules help more, because each session then needs a few files rather than one huge one.

## Review focus

Likely trouble that no copied code will reveal on its own. Each has a test in the slice shown.

1. **Uneven frame times.** The live game steps by real frame time, so 60 Hz and 120 Hz phones differ. Measured in slice 1: the same inputs end up 14 units (1.4 m) apart after 5 s of driving, and up to 106 m apart over 20 s of slides and hits. The new loop uses one fixed step on every screen (done, `loop.test.js`).
2. **An existing player opens `/next/`.** Their live save must be byte-for-byte unchanged afterwards (done, `save.test.js`).
3. **A car with odd or missing data**, such as no `perf` block. Expect class defaults, never a frozen car (slice 4).
4. **A long touge road on a phone.** Over a million triangles today; expect roads far away to be simplified (slice 3).
5. **A tab left in the background.** Expect the car not to jump when you return (done, `loop.test.js`).

---

## What slices 1 and 2 found

- The driving model matches the live game in all 10 recordings, positions to 6 decimals, plus score, tyre marks, messages and hits. Regenerate or check them with `node tools/golden.mjs [--check] [name ...]` (about 30 s). Recordings start with the 3 s countdown.
- Splitting it changed nothing: 80 more runs (race, drag, tandem, rain, manual gears, rollovers) were identical to the unsplit copy. That comparison was between two copies, so slice 6 still has to compare those modes with the live game.
- Function names are the live game's, so a fix there is easy to find here. Functions that need the run's state take `sim` first: `sim.G` is the live game's `G`, `sim.P` its `P`.
- If the live game's driving gets a fix: make the same change in `app/src/physics/`, then `npm run golden && npm test`.
- What you can hit is in `app/data/colliders/`, recorded while the live game builds its scenery. New scenery must stand where those shapes are.
- `createSim` also takes `tracks`, `cars` (data stays out of the code) and `random` (repeatable tests).
- Playwright is pinned to 1.63.0, not the newest, because it matches the browser already installed in the cloud sessions.
- The Mustang's model file is gzipped and unpacked by the page, because GitHub Pages may not compress binary files. Models are in `app/data/models/`, not `cars/`, because every file in `cars/` is loaded as a car's settings.
- The car alone is about 141,000 triangles, and 217,000 are drawn on the pad with a full set of tyre marks and smoke. A big circuit may use 520,000 in all, so scenery gets about 300,000. More than one detailed car on screen (slice 6) needs a simpler distant copy.
- **For the switch (slice 5):** the first visit to `/next/` copies the live save, and later progress in v4.8 is not copied again. Decide then whether a newer live save should win.

---

## Slice 3 tasks: tracks

Result: all 23 built-in tracks can be driven at `/next/`, chosen with `?track=<id>` until the menu exists (slice 7).

### Task 1: Load any track

**Files:** `app/src/core/load.js`, `app/src/main.js`, `app/src/world/track.js`, `app/test/tracks.test.js`.

- [ ] Load `colliders/<id>.json` for the chosen track only. `real.json` is needed for real circuits and `touge.json` (840 KB) only for touge roads; split them per track if that is simple.
- [ ] `world/track.js` becomes a small chooser: `pad.js` (today's code, plus the MotorLand pad), `circuit.js`, `touge.js`, `offroad.js`. Each returns `{ group, update(state), dispose() }`.
- [ ] Changing track disposes of the old one. Test: 10 changes leave the number of geometries and textures where it was (`renderer.info.memory`).
- [ ] An unknown `?track=` falls back to `skid`. Commit.

### Task 2: Road and ground for circuits

**Files:** `app/src/world/road.js`, `app/src/world/ground.js`, `app/src/world/themes.js`.

- [ ] Road surface, edge lines, kerbs and start line from `sim.track` (`pts`, `nrm`, `width`, `br` for branches). Geometry is plain arrays from a function with no three.js in it; test that every road edge is `width / 2` from the centre line.
- [ ] Themes (`fair`, `depot`, `ridge`, `ddc`, `city`, `dirt`, `touge`): sky, sun, fog and ground colours are the table at line 1033 onwards in `index.html`. `renderer.js` has `city` built in today; make it take a theme.
- [ ] Hills: ground and road heights come from `elevAt` in `physics/terrain.js`. Marks, cones and the camera use the same function. Copy the camera's hill rule (pull in when the hillside is in the way) from `renderPlay`.
- [ ] Commit.

### Task 3: Scenery

- [ ] Trees, buildings, barriers, stands and signs as instanced meshes, standing where the collider files say. Things without a collider (far trees, hills) may be placed freely.
- [ ] Movable props are in `state.props`; the pad's lamp posts show how to draw them.
- [ ] Test: every collider box within 200 units of the road has something drawn at its place. Commit.

### Task 4: Touge and off-road

- [ ] Touge: road, walls (`_walls` in the collider file), guard rails and hillside from the height data. Split the road into chunks and draw only the near ones in full. Haruna is 1.07 million triangles in the live game.
- [ ] Off-road park: dirt surface, jumps, mud and water (`FEAT` and `trackFeatures` in `terrain.js`). The Mustang needs a Rally kit there, so use `save.rally` or the Raptor's settings.
- [ ] Commit.

### Task 5: Weather

- [ ] Clear, rain and fog by time of day (`V26_SKY`, `V26_TOD` in `physics/weather.js`): sky, wet road, rain, headlights at night. Choose with `?sky=` and `?tod=` for now. Commit.

### Task 6: Hand over

- [ ] Extend `tools/drive-next.mjs`: for every track, no console errors, under 230 draws and 520,000 triangles, and the car moves. Run several pages side by side; the software renderer is slow.
- [ ] Two screenshots at most: one circuit, one touge road.
- [ ] Write slice 4's tasks here, delete slice 3's, overwrite `handoff.md`, update `CLAUDE.md`, open a pull request.
