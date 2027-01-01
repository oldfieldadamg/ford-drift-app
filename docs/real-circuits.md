# The real circuits: size, slopes and surroundings from open data

Suzuka, Spa-Francorchamps, Nürburgring GP, Brands Hatch GP, Zandvoort, Red Bull Ring, Ebisu Kita and Nishi, Tsukuba, Laguna Seca, Road Atlanta, Lydden Hill, and the DDC Handling Track, which is Ford's own steering and handling course in Dearborn (since Dec 31 with the whole proving ground around it: `docs/ddc.md`). Until 5.9 they were flat, 1.3 to 2% too small and about a third too wide, with invented surroundings. Adam, Dec 27, 2026: "remove anything and replace anything that doesn't fit. Pay special attention to elevation and track scale."

1 metre is 10.17 units, the scale the physics uses. The 1.7% came from drawing with 10.

## What comes from where

| | Source | Licence |
|---|---|---|
| Course, pit lane, roads, gravel, asphalt, lakes, buildings, stands, walls, camp sites, car parks | OpenStreetMap | © OpenStreetMap contributors, ODbL |
| Heights: Suzuka, Tsukuba (5 m), Ebisu (1 m) | GSI Japan, elevation tiles | 地理院タイルを加工して作成. The agency was not asked whether a game needs approval; Adam released Minami knowing that |
| Heights: Laguna Seca, Road Atlanta, Dearborn (1 m) | USGS 3D Elevation Program | public domain |
| Heights: Red Bull Ring (1 m) | BEV Austria, ALS-DTM | CC BY 4.0 |
| Heights: Zandvoort (0.5 m) | AHN, Rijkswaterstaat | CC0 |
| Heights: Nürburgring (1 m) | GeoBasis-DE / LVermGeoRP 2026, www.lvermgeo.rlp.de, data changed | dl-de/by-2-0 |
| Heights: Spa (1 m, asked point by point) | Service public de Wallonie, Relief de la Wallonie, MNT 2021-2022 (2024-01-23), changed | CC BY 4.0 |
| Heights: Brands Hatch, Lydden (about 2 m), and the land further away everywhere | AWS Terrain Tiles | see its attribution list |
| Height of the trees (1 m) | Meta and World Resources Institute, canopy height | CC BY 4.0 |

Kinds of trees: `docs/trees.md`. Pieces such as flags, marshal posts and lorries: `docs/own-scenery.md`.

## How exact it is

| | Lap in the game, m | As usually given, m | Climb, m | Published |
|---|---|---|---|---|
| Suzuka | 5,805 | 5,807 | 40.6 | 40.4 |
| Spa | 7,001 | 7,004 | 102.2 | 102.2 |
| Nürburgring GP | 5,122 | 5,148 | 55.9 | |
| Brands Hatch GP | 3,901 | 3,916 | 35.1 | |
| Zandvoort | 4,261 | 4,259 | 8.7 | |
| Red Bull Ring | 4,307 | 4,318 | 63.3 | 63.5 |
| Laguna Seca | 3,598 | 3,602 | 54.9 | |
| Road Atlanta | 4,084 | 4,088 | 37.5 | |
| M1 Concourse (new, `docs/m1-concourse.md`) | - | 2,289 | 7.0 | |
| Tsukuba | 2,093 | 2,045 | 5.2 | |
| Lydden Hill | 1,459 | "1 mile" | 30.8 | |
| Ebisu Kita / Nishi | 944 / 1,916 | | 30.5 / 38.3 | |
| Dearborn | 2,324 | | 3.0 | |

The middle of the road is 0.2 to 2.4 cm (standard deviation) from the laser heights after they are smoothed over 4 m, 6 m where the laser grid is 5 m. The steepest places: Laguna Seca 17% down (Corkscrew), Spa 15% up (Raidillon), Lydden 20%, Zandvoort's last corner banked by 29% (16 degrees).

Start lines stand where the map has them (`START` in `circuits.py`): Brands Hatch, Zandvoort, Laguna Seca, Road Atlanta and Lydden from OpenStreetMap, Tsukuba at its control tower. In the flat versions those of Tsukuba, Road Atlanta and Lydden were on another straight.

Not measured, our own choice:

