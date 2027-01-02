# Wheels of real makers

Adam, Dec 27: "find 5 other wheels to recreate, make sure the reference image is the exact size or close to it since spoke and wheel geometry can change. [...] RS watanabe type r in 14x8, enkei rpf1 in proportionally large 18” and 15” sizings, te37 gravel type, and 2 popular wheels of your choice. Make the number of lugs parametric", and "making wheels and tires match real sizing, with 18x9J +xx offset, etc and if a tire is smaller, the bead stretches". The two of our choice are the BBS RS and the Work Meister S1. The TE37 and TE37V have a page of their own: `docs/te37.md`.

These are our own shapes, worked out from sizes while the game runs. Photos were looked at and measured, never copied, and are not in the repository; no 3D model of anybody else is in it. The names are trademarks of their makers, which have nothing to do with this fan project.

| File | What |
|---|---|
| `physics/wheel-catalog.js` | the sizes each wheel is really made in, by bolt pattern; which ones a car is offered (`fitting`) and which it gets (`dressed`) |
| `physics/wheel-look.js` | what the wheels of each axle look like: model, finish, lip (`wornAt`), and the lips the real ones are sold with |
| `physics/wheel-offset.js` | offsets a wheel can have (`ROOM`), offset, lugs and bolt circle of every car (`HUBS`) |
| `render/wheels/kit.js` | what all of them are made of: rim, lip, spokes with rounded edges, bolts, nuts, valve |
| `render/wheels/rpf1.js`, `watanabe.js`, `bbsrs.js`, `meister.js`, `te37.js` | one shape each, in mm, without three.js |
| `render/wheels/equip.js`, `longchamp.js` | Work Equip 01, 03 and 40; SSR Longchamp XR-4, from the parts in `pieces.js` (flat star, bars, beads, caps) |
| `render/wheels/brake-room.js` | how far each car's own brake stands out, and what that leaves for a wheel |
| `render/wheels/polish.js` | the mirror of a polished lip |
| `render/wheels/makers.js` | which shape belongs to a style (`makeWheel`), which words go on it (`PRINTS`) |
| `render/wheels/letters.js`, `strokes.js` | the makers' marks as block letters, and plain letters made of lines |
| `render/wheels/volk.js` | geometry, materials, brake disc and caliper for the game. `CALIPERS`: cars whose model keeps its own caliper |

A new wheel: a file with its shape, a line in `makers.js`, `ROOM`, `MADE` and `WSTYLES` with `REAL_WHEELS` (`car-data.js`), and a picture for the garage (`ui/garage.js`).

## What each was measured from

| Wheel | Photos of | What changes with the size |
|---|---|---|
| Enkei RPF1 | 15 x 8 and 18 inches (enkei.com) | slots, windows and the cone are different in the two; sizes between them are mixed from both |
| RS Watanabe R-type | 14 x 8 -6 (rs-watanabe.co.jp) | the middle is the same in every size, the rim takes up the rest: in Watanabe's table each half inch wider sits about 6 mm further out |
| TE37 Gravel | 15 x 7 (rayswheels.co.jp) | broad spokes on the TE37's section |
| BBS RS | 17 x 8.5 +13 | 17 forked spokes, 34 bolts at 17 inches; the disc is 56 mm before the mounting face (own estimate), the lip takes up the rest |
| Work Meister S1 3P | 17 x 8 +3 | about 35 bolts at 17 inches, lip as deep as width and offset leave it |
| Work Equip 01 | 15 inches, front and three-quarter (work-wheels.co.jp/en/search/detail/62) | the hub stays, the rest grows with the rim; 16 bolts, lip by Work's rim depths |
| Work Equip 03 | 15 inches (detail/63) | the same |
| Work Equip 40 | 15 inches (detail/104) | the same, 12 bolts; 15 inches only |
| SSR Longchamp XR-4 | 14 inches, four lugs, and one with five (wheel.co.jp/xr4-new, listings of used ones) | six spokes with 4 and 6 lugs, five with 5; the lip takes up the rest |

Adam (Jan 1) asked for an "Equip 04". Work lists 01, 03 and 40, and no 04 was found anywhere, so the 03 is in the game.

Between the sizes there are photos of, how a shape changes is worked out, not measured.

## Sizes, and which one a car gets

Sources: the size tables of RAYS (TE37 family, Gravel), RS Watanabe's own table, Enkei's list, ewheelworks.us and BBS's current Super-RS for the BBS RS, listings at threepiece.us and Evasive for the Meister S1, and icbmotorsport.com for the 14 x 7 +0 TE37.

