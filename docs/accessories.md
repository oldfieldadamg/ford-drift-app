# Off-road accessories: one shape for every truck

Adam, Dec 28, 2026: "Research and design some parametric off-road accessories." Ten parts for the Bronco and the Raptor R, in the SHOP under Off-road. Each is built from formulas around measured points of the truck, so the same part fits both, and a new truck gets all of them from one entry of numbers.

| | Where |
|---|---|
| Measured points of each truck, and the outline of bumpers and sliders that follows from them | `physics/truck-mounts.js` (`MOUNTS`, `frontBumper()`, `backBumper()`, `sliders()`) |
| Weight, wind, angles, what touches the ground | `physics/accessories.js` (`equipped()`, `stands()`) |
| Winch: drum, rope, what it hooks to | `physics/winch.js` |
| Shapes | `render/accessories/`: `build.js` (sheets of steel, tubes, bent paths), `bumpers.js`, `trail.js`, `rope.js`; `index.js` also cuts the truck's own bumper away (`OFF`) |
| Parts, prices, words | `onTrucks()` in `physics/catalog.js` |

All of it is loaded with the SHOP, or with a truck that wears something. The picture and the physics read the same outline: `test/accessories.test.js` compares them.

## What they do

| Part | Bronco | Raptor R | Effect in the game |
|---|---|---|---|
| Steel winch bumper | ARB Summit 3480010B, 172 lb | Bodyguard Freedom, about 150 lb | weight in front, approach angle, what touches rocks |
| Winch | WARN ZEON 10-S 92815, 83 lb | same | pulls the truck, see below |
| Steel rear bumper | ARB 5680010B, 155 lb | ADD Bomber, 101 lb | departure angle, weight behind |
| Rock sliders | LOD Signature | White Knuckle, about 105 lb a side | the truck rests on them instead of its body |
| Skid plates | RCI, 3/16 inch, 114 lb | RCI, 10 gauge, 88 lb | weight as low as it can be: leans and tips later |
| Snorkel | Mishimoto Borne | Mishimoto Borne (made for 2017 to 2020) | looks and a figure: engines do not drown in the game |
| Rack | Front Runner Slimline II, 1367 x 2578 mm, 95.5 lb | Slimline II bed rack, 1575 x 1358 mm, 75.2 lb | weight on top, wind; carries tent and boards |
| 50-inch light bar | Baja Designs OnX6+, 39,430 lm, 18.65 lb | same | lights the ground far ahead after dark |
| Rooftop tent | Roofnest Falcon, 135 lb, 50 x 85 x 6.5 in | same, across the bed | weight up high: tips sooner, more wind |
| Traction boards | MAXTRAX MKII, 1150 x 330 x 85 mm, 15 lb the pair | same | 15 lb; they only ride along |

No part has a figure for "better off-road". Damage is not in the game, so bumpers, sliders and plates protect nothing.

## Formulas

- Centre of gravity, height and front share: the sum of weight times place, with the place of each part from `SITS`. The driving model stands on its wheels accordingly.
- Angle where the truck tips: `atan(half the track / height of the centre of gravity)`, on rigid springs.
- Approach and departure: from the edge of the bumper, `out` in front of the axle and `h` high, the line that touches a tyre of radius `r`: `atan((h - r) / out) + asin(r / sqrt(out^2 + (h - r)^2))`. With the stock bumpers this gives Ford's figures within 2.5 degrees (Bronco 43.2 and 37.0, Raptor R 33.1 and 24.9). The stock bumper edges of the Raptor R in `crawler.js` were corrected for that.
- Wind: frontal area times about 1, the figure of a flat box.
- Winch: WARN's table of pull against speed (44 ft/min empty, 17.8, 12, 10.7, 7.5, 5.6 at 2,000 to 10,000 lb) counts for the first layer on the drum. With more rope on the drum it pulls less and winds faster, by the radius of the layer. Over 10,000 lb the brake in the drum holds. The rope is a spring: Samson AmSteel-Blue, 3/8 inch, stretches 0.70% at a fifth of its 19,600 lb.
- It hooks to the nearest tree within 30 m and 35 degrees ahead, else to a ground anchor 18 m ahead, on the rock trail to a rock. Only what the scenery names as trees counts (`trunks` in the collider files), no posts. Low range only. It stops 2.5 m from the anchor. H, X on the gamepad, WINCH on the phone.

## Sources

arbusa.com, quadratec.com, bodyguardbumpers.com, nomadicsupply.com (ADD), summitracing.com and quadratec.com (WARN), samsonrope.com, lodoffroad.com, hotshotoffroad.com (White Knuckle), extrailauto.com (RCI), mishimoto.com, dometic.com (Front Runner), bajadesigns.com, roofnest.com, maxtrax.com.au, off-road.com (Pull-Pal ground anchor), ford.com (angles, clearance).

## Our own estimates

Weight of the stock bumpers that come off (80, 45 and 70 lb), of LOD's sliders (53 lb a side), of the running boards (65 lb) and of the snorkel (11 lb); prices of light bar, boards and the Raptor's sliders; that Mishimoto's snorkel fits a Raptor R; wind areas; that the ground anchor always holds; a little damping in the rope so that it does not hum.

## Another truck

1. An entry in `MOUNTS`, measured on its model in millimetres (the comment there says what each point is). `hoop` picks a tube around the grille or a flat bumper.
2. Boxes in `OFF` (`render/accessories/index.js`) where its own bumpers are.
3. `...onTrucks({ ... })` in the catalog with weights and sources, and the truck in `CRAWLERS`.
4. `node --test app/test/accessories.test.js`: it checks every truck of `MOUNTS`, also that nothing touches a tyre at full lock. Then look at it from all sides.
