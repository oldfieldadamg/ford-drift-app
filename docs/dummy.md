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
| Neck, sideways, 23 ft/s | 66 to 82 degrees, 54 to 65 lb-ft | 77, 60 |
| Chest, 51.5 lb probe at 22 ft/s | 1,160 to 1,325 lb, 2.50 to 2.86 in | 1,182 lb, 2.63 in |
| Knee, 11 lb probe at 6.9 ft/s | 1,060 to 1,300 lb | 1,152 lb |
| Hip bent up | at most 70 lb-ft at 30 degrees, 150 between 40 and 50 | 64; 104 at 40, 262 at 50 |

The sideways check is [49 CFR 572.113](https://www.law.cornell.edu/cfr/text/49/572.113), made for this very neck when it sits on a side dummy. (572.183 and 572.193 are for the necks of the ES-2re and the SID-IIs.)

## How it rides

1. The car's crash is worked out first, as always. **The dummy feels the car, the car does not feel the dummy**; its weight is in the car's already (156 kg for people in every plan). So no result of a car changes. Simulations of occupants in the industry work this way too when fed with a measured crash.
2. `cabin.js` hangs floor, dash, wheel, roof, glass and belt anchors on the points of the soft body, the way the picture does. The dash that comes in, the door that is pushed in and the roof that folds therefore hit the dummy. "What the dummy can hit" below has the rest.
3. `ride.js` seats it as testers do, lets it settle, belts it and plays the crash.

**Seat belt** (`belt.js`): a chain of points every 4.5 cm that stretches 10% at 11 kN, lies on the dummy with friction 0.3, and runs through the ring above the shoulder and the tongue at the buckle. The retractor locks at 0.35 m/s. The Fords also have
- a pretensioner: 8 cm in 8 ms, at most 1.7 kN;
- a load limiter: lets webbing out at 2.4 kN on the spool, which is 3.3 to 3.9 kN (750 to 880 lb) at the shoulder.

The AE86 has a plain three-point belt. Webbing and anchors must hold 5,000 lb (22.2 kN, FMVSS 209 and 210): at that pull ours lets the floor bend.

**Airbags** (`bag.js`): gas with the same pressure everywhere, as in the uniform pressure models of the industry: `p = gas / room - air`, out through the vents at `area * sqrt(2 p rho)`. 30 in across, 65 l, 30 ms to fill. The Fords also have a curtain at the side window. What sets them off, all measured on the car's floor: 1.3 m/s lost within 20 ms for the wheel, 1.5 m/s sideways, a door skin dented in at 4 m/s at any of five places along it, or a lean of 49 degrees for the curtain, 1.6 m/s in any direction for the belt. A hit from behind only sets off the belt. At the pole the curtain goes off 8 to 10 ms after the first touch. It hangs from the roof rail and is taken along by a door, a window frame or a pole that comes in (`lining.js`).

**Headrests** stand 29.5 in (750 mm) above the hip, the height [FMVSS 202a](https://www.law.cornell.edu/cfr/text/49/571.202a) asks of new cars at least. The Mustang's is pulled up 5 in for that, the Raptor's 3.3 in. The AE86's is as low as it is drawn, 28.4 in; the rule of its time asked for 27.5.

## What the dummy can hit

Adam, Dec 30: "make sure there's no clipping with the dummy and seat structure and door structure and other interior bits".

- **The driver's side as it is drawn** (`lining.js`, `linings.js`): door, armrest, window, pillar, roof rail and sill are a net of triangles looked up in the models (`node tools/crash-lab/lining.mjs`, 3 s). A flat door was up to 4 in too far out in the middle.
- **The window** is gone at the first touch of the cart or the pole, as in NHTSA's tests ("current tempered side windows shatter immediately upon striking vehicle impact", [1995](https://rosap.ntl.bts.gov/view/dot/12544/dot_12544_DS1.pdf)). Where nothing breaks it, a head does: a 10 lb headform reads 29 at 15.2 mph and 37 at 12.3, theirs [27 and 37](https://corpora.tika.apache.org/base/docs/govdocs1/455/455591.pdf).
- **Roof rail and center pillar** are as hard as what the same headform met at 15 mph in [NHTSA's 154 pairs of hits](https://crashstats.nhtsa.dot.gov/Api/Public/ViewPublication/811538): rail 930 before the padding rule of 1999, 684 after it; pillar 737 and 676.
- **The door's skin gives way** until the cart or the pole itself is behind it (`backing.js`): the film does not feel the dummy, so sheet metal thrown ahead of the cart would hit like a wall.
- **Seats are frames of steel on the floor** (`benches()` in `cabin.js`). Hung on the sheet metal they folded up as soon as the pillar came in. What comes in from the side shoves the driver's seat inward and crushes it, half and half (own choice).
- **The outside of the car** (`shell.js`) is a closed skin with a hole where each front window was: whoever is thrown out lies on the roof, not in it.
- **In the picture** foam, padding, carpet, console and dash close around what is pressed into them (`tools/crash-lab/src/give.js`, on the graphics card).

Measured over 28 crashes with belt and airbag (`node tools/crash-lab/clear.mjs`): mostly 1 in or less of the cabin inside the dummy, mostly feet in the carpet and a forearm at the wheel. Worst: 2 in, where the front wheel is pushed into the Ford GT's footwell (small overlap), and shins at the Raptor's K-rail and rear test. Without a belt (AE86 and Mustang) 1.3 to 2.4 in, in the AE86's rollover 3.7 in for one picture. The airbag and the belt are not in these figures.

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
| Our Mustang Dark Horse | 147 | 408 lb | 0.43 | 1.1 in | 52 g | 836 lb |
| NHTSA, [2015 F-150](https://nrd-static.nhtsa.dot.gov/reports/vehdb/v00000/v09100/v09111R001.pdf) | 189 | 301 lb | 0.30 | 0.7 in | 35 g | 121 lb |
| Our Raptor R | 194 | 423 lb | 0.28 | 1.0 in | 53 g | 228 lb |
| NHTSA, [1989 Hyundai Excel](https://nrd-static.nhtsa.dot.gov/reports/vehdb/v00000/v01300/v01373R001.pdf), no airbag | 1,058 | | | | 68 g | 2,576 lb |
| Our AE86, no airbag | 881 | 833 lb | 0.68 | 0.9 in | 46 g | 875 lb |

IIHS, [2015 Mustang](https://www.iihs.org/ratings/vehicle/ford/mustang-2-door-coupe/2015): small overlap 147, neck 247 lb, chest 1.0 in, ours 171, 375 lb, 0.8 in. Moderate overlap 187, 1.2 in, ours 104, 0.9 in.

**So:** head readings are close. The necks of ours are pulled harder and the chests slowed half as hard again as in NHTSA's cars. Limits are not reached by either. The AE86 has no load limiter: the belt throws the head back onto the low headrest at 26 mph, and that is its 881.

The rule also asks that a driver **without a belt** stays below the limits up to 25 mph, with the airbag. Ours at 25 mph: Mustang head 581, but thighs 2,600 lb; Raptor R head 930, neck 1.27. So bag and knee padding are too weak for that. In the Ford GT the unbelted driver slides under its high dash and the head comes down on the edge of the seat, a thin pad on the carbon tub: whatever that reads is luck.

### From the side

Adam, Dec 30: "The side intrusion tests don't really seem realistic esp since the head would hit the side window". Right. The first version had the door swing in above the sill faster than the cart, a pillar that folded like hinges, a pole that passed behind the head and a neck too stiff sideways. What changed in the cars: "The side beside NHTSA's" in `docs/crash.md`.

| Cart at 38 mph | NHTSA, [2015 Mustang](https://nrd-static.nhtsa.dot.gov/reports/vehdb/v00000/v09000/v09060R001.pdf) (ES-2re) | Our Mustang |
|---|---|---|
| Shoulder, ribs hit | ribs most at 45 to 49 ms | shoulder from 34, ribs 33 to 40 ms |
| Belly, hip | 38, 42 ms | back 38, hip 42 ms |
| Head (HIC) | 112 | 414 |
| The head meets | side header and curtain | nothing, comes to the curtain's edge |

- The dummies differ, and the real car has an airbag in the seat's side, ours only the curtain. So our chest is slowed harder (80 g).
- **Pole, 20 mph.** NHTSA's Mustang: head 469 (SID-IIs), at 58 ms, on the curtain ([9061](https://nrd-static.nhtsa.dot.gov/reports/vehdb/v00000/v09000/v09061R001.pdf)). Ours 697. Cars without a curtain read 2,054 to 5,748 in [NHTSA's fleet tests](https://nhtsa.gov/sites/nhtsa.gov/files/214_side_impact_final_aug_30_2007.pdf), with one 254 to 806. Our AE86, which has none, meets the pole through the window: 1,738.
- In the AE86 the head tips into the window's opening, less than 2.4 in from where the glass was. In the Fords the curtain, 4.5 in thick, is in between.

## Results, belt and airbag

As the page shows them. Head / neck Nij / chest g / chest in / thigh lb. Bold: past the limit.

| | AE86 (belt only) | Mustang | Ford GT | Raptor R |
|---|---|---|---|---|
| Wall, 35 mph | **881** / .68 / 46 / 0.9 / 875 (neck pressed **904 lb**) | 147 / .43 / 52 / 1.1 / 836 | 209 / .58 / 54 / 0.7 / 413 | 194 / .28 / 53 / 1.0 / 228 |
| Offset, 40 mph | 372 / .57 / 57 / 0.8 / 1,647 | 104 / .28 / 40 / 0.9 / 493 | 613 / .40 / 45 / 0.6 / 334 | 265 / .46 / 60 / 0.7 / 203 |
| Small overlap, 40 mph | 230 / .47 / 48 / 1.1 / **3,185** | 171 / .36 / 39 / 0.8 / 487 | 373 / .95 / **76** / 0.8 / 308 (neck pressed **971 lb**) | 166 / .42 / 35 / 0.7 / 494 |
| Side cart | 599 / .59 / **128** / 0.4 / 1,343 | 414 / .57 / **80** / 0.7 / 610 | **1,045** / .42 / 58 / 1.3 / 283 | 42 / .28 / 23 / 0.5 / 216 |
| Pole | **1,738** / .48 / **77** / 0.3 / 685 | 697 / .36 / 47 / 0.8 / 503 | **759** / .38 / **64** / 1.6 / 456 | 545 / .28 / 52 / 0.7 / 139 |
| From behind | 564 / .83 / **64** / 0.3 / 522 | 168 / .26 / 43 / 0.5 / 380 | 176 / **1.23** / 60 / 0.3 / 562 (neck pressed **905 lb**) | 142 / .46 / 45 / 0.2 / 409 |
| K-rail | 133 / .27 / 35 / 0.3 / 372 | 73 / .19 / 19 / 0.3 / 445 | 157 / .43 / 27 / 0.4 / 289 | 267 / .42 / 27 / 0.2 / 446 |
| Rollover | 48 / .22 / 29 / 0.2 / 293 | 18 / .22 / 26 / 0.1 / 213 | 20 / .18 / 12 / 0.0 / 265 | 29 / .19 / 15 / 0.6 / 489 |

Hit from behind, the dummy slides up the backrest. In the GT its head then meets the low roof, in the AE86 it goes over the low headrest.

What belt and airbag do, wall at 35 mph (head, chance of a serious injury):

| | both | belt only | airbag only | neither |
|---|---|---|---|---|
| AE86 | has none | 881, 37% | has none | 711, 100% (chest 2.8 in, thighs 3,125 lb) |
| Mustang | 147, 13% | 950, 30% | 1,480, 88% | 4,310, 100% |
| Ford GT | 209, 13% | 389, 14% | 1,038, 84% | 3,855, 99% |
| Raptor R | 194, 10% | 1,292, 43% | 4,400, 100% | 4,879, 99% |

Without a belt the airbag alone does not hold the driver back: the head goes on over it into the windshield (Raptor R), the dash (Mustang) or the wheel (GT).

NHTSA found that pretensioners and load limiters together took [232 off the head reading, 6.6 g and 0.4 in off the chest](https://crashstats.nhtsa.dot.gov/Api/Public/Publication/811835) in this test.

## Own choices and limits

- How hard seat, dash, door, windshield and headrest are (`STUFF` in `cabins.js`): estimated from the kind of part. So are the forces and times of pretensioner, limiter, sensors and airbag, and how knees tear the dash. Not published for these cars.
- **NHTSA uses other dummies from the side** (ES-2re and SID-IIs). Ours is made for the front and has no load cells in its ribs' sides, so its side readings only compare our cars with each other. No car has the airbag in the seat's side that the real Mustang has.
- The model's seats, wheels and headrests are moved as testers would set them (`slid`, `set`, `raised` in `cabins.js`). The Ford GT's model has an empty cabin; seats and wheel there are our own (`tools/crash-lab/dummy/gt.py`). The seat backs do not bend.
- In the AE86's rear test its muffler comes up into the cabin. That is the car's body, not the dummy's.
- The dummy does not push the car: a dash it hits gives way only as far as `STUFF` says.
- One result is one crash. The K-rail and the rollover change much with small changes (`docs/crash.md`).
- No passenger, no children, no other sizes.

## Its shape

`python3 tools/crash-lab/dummy/sculpt.py` (Blender: `pip install bpy`, 9 s) makes `public/dummy.bin`, our own model from the maker's sizes: vinyl skin, steel joints, rubber neck, yellow and black targets. `gt.py` the Ford GT's seats and wheel, 7 s.

So that nothing passes through anything, besides "What the dummy can hit": the belt is pushed out of the skin (`skin.js`) and around the seat's edge, the airbag's cloth gives way around arms and head, knees dent and tear the dash, hands and head dent it, the steering wheel stays round. In the cutaway the curtain airbag is see-through.

**Traps.** Everything that hangs on the car needs shares that add up to 1 (`place()` in `cabin.js`): 1% less and the seat is a foot behind after 100 ft. The film's pictures are 1 ms apart, then 4 ms: whatever is smoothed over time must allow for it, or the sensors see a jolt at 0.3 s. A ride kept from an older crash fits no new body: work both out again. Some models count pieces of floor and dash to a door; `atHome()` in `fitout.js` gives them back to the car.

After a change: `node --test app/test/dummy.test.js app/test/dummy-rides.test.js app/test/dummy-cabin.test.js` (2 to 3 min), then look at it in the lab, view Driver, all four cars. After a change to a car's file or to `fitout.js`: `node tools/crash-lab/lining.mjs` first.
