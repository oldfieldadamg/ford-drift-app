# Online cars

Every car in this folder is added to the garage of anyone who plays the game on its website
(https://oldfieldadamg.github.io/ford-drift-app/). They show up under **Online cars** in the Car Workshop's Car packs list.

## Add a car

1. In the game, open the **Car Workshop**, pick your car and press **EXPORT** (or use **MAKE A PACK** for several cars at once).
2. On GitHub, open this `cars` folder, choose **Add file → Upload files**, and drop in the `.drcar.json` file (or the pack `.zip`).
3. Commit. GitHub Pages republishes the site in a minute or two, and players get the car the next time they open the game.

## Update or remove a car

- **Update:** upload a new file with the same name. Players get the new version on their next visit.
- **Remove:** delete the file. Players' downloaded copies are removed on their next visit. Cars they imported themselves are never touched.

## Good to know

- Only `.drcar.json` car files and pack `.zip` files are read. Anything else in this folder (like this README) is ignored.
- Players download each file once and keep it, so check how big your files are: each one is downloaded by every new player.
- `index.json` is only needed if the game is hosted somewhere other than GitHub Pages. On GitHub Pages the game reads this folder directly through the GitHub API, so you don't have to edit it.
- If a player already has their own copy of a car (same car ID), theirs is kept.

## Real performance figures (optional)

Add a top-level `perf` block to a `.drcar.json` file and the car accelerates like its real-world tests in Drag strip, Time attack and Race:

```json
"perf": {"hp": 815, "kg": 1998, "t60": 2.8, "t100": 6.1, "q": 10.6, "trap": 133, "vmax": 202, "lim": false, "gears": 8, "v1": 55, "shift": 0.06, "src": "Car and Driver test, 2025"}
```

- `hp`, `kg`: power and curb weight (required), plus at least one of `t60`, `q` or `t100`.
- `t60`, `t100`: 0-60 and 0-100 mph in seconds, as magazines measure them (1 ft rollout). `q` / `trap`: quarter-mile time and trap speed (mph).
- `vmax`: top speed in mph. `lim: true` if that's a limiter or governor rather than the car running out of power.
- `gears`: number of forward gears. `v1`: rough top speed in 1st gear (mph). `shift`: shift time in seconds (dual-clutch about 0.06, torque-converter automatic about 0.15, manual about 0.3).
- `src`: where the figures come from (shown on the Drive tab).
- `rpm`: redline (shown on the tach). `gr`: speed in mph at the redline in each gear, e.g. `[46, 72.5, 100, 129, 155, 180, 205]` (replaces `gears` / `v1`).
- Braking (optional): `b60`, `b70`, `b100` are published stopping distances in feet from 60, 70 and 100 mph (`bsrc` for their source). The car's brake grip is fitted to them; without them it uses its class template.

Cars without a `perf` block use a class template (economy, sports car, supercar, hypercar / F1 or truck / SUV). Run `node tools/perf-regression.js` to check the fit.
