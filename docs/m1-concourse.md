# M1 Concourse

The club circuit on Woodward Avenue in Pontiac, Michigan, with the garages, the Event Center and the Arena around it. Track id `m1concourse`, `T.circuit.site` marks its grounds. Drift, Tandem, Race and Time trial. Adam, Dec 29: "Also rebuild m1 concourse", after asking for reference photos, topography, comparisons and a flyover for Michigan Central.

## What is real, and from where

| | Source | Licence |
|---|---|---|
| The lap: its middle, both edges, heights, camber; barriers; ground around it | USGS 3D Elevation Program, Oakland County, spring 2017: laser points of the ground, and how bright they are (asphalt is dark, grass is bright) | public domain |
| Garages up to 2017: outline, eaves and ridge; aprons, Arena, drag strip | the same laser points | public domain |
| What was built since (Event Center, fuel station, plaza, kart track, garages in the south, footbridge) | OpenStreetMap where it has them, else the venue's property map, bent onto the laser scan with the places in `tools/circuits/m1-map.json` | ODbL; the map was looked at, not copied |
| Streets, railroad, 1,482 houses around it | OpenStreetMap, heights from Overture Maps | ODbL |
| Trees and their heights | Meta and World Resources Institute | CC BY 4.0 |
| Colors, doors, shutters, shingles, banners, paving, tire walls, rails, flag, spruces, fuel station, foundry | 27 photos of the venue and of news sites | looked at, not copied; not in this repo |

How exact: the drawn road lies 0.4 cm off the laser heights along the middle and at the edges, 2 cm at most. The lap measures **2,289 m (1.42 miles)** and is published as 1.5 miles; it is 9 m wide, 7.0 m from its lowest to its highest point, climbs 5.3% at most and is banked from -2.5 to 2.1%. What comes from the property map is within about 3 m, because that map is not to scale.

## Our own choices

- Names on banners, signs and the fuel station are made up. No sponsors, no brand marks of the venue.
- The footbridge: the map shows where it is, we found no photo of how it looks.
- Backs of buildings that no photo shows, the insides of open garages, which garage door stands open.
- Cars on the plaza, in the paddock and before the garages are the game's own.
- Red and white kerbs are the game's (blocks on the inside of bends); photos show them at the same bends, but not how long each is. Painted red line between two white ones: as in photos.
- The parking lots east of the foundry are left as grass, as in the photos from the air. The scan of 2017 shows a dirt yard there.
- Houses more than 250 m from the lap have no windows, which nobody sees and which saves 20,000 triangles.
- The gantry over the start is the game's.

## How it works

- `tools/circuits/m1.py` measures the middle and the edges of the asphalt in the laser points -> `route.json`. `m1_site.py` lays out the grounds: aprons, traced new parts, `NAMED` buildings with their kind. `circuits.py m1concourse` (8 s, in the working folder; its first lines say what it needs) writes the track file with `circuit.site`. Inputs that are not in the repo: project files `m1-concourse/source/`.
- `world/build/concourse.js` is called by `circuit.js`: `openConcourse` (colors of the paved ground, asked for each corner), `layConcourse` (flat things: edge lines, drag strip, Arena with its marks, barriers and cones, plaza, parking bays, Woodward's lanes, railroad), `raiseConcourse` (garages, buildings, footbridge, railroad signals, flag, masts, cars, people), `growConcourse` (trees on the plaza, spruces and red crabapples behind turn 10).
- `garages.js`: `frame()` and `framed()` give a building its own coordinates in meters; `drawGarage` has the three kinds (`row`, `gable`, `tall`) and the two color schemes (`SWAPPED`). `event-center.js` has the Event Center and the fuel station.
- Thin things (bars of the doors, shutters, wires) are in `X.near`, tire walls and rails in the layer `SMALL`: both are only drawn up to 344 m from the car. A script that takes pictures from elsewhere must move the car there first (`game.sim.state.x`, `y`, then `game.drawOnce()`).
- Tire walls have 2,800 piles; `stacks()` draws only what can be seen of each, 38 triangles.

Most drawn: 423,000 triangles in Drift, 472,000 in a race, 512,000 of 520,000 in Tandem with the AE86. Tandem goes above that with cars that have more to draw: 547,000 with the Mustang GTD, 558,000 with the Mustang.

After a change: `node tools/circuits/solid.mjs m1concourse`, `node tools/venues.mjs m1concourse`, `node tools/track-cards.mjs`, `node --test app/test/concourse.test.js app/test/circuits.test.js app/test/venues.test.js app/test/world.test.js`, `node tools/drive-next.mjs m1concourse`.

## Left out

Grandstands, tents, food trucks and concrete walls of single events (Roadkill Nights, American Speed Festival), the string lights over the plaza, lights in the garages at night, the kart track as a track of its own, and driving the Arena or the drag strip as separate events: both can be driven on, but have no start of their own.
