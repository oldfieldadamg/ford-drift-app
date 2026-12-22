# Three.js Rewrite Implementation Plan

> **For agentic workers:** Do one slice per session. REQUIRED SUB-SKILL: superpowers:executing-plans. Slice 1 is written out as tasks. At the end of each slice, write the next slice's tasks into this file in the same form, using what you learned.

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

The trial used the built-in Mustang on Dearborn Depot and the Fairlane test track with trackside collisions off. Collisions are the known gap: the live game works out what you can hit while it draws the scenery. Task 3 closes that gap.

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
- Every hand-written file stays under 400 lines. The one exception is the generated `legacy.js` until slice 2 splits it.
- No wrapping of functions from other files. Change the function where it lives.
- three.js and Vite are pinned to exact versions in `package.json`. The audit used three 0.188.0 and Vite 8.4.5.
- `/next/` shares browser storage with the live game. It reads `ford_racing_drift_v2` but writes only `ford_racing_drift_next`, also after the switch, so v4.8 keeps working, and opens both IndexedDB stores at version 1, because raising the version would lock players out of the live game.
- `/next/` posts nothing to live leaderboards or community tracks until slice 10 is done. Test season: `v0.0`.
- Only one thread at a time runs the build and commits `next/`, so threads don't conflict over built files.

## Module map

```
app/
  index.html
  src/core/      loop.js  save.js  events.js  session.js
  src/input/     keyboard.js  gamepad.js  touch.js
  src/physics/   sim.js  tyres.js  drivetrain.js  gearbox.js  brakes.js  terrain.js  collide.js  rollover.js
  src/modes/     drift.js  timeattack.js  race.js  drag.js  tandem.js
  src/render/    renderer.js  camera.js  car.js  materials.js  effects.js  cockpit.js
  src/world/     track.js  scenery.js  touge.js  weather.js
  src/audio/     engine.js  radio.js  music.js
  src/ui/        hud.js  menu.js  garage.js  tuning.js  settings.js  whatsnew.js
  src/builder/   src/workshop/   src/online/
  data/          cars/  tracks/  colliders/  (JSON and binary, never pasted into code)
  test/          golden/  *.test.js
next/            built output, never edited by hand
```

Physics tells the rest of the game what happened through `events.js` ("tyre mark", "banked", "hit something"). It never calls the screen or sound directly.

## Slices

Sizes are characters of today's code, to show where the work is. They are rounded and overlap a little.

| # | Slice | Today's size | Done when |
|---|---|---|---|
| 1 | Setup and driving model (**done Dec 22**) | 180k | The tests match the live game to 6 decimals, collisions included |
| 2 | First drive: three.js, one car, flat pad, chase camera, keyboard; split `legacy.js` into the `physics/` files | 45k | You can drive the Mustang at `/next/`, and the slice 1 tests still pass |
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

1. **Uneven frame times.** The live game steps by real frame time, so 60 Hz and 120 Hz phones differ. Measured in slice 1: the same inputs end up 13 units (1.3 m) apart after 5 s of driving, and 83 m apart at most over 20 s of slides and hits. The new loop uses one fixed step on every screen (slice 2, task 2).
2. **An existing player opens `/next/`.** Their live save must be byte-for-byte unchanged afterwards (slice 2).
3. **A car with odd or missing data**, such as no `perf` block. Expect class defaults, never a frozen car (slice 4).
4. **A long touge road on a phone.** Over a million triangles today; expect roads far away to be simplified (slice 3).
5. **A tab left in the background.** Expect the car not to jump when you return (slice 2).

---

## Slice 1 tasks: setup and driving model

Starting point: the prototype in `/mnt/project-files/rewrite-spike/`. Its README says how to run it.

### Task 1: Project setup

**Files:** Create `package.json`, `.ignore`, `app/index.html`, `app/vite.config.js`. Modify `.gitignore`.

**Produces:** `npm test` (runs `node --test app/test/`), `npm run build` (writes `next/`), `npm run dev`.

- [x] Pin `three` as a dependency, and `vite`, `acorn`, `acorn-walk` and `playwright` as dev dependencies, all exact versions.
- [x] `vite.config.js`: `root: 'app'`, `base: './'`, `build.outDir: '../next'`, `emptyOutDir: true`.
- [x] `.ignore` (read by ripgrep, so searches skip these): `Ford_Racing_Drift_App_v*.html`, `next/`, `app/data/`, `cars/*.json`, `music/`. Add `node_modules/` to `.gitignore`.
- [x] `app/index.html` shows the title and "Work in progress".
- [x] Run `npm run build`. Expected: `next/index.html` exists and `git diff --stat index.html` is empty. Commit.

