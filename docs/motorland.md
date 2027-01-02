# MotorLand SP: the course that Drift starts on

The real drift course in Nanbu near Hachinohe, Aomori, Japan (40.4330 N, 141.3970 E), which Assetto Corsa's Drift track is modeled on ([overtake.gg](https://www.overtake.gg/downloads/motorland-sp.9871/)). Track id `motorland`, `T.survey` with `T.venue.site`. Drift, Tandem and Time trial. Adam, Dec 30: "Let's make this the default track for drifting and make it detailed."

The drift line, the judged run (not shown to players since 7.2) and the tandem drivers on it: `docs/tandem.md` and `docs/drift-zones.md`.

## What is real, and from where

| | Source | Licence |
|---|---|---|
| Heights of the ground, 1 m apart | GSI Tiles `dem1a_png`, `dem_png` (laser scan) | GSI Japan, credit needed |
| Edges of the asphalt, infields, walls, tires, poles, fences, buildings, 150 parked cars, the national road, forest, meadow, how worn the asphalt is | traced on GSI's aerial photo (`seamlessphoto`), 0.45 m a dot | GSI Japan, credit needed |
| How all of it looks | the circuit's own site and drone pictures, films of 2008 to 2021 | looked at, not copied; not in this repository |

"Heights and photos: GSI Tiles of the Geospatial Information Authority of Japan, processed" stands in the track's `src` and in HELP, Credits.

How exact: places to about 0.5 m, heights to about 10 cm. The lap along its middle is 1,064 m and goes 3.7 m up and down. The drone picture of the whole course and ours from the same spot lie on top of each other.

## Our own choices

- The names of sponsors on banners, boards and tarps are made up (`town-signs.js`); the circuit's own name is on its house.
- The heights around the house are leveled: the scan has them rising against its walls.
- Cars in the paddock are the four Japanese and European cars of the game that people drift there (S13, both AE86, E34) and everyday cars of the traffic. They stand where a car stands on the aerial photo, turned the same way.
- What the photo cannot show (colour of the walls, the steps, flags, tires' order) follows the films. The hut for the timing is newer than the films and is on the aerial photo.
- One loose tire that lay on the drift line is left out.
- Room beside the road (Adam, Jan 1: people and objects stood in or too close to the track): loose tires, the rail, the heaps at both hairpins and the ends of the rows of tires stand 0.5 to 2.7 m further out than on the photo, and the middle of the lap keeps 6 m from the pit wall, up to 2.6 m further east than before. The asphalt there is 11 to 12 m wide, the lane 8.3. The wall stands where it is on the photo.
- Grass on the infields is short, outside the fence it is a meadow. `mown()` in `motorland.js` says which is which.

## How it works

- `tools/survey/motorland.py` makes `app/data/tracks/survey-motorland.json` from GSI's tiles, `motorland-shape.json` (edges and lap) and `motorland-site.json` (everything that stands there). It fetches the tiles by itself. `venue.site` in the result is the second file, `venue.islands` the infields, `cover` what grows or lies where, one number a square.
- `world/build/motorland.js` draws it: ground colours and grass (`siteOf`), what lies flat (`paintSite`: slabs, seams, cracks, rubber, tires, walls), and what stands at its own height (`standSite`: house, huts, fences, poles, road). `motorland-kit.js` has the pieces, `motorland-house.js` the house. Both come with the measured ground (`surveyed.js`), so only a visit to such a track loads them.
- 121 parked cars, 15 of them under covers, can be shoved. `render/lot.js` draws them in two draws (all that is solid, all panes) from `app/data/parked/` (2.4 MB, loaded with such a track):
  - `node --max-old-space-size=6000 tools/parked/make.mjs` takes our own cars apart (`shapes.mjs`: what can be seen from outside, hood, panes, what one sees through them) and makes each piece in five shapes, 17,000 to about 300 triangles a car; in the last one the wheels are the car's own, simple ones whatever rims it has. Which shape a car has depends on its distance (`REACH`); `MOST` is the limit for all in the picture together, lower in tandem and on a phone, and `LEAST` says how far the limit may pull each shape nearer.
  - Wheels: five made by others (`rims`, from `render/wheels/`) beside each car's own. `WHEELS` in `motorland.js` says who has which, `worked()` how low it stands, its camber, a hood of carbon or from another car.
  - Covers: `cover.mjs` lets a cloth of points and springs (position based, Müller et al. 2007) fall over the outline of a Silvia or an AE86, with an elastic at its foot. Colours as on the photos: light blue, silver, white.
  - Pictures: `node tools/traffic/bake.mjs <empty folder> --lot` makes the skins, `python3 tools/parked/plates.py` 30 number plates of the region, made up. `lot.js` lays one over the plate of each car (`PLATES`: where it is in the car's skin).
  - `node tools/parked/look.mjs <folder> name=ex,ey,ez,tx,ty,tz,fov` draws them in a studio without building the game, 3 s.
- Its random numbers are its own (`hash()` and `mulberry(11)` for the forest), so a missing one moves nothing.
- Lamps: `power` on an object says how bright it shines on walls and cars (`world/pole-light.js`), `pool` how bright on the ground. The lamp beside the timing hut has little, because hut and slab are nearly white.
- Drift's default: `HOME` in `core/choose.js`. `newHome()` in `core/sides.js` moves a save from before once, if it last drove Drift or Tandem on the road.
- Heaviest views: about 382,000 of 520,000 triangles alone and 504,000 in tandem with the AE86, both in the north of the lap.

After a change to the shape or site files: `python3 tools/survey/motorland.py --raw=folder`, then the scripts below. After any change: `node tools/survey/solid.mjs motorland`, `node tools/venues.mjs motorland`, `node tools/loose.mjs motorland`, `node tools/track-cards.mjs`, `node --test app/test/motorland.test.js app/test/venues.test.js app/test/groves.test.js app/test/judging.test.js`, `node tools/tandem-bot.mjs motorland`, `node tools/drive-next.mjs motorland`. `solid.mjs` without a name writes every measured track again and drops what `loose.mjs` put in.
