# Crash test dummy

Adam, Dec 30: "creating a crash test dummy with real physics in the nhtsa mandated size for fun and testing. Would have to create seat belts and have them work. And provide damage results to for dummy".

It sits in the driver's seat of the crash lab (`/test-crash/`, `docs/crash.md`), in all four cars and all eight tests: with belt and airbag, only one of them, neither, or no dummy. Files: `app/src/crash/dummy/` (physics, no screen), `tools/crash-lab/src/rider.js`, `car.js`, `fitout.js`, `injuries.js` (picture and readings), `tools/crash-lab/dummy/` (its shape).

## Which dummy

The **Hybrid III, 50th percentile male**, which [49 CFR 571.208](https://www.law.cornell.edu/cfr/text/49/571.208) and NHTSA's frontal rating put in the driver's seat (49 CFR 572, Subpart E). 171.3 lb, 34.8 in sitting height: [the maker's sheet](https://www.humaneticsgroup.com/sites/default/files/2020-06/hybiii50-tps.pdf) for all sizes and the weight of every part. How hard the head is to turn: Kaleps and Whitestone 1988, measured on the real head (UMTRI's library, no. 86554). The other parts' inertia follows from size and weight.

20 rigid parts and a breastbone that slides in, joined by stiff springs, so that the force in a joint is what the load cell of the real one reads. 20,000 steps a second (`solver.js`).

**It passes the checks a real one must pass** before it may sit in a test ([49 CFR 572.31 to .35](https://www.law.cornell.edu/cfr/text/49/572.33)); `app/test/dummy.test.js` repeats them:

| Check | Rule | Ours |
|---|---|---|
| Head dropped 14.8 in on steel | 225 to 275 g | 250 g |
| Neck on a pendulum, forward, 23 ft/s | 64 to 78 degrees, 65 to 80 lb-ft | 69, 67 |
| Neck, backward, 19.9 ft/s | 81 to 106 degrees, 39 to 59 lb-ft | 99, 45 |
| Chest, 51.5 lb probe at 22 ft/s | 1,160 to 1,325 lb, 2.50 to 2.86 in | 1,182 lb, 2.63 in |
| Knee, 11 lb probe at 6.9 ft/s | 1,060 to 1,300 lb | 1,152 lb |
| Hip bent up | at most 70 lb-ft at 30 degrees, 150 between 40 and 50 | 64; 104 at 40, 262 at 50 |

## How it rides

1. The car's crash is worked out first, as always. **The dummy feels the car, the car does not feel the dummy**; its weight is in the car's already (156 kg for people in every plan). So no result of a car changes. Simulations of occupants in the industry work this way too when fed with a measured crash.
2. `cabin.js` hangs seat, floor, dash, wheel, roof, glass, door and belt anchors on the points of the soft body, the way the picture does. The dash that comes in, the door that is pushed in and the roof that folds therefore hit the dummy.
3. `ride.js` seats it as testers do, lets it settle, belts it and plays the crash.

**Seat belt** (`belt.js`): a chain of points every 4.5 cm that stretches 10% at 11 kN, lies on the dummy with friction 0.3, and runs through the ring above the shoulder and the tongue at the buckle. The retractor locks at 0.35 m/s. The Fords also have
- a pretensioner: 8 cm in 8 ms, at most 1.7 kN;
- a load limiter: lets webbing out at 2.4 kN on the spool, which is 3.3 to 3.9 kN (750 to 880 lb) at the shoulder.

The AE86 has a plain three-point belt. Webbing and anchors must hold 5,000 lb (22.2 kN, FMVSS 209 and 210): at that pull ours lets the floor bend.

**Airbags** (`bag.js`): gas with the same pressure everywhere, as in the uniform pressure models of the industry: `p = gas / room - air`, out through the vents at `area * sqrt(2 p rho)`. 30 in across, 65 l, 30 ms to fill. The Fords also have a curtain at the side window. What sets them off, all measured on the car's floor: 1.3 m/s lost within 20 ms for the wheel, 1.5 m/s sideways, a door that comes in at 4 m/s or a lean of 49 degrees for the curtain, 1.6 m/s in any direction for the belt. A hit from behind only sets off the belt.

**Headrests** stand 29.5 in (750 mm) above the hip, the height [FMVSS 202a](https://www.law.cornell.edu/cfr/text/49/571.202a) asks of new cars at least. The Mustang's is pulled up 5 in for that, the Raptor's 3.3 in.

## The readings

`injury.js`, filtered as SAE J211 asks. Limits: 49 CFR 571.208, S6, for this dummy.

| Reading | Formula | Limit |
|---|---|---|
| Head (HIC15) | largest `(t2 - t1) * mean(a)^2.5`, at most 15 ms | 700 |
| Chest slowed | the most that lasts 3 ms | 60 g |
| Chest pressed in | the breastbone's way | 2.5 in (63 mm) |
| Neck, bending (Nij) | `F / Fc + M / Mc` with 6,806 N pulled, 6,160 N pushed, 310 Nm forward, 135 Nm back | 1.00 |
| Neck, pulled, pressed | | 937 lb (4,170 N), 899 lb (4,000 N) |
| Thighs | behind the knee | 2,250 lb (10 kN) |

Chance of a serious injury and stars at the wall: NHTSA's own curves for this dummy ([73 FR 40016](https://www.govinfo.gov/content/pkg/FR-2008-07-11/pdf/E8-15620.pdf)). Joint risk `1 - (1-head)(1-neck)(1-chest)(1-legs)` over 15%. Fed with NHTSA's readings of the 2015 Mustang they give five stars, as NHTSA did. **Ours is no rating.** It is only shown for tests from the front, since the curves were made for them.

## Beside real tests

At 35 mph into the wall, driver:

| | Head | Neck pulled | Nij | Chest in | Chest | Thigh, worse one |
|---|---|---|---|---|---|---|
| NHTSA, [2015 Mustang](https://nrd-static.nhtsa.dot.gov/reports/vehdb/v00000/v09000/v09059R001.pdf) | 138 | 132 lb | 0.19 | 0.5 in | 36 g | 585 lb |
| Our Mustang Dark Horse | 157 | 437 lb | 0.45 | 1.0 in | 52 g | 863 lb |
| NHTSA, [2015 F-150](https://nrd-static.nhtsa.dot.gov/reports/vehdb/v00000/v09100/v09111R001.pdf) | 189 | 301 lb | 0.30 | 0.7 in | 35 g | 121 lb |
| Our Raptor R | 220 | 421 lb | 0.39 | 1.0 in | 53 g | 318 lb |
| NHTSA, [1989 Hyundai Excel](https://nrd-static.nhtsa.dot.gov/reports/vehdb/v00000/v01300/v01373R001.pdf), no airbag | 1,058 | | | | 68 g | 2,576 lb |
| Our AE86, no airbag | 459 | 798 lb | 0.57 | 0.7 in | 46 g | 855 lb |

IIHS, [2015 Mustang](https://www.iihs.org/ratings/vehicle/ford/mustang-2-door-coupe/2015): small overlap 147, neck 247 lb, chest 1.0 in, ours 165, 411 lb, 0.8 in. Moderate overlap 187, 1.2 in, ours 121, 0.9 in.

**So:** head readings are close. The necks of ours are pulled harder and the chests slowed half as hard again as in NHTSA's cars. Limits are not reached by either. The AE86 is kinder to its driver than the Excel was: its dummy misses the wheel, the Excel's did not.

The rule also asks that a driver **without a belt** stays below the limits up to 25 mph, with the airbag. Ours at 25 mph: Mustang head 528, but thighs 2,660 lb; Raptor R head 875; Ford GT head 137, but the chest 3 in deep. So bag and knee padding are too weak for that.

## Results, belt and airbag

As the page shows them. Head / neck Nij / chest g / chest in / thigh lb. Bold: past the limit.

| | AE86 (belt only) | Mustang | Ford GT | Raptor R |
|---|---|---|---|---|
| Wall, 35 mph | 459 / .57 / 46 / 0.7 / 855 | 157 / .45 / 52 / 1.0 / 863 | 418 / .75 / **66** / 0.7 / 454 | 220 / .39 / 53 / 1.0 / 318 |
| Offset, 40 mph | 412 / .53 / 52 / 0.6 / **2,427** | 121 / .27 / 39 / 0.9 / 468 | 612 / .45 / 39 / 0.5 / 287 | 153 / .37 / 55 / 0.8 / 261 |
| Small overlap, 40 mph | 246 / .50 / 45 / 1.3 / **3,183** | 165 / .39 / 37 / 0.8 / 284 | 129 / .49 / 48 / 0.7 / 287 | 548 / .72 / 60 / 0.7 / 633 (neck pulled **1,074 lb**) |
| Side cart | 533 / .57 / **110** / 0.9 / 1,583 | 128 / .26 / 57 / 0.4 / 441 | **1,981** / .97 / **116** / 1.1 / 396 (neck pulled **1,327 lb**) | 63 / .12 / 20 / 0.4 / 258 |
| Pole | 66 / .32 / 46 / 0.4 / 744 | 456 / .44 / 56 / 0.7 / 373 | **882** / **1.03** / 37 / 0.7 / 768 (neck pressed **964 lb**) | **820** / .59 / 32 / 0.3 / 358 |
| From behind | 419 / .32 / 55 / 0.3 / 412 | 102 / .34 / 46 / 0.3 / 365 | 98 / .60 / 49 / 0.2 / 473 | 165 / .30 / 36 / 0.2 / 349 |
| K-rail | 334 / .41 / 47 / 0.3 / 306 | 30 / .17 / 18 / 0.3 / 382 | 428 / .43 / 31 / 0.5 / 501 | 421 / .33 / 32 / 0.2 / 109 |
| Rollover | 133 / .43 / 23 / 0.2 / 1,593 | 87 / .71 / 11 / 0.2 / 301 | 15 / .08 / 10 / 0.1 / 287 | 20 / .61 / 10 / 0.1 / 127 |

What belt and airbag do, wall at 35 mph (head, chance of a serious injury):

| | both | belt only | airbag only | neither |
|---|---|---|---|---|
| AE86 | has none | 459, 17% | has none | 1,460, 97% |
| Mustang | 157, 13% | 918, 31% | 3,499, 97% | 2,727, 100% |
| Ford GT | 418, 19% | 484, 19% | 920, 82% | 306, 100% (chest 3.3 in) |
| Raptor R | 220, 12% | 1,457, 48% | 2,383, 100% | 1,994, 100% |

NHTSA found that pretensioners and load limiters together took [232 off the head reading, 6.6 g and 0.4 in off the chest](https://crashstats.nhtsa.dot.gov/Api/Public/Publication/811835) in this test.

## Own choices and limits

- How hard seat, dash, door, glass, pillars and headrest are (`STUFF` in `cabins.js`): estimated from the kind of part. So are the forces and times of pretensioner, limiter, sensors and airbag, and how knees tear the dash. Not published for these cars.
- **NHTSA uses other dummies from the side** (ES-2re and SID-IIs). Ours is made for the front and has no load cells in its ribs' sides, so its side readings only compare our cars with each other.
- The model's seats, wheels and headrests are moved as testers would set them (`slid`, `set`, `raised` in `cabins.js`). The Ford GT's model has an empty cabin; seats and wheel there are our own (`tools/crash-lab/dummy/gt.py`). The seat backs do not bend.
- The dummy does not push the car: a dash it hits gives way only as far as `STUFF` says.
- One result is one crash. The K-rail and the rollover change much with small changes (`docs/crash.md`).
- No passenger, no children, no other sizes.

## Its shape

`python3 tools/crash-lab/dummy/sculpt.py` (Blender: `pip install bpy`, 9 s) makes `public/dummy.bin`, our own model from the maker's sizes: vinyl skin, steel joints, rubber neck, yellow and black targets. `gt.py` the Ford GT's seats and wheel, 7 s.

So that nothing passes through anything: the belt is pushed out of the skin (`skin.js`) and around the seat's edge, the airbag's cloth gives way around arms and head, knees dent and tear the dash, hands and head dent it, the steering wheel stays round. In the cutaway the curtain airbag is see-through.

**Traps.** Everything that hangs on the car needs shares that add up to 1 (`place()` in `cabin.js`): 1% less and the seat is a foot behind after 100 ft. The film's pictures are 1 ms apart, then 4 ms: whatever is smoothed over time must allow for it, or the sensors see a jolt at 0.3 s. Some models count pieces of floor and dash to a door; `atHome()` in `fitout.js` gives them back to the car.

After a change: `node --test app/test/dummy.test.js app/test/dummy-rides.test.js` (1 min), then look at it in the lab, view Driver, all four cars.