### Task 2: Record the live game's behaviour

**Files:** Create `tools/golden.mjs`, `app/test/golden/*.json`.

**Produces:** one file per scenario: `{car, track, mode, save, dt, inputs: [{steer, throttle, brake, hand, boost, clutch}], samples: [{t, x, y, z, a, vx, vy, av}], events: [...]}`, sampled every 0.1 s to 6 decimals. Random numbers use the seeded generator from the prototype.

- [x] Record 20 s for each of these, driven by a fixed input script that includes a handbrake turn, a slide each way, a lift and a full stop:

| Car | Track | Mode |
|---|---|---|
| `mustang` | `depot` | drift |
| `mustang` | `fair` | ta |
| `mustang` | `haruna` | ta |
| `mustang` with `save.rally.mustang = true` | `offroad` | ta |
| Raptor R | `offroad` | ta |
| Corvette | `suzuka` | ta |
| AE86 | `depot` | drift |
| RB22 F1 | `suzuka` | ta |

- [x] Check that `G.track` equals the requested track before recording. The live game silently keeps the previous run if a car isn't allowed off-road.
- [x] Record twice. Expected: identical files. Commit.

### Task 3: Record what you can hit

**Files:** Extend `tools/golden.mjs`. Create `app/data/colliders/<track>.json`.

**Produces:** `{b: [[x, z, halfX, halfZ, yaw]], c: [[x, z, radius]]}` per built-in track, plus the movable props with their position, size and mass but no meshes.

- [x] Capture the second argument of `v27ColFinish(T, R)` while each scene builds, and `T._cap` for movable props.
- [x] Expected: all 23 built-in tracks have a file and `fair` has at least one box and one circle. Commit.

### Task 4: Copy the driving model

**Files:** Create `tools/lift.mjs`, `app/src/physics/legacy.js` (generated), `app/src/physics/sim.js`, `app/test/sim.test.js`.

**Produces:**

```js
// sim.js
export function createSim({ save, colliders, onEvent })  // onEvent(type, data)
sim.start({ car, track, mode })
sim.step(dt, input)      // same input fields as the recordings
sim.state                // the live game's G
sim.params               // the live game's P
```

- [x] Write the failing test. For each recording: start, replay the inputs, and compare every sample.

```js
assert.ok(Math.abs(sim.state.x - s.x) <= 1e-6, `${name} t=${s.t}`); // likewise y, z, a, vx, vy, av
```

