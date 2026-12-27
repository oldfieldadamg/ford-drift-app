# Wheels of real makers

Adam, Dec 27: "find 5 other wheels to recreate, make sure the reference image is the exact size or close to it since spoke and wheel geometry can change. [...] RS watanabe type r in 14x8, enkei rpf1 in proportionally large 18” and 15” sizings, te37 gravel type, and 2 popular wheels of your choice. Make the number of lugs parametric", and "making wheels and tires match real sizing, with 18x9J +xx offset, etc and if a tire is smaller, the bead stretches". The two of our choice are the BBS RS and the Work Meister S1. The TE37 and TE37V have a page of their own: `docs/te37.md`.

These are our own shapes, worked out from sizes while the game runs. Photos were looked at and measured, never copied, and are not in the repository; no 3D model of anybody else is in it. The names are trademarks of their makers, which have nothing to do with this fan project.

| File | What |
|---|---|
| `physics/wheel-catalog.js` | the sizes each wheel is really made in, about 480, by bolt pattern; which one suits a car (`dressed`) |
| `physics/wheel-offset.js` | offsets a wheel can have (`ROOM`), offset, lugs and bolt circle of every car (`HUBS`) |
| `render/wheels/kit.js` | what all of them are made of: rim, lip, spokes with rounded edges, bolts, nuts, valve |
| `render/wheels/rpf1.js`, `watanabe.js`, `bbsrs.js`, `meister.js`, `te37.js` | one shape each, in mm, without three.js |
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

Between the sizes there are photos of, how a shape changes is worked out, not measured.

## Sizes, and which one a car gets

Sources: the size tables of RAYS (TE37 family, Gravel), RS Watanabe's own table, Enkei's list, ewheelworks.us and BBS's current Super-RS for the BBS RS, listings at threepiece.us and Evasive for the Meister S1, and icbmotorsport.com for the 14 x 7 +0 TE37.

- Choosing a wheel in the garage gives the car the real size closest to its own in diameter, width and offset, with its bolt pattern first. Tires become the size that fits that rim.
- TE37 and TE37V in 14 and 15 inches start at 7 inches wide with offset 0, as Adam asked. Offset 0 on a larger wheel would put it about 5 cm outside the fender, so those start at a real offset.
- Sizes drilled for another bolt pattern are offered too, "drilled for" the car, as a custom order. Any size and offset in between can be set with the sliders.
- Lugs: 4 on the AE86, 6 on the trucks, 5 on the others, on the car's real bolt circle. A 5-lug Watanabe is not made in every size; ours has the nuts where they fit between the spokes. The BBS RS hides the lugs behind its plate, as the real one does.

## Cost

11,000 to 17,000 triangles for each wheel, the BBS RS 28,000, only on the player's car. `volk.js` with all shapes is loaded when a car first wears one of them.

After a change: `node --test app/test/real-wheels.test.js app/test/te37.test.js app/test/wheels.test.js`, then look at it from close up in the garage.
