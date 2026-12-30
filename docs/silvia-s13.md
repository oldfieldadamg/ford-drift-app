# Nissan Silvia S13 K's (1992)

Adam, Dec 28, 2026, asked for "a stock 240sx/s13", then for the candidates to be ranked against real photos, and picked "Silvia first". In the game: `nissan_silvia_s13_1992`. What Adam wants of new cars (at least 10 clear photos of the cabin, textures that match them, exact gauges, opening parts kept): `docs/porsche-turbo.md`, `docs/gt40.md`.

## The model

"1992 Nissan Silvia S13" by lstance ([bagged_ls](https://sketchfab.com/bagged_ls)), [on Sketchfab](https://sketchfab.com/3d-models/1992-nissan-silvia-s13-6fa8f1948f954e3b980b5e96f203815a), CC BY 4.0 (`credit` in `app/data/cars/nissan_silvia_s13_1992.json`, shown in HELP). Its page says that the cabin is still to come; nothing in page, comments or names points to a commercial game, which is no proof. Length, wheelbase, height and width are within 2% of the real car's. The .blend (3.7 MB) is better than the .glb: it still has its curves, so we can smooth them ourselves. Neither is in the repo. To make the car again:

    python3 tools/silvia/from-blend.py <file>.blend silvia.json      # needs pip install bpy; does not run scripts in the file
    node tools/silvia.mjs silvia.json                                # 25 s; --tell: what each piece costs, --whole: a cabin to look at from every seat, too large for the game
    node tools/car-shade.mjs nissan_silvia_s13_1992 nissan_silvia_s13_1992-cabin   # 75 s, after every run of the one before

91,000 triangles outside, 64,000 in the cabin (limit 105,000). Doors, hood and trunk are pieces of their own (`panels`); the hinges are set by eye.

Ours outside: colours and materials, two-tone paint (the lower half stays grey whatever colour the player picks), the lit panel with the name between the headlamps, clear and amber glass of the tail lamps, number plates without a real number, the line of the fuel door, dark walls before and behind the cabin.

## The cabin

The file has none. Ours, in `tools/silvia/`, in the real car's metres:

- `cabin.mjs`: dash with the hump over the gauges, vents set into it, climate panel and radio, console, shifter with its boot, handbrake, levers, pedals, switches.
- `wheel.mjs`: the steering wheel, see below.
- `trim.mjs`: seats, bench, doors, floor, roof lining and pillars (the car's own skin moved inwards, so the edges follow the glass), belts, mirror, visors.
- `picture.mjs`: what is printed. `shapes.mjs`: the helpers.
- Seats, door panels and glove box wear a new cloth, `tweed` (`core/cloth-kinds.js`, `tools/cloth.py`).

Copied from [an untouched right-hand-drive car of 1992](https://www.japaneseclassics.com/vehicle/1992-nissan-silvia-yellowish-silver-s13/), 14 photos, only looked at; none is in the repo. **That car has the engine without a turbo (SR20DE) and another muffler.** The cabin is the same design; whether a K's had another cloth was not checked. It has 15-inch wheels with seven spokes; those of the model are the other ones Nissan fitted. Its small wing on the trunk is missing here, because the model has none.

Gauges: `cockpit/gauge-silvia.js`, see `docs/gauges.md`.

### The steering wheel

The leather one with three spokes. Up to December 30 its outline came from a photo of the car's inside, taken from the side: the pad was lopsided, the badge beside the middle, the spokes flat sheets that met the rim at a corner. Now it follows a wheel photographed from straight ahead, and others from behind and from the side:

- [leather, straight ahead](https://auctions.yahoo.co.jp/jp/auction/b1148329085): the outline of pad and spokes, the seams, the badge and the horn's mark, read off with a grid of pixels. Both sides are averaged, because the real one is even. Its rim is taken as 380 mm across (as ours was before; not measured on a real one), everything else follows from that.
- [leather, front and back](https://auctions.yahoo.co.jp/jp/auction/f1116454543), [stitching](https://auctions.yahoo.co.jp/jp/auction/s1122654124), and the car of 1992 above for how light falls on it.

Only looked at; no photo is in the repo. How far pad and spokes stand out of the rim's plane is by eye (19 mm in the middle). Missing: the waves for the fingers on the back of the rim.

Leather, pad and cover are formulas, not points (`tools/implicit.mjs`: a ring and a flat body melted together), so the leather flows from the spokes into the rim by itself, and the seams are cuts through one body, whose two sides always fit. The wheel is 12,300 triangles in the cabin. What a driver sees of it is worked out for every position it can be turned to (`inSight()` in `tools/silvia.mjs`). After a change: `node tools/driver/seats.mjs` (where the hands find the rim), `node --test app/test/detailed-cabins.test.js`.

## Figures

| | Real | Where from |
|---|---|---|
| Power, torque, weight | 205 PS at 6,000, 275 Nm at 4,000, 1,170 kg | [auto-data.net](https://auto-data.net/en/nissan-silvia-s13-2.0t-205hp-320) |
| Size | 4,470 x 1,690 x 1,290 mm, wheelbase 2,475, track 1,465 and 1,460 | the same page |
| 0-60 mph, top speed | 6.3 s, 143 mph | [encycarpedia.com](https://www.encycarpedia.com/us/nissan/91-silvia-ks-coupe) |
| Gears | 3.321, 1.902, 1.308, 1, 0.759, final drive 4.083 | [thrashgaragenz.com](https://thrashgaragenz.com/blogs/news/nissan-s-r-z-chassis-diff-transmission-ratio-guide) |
| Brake discs | 257 x 22, 258 x 9 mm | [Wikibooks](https://en.wikibooks.org/wiki/Nissan_240SX_Performance_Modification/Brakes) |
| Wheels and tires | 15 x 6, offset 45, 205/60R15 | [cobby.jp](https://cobby.jp/180sx-wheel.html) |
| Grip, 60-0 | 0.84 g, 143 ft: the 240SX, the same car with another engine | [magazine tests, quoted here](https://forums.nicoclub.com/car-and-driver-or-similar-magazine-tests-of-stock-240sx-t65369.html) |
| Differential of the K's | viscous limited slip | [viva-alfa.com](https://www.viva-alfa.com/nissan-silvia-s13-s14-s15-complete-guide/) |
| Room inside | 1,650 x 1,430 mm | [221616.com](https://221616.com/catalog/nissan/silvia/198805_199310/1507208/) |

**Estimates**, because nothing was found: quarter mile 14.8 s, 53% of the weight in front, springs, bars, noise in the cabin, and how strongly the viscous differential couples (`viscous` in `physics/chassis.js`).

**Known difference:** cars for Japan are held at 180 km/h (112 mph), and the speedometer ends there. Ours runs to 143 mph, as published for the free car; the needle stays at the end.

ABS only (`ONLY_ABS` in `physics/aids.js`), our own choice, whether the K's of 1992 had it as standard was not checked; traction and stability control start at 0.

Sound: `docs/engine-sound.md`.
