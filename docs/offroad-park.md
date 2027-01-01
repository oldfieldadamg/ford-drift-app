# Red Fins Trail Park

Track `park`, for trucks with a low range (Bronco, Raptor R). One map of 2,100 x 1,420 m to roam in: a base camp, a mountain, a lake, sand dunes, a sandstone canyon, a wooded ridge with snow on top, and trails that start from each other. No clock, no online boards. Lap times of the loop and the time over Red Fins are taken by themselves.

| File | What |
|---|---|
| `tools/park/make.py` | makes the ground: mountain, lake, camp, Red Fins from laser heights, the beds of the trails, and where rock, red earth and trees are. Writes `app/data/tracks/survey-park.json` |
| `app/src/physics/park.js` | the trails, and what lies on them as formulas: ledges, stones, mud, rollers, the bathtub. Height, soil and grip of every point (`T.park`, `T.ground`) |
| `tools/park/south.py`, `app/src/physics/south.js` | the same two things for everything south of the camp: South Road, Silver Sands, Jump Line, the narrow fin and Hell's Gate |
| `tools/park/east.py`, `app/src/physics/east.js`, `world/build/ridge.js` | the same for Timber Ridge in the east: ground, trails and obstacles, and their look. Snow: `docs/snow.md` |
| `tools/park/rockies.py`, `app/src/physics/rockies.js`, `world/build/rockies.js`, `render/streams.js` | the same for the Rocky Mountains, east of 2,100 m: ground, trails and obstacles, look, creeks and waterfalls. Mine buildings: `rockies()` in `tools/venues.mjs` |
| `app/src/physics/park-door.js` | the park's physics are loaded with the park. A script that starts it calls `openGround()` first, as `test/load.js` does |
| `app/src/starting.js`, `STARTS` in `park.js` | places where a run may begin: in the menu (`save.parkStart`) and under START ELSEWHERE in the pause panel. A new trail comes in by itself; `starts` in `TRAILS` gives it more places or none |
| `app/src/physics/trails.js` | messages on the way in, and times |
| `app/src/world/build/park.js` | colours, trees, posts, boards, the camp |
| `app/src/physics/surface-lab.js` | the Surface Lab: eleven strips of ground beside each other in the old gravel pit, with its road from the Meadow Loop (`docs/surfaces.md`) |
| `app/src/render/trees.js`, `grass.js`, `world/tree-shader.js` | trees, bushes, grass (see below) |
| `app/src/render/camp-life.js`, `parked.js` | flags, fire, smoke; trucks that stand around |
| `app/src/world/build/measured.js` | squares of the ground: 1 m on a trail, 25 cm where a ledge or stone needs it (`PARK`, `squares` in `TRAILS`). Blocks further than 200 m from the truck are drawn with squares of at least 2 m (`CLOSE`, `ROUGH` in `chunks.js`), which took 40% off the heaviest views |

## Trails