- Choosing a wheel in the garage gives the car the real size closest to its own in diameter, width and offset, with its bolt pattern first. Tires become the size that fits that rim.
- **Never smaller than the rims a car comes with** (Adam, Jan 1: "at least stock diameter for that car"), for each axle by itself, and only with offsets that clear the calipers (`clearing()`) and, with the tire, struts, arms and the inner wheel well at full steering and travel (`inside()`, from `inner` in `HUBS`, which `wheel-room.test.js` measures in the models). Where a maker has sizes but none that clears, they come with a spacer of up to 35 mm, as owners of small cars do it: TE37 Gravel and RPF1 on the front of the AE86s, GT40 and BMW. A wheel that has no such size is not in the garage's list; the page says how many are missing. So cars on 20 inch rims only get the TE37, and the two 911s only on the front axle. A wheel from an older save stays on, in its size, moved out to the nearest offset that clears (`mounting()`); so does one with a wider tire. Stock wheels and our plain styles get a spacer for a wider tire (`spacer()`).
- The Equips are only sold for four lugs, so only the AE86s and the Silvia get them.
- Work makes the Equips to order: rim depth 32 mm and any number of half inches more, and inset = width in mm - depth - 21.9 with the flat (A) disc, 10 mm more with the deep-rim (O) disc. That formula gives every pair in Work's two tables (the PDFs on the pages above) and the sizes here (`toOrder()`), up to 10 inches wide of 13.
- Front and rear may be different wheels (`wStyleR`, `wFinR`, `wLipR` in the look, null for the same).
- TE37 and TE37V in 14 and 15 inches start at 7 inches wide with offset 0, as Adam asked. Offset 0 on a larger wheel would put it about 5 cm outside the fender, so those start at a real offset.
- Sizes drilled for another bolt pattern are offered too, "drilled for" the car, as a custom order. Any size and offset in between can be set with the sliders.
- Lugs: 4 on the AE86, 6 on the trucks, 5 on the others, on the car's real bolt circle. A 5-lug Watanabe is not made in every size; ours has the nuts where they fit between the spokes. The BBS RS hides the lugs behind its plate, as the real one does.

## Room for the brake

Adam, Jan 1: "GTD aftermarket wheel clips brake caliper". A Work Meister on the GTD's front axle had the caliper through its spokes; measured on all cars, others with large brakes had the same.

`reachOn()` reads from the car's own model how far its caliper stands out at each radius. `roomIn()` turns that into how deep a wheel may reach, with 5 mm of air, and every shape keeps its spokes, hub edge and barrel outside it (`clear()`, `shallow()`, `passing()` in `kit.js`), as makers do with big-brake faces: flatter spokes, further out. Calipers keep their real size; they only shrink in a rim that is smaller than they are, which only an older save can have. `HUBS[car].brake` has the same figure in short, mm past the mounting face, for the offsets that are offered. `brake-room.test.js` turns every wheel on every car it is offered for and compares `HUBS` with the models.

## Only real wheels

Adam, Jan 1, 2027: "lets remove the original wheels we did". Our seven made-up styles (5-spoke, 10-spoke split, mesh, deep dish, turbofan, steelie, beadlock) are gone. A save, a car file or a shared car that still has one comes back on the car's own wheels, in the sizes that were chosen (`sanitizeLook()` in `cars.js`; `real-wheels.test.js`). What that leaves: only the TE37 on the Dark Horse SC, GT500, GTD, Ford GT and Corvette; no wheel for both axles of the two 911s, whose rears are 21 inches (a TE37 fits in front); no off-road wheel for the Bronco and the Raptor R.

## Lips

`lipsOf()`, the usual one first:

| Wheel | Lip | Source |
|---|---|---|
| RS Watanabe | color of the center; polished as an option | Adam; listings at nengun.com and j-pn.co.uk |
| Work Meister S1, Equips | polished; center color, black, bronze (Work's anodized rims) | Work's catalog |
| BBS RS, Longchamp XR-4 | polished; center color | photos |
| TE37V | cut and polished; the bronze one has a bronze lip | mackin-ind.com, TE37V Mark II and SR |
| TE37, TE37 Gravel, RPF1 | one piece, no lip | |

## Polished lips

A lip that only mirrors the sky looks like grey paint, because in a real one most of the picture is the wheel itself. `polish.js` follows the ray inside the wheel, up to four bounces: off the pipe of the lip, off the polished ring, into the center (its color, with its spokes), or out to the surroundings, which count as near, so that flat rings do not show one single color. Small in the picture it gets softer (`blur`) instead of glittering. Without extra draws; one material for each axle.

## Cost

11,000 to 17,000 triangles for each wheel, the BBS RS 28,000, only on the player's car. `volk.js` with all shapes is loaded when a car first wears one of them.

Pictures without a build: `node tools/wheels/look.mjs <folder> <list.json>`, one wheel alone or on a car, 1 to 3 s each.

After a change: `node --test app/test/brake-room.test.js app/test/wheel-room.test.js app/test/real-wheels.test.js app/test/te37.test.js app/test/wheels.test.js`, then look at it from close up in the garage.
