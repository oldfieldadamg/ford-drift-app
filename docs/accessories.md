# Off-road accessories: one shape for every truck

Adam, Dec 28, 2026: "Research and design some parametric off-road accessories." After trying the first ten in 6.4: "need to make sure snorkels fit and roof racks and bed racks and all that look right. Add other stuff like awnings and etc. it's mostly cosmetic anyways." So the snorkels, racks and lamp mounts were made again beside photos, and eight parts came on top. Under GARAGE, Parts, Trail and Camp, for the Bronco and the Raptor R. Each is built from formulas around measured points of the truck, so the same part fits both, and a new truck gets all of them from one entry of numbers.

| | Where |
|---|---|
| Measured points of each truck, and the outline of bumpers and sliders that follows from them | `physics/truck-mounts.js` (`MOUNTS`, `frontBumper()`, `backBumper()`, `sliders()`) |
| Weight, wind, angles, what touches the ground | `physics/accessories.js` (`equipped()`, `stands()`) |
| Winch: drum, rope, what it hooks to | `physics/winch.js` |
| Shapes | `render/accessories/`: `build.js` (sheets of steel, tubes, ducts, plates with long holes, cloth), `bumpers.js`, `trail.js` (sliders, plates), `snorkel.js`, `racks.js` (racks and lamps), `camp.js` (tent, awning, boxes, cans, jack, shovel, ladder, boards, flag), `rope.js`; `index.js` also cuts the truck's own bumper away (`OFF`) |
| Tent and awning unfold | `src/camping.js` (when), `unfold()` in `render/car.js` (a mesh of their own while they are not folded) |
| Parts, prices, words | `onTrucks()` in `physics/catalog.js` |

All of it is loaded with GARAGE, Parts, or with a truck that wears something. The picture and the physics read the same outline: `test/accessories.test.js` compares them.

## What they do

| Part | Bronco | Raptor R | Effect in the game |
|---|---|---|---|
| Steel winch bumper | ARB Summit 3480010B, 172 lb | Bodyguard Freedom, about 150 lb | weight in front, approach angle, what touches rocks |
| Winch | WARN ZEON 10-S 92815, 83 lb | same | pulls the truck, see below |
| Steel rear bumper | ARB 5680010B, 155 lb | ADD Bomber, 101 lb | departure angle, weight behind |
| Rock sliders | LOD Signature | White Knuckle, about 105 lb a side | the truck rests on them instead of its body |
| Skid plates | RCI, 3/16 inch, 114 lb | RCI, 10 gauge, 88 lb | weight as low as it can be: leans and tips later |
| Snorkel | Mishimoto Borne, on the right | Mishimoto Borne (made for 2017 to 2020), on the left | looks and a figure: engines do not drown in the game |
| Rack | Front Runner Slimline II, 1367 x 2578 mm, 95.5 lb | after ADD's Lander, tubes and plates, about 132 lb | weight on top, wind; carries tent, awning, cans, shovel and boards |
| 50-inch light bar | Baja Designs OnX6+, 39,430 lm, 18.65 lb | same | lights the ground far ahead after dark |
| Rooftop tent | Roofnest Falcon, 135 lb, 50 x 85 x 6.5 in | same, along the bed | weight up high: tips sooner, more wind |
| Traction boards | MAXTRAX MKII, 1150 x 330 x 85 mm, 15 lb the pair | same | 15 lb; they only ride along |
| 270° awning | Alu-Cab Shadow Awn, 2 m arms, 18.5 kg, 6.1 m² | same | weight, a little wind; opens when parked |
| Storage boxes | two Front Runner Wolf Pack Pro, 8 lb each, 20 lb of things in each | same, on the floor of the bed | weight, wind on the roof |
| Fuel and water | two RotopaX of 2 gallons, full, beside the back window | on the hoop | weight |
| Farm jack | Hi-Lift, 48 in, 28 lb, on the back door | across the front of the bed | weight |
| Shovel | 40 in, after Krazy Beaver | same | weight |
| Side ladder | Front Runner, 3.4 kg, in the place of the cans | none is made | weight |
| Windshield lamps | two Baja Designs Squadron Sport | same | looks only |
| Dune flag | orange, 10 ft above the ground, at the front, as Silver Lake asks for | same | looks only |

