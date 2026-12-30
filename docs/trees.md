# Trees and look of each region

Adam, Dec 27, 2026: "recreate regional tree varieties and I want to see reference images of tracks and our screens side by side to compare how close they are".

## Which trees where

| Set (`app/data/trees-<set>.*`) | Tracks | What grows there |
|---|---|---|
| `japan` | Suzuka, Tsukuba, Ebisu Kita and Nishi, MotorLand SP | sugi (Japanese cedar), red pine, konara oak, zelkova, cherry in blossom, bamboo, azalea, evergreen bushes |
| `britain` | Brands Hatch, Lydden Hill | oak, beech, ash, Scots pine, hawthorn, birch, hazel, gorse |
| `ardennes` | Spa, Nürburgring, Red Bull Ring | spruce (whole, and bare below as at the edge of a wood), larch, beech, birch, hazel, broom, young spruce |
| `dunes` | Zandvoort | black pine, white poplar, oak, pine bent by the wind, hawthorn, birch, sea buckthorn, beach rose |
| `california` | Laguna Seca | live oak, valley oak, Monterey cypress, Monterey pine, eucalyptus, coyote brush, sage |
| `georgia` | Road Atlanta | loblolly pine, tulip tree, sweetgum, white oak, crape myrtle, sumac, kudzu |
| `michigan` | Fairlane, DDC, Ridge Run, the MotorLand open pad, Drag Strip, own tracks | maple, red oak, white pine, blue spruce, crabapple, birch, dogwood, yew |
| `rockies` | Black Bear in the off-road park, endless Rockies | `engelmann` (Engelmann spruce), `subalpinefir`, `aspen` in gold (the tint makes it green for summer), `youngspruce`, `willow`, `youngaspen`, `krummholz` (spruce bent and kept low by wind at the tree line), `cinquefoil` |

`trees` (off-road park and dirt tracks) and `woods` (mountain roads, Ebisu Minami) are older sets, grown with EZ-Tree: `docs/forest.md`. Which track has which set: `world/region.js` and `setFor()` in `world/grown.js`. A set is about 0.4 MB and is fetched with the track.

Shares, heights in metres, how thick the woods are and how dry the grass is: `GROVES` in `world/build/regions.js`, by `country` of the track's venue file. The same file has `LOOK`: light, ground, asphalt, gravel, kerbs, haze and how high the horizon is. The colours were read off the photos below by eye, not measured. Real circuits have no yellow centre line, and mown grass right up to the asphalt.

## How they are made

`node tools/trees.mjs own <set>`, 9 s, no downloads. `tools/trees/regions.js` lists the kinds, `shapes.js` works out trunk and leaves (`crown`, `conifer`, `bamboo`), `twigs.js` paints the twigs, `bake.js` makes the picture of each tree for far away and the shade in its leaves. The 5th, 7th and 8th kind of a set must be at least 1.16 times as wide as high: grass sits above them in the picture.

`world/build/groves.js` puts them where the simple trees stood, so a car hits the same trunks. Stands are mostly of one kind (`stand()`). Trees on the hills around a circuit (`X.far`, from `countryside.js`) cannot be reached. The simple trees of `countryside.js` are still worked out and thrown away: they draw random numbers, and the next trunk must stand where the collider file has it.

After a change: `node --test app/test/groves.test.js app/test/venues.test.js app/test/world.test.js`, then look at the track.

## Sources

- Suzuka: a survey of Fukaya Park by the city names konara oak, sugi, hinoki, red and black pine, madake and moso bamboo, evergreen oaks and mountain cherry (https://www.city.suzuka.lg.jp/_res/projects/default_project/_page_/001/002/516/fukadanihozen.pdf).
- Brands Hatch: the circuit's own notes on its woods, with ash felled for die-back (https://www.brandshatch.co.uk/news/2025/feb/19/brands-hatch-latest-woodland-management-update-).
- Road Atlanta: oak, hickory, tulip tree and regrown pine on the Georgia Piedmont (https://www.georgiaencyclopedia.org/articles/geography-environment/piedmont-geographic-region/, https://www.atlantahistorycenter.com/blog/loblolly-pine-of-the-piedmont/).
- Spa, Eifel, Styria, Zandvoort, Laguna Seca, Tsukuba, Ebisu and Michigan: from what the photos show and general knowledge, not from a survey.

Photos on Wikimedia Commons, only looked at, none is in this repository: Suzuka-Circuit Hairpin-Curve.jpg (Wata0929, CC BY-SA 4.0), Circuit de Spa-Francorchamps 04.jpg (FrDr, CC BY-SA 4.0), 24H2CV 2021 Eau Rouge C1.jpg (Hejnjahns, CC BY-SA 4.0), Brands-hatch.jpg (Whiters, public domain), Laguna Seca's Corkscrew - 2014 (2).jpg (菅野崇, CC BY-SA 3.0), Circuit Zandvoort (46940292845).jpg (dronepicr, CC BY 2.0), PSC120 29378BK ES.jpg (Hegersport, CC BY-SA 4.0), Luftaufnahme (c)Red Bull Ring.jpg (Vanessa Machelett, CC BY-SA 4.0), Tsukuba Circuit.jpg (なおっつ, CC BY-SA 4.0), Ebisu Circuit East 002.JPG (Yones, public domain), 2019 Petit Le Mans starting grid.jpg (Osajus Photography, CC BY 2.0). No photo of the Nürburgring or Lydden Hill was compared.

Timber Ridge in the off-road park has a set of its own, `cascades`, for the forest of the Naches Trail: `docs/offroad-park.md`.

## Still different from the photos

- Slopes, guard rails, fences and the places of the woods come from measured data now: `docs/real-circuits.md`. Trees there stand where the tree heights show them, as tall as there, of the kinds below for each region.
- What the buildings look like: Brands Hatch's blue stands, Laguna's bridge, the farmhouses of Styria.
