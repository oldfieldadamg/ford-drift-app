# DDC: Ford's proving ground in Dearborn

Track `ddc`, "DDC Handling Track". Until 7.0.1 it was the lap alone, on grass. Adam (Dec 31): "the elevation data seemed good, but there's many crossovers and shortcuts in the track due to it being modular so we should add those in, as well as the parking lot and building in the middle". So the whole Dearborn Development Center inside its wall is there now, 145 acres of asphalt, and all of it can be driven on. The lap, its heights and its start are as before. The Track Builder's START FROM THE DDC TRACK gives this lap too (`app/data/ddc-outline.json`, the points of `ctrl` in `survey-ddc.json`), at three quarters of its real length and 3 m wider, because the builder makes no longer or narrower ones. The old, loosely traced DDC is left only in v4.8.

## Where it comes from

| What | Source |
|---|---|
| Asphalt, painted lines, lanes, skid pad circles, parking bays, guard rails, walls, height and outline of the buildings, trees inside the wall | the laser scan of Wayne County, spring 2017 (USGS 3DEP, public domain): height and brightness of each point, in squares of 0.5 m |
| Heights of the ground | the same scan, 1 m |
| Which road is which, buildings and roads around | OpenStreetMap contributors, ODbL |
| Trees outside | Meta and WRI canopy height (CC BY 4.0), as on the other circuits |

Published figures that the scan was held against: a handling course of 2.5 miles with its loops, a vehicle dynamics area of 43 acres, a control tower with a view all around, a high-speed track of 2.6 miles (reports on the renovation of 2006), and a serpentine brick wall along Village Road from 1951. The skid circles measure 61 and 30.5 m, so 200 and 100 feet.

Nothing here is copied from a photo: no usable one of the building was found.

## What is our own choice

- How the walls of the building in the middle look: windows, doors, colors, the entrance roof. Its outline, its two heights (6.2 and 4.6 m) and the paved drive to its door are the scan's.
- "Product Review Center" is the map's name for it. No Ford logo stands there.
- The tower's shape below its cabin, the light poles, which cars are parked and where, the four people.
- The bridge in the southwest is drawn and solid, but no road for cars: the ground there has one height, and it is the one below. Its inner end is closed.
- The brick wall is straight between its bends, not serpentine: the scan is too coarse for its waves.
- Start line, arch, flags and cones. The curbs of the older version are gone, the scan shows none.
- Asphalt is as light or dark as the laser saw it, which is not quite what the eye sees.

## Laps

`shortcut()` in `physics/circuit.js`: whoever leaves out more than 100 m of the lap gets the message "SHORTCUT  This lap does not count". That lap has no time, and in a race it does not add to the laps driven. A lap must also have touched all eight eighths of the course (five on other tracks). Going wide or off the road and coming back at the same place costs nothing. Practice and Drift say nothing.

## In the code

- `T.circuit.grounds` marks such a track. `T.survey.edge` is the map of the asphalt's edges, a point every 2 m, for tyres, picture and minimap alike; `squaresOf()` and `landOf()` in `physics/circuit.js` read it for the ground, `mapEdge()` in `survey.js` for the tyres.
- `T.circuit.site`: lines, lanes, bays, rings, trees, bridge. `world/build/dearborn.js` draws them, the building, the tower, the bridge and the cars.
- Wall kind 5 is the brick wall.
- About 415,000 of 520,000 triangles in a time trial.

## Making it again

In a working folder of your own: `osm.py ddc`, `cover.py ddc`, then (the first one fetches the scan by itself)

    python3 tools/circuits/ddc.py            # traces the scan, 45 s; also draws ddc-site.png to check it
    python3 tools/circuits/circuits.py ddc   # app/data/tracks/survey-ddc.json, 25 s

and in the repo:

    node tools/circuits/solid.mjs ddc
    node tools/venues.mjs ddc
    node tools/loose.mjs ddc
    node tools/track-cards.mjs
    node --test app/test/ddc.test.js app/test/circuits.test.js app/test/venues.test.js app/test/world.test.js app/test/groves.test.js
    node tools/drive-next.mjs ddc

`ddc.py` needs the old `route.json` of the lap in its folder: it fits the new course to it, so that direction and start stay the same.
