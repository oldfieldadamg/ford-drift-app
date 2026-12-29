# Michigan Central: the drift course at the train station

Roosevelt Park and the streets in front of Michigan Central Station in Detroit, as at the "Streets of Detroit" events of the Midwest Drift Union: Aug 17, 2013, Aug 16, 2014 (round 4) and Aug 15, 2015. Track id `mcentral`, `T.circuit.core` marks it. Drift, Tandem, Race and Time trial. Adam, Dec 29: "Use ref photos, be extremely detailed and give me comparisons, use topology".

The park was rebuilt around 2023 and these streets are gone, so the course only exists in the laser heights of 2017 and in the films. The station has been restored since; the game shows it empty, as it was then.

## What is real, and from where

| | Source | Licence |
|---|---|---|
| Heights of the ground, 1 m apart; every curb, island, sidewalk and wall, traced on the shaded heights | USGS 3D Elevation Program, Wayne County 2017 | public domain |
| Height, setbacks and outline of the station | the same laser heights, and the outline in OpenStreetMap | public domain; ODbL |
| Streets and buildings around the park | OpenStreetMap, heights from Overture Maps, release 2026-12-16.0 | ODbL |
| Trees and their heights (2017) | Meta and World Resources Institute | CC BY 4.0 |
| The way the cars took, tents, trailers, fences, barricades, crowd, trees of 2013 and 2014 | drone films by detroitdrone.com (YouTube `NMZYLEEC4lc`, `_NDN_2MEAOI`), MLive's film of 2015 (`SU-RC06tj68`) | looked at, not copied |
| Bays, columns, arches, cornice, broken windows | photos of 2009, 2013 to 2015 and 2024 on Wikimedia Commons and in the films | looked at, not copied |
| Dates, drivers, spectators | mlive.com 2013 and 2015, s3mag.com, buildraceparty.com | |

How exact: heights to about 10 cm, curbs to about 0.3 m, the way of the cars to about 2 m (read from films). The lap is 456 m, 1.64 m from its lowest to its highest point, the hairpin at 16th Street has a radius of 6.9 m, and the lane is 8 m wide where the median is closest.

## Our own choices

- The lap is closed. The films show the cars all around it, but not whether a run at the events was one lap, or where it began and ended.
- Cars in the pits are ours and the everyday cars of Woodward's traffic, their colours and places follow the 2013 film roughly. Tents, motorhomes and toilets are our own pieces.
- No sponsors, no names. The graffiti are blocks of colour.
- More than the measured trees: 26 by hand after the films (`TREES` in `shapes.py`), the belt on the railway bank, and twice as many trees in the town, which the films show greener than one tree for each square of the heights.
- The sun is the game's. In reality the front looks north and is mostly in the shade, so it is darker on nearly every photo.
- The narrow strip between a curb and higher ground beside the station takes the height of what is behind it: a square of 1 m there also holds the edge of the wall, which made a false ridge 30 cm high.
- A car stops 1 m before the high walls: the heights, 1 m apart, already rise there, and a car that got so far was thrown 20 m up.

## How it works

- `tools/central/shapes.py`: the traced shapes. `fetch.py` gets the open data, `make.py` turns both into `app/data/tracks/survey-mcentral.json`: heights, the map of the curbs' distance, and in `circuit.core` corners and triangles of every surface, 378 x 346 m.
- `world/build/central.js` draws that rectangle in place of `circuit.js`: ground, curbs, walls, lines, cracks, rubber, garden, lamps, signs, fences. `station.js` has the station bay by bay, the CPA building, the Roosevelt Hotel and warehouse, the house on 17th Street and the railway bridge. `event.js` has pits, trailers, poles and people; its `PIECES` go into the venue file. `C.y()` is the ground as it is drawn; what is built flat goes through `X.onGround()`.
- `X.byHand` lets things that can be knocked over stand on asphalt (`capture.js`).
- Material 18 in `world/surface.js` is a brick or plaster wall without windows.
- Parked cars: `render/parked.js`, from `data/traffic/`, loaded with the track (`meetCars` in `core/load.js`).

After a change to the shapes: `python3 tools/central/make.py` in the folder that `fetch.py` filled, 11 s. After any change: `node tools/circuits/solid.mjs mcentral`, `node tools/venues.mjs mcentral`, `node tools/track-cards.mjs`, `node --test app/test/central.test.js app/test/venues.test.js app/test/world.test.js`, `node tools/drift-bot.mjs mcentral`.

A driver for films and tests that stays on the asphalt for whole laps: `createDrifter` in `test/drifter.js` with a pace of 0.6, a slip angle of 24 degrees and a look ahead of 45 units instead of 80. As it is (36 degrees), it cuts the corners over the curbs.

## Left out

The restored station of today, lights at night in the building, the smoke-black of the front, the people in the windows, and which cars really stood there.
