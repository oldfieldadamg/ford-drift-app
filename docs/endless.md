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
| `world/endless/tile.js`, `view.js` | one tile as points; how each place is drawn. Without a screen, for the game and the helper |
| `world/endless/crew.js`, `helper.js` | the helper on a thread of its own, see "A second processor core" |
| `world/endless/ground.js` | the picture: square tiles of 8 to 512 m, small near the truck |
| `world/endless/look.js` | colours, grass, logs, stones, posts and the mile signs (every quarter of a mile, letters of small squares, `world/build/waymarks.js`). `mark` on a colour is the place across the trail, for its edges and wheel tracks (`world/trail-marks.js`) |
| `world/endless/index.js` | trees, grass and shade that go along |

Both are loaded when opened; `physics/endless-door.js` and `world/endless-door.js` stand in for them. A script that starts one calls `openEndless()` first (`test/load.js` does).

- **The run begins near the corner of the map**, not in its middle. A graphics card keeps about seven digits: at 6 km a point is right to half a millimetre, at 40 km to 4 mm, and photo textures and shadows start to shimmer.
- **Tiles.** 420 places (460 in the Rockies) of 33 x 33 points, written over again and again. A tile splits when the truck is nearer than 1.5 times its size. Skirts close the gaps between large and small tiles. They are made by the helper, see "A second processor core". Measured in Node: 1 ms a picture on average, 8 ms at worst; the start takes 0.5 s.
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

Sources: trailsoffroad.com (2651 Black Bear Pass, 1872 Holy Cross City), onxmaps.com (Imogene Pass), trail4runner.com (Black Bear Pass). Season: late September, so the aspens are gold. Own choices, not judged by Adam: names, season, ratings.

**Finding trails** (`roam.js`, `save.roam`): a trail is found after 45 m on it and finished once all of its 16 parts were driven, in any order and on any day. The map shows trails not found yet dashed, found ones white, finished ones green. The mountains stay until the player asks for NEW MOUNTAINS (DRIVE page), and the next run begins at the junction passed last. A `?seed=` in the address counts for that run only.

**Caves and tunnels** (Adam picked "Caves in the Rockies" on Dec 29). Two kinds: a **tunnel** on the way between two junctions, natural or dug by miners, and a **crystal cave**, a dead end with a hall. About one trail in six has one, 90 to 215 m long; in five of six mountains tried the first is 200 to 470 m from the start.

- *Where* (`endless-caves.js`): `boreThrough()` looks along a finished way for two points that see each other through 12 m of rock or more, `boreInto()` for a mountainside to dig into. `dig()` in `endless-network.js` puts the tube into the trail's line and refuses it where the roof would come out of the slope or the way in is bent. A cave is a rock tube along the trail (`half(s)`, `high(s)`), with halls, crystals, dripstone and columns (`things`), and walls that stop a truck (`solid`).
- *Two heights at one place.* The mountain keeps its own (`land.open`, `T.endless.outside`: for the picture of the ground, trees, grass). `T.endless.under` is the cave the truck is in. Only while it is set do `height()` and `ground()` mean the cave's floor. `go(x, z, h)`, called in each step from `roam.js`, sets it at a mouth by place and height, so a truck on top of the mountain stays there.
- *Picture* (`world/endless/caves.js`): one mesh a cave, made bit by bit within 330 m, with the daylight and the light of crystals and lamps worked out for each point (`den`). `MOUTH_CUT` in `surface.js` cuts the hole into the hillside. From outside only the first 34 m of stones and half the rings are drawn; deep inside nothing outside is drawn and the way out is a bright card.
- *Light:* `dark` goes from 0 to 1 over 15 m, by truck and camera. `dim()` in `stage.js` and `renderer.js` turns down sun, sky, haze and reflections, adds the colour of the crystals nearby, and turns the lamps on.
- *Camera:* `room()` of the cave, through `hills.cave` in `camera.js`: closer and lower, and kept off walls and roof.
- *Trap:* no ruts from 4 m before a mouth on (`ground()` gives depth 0). The net of the soft ground takes its height from a picture seen from above, which is the mountain there, and stood up as spikes.
- After a change: `node --test app/test/endless-caves.test.js app/test/endless-rockies.test.js`, then look at a mouth from outside and inside.

Own choices, not judged by Adam: how many there are, sizes, colours of the crystals, lanterns that still burn. Crystals that glow are fantasy, the rest follows real show caves and mine adits only by eye.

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
- Bests of each figure for every truck: `save.trips['car|track']` = `{ far, avg, flips, air, longest }`, miles, mph and seconds. An average counts from one mile on. No online boards.

## Simulated trucks

Trail, 4 minutes at 14 mph between obstacles, four seeds, up to 6 km out: 8 to 11.5 mph on average, never stuck. Dunes, 150 s: 30 mph on average with 1 to 4 s of airtime by the easy way; straight at the crests at 50 mph 42 to 44 mph, 20 to 22 s of airtime, longest flight 1.8 s, one flip in two runs.

