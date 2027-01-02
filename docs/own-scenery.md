# Our own scenery

Models made by script in Blender, so that everything beside a track belongs to the place it is in: nobori and food stalls in Japan, burger vans and caravans in Britain, pagodas and campers in mainland Europe, tailgates and a water tower in the USA, an old ranch at the Sandstone Trail. Nothing here is copied or traced from a bought pack; brands on banners are made up, apart from "Ford Racing", which the game already had.

## Which region has what

| Region | Tracks | Flags and banners | What stands there | Around it |
|---|---|---|---|---|
| Japan (`jp`) | Suzuka, Tsukuba, Ebisu Kita, Nishi and Minami | **nobori**: tall, narrow cloths held by a pole and an arm along the top, written downwards, in rows (10 designs). The feather flags of the other tracks become nobori too | vending machines, yatai stalls, kei vans and pickups, a timing tower like Tsukuba's, a scoreboard, a Ferris wheel only at Suzuka | the plain with its woods at Tsukuba, wooded hills at Ebisu |
| Britain (`gb`) | Brands Hatch, Lydden Hill | Union flag on a pole, feather flags | burger and ice cream vans, picnic families, touring caravans, a marquee, a double-decker hospitality bus, a round clubhouse, wooden rails for the crowd | low hills, broad-leaved trees |
| Mainland Europe (`eu`) | Spa, Zandvoort, Nürburgring, Red Bull Ring | flag of the country, and of a neighbour; Dutch orange at Zandvoort | pagoda tents, dome tents and campers. Frites and waffles in Belgium and the Netherlands, bratwurst in Germany and Austria, a timber lodge only in Austria, a concrete stand only at Zandvoort | dense conifers, dunes at Zandvoort, snow on the Austrian peaks |
| USA (`us`) | Laguna Seca, Road Atlanta, Dearborn, DDC | large Stars and Stripes on tall poles | aluminium bleachers, motor coaches, tailgates with awning and grill, food trucks, golf carts, billboards, a water tower | dry golden hills with oaks at Laguna, pines in Georgia; the Dearborn tracks keep their city |
| Every circuit (`circuit`) | all of these | | pit building, big screen, camera towers, team lorries, canopies, toilets | |
| Desert (`desert`) | the Sandstone Trail in the off-road park | "Sandstone Ranch" | arch, balanced rock, goblins, slabs, dead trees, ranch gate and fences, water tanks, wind pump, wagon, old pickup | `DESERT` in `tools/scenery/sets.py` lists the pieces in the file. The big cliffs, mesas, cacti and shrubs were for the trail as a track of its own and are only in the scripts now |
| Rocky Mountains (`rockies`, `tools/scenery/mines.py`) | Black Bear in the off-road park, endless Rockies | | what the miners left in the San Juan Mountains: `mill` (stands on a slope that falls 9 m towards the front), `orebin`, `miners-house` (two floors), `shed`, `shaft-house`, `headframe`, `portal` (mine mouth, its back belongs into the slope), `cart` on its track, `tram-tower`, `boiler`, `waste` (dump), `cabin-logs`, `power-house` (the white one above Bridal Veil Falls), `cairn`, `rock-1` to `rock-4` | |

Own choices: saguaros do not grow in Moab (they need the Sonoran Desert, 500 km south). A few stand in the plain because they say "desert" at once. On the real circuits only pieces with a real place or a purpose stand (`mapped()` in `tools/venues.mjs`): land, woods, buildings, stands and walls come from the map, see `docs/real-circuits.md`.

## How it fits together

1. `tools/scenery/`: `shapes.py` the parts (boards, pipes, boulders, cloth), `rocks.py`, `plants.py`, `camp.py`, `circuit.py` the pieces, `sets.py` which piece is in which file, `make.py` writes `app/data/scenery/<set>.bin` and `.json`. A shape with fewer triangles for far away (`<name>.far`) is made with every piece where it saves a third or more. `cloths.py` draws flags, signs and lettering into one picture for each region.
2. `tools/venues.mjs`: finds room for the pieces and writes `app/data/venues/<track>.json`: what stands where (`things`), what a car can hit (`b`, `c`), the kind of country, which billboards stood in front of the pits (`gone`). Plans by region are at its top.
3. The game: `core/venue-files.js` fetches them with the track, nothing of it is in the start download; `core/join-solid.js` adds what can be hit; `render/dressing.js` draws all pieces of a track in one draw and all cloth in a second; `world/regional.js` changes the look of the flags and hoardings that can be knocked over; `world/build/countryside.js` puts woods and hills where the city blocks were.

A track without a file, and every test against v4.8, is built as before.

**A new piece:** write a function in `circuit.py` (metres, front towards -y), add it to a region's list at the end of that file, `python3 tools/scenery/make.py jp`, name it in the region's plan in `venues.mjs`, `node tools/venues.mjs`. `--blend=file.blend` saves the models to look at. **A new sign:** `cloths.py`, whose first lines say which fonts it needs (all under the SIL Open Font License, only pictures of the letters are in the repository).

After a change: `node --test app/test/venues.test.js app/test/world.test.js`, then `node tools/drive-next.mjs <tracks>`.

## Photos that were looked at

Only looked at, none is in the repository. From Wikimedia Commons, with their licence there where noted, and Geograph.

- **Japan**: Ryogoku Kokugikan nobori (CC BY-SA 4.0), Nobori-Flag2, Maizuru Park nobori; Tsukuba Circuit (CC BY-SA 4.0), Suzuka Circuit Grandstands 24-5-2026 (CC BY 4.0), Suzuka's main gate and Ferris wheel, Ebisu Circuit East 001 and 002, Autopolis, Twin Ring Motegi; vending machines, yatai in Sapporo.
- **Britain**: Brands Hatch Grandstand and crowds (CC BY 2.0), Paddock Hill Bend, Lydden, a marshal post at Cadwell Park, Oulton Park, Knockhill, the paddock of the Goodwood Revival, a burger van, feather banners at a Red Arrows display.
- **Mainland Europe**: Eau Rouge 1997, Spa 2007, marshals at Francorchamps 2026, Zandvoort's dunes and stand (National Archives of the Netherlands), European Le Mans Series at the Red Bull Ring 2017, Nürburgring stand 4, friteries in Lille, Fretin and Loos.
- **USA**: the Corkscrew at Laguna Seca, the esses of Road Atlanta, Sonoma, Watkins Glen, class A and class C motorhomes.
- **Desert**: Wingate Sandstone (GeoDIL and brewbooks), Monument Valley, West Mitten Butte, Fisher Towers, Park Avenue, Fiery Furnace (USGS), Wilson Arch, Goblin Valley, Balanced Rock; Juniperus osteosperma (CC BY 4.0 and CC BY-SA 3.0), sagebrush, Yucca pallida (CC BY-SA 4.0), ocotillo, saguaro, prickly pear, barrel cactus, cholla; Aermotor wind pumps in Texas and New Mexico (CC0; New Berlin CC BY-SA 4.0), Old Needleton Water Tank (CC BY 3.0), tanks at Kinmundy and Roaring Camp; Wolfe Ranch, a cabin in Utah, Sego Canyon, headframes of Bullion Beck (HAER) and Duchess Mine, a freight wagon at Buffalo Gap.
- **Rocky Mountains**: Ajax Peak, San Juan Mountains, Telluride, Colorado 2014; Bridal Veil Power Station; Bridal Veil Falls 1; 2006-07-19 Animas Forks, Colorado; Black Bear 1 (CC BY 2.0).

The trees, hills and colours around the circuits are in `docs/trees.md`.