- [x] Write a second test: the `mustang` / `depot` inputs at 1/120 s and 1/240 s steps. First record how far apart the live game's own results are, then assert that the copy is no further apart.
- [x] Turn `extract.js` from the prototype into `lift.mjs`. It keeps the wrapper layers in order and replaces screen and sound calls (`toast`, `addMark`, `engBurst` and the rest of the prototype's `stop` list) with `onEvent`.
- [x] Feed collisions from `app/data/colliders/` through the existing `v27ColFinish`.
- [x] Find out why `v38Use` did not apply the drive-mode preset in Node, and fix it in `lift.mjs`. The prototype got round it by copying the browser's save.
- [x] Run `npm test`. Expected: 9 passes, in under 10 s. If one fails, print the first sample that differs and work back from there.
- [x] Run `grep -nE 'document|window|localStorage|three' app/src/physics/*.js`. Expected: no hits outside comments. Commit.

### Task 5: Hand over

- [x] Write slice 2's tasks into this file, overwrite `handoff.md`, and update the status table in `CLAUDE.md`.
- [x] Open a pull request with the test output. `/next/` still shows "Work in progress", so nothing changes for players.

### What slice 1 found

- The copy matches the live game in all 10 recordings, positions to 6 decimals, plus score, tyre marks, messages and hits. No recording passes with collisions taken out, so they do test them.
- **Why the drive-mode preset did not apply in the prototype:** the game adds four tuning sliders and the per-car defaults with statements that only run code (`PARAM_DEFS.splice(...)`, `v47Base(...)`). The prototype copied definitions only, so building the presets crashed inside a silent `try`. `tools/lift-rules.mjs` now names those statements, and adding one that no longer exists is an error.
- Scenery also sets the start-straight cones and, on touge roads, the retaining walls. Both decide where movable objects go, so they are in the collider files. Drift mode adds zone flags; nothing else differs between modes.
- `createSim` takes three more fields than planned: `tracks`, `cars` (data stays out of the code) and `random` (repeatable tests).
- Playwright is pinned to 1.63.0, not the newest, because it matches the browser already installed in the cloud sessions.
- Recordings start with the 3 s countdown, then 20 s of driving. Regenerate or check them with `node tools/golden.mjs [--check] [name ...]` (about 30 s).

---

## Slice 2 tasks: first drive

Result: at `/next/` you drive the Mustang on the skid pad (`skid`, flat) with the keyboard and a chase camera.

### Task 1: Split `legacy.js`

**Files:** Create the `app/src/physics/` files in the module map, each under 400 lines, plus `cars.js` (car list, tunes, `effParams`), `track.js` (track data and queries) and `score.js` (chains, zones, laps) if they help. Delete `legacy.js`, `tools/lift.mjs` and `tools/lift-rules.mjs` last.

- [ ] Run `npm test` before and after each move. It takes about 6 s and tells you at once which move broke something.
- [ ] Turn each group of wrapper layers into one plain function, outermost layer last. List a function's layers with `grep -nE '(function step\(|[;{]step=function)' app/src/physics/legacy.js | cut -c1-140`. `step`, `startSession`, `effParams` and `v26Starter` have the most.
- [ ] Put shared state (`G`, `P`, `save`, `mode`) in one object passed to each function. Two sims at once must still work (`start.test.js`).
- [ ] Leave out what only draws: smoke particles in `c.parts` may go **only** with new recordings, because they use random numbers that also shake the car on rough ground. Otherwise keep them.
- [ ] Race bots, drag and tandem code moves to `app/src/modes/` as it is; slice 6 wires it up.
- [ ] Expected: 16 passes, and `sim.js` keeps the same interface. Commit.

### Task 2: Loop, input and save

**Files:** Create `app/src/main.js`, `app/src/core/loop.js`, `app/src/core/save.js`, `app/src/input/keyboard.js`, `app/test/loop.test.js`, `app/test/save.test.js`.

- [ ] Loop: fixed steps of 1/120 s, which is what the live game does on a 60 Hz screen. Draw between the last two steps. Drop time beyond 0.05 s in a frame, so a tab left in the background does not make the car jump.
- [ ] Test: 10 s at 30, 60, 90 and 144 frames per second gives identical car states for the same inputs. A 60 s gap moves the car by no more than 0.05 s of driving.
- [ ] Save: read `ford_racing_drift_v2`, write only `ford_racing_drift_next`. Test with a fake storage: the old value is byte-for-byte unchanged after start, drive and save. Handle missing, broken and blocked storage.
- [ ] Keyboard: the keys in the live game's `readInput` (arrows or WASD, Space, Shift, Q), plus Esc pause, R restart, F reset (`sim.reset()`), C camera. Let go of all keys when the window loses focus.
- [ ] Commit.

### Task 3: Car model file

**Files:** Create `tools/export-mustang.mjs`, `app/data/cars/mustang.bin` and `mustang.mesh.json`, `app/src/render/car.js`, `app/src/render/materials.js`.

- [ ] Export `GLB_META` and `GLB_B64` (lines 358 and after in `index.html`) as they are. `unpackPart` there shows the layout: 16-bit positions times `sc` plus `c`, 8-bit normals and colours, one material number per vertex. Never print those lines.
- [ ] Build three.js geometry with an index and the packed number types; do not expand to one vertex per corner as the live game does.
- [ ] Material numbers become a few standard three.js materials (paint, glass, metal, rubber, lights). The live shader `FS` shows what each number means.
- [ ] Wheels `wheel0` to `wheel3` turn with `state.spin`, `spinR` and `vsteer`; `cal0` to `cal3` steer but do not spin. Body roll, pitch and heave come from the state. Axes are in CLAUDE.md under "Units and conventions".
- [ ] Commit.

### Task 4: Renderer, pad and chase camera

**Files:** Create `app/src/render/renderer.js`, `app/src/render/camera.js`, `app/src/world/track.js`.

- [ ] Flat pad with asphalt, its painted lines (`padPaint`) and cones, sky colour, one sun with a shadow that follows the car.
- [ ] Camera: copy the maths of the CHASE and CLOSE CHASE cameras from `renderPlay` (line 1988). Keep it as a plain function with no three.js in it, and test it with numbers.
- [ ] Load physics data per track, not all at once: `touge.json` is 840 KB and only touge roads need it.
- [ ] Show speed, gear, slide angle and `toast` messages as plain text. The real HUD is slice 5.
- [ ] Expected in the built page, checked with Playwright: no console errors, the Mustang does a handbrake turn from scripted keys, under 160 draws and 245,000 triangles, and the download is under 3 MB. One screenshot. Commit.

### Task 5: Hand over

- [ ] Write slice 3's tasks here, delete slice 1's, overwrite `handoff.md`, update `CLAUDE.md`.
- [ ] Open a pull request with the test output, the `/next/` numbers and the screenshot. Merging it makes `/next/` drivable for anyone with the address, so say that in the pull request.