After a change: `node --test app/test/endless.test.js app/test/endless-rockies.test.js app/test/endless-caves.test.js`, `node tools/track-cards.mjs`, `node tools/drive-next.mjs endlessdunes endlesstrail endlessrockies`.

## A second processor core (Jan 2027)

Adam, Jan 1, 2027: "in endless Rockies mode I got gnarly drops in FPS, consistently in mid-low 30s". Drawing the Rockies takes only 10 to 20% longer than the off-road park, which ran well on the same phone (software renderer, upright phone), so the cause was elsewhere. Two things were found:

1. **Our own work.** One tile of the Rockies takes about 8 ms on a cloud computer, all trails around the truck 4.5 s, three quarters of it the search for the way (`findWay()`). The budgets for both were milliseconds in every picture, so a quick phone spent them as well, for the first minutes of each run and again with every valley.
2. **Copies on an iPhone.** Safari draws with ANGLE on Metal. In its source (`VertexArrayMtl.mm`, `BufferMtl.mm`): a buffer that is changed while the graphics card still reads it is copied as a whole, and an attribute that does not start at a multiple of four bytes is written anew for every point of its buffer after each change. All of the endless ground was one buffer of 1.15 million points, and `phase` began at byte 3. Tracks that never change pay this once.

What is done since:

- `helper.js` has the same mountains from the same seed in a worker. The game asks for tiles (`ask()`, the most urgent first) and copies at most two in a picture. The helper also looks for the ways of the trails up to `NEXT` = 4,600 m and sends them with the boxes in which the ground has changed. The game only builds the trails up to `BUILT` = 1,400 m from those ways. Order in the helper: missing tiles, tiles near the truck with a new trail, trails, tiles further off with a new trail, so that these are made anew once and not for every trail.
- Without a worker, or when it fails, `ground.js` and `index.js` do all of it themselves as before. After a jump (RECOVER far away) the game makes the ground at once, and the helper makes what is further off again.
- The ground is in pages of 48 tiles (16-bit index, shared), what stands on it in pages of 28 cells. Small and large tiles have pages of their own, near pages are drawn first (`rank()`). `phase` has four bytes of its own.

**Measured** on a cloud computer, drawing switched off, a Bronco along a trail at 13 mph, 1,600 pictures: our own work per picture 9.6 > 5.0 ms on average, 99 of 100 pictures below 25 > 9 ms; the Endless Trail 5.1 > 5.0. What an iPhone would copy per picture 11.1 > 1.9 MB, points written anew 473,000 > 0 (both worked out from the calls, not measured on one). Draws 67 > 80. Pictures at three places are the same. Put along a trail at 40 mph, the finest tile was under the truck in every picture. **Not measured on a phone.**

### Second round

Adam, Jan 1, after that fix: "fps seemed more stable, felt like it averaged mid 40s with less drops into the mid 30s". Found on long drives at up to 30 mph on a cloud computer:

- The script stays flat for 90 s: 3.4 to 4.1 ms of drawing and 1.1 to 2.1 ms of physics, no growth. So it is not our own code any more.
- **Ruts.** Each picture handed the whole map of soft ground, 8.4 MB, to `texSubImage2D` once or twice, for a piece of a few kilobytes. Safari draws in another process, so it may send all of it (likely, not proven). `send()` in `render/hollows.js` now hands over only the piece: 10 to 15 MB > 0.1 MB a picture. The same on every dirt track.
- **Ground with holes.** On dirt tracks all ground up to the horizon had the shader that may leave points out (`HOLLOW_CUT`). An Apple chip sorts out hidden surfaces by itself, but not for such a shader, so hills behind hills are worked out for nothing (known of these chips, not measured here). Now only what lies within reach of the ruts (about 26 m around the truck, `nearSoft()` in `world/land.js`) has it, in draws of its own: 53 to 59 > 55 to 64 draws. The pictures are the same but for dust and the small shifts of the rebuilt picture.
- **A phone that stays at 46.** `render/sharpness.js` only acted below 45 pictures a second. Between 45 and 54 it now gives up one step of sharpness, if that helps, and takes it back when it does not. On all tracks.
- The place matters more than anything: the worst ones (Mule Shoe Mine Road, Rusty Nail Steps with seed 1) take 39% longer than the start, where the phone test drove. The photos on steep rock are the largest part there, 27 to 32%. Nothing changed about them: that would show.
- Drawing trees after the ground instead of before it: slower, 656 > 800 ms.

On the software renderer the times are the same as before (621 > 628, 850 > 798, 819 > 780, 685 > 681 ms at four places): it gains nothing from either, a phone should. To find out: `?phonetest=rockies&seed=1` drives the trails there for 80 s at up to 26 mph (`phone-test/trails.js`), keeps the frame rate of every 5 seconds and then measures the parts where it was slowest.

Left out: leaving tiles away that lie behind a hill. They cost only their points, which a phone's graphics card does in a fraction of a millisecond.
