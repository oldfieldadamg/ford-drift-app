# Endless Dunes, Endless Trail and Endless Rockies

Three places without an end; the Rockies have a chapter of their own below. The first two (Adam, Dec 28: "endless dunes and endless trails mode [...] average speed and distance traveled and number of flips and for dunes amount of airtime"). Trucks with a low range only: Bronco and Raptor R.

## How the ground is made

Every height, soil, tree, rock and log is a formula of the place and of one whole number, the **seed**. Nothing is stored, so there is no end but the edge of the map, 34 km from the start. START in the menu takes a new seed, RETRY and RESTART keep it, `?seed=5` in the address brings the same ground again.

| File | What |
|---|---|
| `physics/endless.js` | the track object for the game; things to hit are looked up cell by cell |
| `physics/endless-dunes.js`, `endless-trail.js` | the ground of each, in metres |
| `physics/endless-obstacles.js` | what lies on the trail (`MAKE`) and in which country (`COUNTRY`) |
| `physics/endless-rockies.js`, `endless-network.js`, `endless-mines.js`, `roam.js` | the Rockies: mountains and what grows, the trails, mines and cabins, what was found |
| `physics/endless-kit.js` | chance and soft bumps from the seed |
| `physics/trip.js` | what is counted |
| `world/endless/ground.js` | the picture: square tiles of 8 to 512 m, small near the truck |
| `world/endless/look.js` | colours, grass, logs, stones, posts and the mile signs (every quarter of a mile, letters of small squares, `world/build/waymarks.js`). `mark` on a colour is the place across the trail, for its edges and wheel tracks (`world/trail-marks.js`) |
| `world/endless/index.js` | trees, grass and shade that go along |

Both are loaded when opened; `physics/endless-door.js` and `world/endless-door.js` stand in for them. A script that starts one calls `openEndless()` first (`test/load.js` does).

- **The run begins near the corner of the map**, not in its middle. A graphics card keeps about seven digits: at 6 km a point is right to half a millimetre, at 40 km to 4 mm, and photo textures and shadows start to shimmer.
- **Tiles.** One set of points, 420 places of 33 x 33 points, written over again and again. A tile splits when the truck is nearer than 1.5 times its size. Skirts close the gaps between large and small tiles. New ones get 2.5 ms a picture. Measured in Node: 1 ms a picture on average, 8 ms at worst; the start takes 0.5 s.
- The finest tiles (25 cm between points) only lie along the trail. Dunes need no more than 50 cm.
- **In a browser:** 35 to 37 draws, 360,000 to 450,000 triangles (limit 520,000). Not measured on a phone.

## The dunes

Rows across the wind, 116 m apart and up to 13.5 m high, which reach full height 1.5 km out.

| | Ours | Real |
|---|---|---|
| Climb | at most about 25% | trucks climb loose dry sand of 18 to 38% by pull tests (US Army, AD0409691) |
| Slip face | about 30 degrees | dry sand slides at 30 to 34 degrees |
| Whoops | 5 m apart, 32 cm high, only on flats | desert race whoops 4.4 to 5.6 m apart, 22 to 37 cm (USGS OFR 90-23) |

Gaps come about every 130 m in each row, so there is always a way round. The brink is round over 2.8 m, our own choice: sharper ones hang a truck up by its belly at walking pace. The truck starts at 12 psi (`T.air`). RECOVER puts it on its wheels where it lies.

## The trail

One line that never crosses itself, 5.2 m wide, marked by posts with red tops. Forest first, then red rock, high desert and snow in changing order, 0.75 to 1.3 km each. Hills of up to 28 m; 95% of it is less steep than 22% (10% in snow). Bends no tighter than 14 m.

Obstacles have the sizes of the off-road park (`docs/offroad-park.md`, `docs/snow.md`) and come closer together and larger over the first miles. RECOVER sets the truck in front of the obstacle it is in, and the second time past it, so that nobody is stuck for good. That gives no distance.

## The Rockies

Free roam (Adam, Dec 29: "a free roam endless Rocky Mountain thing would be cool, tons of epic trails in Colorado and being able to discover those would be fun for people"). In the version after 6.7.

**How it is made**

1. **Mountains** (`endless-rockies-land.js`): eight layers of gradient noise. Steep places of the large layers damp the small ones, so slopes stay smooth and ridges get rough, as erosion leaves them. Plain value noise showed its squares at this size.
2. **Junctions** (`node()`): one about every 1,150 m, at the most level place near a corner of an uneven net.
3. **Trails** (`findWay()`, A*): between neighbours the cheapest way over the mountain, on a grid of 16 m. A metre costs more the steeper it is, much more above 20%, and bends cost too, so trails wind along slopes and find their own switchbacks. Two out of three junctions have a dead end as well: a mine, or a lookout.
4. **Leaving a junction** (`arms()`, `sides()`): each trail has its own direction, 60 degrees or more from the next, and pays up to 15 times as much on another's side. Without that a fifth of them shared a road or ran 10 m beside each other.
5. **Heights** (`graded()`): halfway between the highest and the lowest road that is nowhere steeper than 27%, so as much is dug away as filled up. The ground beside it may rise by 1.5 and fall by 0.85 (`CUT`, `FILL`), which makes the cut bank and the drop of a shelf road.
6. Points are spread evenly again after corners are eased (`even()`). When they were crowded in hairpins, grades there came out at up to 47%.

