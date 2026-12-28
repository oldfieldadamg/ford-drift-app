# Endless Dunes and Endless Trail

Two places without an end (Adam, Dec 28: "endless dunes and endless trails mode [...] average speed and distance traveled and number of flips and for dunes amount of airtime"). Trucks with a low range only: Bronco and Raptor R.

## How the ground is made

Every height, soil, tree, rock and log is a formula of the place and of one whole number, the **seed**. Nothing is stored, so there is no end but the edge of the map, 34 km from the start. START in the menu takes a new seed, RETRY and RESTART keep it, `?seed=5` in the address brings the same ground again.

| File | What |
|---|---|
| `physics/endless.js` | the track object for the game; things to hit are looked up cell by cell |
| `physics/endless-dunes.js`, `endless-trail.js` | the ground of each, in metres |
| `physics/endless-obstacles.js` | what lies on the trail (`MAKE`) and in which country (`COUNTRY`) |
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

## What is counted (`trip.js`)

- The clock starts when the truck first moves. **Average speed** is distance over time, stops included.
- **Distance:** metres driven in the dunes; on the trail only progress along it, so circles do not count.
- **Flip:** the roof points down by more than 120 degrees from upright. The next one counts after the truck was within 53 degrees of upright, so rocking on the roof is one flip and three rolls down a dune are three.
- **Airtime** (dunes): all four wheels off the ground, body too, for 0.15 s or longer. Shorter hops over whoops do not count.
- Bests of each figure for every truck: `save.trips['car|track']` = `{ far, avg, flips, air, longest }`, miles, mph and seconds. An average counts from one mile on. 100 credits a mile. No online boards.

## Simulated trucks

Trail, 4 minutes at 14 mph between obstacles, four seeds, up to 6 km out: 8 to 11.5 mph on average, never stuck. Dunes, 150 s: 30 mph on average with 1 to 4 s of airtime by the easy way; straight at the crests at 50 mph 42 to 44 mph, 20 to 22 s of airtime, longest flight 1.8 s, one flip in two runs.

After a change: `node --test app/test/endless.test.js`, `node tools/track-cards.mjs`, `node tools/drive-next.mjs endlessdunes endlesstrail`.