- The start line of both Ebisu tracks and `ddc`, which the map does not have.
- One width for each track, 9 to 12.5 m, from what the organisers say or from the aerial photo. The real ones vary.
- Heights of buildings without a height in the map (3 m a storey), and what they look like. Colours of stands and roofs.
- Walls where the map has none: rails behind the grass or gravel. A wall that would touch the evenly wide road is left out there.
- Surfaces: each region has its own photos of asphalt, grass, gravel, concrete and sheet metal (`photos` in `LOOK`, `world/build/regions.js`), chosen by eye beside photos of the tracks. Smooth asphalt for circuits resurfaced lately, coarser for older ones, is our own judgement. Gravel, grass and roofs say what they are by material (15, 16, 17 in `build/mesh.js`); by colour alone, pale gravel used to get the ripples of desert sand.
- Kerbs are red and white blocks on the inside of corners; only some tracks have photos to go by.
- Trunks can only be hit within 34 m of asphalt.

## How it is built

`tools/circuits/`, run in a working folder outside the repository. The folder of Dec 27 with all downloads is in the project's files: `track-maps/source/work.tgz` (124 MB). `pip install numpy scipy shapely rasterio pillow matplotlib`.

1. `osm.py` map data, `dem.py` and `fine.py` heights (`usgs.py` finds the American files, `spa.py` asks for Spa's points), `cover.py` tree heights.
2. `fit.py` lays v4.8's shape on the map, `route.py` follows the real road through the map's pieces: `route.json`.
3. `python3 <repo>/tools/circuits/circuits.py suzuka spa ...` writes `app/data/tracks/survey-<track>.json` and `places.json` (camp sites and car parks), 10 to 40 s each.
4. In the repository: `node tools/circuits/solid.mjs [track]` (colliders), `node tools/venues.mjs [track]`, `node tools/track-cards.mjs`.

`overlay.py` draws a course over the map, to compare. `sheets.py` draws what the game has now, with the road of the map and the measured heights on it; it needs `map-new.json`, the course as the game drives it (`map3.mjs` in `track-maps/source/`).

A height is taken where a grid point lies, between the metres of the centre line (`gh` in `circuits.py`). Taking the nearest metre instead gave waves 13 m long and 1% steep on slopes: cars bounced at 100 mph, braked up to 40% worse and lapped up to 8 s slower. `test/circuits.test.js` would notice.

## In the game

- `T.circuit` is the map part of a file: `land` (gravel, asphalt, lakes), `lanes`, `buildings`, `stands`, `walls`, `trees`, `deck`. `T.survey` has the heights: `far` (80 m apart), `wide` (16 m) and `over` (4 m, along the road, on top of `wide`). `physics/survey.js` reads them, with camber, for tyres and picture alike.
- `physics/circuit.js`: how far a point is from any asphalt (`circuitEdge`), what the ground is, and the bridge. Pit lanes and paved run-off have the grip of the road.
- **Suzuka's bridge** (`deck`): the ground has the lower road, `onDeck()` the upper one. Which of the two a car is on follows from where it was on the lap a moment ago (`hint`). Two cars, one on the bridge and one under it, can still touch.
- `world/build/circuit.js` builds the picture, in the chunk that is loaded with such a track. Ground, road and walls exist twice: in detail up to 200 m away, simpler further off. The blocks they are cut into are 960 units long, a whole number of the 40 the ground is drawn in: with 900 the coarse ground had holes between the blocks. Heaviest view 435,000 triangles (Nürburgring), limit 520,000.
- Names and descriptions of the twelve circuits that v4.8 had: `tools/circuits/words.json`.
- `physics/racing-line.js` and the opponents know slopes and camber (`lineGround`).

After a change: `node --test app/test/circuits.test.js app/test/world.test.js app/test/venues.test.js app/test/groves.test.js`, then `node tools/drive-next.mjs suzuka nurb spa`.

## Still different

- Lap times are not comparable with the flat tracks, so a release starts new boards for them.
- The infield of Tsukuba and the paddocks have parked cars and lorries at places we chose.
- Bridges over the track (Zandvoort, Nürburgring, Laguna Seca, the Dunlop bridges) are missing.
- Haruna and Irohazaka are still 1.7% too small, and Haruna's road is 9.8 m wide instead of about 7.
