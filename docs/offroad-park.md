# Red Fins Trail Park

Track `park`, for trucks with a low range (Bronco, Raptor R). One map of 1,300 x 860 m to roam in: a base camp, a mountain, a lake, and trails that start from each other. No clock, no online boards. Lap times of the loop and the time over Red Fins are taken by themselves.

| File | What |
|---|---|
| `tools/park/make.py` | makes the ground: mountain, lake, camp, Red Fins from laser heights, the beds of the trails, and where rock, red earth and trees are. Writes `app/data/tracks/survey-park.json` |
| `app/src/physics/park.js` | the trails, and what lies on them as formulas: ledges, stones, mud, rollers, the bathtub. Height, soil and grip of every point (`T.park`, `T.ground`) |
| `app/src/physics/trails.js` | messages on the way in, and times |
| `app/src/world/build/park.js` | colours, trees, posts, boards, the camp |
| `app/src/physics/surface-lab.js` | the Surface Lab: eight strips of ground beside each other in the old gravel pit, with its road from the Meadow Loop (`docs/surfaces.md`) |
| `app/src/render/trees.js`, `grass.js`, `world/tree-shader.js` | trees, bushes, grass (see below) |
| `app/src/render/camp-life.js`, `parked.js` | flags, fire, smoke; trucks that stand around |
| `app/src/world/build/measured.js` | squares of the ground: 1 m on a trail, 25 cm where a ledge or stone needs it (`PARK`) |

## Trails

| | Rated | Length | Climb | Steepest | What |
|---|---|---|---|---|---|
| Meadow Loop (blue posts) | 2 | 2.1 miles | 78 m | 19% | stones to 7 in, rollers, a mud hollow, a 14 in ford |
| Red Fins (red posts) | 5 | 0.7 miles | 97 m | 50% for a few metres, 40% over 100 ft | ledges of 12, 12, 15, 18, 15 and 30 in on the way up, drops of 12 and 18 in, two rock gardens, a 3.6 ft bowl beside the trail |

The rating follows Moab's Red Rock 4-Wheelers by the height of the step most drivers take: 3 is 12 in, 4 is 18, 5 is 24, 6 is 36 (Jeep Safari Magazine 2026). The 30 in step has a ramp on its left.

## Where the numbers come from

| Number | Real | Ours |
|---|---|---|
| Ground of Red Fins | 1 m laser heights beside Hell's Revenge, Moab (U.S. Geological Survey, 3D Elevation Program, public domain) | the same, turned by 90 degrees. The trail is our own line over it, not a real trail. Its bed is levelled only where it was steeper than 42% or leaned more than 20% |
| Steepest 100 ft of Hell's Revenge | 40%, from the same heights | 40% over 100 ft of both fins |
| Grip on sandstone, earth, mud | see `docs/surfaces.md`; dry earth 0.68 | 0.95, 0.68, 0.4 |
| Ford | Bronco with Sasquatch: 33.5 in (Ford) | 14 in; the lake beside it is 10 ft deep and floats a truck |
| Mountain, lake, meadow | made up | 121 m high |

Our own choice: size of the map, where things are, all ledges and stones, how many trees.

## What grows

Trees and bushes come from [EZ-Tree](https://github.com/dgreenheck/ez-tree) (Daniel Greenheck, MIT licence), grown once by `tools/trees.mjs` into `app/data/trees.*` (0.4 MB, only fetched for the park). EZ-Tree itself is not in the game: it is 4 MB, and one of its trees has about 20,000 triangles.

- Up to 47 m from the truck trees are real shapes, 600 to 900 triangles each and at most 56 of them, in one draw. Further away each is a picture of the same tree that turns to the camera, two triangles, all in one more draw. In between one goes over into the other dot by dot.
- `plants()` in `world/build/park.js` says what stands where: pines and spruces, groves of aspens, scrub oak at the edge of the forest, junipers and sage between the fins. Those within 14 m of a trail stop a truck.
- Grass, bunch grass and flowers are small pictures in a square of 66 m around the truck. `parkGrass()` says what grows at a point; the colour is that of the ground there.
- A new kind: a line in `KINDS` in `tools/trees/page.js` (the picture has room for eight), run the tool, use its id in `plants()`.

## Another trail

1. In `make.py`: its control points (`way(...)`), a `bed(...)` with its width, and a line in `data`. Run it as its first lines say, with a picture, and look at the printed grades: both trucks climb 80% on rock and 60% on earth, and a sheer 30 in step, not 36.
2. In `park.js`: a line in `TRAILS`, what lies on it in `LIES`, stones in `STONY`, boards in `SIGNS`.
3. The end boards in `world/build/park.js` are still written for Red Fins only.
4. The checks named in `CLAUDE.md`.

The heights from Moab are 1 MB and not in the repo: `offroad-park/tools-data/moab-fins-1m.npy` in the project's files.

## Not in it yet

The other trails of the proposal, events, a winch, other trucks that drive, a fence at the edge of the map (the truck just stops there).
