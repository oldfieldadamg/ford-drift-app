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

## Today: a second map (`mctoday`)

Adam, Dec 29: "Can we update to some version of the current MSC", then "Make it light up at night like the pics. Extreme detail". The course of 2013 stays as it is; `T.circuit.core.today` marks the new one. Same place, same ground rectangle, same scripts, with the station as restored in June 2024 and Roosevelt Park as rebuilt in 2022 and 2023.

| | Source | Licence |
|---|---|---|
| Streets, paths, lawns and beds of the park | OpenStreetMap | ODbL |
| Heights and the curbs that are still there | the laser scan of 2017; there is none since the rebuild | public domain |
| Restored stone, windows, doors, lamps, name wall, the floodlights and their colors | photos of 2023 to 2025 by Helmut Ziewers on historicdetroit.org | looked at, not copied |
| Car show | the idea of "Cars at the Station", September 2025 (trainstationneighborsblockclub.org) | |

The lap runs clockwise around the park: Vernor, Michigan Avenue, 14th, Dalzelle, Lacombe past the front, 835 m (0.52 mile). The S-bend on Michigan Avenue is our own, laid out with drums and barricades. New curbs follow the map to about a metre, not to 0.3 m like those of 2013.

How it works:

- `tools/central/today.py` has the shapes that differ; `python3 make.py today` writes `survey-mctoday.json`. What was a road and is park now is filled in (`FILLS`), and trees of 2017 that stood where walks are now are taken out.
- `world/build/station.js` builds both stations: broken windows and tags for 2013, `X.lit` for today: piers, carved shields, capitals, cornices, each corner with the lamp that lights it. `render/floodlit.js` draws that in one draw: stone courses and brick for each pixel, the rooms behind the panes worked out from the direction of view (no pictures), and the floodlights.
- The colors change by themselves, 45 s each with a fade of 4 s: amber, violet, blue (`SHOWS`, `HOLD`, `FADE`), all three seen on the photos. The waiting room's cornice and the top arcade have their own color. By day the lamps are off.
- `LIT` in `core/choose.js`: this map starts at night until the player picks a time of day.
- `world/lamp-light.js`: a lamp may say how far and how bright its pool of light is (`pool`), for street lamps instead of towers.
- `world/build/today.js`: pavers, walks, lamps, benches, beds, name wall, car show, crowd. The forecourt is asphalt to the driving model, so `clear()` also takes places on it that are far enough from the course; without that nothing was placed there. Walks are material 8, because the shader draws tar cracks on 12.
- Every loose thing is an object of its own with a kind from `CAP_KIND` in `physics/track-data.js` (fence, barrier, stake, canopy, tent, table, stall, bin, small, camper), agreed with the work that makes things breakable. The fences and trailers of the 2013 map were turned into such objects as well. Young trees are grown trees with a thin solid stem and do not break yet.

What keeps it within the limit of 520,000 triangles (worst of 24 places, with the Mustang GT; Dec 30):

| | alone | race, 5 opponents | tandem |
|---|---|---|---|
| Today, before | 506,000 | 544,000 | 649,000 |
| Today | 377,000 | 413,000 | 516,000 |
| 2013 to 2015 | 366,000 | not measured again (422,000 before) | 510,000 |

`drive-next.mjs mctoday` measures only a drive alone; the lead car of a tandem adds a second full car, 142,000.

- `turnedAway()` in `floodlit.js` sorts the station once for six places in front of it and leaves out what faces away from all cameras there. From anywhere else all of it is drawn.
- Beds: a third of the leaves is drawn within 35 m, a sixth within 65 m, a sixth always (`LEAVES_SEEN` in `world/land.js`). Cracks and rubber: up to 130 m (`MARKS`).
- Lamps and benches have a simpler shape beyond 50 m: the last argument of `object()` in `today.js`, `plain` on an object. `seen`: how far low things are drawn, 160 m.
- Cars that stand around get a shape of about 800 triangles, made when they are loaded (`farther()` in `render/car-mesh.js`).

What makes it look like the photos (Adam, Dec 29: "What makes the real one look more - real?"):

- The lamps shine steeply up (`STEEP`, 65 degrees) and fade: each pier has its own, some more orange, strong at the foot and nearly gone at the top. Their strength was set beside the photos.
- Brackets, ledges and columns throw their shadow upwards. `createShadows()` in `floodlit.js` looks at the building once from below, side by side and storey by storey (tens of the lamp's number: the side, `f.side` in `station.js`), into one sheet of depths (`SHEET`, 2048 x 3072); after that it only costs a look-up. It is only for this building.
- Relief for light that skims the wall: rows of brick that stand out (`rough`), limestone from different beds, stains of rain and soot below the ledges.
- Windows: each floor has its own share of lit rooms (`busy`), four colors of lamps, blinds, furniture, tubes on the ceiling.
- The sky of a city: `CITY` in `core/venue-files.js` lists the tracks that have it; `skyFor()` in `weather.js` lights the haze from below at night, `renderer.js` leaves few and small stars. Any track can join; for now only this one.
- `render/glare.js`: street lamps dazzle a little. An object with `glare` (places of its lanterns) gets it, in one draw, and loses it when it is knocked over.
- Iron fences where the map has them (`FENCES` in `today.js`), wooden poles west of the park after a photo (`POLES`, our own places).

Our own choices: which cars are at the show and where, light balloons over it, tents, barriers and people, no sponsors, and the timing of the colors. The rooms behind the windows are made up; most of the tower was still being fitted out in 2024.

After a change: `python3 make.py today`, then as above with `mctoday` in place of `mcentral`, and `node --test app/test/central-today.test.js`.

## Left out

On the map of 2013: the smoke-black of the front, the people in the windows, and which cars really stood there.