No part has a figure for "better off-road". Damage is not in the game, so bumpers, sliders and plates protect nothing.

## Camp

MAKE CAMP in the pause menu, J, or CAMP in the row under the small buttons of a phone (and X on a gamepad) if there is no winch, which has that place. Only standing still, on dirt tracks, with a tent or an awning. They unfold in about 3 seconds and fold up when the truck drives off. Only for the look: nothing is hit by them. The awning's three arms swing out from a hinge at the back; its cloth is three right angles of 1.5 x r² together, which is just what Alu-Cab gives for 2 m (6.1 m²) and 2.6 m (10 m²). Behind the Raptor's bed only two of them open when a tent is fitted, because the tent's ladder stands in the third.

## Formulas

- Centre of gravity, height and front share: the sum of weight times place, with the place of each part from `SITS`. The driving model stands on its wheels accordingly.
- Angle where the truck tips: `atan(half the track / height of the centre of gravity)`, on rigid springs.
- Approach and departure: from the edge of the bumper, `out` in front of the axle and `h` high, the line that touches a tyre of radius `r`: `atan((h - r) / out) + asin(r / sqrt(out^2 + (h - r)^2))`. With the stock bumpers this gives Ford's figures within 2.5 degrees (Bronco 43.2 and 37.0, Raptor R 33.1 and 24.9). The stock bumper edges of the Raptor R in `crawler.js` were corrected for that.
- Wind: frontal area times about 1, the figure of a flat box.
- Winch: WARN's table of pull against speed (44 ft/min empty, 17.8, 12, 10.7, 7.5, 5.6 at 2,000 to 10,000 lb) counts for the first layer on the drum. With more rope on the drum it pulls less and winds faster, by the radius of the layer. Over 10,000 lb the brake in the drum holds. The rope is a spring: Samson AmSteel-Blue, 3/8 inch, stretches 0.70% at a fifth of its 19,600 lb.
- It hooks to the nearest tree within 30 m and 35 degrees ahead, else to a ground anchor 18 m ahead, on the rock trail to a rock. Only what the scenery names as trees counts (`trunks` in the collider files), no posts. Low range only. It stops 2.5 m from the anchor. H, X on the gamepad, WINCH on the phone.

## Sources

arbusa.com, quadratec.com, bodyguardbumpers.com, nomadicsupply.com (ADD), summitracing.com and quadratec.com (WARN), samsonrope.com, lodoffroad.com, hotshotoffroad.com (White Knuckle), extrailauto.com (RCI), mishimoto.com, dometic.com (Front Runner), bajadesigns.com, roofnest.com, maxtrax.com.au, addictivedesertdesigns.com, 4x4australia.com.au and ok4wd.com (Alu-Cab), rei.com (RotopaX), realtruck.com (Hi-Lift), artemisoverland.com (shovel), thinkdunes.com (flag), off-road.com (Pull-Pal ground anchor), ford.com (angles, clearance).

## Our own estimates

Weight of the stock bumpers that come off (80, 45 and 70 lb), of LOD's sliders (53 lb a side), of the running boards (65 lb) and of the snorkel (11 lb); weight and height of the bed rack (60 kg, 17 in); weight of the windshield lamps, flag, shovel and of the mounts of cans and jack; prices of light bar, boards, flag, mounts and the Raptor's sliders; that Mishimoto's snorkel fits a Raptor R; wind areas; that the ground anchor always holds; a little damping in the rope so that it does not hum.

## Another truck

1. An entry in `MOUNTS`, measured on its model in millimetres (the comment there says what each point is). `hoop` picks a tube around the grille or a flat bumper.
2. Boxes in `OFF` (`render/accessories/index.js`) where its own bumpers are.
3. `...onTrucks({ ... })` in the catalog with weights and sources, and the truck in `CRAWLERS`.
4. `node --test app/test/accessories.test.js`: it checks every truck of `MOUNTS`, also that nothing touches a tyre at full lock. The snorkel's stations (`duct`) are the most work: read the body's side every 30 mm along the pillar and put the inner face on it; the test looks whether it lies there. Then look at it from all sides, beside photos.