| | Rated | Length | Climb | Steepest | What |
|---|---|---|---|---|---|
| Meadow Loop (blue posts) | 2 | 2.1 miles | 78 m | 19% | stones to 7 in, rollers, a mud hollow, a 14 in ford |
| Red Fins (red posts) | 5 | 0.7 miles | 97 m | 50% for a few metres, 40% over 100 ft | ledges of 12, 12, 15, 18, 15 and 30 in on the way up, drops of 12 and 18 in, two rock gardens, a 3.6 ft bowl beside the trail |
| South Road (white posts) | 1 | 0.1 miles | - | 2% | the way to the next three |
| Silver Sands (yellow posts) | 4 | 1.2 miles | 59 m | 44% up, 50% down | sugar sand: three sets of whoops (9, 14 and 24 in) on the way in and two more (11 and 14 in) in the flat valleys between the big dunes, climbs of 44 and 45 ft, a 20 ft drop right behind a crest, a 60 ft drop |
| Way Back Up (pale posts) | 2 | 0.16 miles | 32 m | 16% | a ramp of sand up the south face of the far dune, which is about 60% steep; it comes out on Silver Sands |
| Jump Line (orange posts) | 3 | 0.35 miles | 8 m | 25% on the ramps | tabletops of 2.5, 4, 5.5 and 7 ft in sugar sand |
| Hell's Gate (purple posts) | 7 | 0.6 miles | 50 m | 55% down, 49% up | a fin 49 ft up and 13 ft wide, then down one V-shaped gully and up the other, with a wheel on each wall |
| River Crossing (light blue posts, a loop) | 3 | 0.25 miles | - | level | two fords of one river, 12 and 30 in deep; downstream of the second a truck floats (`docs/water.md`) |
| Sandstone Trail (orange posts) | 5 | 0.16 miles | 19 m | 50% | moguls of 24 in, boulders, a 40% slab, ledges of 9, 12 and 15 in, a 35% side slope, loose earth on the last climb (`docs/low-range.md`) |
| Timber Road (white posts) | 1 | 0.25 miles | - | 3% | the way from the Meadow Loop to the ridge's trailhead |
| Wagon Road (amber posts, a loop) | 4 | 1.1 miles | 67 m | 23% | logs of 6 to 10 in, root stairs of 7, 9 and 8 in, a road of 34 logs over wet ground, mud holes of 10 and 12 in, a washout of 16 in, off camber, two trees 108 in apart, ruts of 8 in, rocks |
| Cedar Creek (green posts, down) | 6 | 0.7 miles | 84 m down | 31% | root ledges of 10 and 12 in, a stream bed of wet rock with boulders, ledges of 13, 16 and 18 in, a log jam of 14 in, ruts and roots on the way out |
| Snowline (ice blue posts) | 4 | 1.1 miles | 97 m | 14% | packed snow, 36 m of ice, 16 in of unplowed snow, the pass 480 ft above the camp |
| Backside (violet posts, down) | 5 | 0.6 miles | 75 m down | 16%, 18% for 30 ft | ice, drifts of 12 to 14 in, a washout of 14 in, then mud where the snow ends |
| Snow Lab | - | - | - | level | six lanes: ice, packed snow, 8, 16, 24 and 32 in |

| Valley Road (yellow posts) | 1 | 0.4 miles | - | 14% | plowed gravel from Timber Ridge down into the valley of Telluride |
| Bridal Veil Road (turquoise posts) | 3 | 2.1 miles | 389 m | 19% | 8 hairpins, low ditches that lead the rain off, loose rock |
| Black Bear Pass (pink posts, down) | 7 | 1.1 miles | 327 m down | 32% | Ingram Basin, a creek at the lip of Ingram Falls, then The Steps: ledges of 12 to 18 in, up to 10% off camber towards the drop, loose shale, 6 hairpins |
| Falls Trail (blue posts) | 6 | 0.9 miles | 230 m | 33% | boulder fields, Ingram Creek, ledges of 10 to 16 in, to the foot of Bridal Veil Falls |

Simulated drivers: at 12 psi both trucks get round Silver Sands at 22 mph in high range and over the Jump Line at 40 mph (0.6 to 1.0 s in the air); at 38 psi neither gets up the second climb from its foot, and the Raptor R not even with a run-up. Hell's Gate goes at 3 to 6 mph in low range with the rear locked: clean within 6 inches of the middle of the climb, a foot off the body scrapes along the wall or the truck tips, and two feet off the truck lies on it, stuck, or tips over. The ramp goes at 12 psi and 20 psi. All in `app/test/south.test.js`.

Timber Ridge: both trucks finish every trail with the all-terrain tire: Wagon Road at 7 mph (low range, 20 psi), Cedar Creek at 5 mph (low, lockers, 20 psi), Snowline at 10 mph (high, 12 psi), Backside at 7 mph (low, 12 psi). The ice on Snowline lies where the road is almost level: on its 13% part the Bronco stopped and slid into the ditch below 12 mph.

The Rockies: the Bronco and the Raptor R finish Black Bear Pass downhill at 4 to 5 mph and the Falls Trail at 5 mph (low range, lockers, 20 psi), Bridal Veil Road at 14 to 18 mph and Valley Road at 14 mph (high range). They lean up to 29 degrees on The Steps. `test/rockies.test.js` drives the hard parts with both.

The rating follows Moab's Red Rock 4-Wheelers by the height of the step most drivers take: 3 is 12 in, 4 is 18, 5 is 24, 6 is 36 (Jeep Safari Magazine 2026). The 30 in step has a ramp on its left.

## Where the numbers come from

