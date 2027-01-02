# USAIR Motorsports Raceway: six layouts, each both ways

The kart and drift track in the woods of Shawano, Wisconsin, where Final Bout holds its Special Stage Central. Track ids `usair`, `usairmid`, `usairfull`, `usairoval`, `usairpits`, `usairpad`, with `rev` behind them the other way around. Adam, Dec 31: "Usair first, make sure all layout are available via toggle, see final bout special stage central."

## The layouts

| Name | Id | Lap | Where it comes from |
|---|---|---|---|
| Advanced | `usair` | 781 m | the course that Final Bout runs around the tower, with the darkest rubber on aerial pictures. Backwards it is "Super D", its name at Final Bout in 2019 |
| Intermediate | `usairmid` | 662 m | Final Bout runs two courses side by side; that this name means the southern loop is our conclusion from the rubber |
| Full Course | `usairfull` | 1,620 m | both loops joined over the diamond in the middle; the raceway publishes 1.1 miles, 1.0 can be measured |
| Oval, Pit Side | `usairoval`, `usairpits` | 315 m, 366 m | our own choice of the links that the raceway closes with rows of tires for smaller courses |
| Skid Pad | `usairpad` | 101 m | the raceway's rental guide lists it: 180 by 120 ft in the front lot |

The guide also names a "Drift Games Layout" without saying where it runs: left out.

## What is real, and from where

| | Source | Licence |
|---|---|---|
| Heights, slopes, camber, edges of the asphalt | USGS 3D Elevation Program, lidar of November 2015, 5 points a square meter | public domain |
| Curbs, rows of tires, buildings, fences, fields, the paddock paved since then | traced on aerial pictures of 2020 to 2026 (Esri Wayback) | looked at, not copied |
| How it looks | photos of Final Bout and other events, 2015 to 2023, and of the rental guide of 2026 | looked at, not copied |
| Roads, pond | OpenStreetMap | ODbL |
| Woods | Meta and World Resources Institute; hedges and the trees around the pond by hand | CC BY 4.0 |

How exact: edges of the asphalt to about 0.5 m, heights to about 10 cm. The road is 10 m wide, falls 6.7 m from the highest to the lowest point, with short grades up to 10%. The karting track of 2015 beside the paddock is gone since 2026, as in the game.

## Our own choices

- State of 2026, with the wrapped bales of tires in the colors of the photos from 2015 to 2023 (blue, white and orange, yellow). No names of sponsors.
- Rows of white and orange bales close the roads that a layout leaves out (`T` and `SHUT` in `usair.py`), 3 m or more from the lane, where the closed road has narrowed. Whatever stands closer than 2.4 m to the lane of the layout that is driven is left out (`CLEAR` in `raceway.js`). People and things are the same for all layouts, so a place beside one road can be in the middle of another: look at all of them (`app/test/beside-the-lane.test.js`).
- The woods in the north were bushes in the scan and are drawn at 0.62 of what the tree heights say: they look lower on the photos than the old wood in the west.
- Tents, drift cars, tow trucks and people stand in the pits as on an event day. A clear summer day; many photos are from October, with red maples.
- Heights of the buildings from the scan, their windows and doors from a few photos, the rest guessed.

## How it works

- `core/layouts.js` (`RACEWAYS`): each layout is a track of its own for records, ghosts, boards and the drift line. All share `data/tracks/survey-usair.json` (`placeOf()`), both directions share one collider file (`courseOf()`). The DRIVE page shows one card (`PAIRS.usair`, `both`) with the lists Layout and Direction.
- `tools/raceways/`: `ground.py` is for any raceway, `usair.py` has what was traced and writes the file, 4 s. It keeps the laser points it downloads in the folder it is started in.
- `world/build/raceway.js` draws curbs, bales, tire marks and fields of any raceway (`T.circuit.site.kind`), `usair.js` what stands at this one.
- The other car of Tandem gets around all ten courses. In Tandem with the AE86 it takes 509,000 of 520,000 triangles.
- `drive-next.mjs` without names drives only the first, the longest and the pad.

After a change: `python3 tools/raceways/usair.py` in a folder of its own, `node tools/circuits/solid.mjs usair`, `node tools/venues.mjs usair`, `node tools/loose.mjs usair`, `node tools/track-cards.mjs`, `node --test app/test/usair.test.js app/test/venues.test.js app/test/world.test.js app/test/groves.test.js app/test/sides.test.js`, `node tools/tandem-bot.mjs usair,usairmid mustang steady,line`, `node tools/drive-next.mjs usair tandem:usairfull`.

Tandem: the other car keeps up on every layout (half the time within 2.4 to 4.3 m) except the Full Course, where as chase car it runs wide in the quick S between the two loops in about half the runs and falls back 25 m for some seconds. Not looked into further.