**Kinds:** high pass, shelf road, timber trail, valley trail, mine road, overlook, told apart by what the finished way is like. Rated 2 to 8 like real guidebooks. Names are made up; none is that of a real trail, apart from common words.

| | Ours | Real, and where from |
|---|---|---|
| Width | 5.2 m | shelf roads near Telluride 3 to 5.5 m (laser heights, `docs/offroad-park.md`) |
| Grade | mostly 10 to 20%, at most 30% | 10 to 17% on average, 29% over 100 m on The Steps (same) |
| Height above the sea | about 9,600 to 13,000 ft, trails up to 12,750 ft | Black Bear Pass 12,840 ft, Imogene Pass 13,114 ft |
| Trees end | about 11,700 ft, small and bent below that | about 3,600 m or 11,800 ft in the northern San Juans (USGS Professional Paper 1782; its summary can be read as 3,460 to 3,660 m) |
| Length | 0.2 to 2.7 miles, about 0.9 | Holy Cross City 4.4, Imogene 11.9 miles: ours are shorter, so that there is more to find |

Sources: trailsoffroad.com (2651 Black Bear Pass, 1872 Holy Cross City), onxmaps.com (Imogene Pass), trail4runner.com (Black Bear Pass). Season: late September, so the aspens are gold. Own choices, not judged by Adam: names, season, ratings, credits.

**Finding trails** (`roam.js`, `save.roam`): a trail is found after 45 m on it and finished once all of its 16 parts were driven, in any order and on any day. The map shows trails not found yet dashed, found ones white, finished ones green. 20 credits times the rating for finding, 60 for finishing, 100 a mile. The mountains stay until the player asks for NEW MOUNTAINS (DRIVE page), and the next run begins at the junction passed last. A `?seed=` in the address counts for that run only.

**Caves and tunnels** (Adam picked "Caves in the Rockies" on Dec 29). Two kinds: a **tunnel** on the way between two junctions, natural or dug by miners, and a **crystal cave**, a dead end with a hall. About one trail in six has one, 90 to 215 m long; in five of six mountains tried the first is 200 to 470 m from the start.

- *Where* (`endless-caves.js`): `boreThrough()` looks along a finished way for two points that see each other through 12 m of rock or more, `boreInto()` for a mountainside to dig into. `dig()` in `endless-network.js` puts the tube into the trail's line and refuses it where the roof would come out of the slope or the way in is bent. A cave is a rock tube along the trail (`half(s)`, `high(s)`), with halls, crystals, dripstone and columns (`things`), and walls that stop a truck (`solid`).
- *Two heights at one place.* The mountain keeps its own (`land.open`, `T.endless.outside`: for the picture of the ground, trees, grass). `T.endless.under` is the cave the truck is in. Only while it is set do `height()` and `ground()` mean the cave's floor. `go(x, z, h)`, called in each step from `roam.js`, sets it at a mouth by place and height, so a truck on top of the mountain stays there.
- *Picture* (`world/endless/caves.js`): one mesh a cave, made bit by bit within 330 m, with the daylight and the light of crystals and lamps worked out for each point (`den`). `MOUTH_CUT` in `surface.js` cuts the hole into the hillside. From outside only the first 34 m of stones and half the rings are drawn; deep inside nothing outside is drawn and the way out is a bright card.
- *Light:* `dark` goes from 0 to 1 over 15 m, by truck and camera. `dim()` in `stage.js` and `renderer.js` turns down sun, sky, haze and reflections, adds the colour of the crystals nearby, and turns the lamps on.
- *Camera:* `room()` of the cave, through `hills.cave` in `camera.js`: closer and lower, and kept off walls and roof. TOP-DOWN becomes the close chase camera in there.
- *Counts:* 150 credits on top for finishing a trail that goes underground.
- *Trap:* no ruts from 4 m before a mouth on (`ground()` gives depth 0). The net of the soft ground takes its height from a picture seen from above, which is the mountain there, and stood up as spikes.
- After a change: `node --test app/test/endless-caves.test.js app/test/endless-rockies.test.js`, then look at a mouth from outside and inside.

Own choices, not judged by Adam: how many there are, sizes, colours of the crystals, lanterns that still burn, the credits. Crystals that glow are fantasy, the rest follows real show caves and mine adits only by eye.

**What the trees and mines are:** the sets `rockies` of `tools/trees/` and `tools/scenery/mines.py`, shared with the park. Mines are drawn in one draw (`world/endless/mines.js`).

