# Irwindale Speedway: Formula Drift's finals course

The half mile oval east of Los Angeles where Formula Drift's season ended for many years. Track id `irwindale`, `T.circuit.core.speedway` marks it. Drift, Tandem, Race and Time trial, starts at night (`LIT` in `core/choose.js`). Adam, Dec 29: "revamp the zones - use pro drifting as an example [...] Create a track or 3 that matches pro tracks and see how they place zones if you need to to learn how to do it."

It opened on March 27, 1999 and closed on December 21, 2024; paved, banked ovals of 1/2 and 1/3 mile, the large one with 6, 9 and 12 degrees from the inside to the wall, 6,500 seats ([Wikipedia](https://en.wikipedia.org/wiki/Irwindale_Event_Center)). The D1 Grand Prix held its first round outside Japan there in 2003. Formula Drift's last one was on October 13 and 14, 2023 ([Formula Drift](https://news.formulad.com/2023/fd-news/competition-results-from-final-round-of-2023-formula-drift-pro-championship/)).

## What is real, and from where

| | Source | Licence |
|---|---|---|
| Heights, walls, painted lines, grass, lamps, buildings, how black the rubber is | laser scan of 2023 (USGS 3D Elevation Program, `CA_LosAngeles_1_B23`), all points, squares of 0.4 m (`tools/speedway/scan.py`) | public domain |
| Course, start line, water barriers in the infield, the red barrier from the inner wall to the grandstand | Formula Drift's own drawing for 2011 (news.formulad.com) | looked at, not copied |
| Zones and clips of the first run | Formula Drift's memorandum for Round 7, 2015 (shown on thegentlemanracer.com) | looked at, not copied |
| Look of the stand, lamps, fence, cars waiting along the wall | photos of the events of 2010 to 2019 (Formula Drift, Driving Line, Speedhunters) | looked at, not copied |
| Streets and buildings around | OpenStreetMap, heights from Overture Maps | ODbL |

How exact: walls to about 0.3 m, zones 4 to 9 m from the places on the drawing, whose own lines are up to 5 m off the scan. The banking of the big bend measures 7 to 13 degrees between wall and white line. The lap is 1,071 m, the lane 13 m.

## The course

The two runs are the two halves of the course of 2011, driven to the left out of the back straight:

1. **Outside zone 1** all the way round the big bank along the wall, **inside clip 1** at the finish line in front of the stands, **outside zone 2** along the wall of the inner oval in the west, **inside clip 2** where the car goes into the infield. That is the layout of 2015.
2. Along the water barriers through the infield: **inside clip**, then the **outside zone** along the inner oval's wall in the east, and out onto the back straight. This part belonged to the course of 2011 and no longer to that of 2015. The drawing shows its line but no zones, so its zones are ours, by the rules of `docs/drift-zones.md`.

The zones are in `physics/judged-courses.js`. A fifth value in a gate starts a new run.

## Our own choices

- No sponsors: all signs are made-up names (`speedway-atlas.js`), the stand says SPEEDWAY.
- The way from the back straight to the start line closes the course to a lap. At the events each run ended in the infield or on the back straight.
- Cars, umbrellas, trailers, food trucks and houses beside the pit road are placed after photos, not measured.
- At night the sky is black and clouds are dark: under floodlights a camera sees nothing else (`FLOODLIT` in `core/venue-files.js`, `flood` and `lamplit` in `world/weather.js`). Headlights have a third of their light there.

## How it works

- `tools/speedway/`: `scan.py` reads the laser points, `shapes.py` has the traced shapes and moves them onto the scan (`snap()`), `make.py` makes `app/data/tracks/survey-irwindale.json` from them. They run in the folder that `tools/burnyard/fetch.py` filled (the Burn Yard is the lot next door).
- `world/build/speedway.js` draws ground, lines, walls with catch fence, boards, lamps and what stands around; `speedway-stand.js` the grandstand with its suites; `speedway-atlas.js` has the places of the signs on their sheet.
- `world/speedway-art.js` paints the signs, the net of the fence, the rubber (from the scan) with tyre marks along the lap, the light of the floodlights and the lit windows.
- What lies on the road is drawn after the land (order 2): rubber 2.2, zones 2.3 (`render/zones.js`). Lower numbers vanish under the ground.
- `drift-line.js` takes only the lane as road here. Elsewhere 5 m of asphalt beside it count as well.
- Barriers, lamp masts, tents, cars and cones can be knocked over; walls and the stand hold.
- In Tandem with the Mustang it takes 481,000 of 520,000 triangles.

After a change to the shapes: `python3 tools/speedway/make.py` in the folder with the data. After any change: `node tools/venues.mjs irwindale`, `node tools/circuits/solid.mjs irwindale`, `node tools/track-cards.mjs`, `node --test app/test/irwindale.test.js app/test/judging.test.js app/test/drift-line.test.js app/test/venues.test.js app/test/world.test.js`, `node tools/drift-zones.mjs irwindale`, `node tools/drive-next.mjs irwindale`.

## Left out

The drag strip south of the speedway (only its asphalt is there), and the smoke that hangs over the big bank after each run.
