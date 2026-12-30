# The Burn Yard: tire smoke between shipping containers

The paved lot beside Irwindale Speedway in California where Hoonigan drove in 2019 and 2020. Track id `burnyard`, `T.circuit.core.yard` marks it. Drift, Tandem, Race and Time trial. Adam, Dec 29: "Build the hoonigan burn yard, the one with the trailers and shipping containers, detail extreme, photo comparison".

## What is real, and from where

| | Source | Licence |
|---|---|---|
| Heights of the ground, 1 m apart | USGS 3D Elevation Program, lidar of 2023 | public domain |
| Places and sizes of containers, trailer, motorhomes, barriers, bleachers, palms, beds, streets | traced on aerial pictures of 2019 and 2020 (Esri Wayback), 0.3 m a dot | looked at, not copied |
| How all of it looks | Hoonigan's own films of the yard on YouTube, 2019 and 2020 | looked at, not copied |
| Streets, the speedway's ovals, buildings | OpenStreetMap, heights from Overture Maps | ODbL |
| Trees outside the yard | Meta and World Resources Institute | CC BY 4.0 |
| The mountains (San Gabriel, San Bernardino, Santa Ana, Puente Hills) | AWS terrain tiles, from USGS and SRTM heights | public domain |

How exact: places to about 0.5 m, containers, trailer and motorhomes in their real sizes (40, 20 and 10 ft; 48 ft), heights to about 10 cm. The aerial pictures lie 14 m beside the laser heights there (`SHIFT` in `shapes.py`). The lap round the trailer is 106 m, its tightest bend 7 m, the lane 6 m.

## Our own choices

- No Hoonigan, Irwindale or sponsor names: the container by the gate says [BURN YARD], the badge of the speedway says BURN YARD SPEEDWAY, the graffiti (SIDEWAYS SMOKE, TORQUE GO DRIFT, SEND BURNOUT, LOOSE), barriers and banners have words of our own in the same places, colours and styles.
- The trailer stands 2 m further west than on the picture of 2020, so that a car fits on both sides. The films show it in both places.
- One red cable drum stands in the middle of each bend, as targets for doughnuts. Chairs, tires and people are kept off the lane.
- The bleachers have some spectators, as on the event days; on most films they are empty.
- The lap is ours: the yard had none. No painted drift zones (`v26Zones`), and drifting counts from 9 mph instead of 24, because doughnuts between the containers are that slow (`step.js`).
- The valley between the last drawn ground and the mountains is a thin strip of made-up roofs and trees.

## How it works

- `tools/burnyard/`: `shapes.py` the traced shapes, `fetch.py` gets the open data, `skyline.py` works out the mountains, `make.py` turns all into `app/data/tracks/survey-burnyard.json`: heights, the distance to every curb, and in `circuit.core` corners and triangles of every surface. The core has to measure whole squares of 320 units, or `circuit.js` divides the ground without end. `debug.py` draws the shapes over the picture.
- `world/build/burnyard.js` draws the yard in place of `circuit.js`: ground, barriers, palms, crowd, loose things. `yard-pieces.js` has containers rib by rib, the flatbed, the three motorhomes, bleachers and forklift. Its `NEAR_YARD` goes into the venue file.
- `world/yard-art.js` paints one sheet with graffiti, lettering and banners (places: `build/yard-atlas.js`) and one with rubber, cracks and tar that lies over the asphalt, when the track is opened: no download. It also draws the mountains: a ring that goes along with the camera, coloured by the haze of the day.
- Loose things go through `capBeg()` and `capEnd()`, one object each: cable drums, tires, plastic drums, pallets, plywood ramps, chairs, coolers, tool chest, cones, crowd fences, fence panels, light tower, hoop, forklift, motorhomes. Fixed: containers, concrete barriers, the trailer's legs and wheels (cars drive under its deck), palms, bleachers.
- `F.face()` in `yard-pieces.js` wants four corners; with three it makes corners that are no numbers, which show as black beams across the map. `burnyard.test.js` looks for them.
- The heaviest view, the GT40's cockpit in Tandem, takes 533,000 triangles.

After a change to the shapes: `python3 tools/burnyard/make.py` in the folder that `fetch.py` and `skyline.py` filled, 3 s. After any change: `node tools/circuits/solid.mjs burnyard`, `node tools/venues.mjs burnyard`, `node tools/track-cards.mjs`, `node --test app/test/burnyard.test.js app/test/venues.test.js app/test/world.test.js`, `SF=0.75 node tools/drift-bot.mjs burnyard` (at its usual pace the bot runs wide into the motorhomes), `node tools/drive-next.mjs burnyard`.

## Left out

The speedway's grandstand, towers and light masts, the cars that stood around, and the giant tires and striped barriers of the event days.