**The far view** reaches 3.9 km (`VISTA` in `world/endless/index.js`). Trees stand up to 560 m; beyond that the woods are part of the ground, raised and coloured (`bareOf`, `canopy` in `look.js`).

**Traps**
- Pale grey ground is drawn as snow by `photo-shader.js`, and dark red-brown earth as wet mud that shines white against the sun. The last lines of `endlessrockies` in `look.js` keep colours away from both.
- Never go through `net.trails` while asking for heights: each new place makes its trails, which are added to the same list, and that never ends. Copy it first.
- `height()` makes missing trails at once (10 to 60 ms). The picture uses `ready()` and waits.

**Measured:** 0.5 to 0.8 s for the 40 trails around a start, at most 10 ms at a time while driving; driving model 0.3 ms a step. 400,000 to 450,000 triangles, up to 515,000 with every accessory and the trailer at a cave's mouth, 170,000 to 260,000 inside (limit 520,000), about 40 draws. Not measured on a phone. Simulated Bronco and Raptor R, about 40 drives of 3 to 6 minutes on 25 seeds: 8 to 12 mph; where they got stuck they were turning around at a dead end or off the trail.

## Drawn further where the camera looks (Dec 29, 2026)

Adam, Dec 29: "Can we work out a draw algorithm that draws farther in the direction the camera is pointing? I can still see a lot of stuff come into existence in the off road". Before, everything reached equally far on all sides, and stood there from one picture to the next. Now, on the endless grounds and in the off-road park (`render/trees.js` also on the mountain roads):

| What | Before | Now |
|---|---|---|
| Trees, endless grounds | 240 m on all sides, a third of them up to 430 m (Rockies 560 m), at once | 620 to 900 m ahead of the camera, 330 m elsewhere; the further, the fewer, and each grows from its foot over the last quarter of its own distance, as dots would show against the sky (`FAR`, `SECTOR`, `seenTo()` in `world/endless/index.js`) |
| Trees, park | all that there are, but the change to a picture jumped | the same distance, only ahead of the camera beyond 260 m (`ROUND_ABOUT` in `render/trees.js`) |
| Real shape and picture of a tree | the last 18% of the distance, and that distance jumped for all trees whenever the nearest ones changed | the last 25%, evenly, and that distance moves at most 11 m a second (`FLOWS`) |
| Bushes | up to one distance | each up to its own, 130 to 260 m (`LOW_SEEN`) |
| Grass | a ring of 32 m | up to 90 m ahead of the camera, each tuft up to a distance of its own (`render/grass.js`) |
| Logs, rocks, posts, signs of the endless grounds | 256 m on all sides, at once | 400 m ahead (Rockies 290 m, which have the most to draw), 160 m all around, and they rise out of the ground over the last fifth (`FARTHEST` in `ground.js`, `uRise` in `world/surface.js`) |

What the camera no longer looks at pays for what is further ahead, so there are about as many triangles as before. When the camera turns, what comes into the picture fades in, dot by dot, within 0.7 seconds (`born`, `uTreesNow` in `world/tree-shader.js`).

`node tools/pop-in.mjs` measures it: it drives eleven lines half a metre at a time and draws the same picture with the scenery from before and after each step. Largest patch that changes at once, in pixels of 480 x 270, before and after, 60 steps each: forest 176 and 32, snow 2,032 and 48, rock 80 and 32, dunes 48 and 0, Rockies 144 and 0, park at 0.7 1,408 and 64, Timber Ridge 3,824 and 544. What is left at Timber Ridge are leaves of a tree right beside the trail that grow by a pixel.

## What is counted (`trip.js`)

- The clock starts when the truck first moves. **Average speed** is distance over time, stops included.
- **Distance:** metres driven in the dunes; on the trail only progress along it, so circles do not count.
- **Flip:** the roof points down by more than 120 degrees from upright. The next one counts after the truck was within 53 degrees of upright, so rocking on the roof is one flip and three rolls down a dune are three.
- **Airtime** (dunes): all four wheels off the ground, body too, for 0.15 s or longer. Shorter hops over whoops do not count.
- Bests of each figure for every truck: `save.trips['car|track']` = `{ far, avg, flips, air, longest }`, miles, mph and seconds. An average counts from one mile on. 100 credits a mile. No online boards.

## Simulated trucks

Trail, 4 minutes at 14 mph between obstacles, four seeds, up to 6 km out: 8 to 11.5 mph on average, never stuck. Dunes, 150 s: 30 mph on average with 1 to 4 s of airtime by the easy way; straight at the crests at 50 mph 42 to 44 mph, 20 to 22 s of airtime, longest flight 1.8 s, one flip in two runs.

After a change: `node --test app/test/endless.test.js app/test/endless-rockies.test.js app/test/endless-caves.test.js`, `node tools/track-cards.mjs`, `node tools/drive-next.mjs endlessdunes endlesstrail endlessrockies`.
