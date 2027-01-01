# Grange Motor Circuit: four layouts, each both ways

The kart and drift track in the Mojave Desert at Apple Valley, California, today called Apple Valley Speedway. Track ids `grange`, `grangeeast`, `grangewest`, `grangepad`, with `rev` behind them the other way around. Built like USAIR (`docs/usair.md`), which says how raceways with several layouts work. Adam, Dec 31: "I want that track recreated as well as Grange."

## The layouts

| Name | Id | Lap | Where it comes from |
|---|---|---|---|
| Main Track | `grange` | 1,143 m | the raceway's own course, 0.7 mile |
| Skid Pad | `grangepad` | 140 m | the paved lot in the east: a ring around two groups of cones |
| East Loop, West Loop | `grangeeast`, `grangewest` | 571 m, 634 m | our own conclusion: a short paved road through the middle, closed by concrete blocks, cuts the course in two. No published layout uses it |

## What is real, and from where

| | Source | Licence |
|---|---|---|
| Heights, slopes, camber, edges of the asphalt, heights of buildings, lamps and power poles | USGS 3D Elevation Program, lidar of April 8, 2024, 12 points a square meter | public domain |
| Walls of tires, curbs, pale edges, boards, buildings, containers, tents | traced on aerial pictures of 2020 to 2026 (Esri Wayback) and checked in the scan | looked at, not copied |
| How it looks | stills of films of its events | looked at, not copied |
| Roads around it | OpenStreetMap | ODbL |
| Mountains on the horizon | AWS Terrain Tiles, worked out like the Burn Yard's (`skyline()`) | public domain sources |

How exact: edges of the asphalt to about 0.4 m, heights to about 10 cm. The road is 9 to 10 m wide and falls 7.1 m from its highest to its lowest point; hardly any camber, mostly under 2%. The tightest bends have 8 m radius.

## Our own choices

- The state of December 2026. The boards on the north fence are white, cream and red as on the stills, their words are made up: no sponsors. The curbs are red with yellow and blue with cream, which end of the course has which is only partly seen.
- Which walls and windows the clubhouse has, colors of sheds and the start booth: from the shape in the scan and the roofs, guessed otherwise.
- Creosote bushes and saltbush stand at random, as thick as the aerial shows (one for about 45 square meters near the fence). Beyond 130 m from the fence there are fewer and larger ones, up to the hills.
- The tire walls are 0.5 to 0.8 m high in the scan: two layers, a dusty bank inside them is what one sees from far away.
- Drift cars, tow trucks, trailers and people stand in the pits as on an event day.

## How it works

- `tools/raceways/grange.py` has what was traced and writes `data/tracks/survey-grange.json`, 5 s. What was read off the aerial lies 1.3 m west and 0.5 m north of the laser points: `off()` there, `at()` in `grange.js`.
- `world/build/grange.js`: pale edges, curbs, slabs of the pit road (`layGrange`), buildings, boards, power line (`raiseGrange`), bushes (`growGrange`), colors of raked and wild ground (`groundGrange`). `site.dusty` in the file switches on what a desert has: `dustyRows()` in `raceway.js`, no grass (`meadow()`).
- `site.skyline`: mountains without any other art, `createYardArt()`.
- Look: `mojave` in `world/build/regions.js`.

After a change: `python3 tools/raceways/grange.py` in a folder of its own, `node tools/circuits/solid.mjs grange`, `node tools/venues.mjs grange`, `node tools/loose.mjs grange`, `node tools/track-cards.mjs`, `node --test app/test/grange.test.js app/test/venues.test.js app/test/world.test.js app/test/sides.test.js`, `node tools/tandem-bot.mjs grange,grangeeast,grangewest mustang steady`, `node tools/drive-next.mjs grange tandem:grange`.