| Number | Real | Ours |
|---|---|---|
| Ground of Red Fins | 1 m laser heights beside Hell's Revenge, Moab (U.S. Geological Survey, 3D Elevation Program, public domain) | the same, turned by 90 degrees. The trail is our own line over it, not a real trail. Its bed is levelled only where it was steeper than 42% or leaned more than 20% |
| Steepest 100 ft of Hell's Revenge | 40%, from the same heights | 40% over 100 ft of both fins |
| Grip on sandstone, earth, mud | see `docs/surfaces.md`; dry earth 0.68 | 0.95, 0.68, 0.4 |
| Shape of the dunes | 1 m laser heights of the riding area of the Silver Lake Sand Dunes, Michigan (U.S. Geological Survey, public domain): 39 m from lowest to highest, 99% of it below 33 degrees, slip faces of 17 to 25 m at about 50% | the same. Our own: which piece, its edges, and the line over it, whose bed is levelled where it was steeper |
| Whoops | desert race courses in California: 14.4 ft apart and 8.7 in high, up to 18.4 ft and 14.6 in ([USGS OFR 90-23](https://pubs.usgs.gov/of/1990/0023/report.pdf)) | those two, and 30 ft and 24 in, which is our own |
| Climbing sand | wheeled vehicles pull 20 to 40% of their weight on level loose sand, and climb about 2% less than that (US Army, [AD0409691](https://apps.dtic.mil/sti/citations/AD0409691), some of it at Warren Dunes, Lake Michigan) | steady climbs: about 33% at 12 psi in high range, 20 to 25% at 20 psi, hardly 10% at 38. Nothing was changed for the dunes |
| Hell's Gate and the narrow fin | 1 m laser heights of both (as Red Fins): down 53 ft at 43 to 65%, up 57 ft at 38% on average, 53% at most, walls that rise 0.4 to 1.1 m per metre. Squares of 1 m round the bottom of a V off and miss the crack in it. A driver's report has the climb at 20 to 30 degrees with one or two places of nearly 45, and a truck an inch off the line that tipped ([off-road.com](https://off-road.com/jeep/tech/hells-gate-moab-adventure-15071.html)); a guide has walls "vertical" and a crack to straddle ([trailsoffroad.com](https://trailsoffroad.com/scout-routes/2124-hells-gate)). The fin is the first one of Hell's Revenge | the same, turned. The way follows the lowest line of the two gullies. The climb is as high as the real one but shorter: its rise lies in three quarters of the length (`CLIMB` in `make.py`), which makes 49% (26 degrees) over 100 ft and 63 to 74% (32 to 37 degrees) on two pitches. That is inside the driver's report and steeper than the scan; Adam wanted it a touch steeper. Within 3 m of it the ground is a V worked out in `south.js` from its measured floor (`vees`, one number a metre). Our own, from pictures: the walls rise at least 1.05 (left) and 0.95 (right) in the climb, 0.45 and 0.6 in the way down; a crack 24 cm deep; two rounded steps of 30 and 38 cm; [openstreetmap.org](https://www.openstreetmap.org) has the real trail there |
| Ford | Bronco with Sasquatch: 33.5 in (Ford) | 14 in; the lake beside it is 10 ft deep and floats a truck |
| Rocky Mountains | 1 m laser heights of Black Bear Pass above Telluride, Colorado (as below) | the same heights at full size, 2,000 x 1,420 m, unturned. See "The Rocky Mountains" |
| Mountain, lake, meadow | made up | 121 m high |

Our own choice: size of the map, where things are, all ledges and stones, how many trees.

## Timber Ridge: where it comes from

- Ground: 1 m laser heights of the U.S. Geological Survey (3D Elevation Program, public domain: WA_KingCounty_2021_B21 and WA_EasternCascades_2019_B19) around the Naches Trail and Meadow Creek in Washington, a wagon road of 1853 over the Cascades and a 4x4 trail today. Only the edge towards the older park and the beds of the trails are changed (`tools/park/east.py`). Trails follow our own lines, not the real one.
- Obstacles are of the kinds that descriptions of the Naches Trail (onX Offroad) and the Dutch John Trail in the Uwharries name: roots, stumps, tight trees, creek rocks, mud, washouts. Trail width and grades: U.S. Forest Service, FSH 2309.18, chapter 20. Their sizes are our own choice.
- A log lies straight through its height where the wheels cross it. Friction of wheels on logs (`LOG_GRIP` 0.5) is an estimate.
- Rock there is dark volcanic rock. A light gray on the ground east of `FROM` is drawn as snow (`photo-shader.js`), so keep other colours there darker than 0.42.
- Beside real photos: `offroad-park/timber-ridge/` in the project's files. Still different: real creek rocks are more angular and lie loose, ours are bumps of the ground; there is much more undergrowth.

## What grows

Trees and bushes come from [EZ-Tree](https://github.com/dgreenheck/ez-tree) (Daniel Greenheck, MIT licence), grown once by `tools/trees.mjs` into `app/data/trees.*` (0.4 MB, only fetched for the park). EZ-Tree itself is not in the game: it is 4 MB, and one of its trees has about 20,000 triangles.

- Trees near the truck and ahead of the camera are real shapes, 600 to 900 triangles each, at most 18 with every leaf and 42 to 50 with a third of them, in one draw for each set (14 and 38 to 44 on a phone), up to 58 m away. Further away each is a picture of the same tree that turns to the camera, two triangles, all in one more draw. In between one goes over into the other dot by dot.
- `plants()` in `world/build/park.js` says what stands where: pines and spruces, groves of aspens, scrub oak at the edge of the forest, junipers and sage between the fins. Those within 14 m of a trail stop a truck.
- Grass, bunch grass and flowers are small pictures in a square of 66 m around the truck. `parkGrass()` says what grows at a point; the colour is that of the ground there.
- Timber Ridge has a second set, `cascades` (`node tools/trees.mjs own cascades`): Douglas fir, western hemlock, ponderosa pine, young and old firs, vine maple, sword fern, huckleberry. Snow lies along the boughs where `heavy` says so (`tree-shader.js`). At most 30 of them are real shapes at a time (`MOST` in `render/trees.js`).
- What nobody drives over goes into `X.small`, which is not drawn further than 340 m away: the park is at 506,000 of 520,000 triangles.
- A new kind: a line in `TREES` in `tools/trees/page.js` (the picture has room for eight), run the tool, use its id in `plants()`.


## The Rocky Mountains (Dec 29, 2026)

Adam: "Add a Rocky Mountain style trail section to the off road park". It is the real ground of Black Bear Pass, Bridal Veil Falls and Ingram Falls, not a copy of its style.

Order after a change: `python3 tools/park/make.py ...` (only if the older part changed; it keeps the Rockies), `python3 tools/park/rockies.py <folder>`, `node tools/venues.mjs park`, `node tools/survey/solid.mjs`, `node tools/track-cards.mjs`. The folder's three files are in the project's files under `offroad-park/tools-data/`.

- **Real**: heights (up to 1,238 m above the park, 12,800 ft above the sea), the lines of both roads, the path and the creeks (OpenStreetMap, ODbL), where the power house of 1907 and both falls are. Bridal Veil Falls are 365 ft high in reality; ours drop 89 m in the laser heights.
- **Changed**: the west end is let down to the park (`joined()`); the roads have a bed as wide as `WIDE`, hairpins wider on the inside, because the Raptor R tipped over there; the Falls Trail follows a footpath that is closed to cars in reality.
- **Our own**: ledges, boulders, washouts and lean of the trails, sized after what drivers write (next section), grip on loose shale 0.55, where the mill, shaft house, portal and tram towers stand, how many trees, aspens in fall colors.
- **Look**: photos of Ajax Peak (Zach Dischner, CC BY 2.0), the Bridal Veil power station (Sam Dosick, CC BY-SA 3.0) and Animas Forks (Adam Baker, CC BY 2.0) from Wikimedia Commons, for looking only, not in the repo. Slopes up to about 40 degrees are green there; bare rubble lies below cliffs, in chutes and up high (`scree` in `rockies.py`). The layers and cracks of the cliffs are worked out for each pixel (`photo-shader.js`, `vPlace.x > uSnowTo`), because the squares of the ground are too large for them.
- **Water**: `stream()` in `world/build/rockies.js` lets a creek fall free where it is steeper than 0.9 and keeps it 1.6 m in front of the rock; `render/streams.js` draws all of it with the spray in one draw. It is only drawn: a truck wades nothing there, the crossings are rock with half the grip.
- The TV helicopter and the birds stay above the slopes now (`render/life.js`), on the mountain roads too.

## Real roads of the San Juan Mountains, Colorado (Dec 29, 2026)

Worked out from 1 m laser heights (U.S. Geological Survey, 3D Elevation Program, public domain: CO_SanLuisJuanMiguel_2020_D20) along the lines of OpenStreetMap, which were moved up to 9 m sideways onto the bench of the road. Width: as far as the ground leans less than 30% across the road, in steps of 0.5 m, so ditches that are drivable count. Fall: how much lower the ground is 30 m to the side.

| Road | Length | Heights above the sea | Mean grade | Steepest 100 m | 100 ft | 10 m | Width: middle, narrowest and widest tenth | Fall 30 m aside: middle, most |
|---|---|---|---|---|---|---|---|---|
| Canyon road, Telluride to the first bend | 605 m | 2,740 to 2,757 m | 3% | 7% | 11% | 15% | 15.5 m, 12, 18 | 7 m, 10 |
| Bridal Veil Road, to the power house, 8 hairpins | 3,741 m | 2,758 to 3,145 m | 10% | 13% | 19% | 29% | 5.5 m, 4.5, 8.5 | 14 m, 21 |
| Black Bear Pass, The Steps, 6 hairpins | 1,939 m | 3,146 to 3,484 m | 17% | 29% | 33% | 39% | 3.0 m, 2.0, 5.5 | 18 m, 63 |
| Black Bear Road, Ingram Basin, lowest kilometre | 1,070 m | 3,491 to 3,673 m | 17% | 23% | 26% | 30% | 4.0 m, 2.5, 18 | 9 m, 19 |
| Tomboy Road (Imogene), up to Tomboy | 1,769 m | 3,357 to 3,541 m | 10% | 15% | 18% | 21% | 5.0 m, 3.0, 18 | 10 m, 21 |
| Imogene Pass Road above Tomboy, lowest 675 m | 675 m | 3,542 to 3,660 m | 18% | 23% | 28% | 32% | 9.5 m, 4.0, 18 | 6 m, 12 |

What drivers write: Black Bear Pass is rated 6 of 10, with ledges up to 3 ft, off camber, a solid ledge on The Steps and one way downhill ([onX](https://www.onxmaps.com/offroad/trails/us/colorado/black-bear-pass)); drops of 1,000 ft beside it, loose shale, tight bends, 12,840 ft at the top ([trailsoffroad.com](https://www.trailsoffroad.com/trails/2651)); the first ledges are off camber on loose shale, a second set of small ones follows on a narrow loose stretch, some hairpins need a three-point turn and two cars cannot pass ([Carl's Jeeping](https://carlsjeeping.blogspot.com/2017/11/black-bear-pass.html)). Imogene: 6 of 10, a full road wide, snow of 12 to 18 in left in summer (onX).

## Another trail

1. In `make.py`: its control points (`way(...)`), a `bed(...)` with its width, and a line in `data`. Run it as its first lines say, with a picture, and look at the printed grades: both trucks climb 80% on rock and 60% on earth, and a sheer 30 in step, not 36.
2. In `park.js`: a line in `TRAILS`, what lies on it in `LIES`, stones in `STONY`, boards in `SIGNS`.
3. `starts` in `TRAILS`, if one start at its beginning is not enough. Boards at a junction stand in `buildPark()` in `world/build/park.js`.
4. The checks named in `CLAUDE.md`.

The measured heights are not in the repo: `offroad-park/tools-data/` in the project's files has `moab-fins-1m.npy`, `silver-lake-1m.npy`, `hells-gate-1m.npy`, `entry-fin-1m.npy`, `naches-1m.npy`, `black-bear-1m.npy`, `black-bear-far.npy` and `black-bear-ways.json`.

## Not in it yet

The other trails of the proposal, events, a winch, other trucks that drive, a fence at the edge of the map (the truck just stops there).

## What makes a trail look like one (Dec 28, 2026)

Adam after driving Wagon Road: "Edges of trails should be a little more well defined with some gentle ruts going through them indicating they're trails. The occasional trail marker sign is good too".

- `world/trail-marks.js`: each point of the ground carries how far it is from the middle of its trail (one byte that was free, `phase`). From that the shader works out for each pixel a ragged edge, packed earth inside it, greener ground just outside, two shallow wheel tracks 1.72 m apart and a low ridge between them. On snow the tracks are pressed and there is no earth; on bare rock, sand dunes, stream beds and in the Surface Lab there is nothing. The net over ruts (`render/hollows.js`) reads the same byte. No triangles, no draws.
- These tracks are only drawn, up to 9 cm deep in the light. What trucks dig themselves (`physics/soil.js`) and the deep ruts of `east.js` are real as before.
- `world/build/waymarks.js`: a brown sign with name and mile every quarter of a mile of each trail, readable from both sides, 28 m or more from the yellow boards. They stop nobody.
- `node --test app/test/park.test.js` checks both.

## How much there is to draw

The limit is 520,000 triangles. The heaviest case is a Bronco with every accessory and the trailer. In 6.6 it was brought from about 590,000 to 518,000 at the heaviest places (jumps, Creek, both bogs):

- With the Rockies (Dec 29) the same truck takes at most about 422,000, less than before, because a fourth grade came in (`HORIZON`, squares of 16 m and more from 900 m) and every block of the park has all four; until then blocks without small squares were always drawn whole. Logs, posts and tents are not drawn beyond 900 m. Building the park takes about 11 s in Node instead of 6; not measured on a phone.
- All that lies in one square of 64 m belongs to one block in every grade (`snap` in `measured.js`). Before, a triangle went by its own middle, which left holes where grades meet, two small ones on Red Fins up to 6.6.
- Two grades are not equally high at the edge where they meet, on the cliffs of the Rockies up to 30 m apart, and the sky came through as white triangles, seen from a height more than from the seat. So the higher edge of a block has a skirt (the end of `buildMeasured()` in `measured.js`), down to the lowest edge of the neighbouring grades, only where they differ by more than `SLACK`. About 1% more triangles near the truck, 4 to 15% in the grades for far away, 37% in the smallest one (27,000 in the whole park). `ground-levels.test.js` measures every such edge.
- The ground has four grades: small squares up to 100 m, squares of 2 m and more up to 300 m, 4 m and more up to 900 m (`DISTANT` in `world/build/measured.js`, up to half a metre off, less than two pixels there), and 16 m beyond. All copies of one piece change over at the same distance (`place` in `world/land.js`), so exactly one is drawn (`test/ground-levels.test.js`). This saves about 70,000, also for a truck as it comes.
- Shadow shapes of cars get no triangles in the picture itself (`casts` in `render/car.js`): about 10,000 less for every car. Accessories have a simple shadow shape of their own.

## Built beside the game

Building the park's scenery used to stop the page for 6 to 10 seconds in one go, 8 of them for the ground. Since Jan 1 (on trial at `/test-background/`) two helpers do it, each on a thread (a Web Worker) and so on a processor core of its own.

- `world/helper.js` is a helper: it makes the park from the same file as the game and builds pieces of the scenery. `world/crew.js` is the game's side: it hands out the pieces and gets the result.
- The ground comes in 24 pieces of 32,000 squares (`PIECE` in `world/build/measured.js`), everything that stands on it is one more. `world/join.js` puts them together, also in a helper.
- The result is the same as without helpers, to the last bit. For that each piece has to know how large the first square is that touches a corner, because the direction of the light there depends on it (`stepOf`).
- It begins as soon as the park is picked in the menu (`buildAhead()` in `core/load.js`), so it is often done before START. Another track stops it. One result is for one run.
- Without threads, or when a helper fails, the game builds the park itself as before.

Measured on a cloud computer (`tools/load-times.mjs tracks park`, `--ahead=10` for picked 10 s before START), 7.2 and this version:

| | 7.2 | With helpers |
|---|---|---|
| START at once, to the first picture | 17.9 s | 15.7 s |
| Picked 10 s before START | 12.0 s | 4.9 s |
| Longest stop of the page | 10.2 s | 0.6 s |
| Most memory for a moment, with the software renderer | 1,170 MB | about 1,310 MB |

A third helper saved only 4% of the time and took 200 MB more, so there are two (`MOST`). Not measured on a phone.

Another track needs: what `helper.js` opens for it, and nothing in its world that is a function (the park has none), because only data can be sent from a thread. Its largest part has to come in pieces to get quicker.
