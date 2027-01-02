# Parts: what they are, where the figures come from, what is our own estimate

Adam, Dec 27, 2026, picked "Shop and setup": real parts for each car, each with its effect shown before it is fitted, a setup page that adjusts what is fitted, and a Free build switch that keeps the open sliders. The comparison with other games behind it: https://claude.ai/artifact/UuHA9Wz3sAEyBELLvEQBVN.

## How it works

| | Where |
|---|---|
| Parts of each car, prices, sources | `app/src/physics/catalog.js`, loaded with GARAGE, Parts, or at the start if the save has parts |
| What is fitted, what it opens, how it adds up | `physics/parts.js`: `kitOf()`, `isOpen()`, `within()` |
| Where it reaches the car | power and weight in `drivetrain.js` and `cars.js`, springs, bars and differential in `chassis.js`, grip of tyres in `grip.js` and `road.js` |
| The differential's type and its two sliders | `physics/diff-type.js`, "Differential: a type and two sliders" in `docs/suspension.md` |
| The five simple settings | `physics/simple.js` |
| Pages | `ui/shop.js`, `ui/tuning.js`, `ui/test-drive.js`, look in `ui/shop.css` |

- Sliders reach the stock setting with every part, and ride height goes to -50 mm or lower, also where the maker stops earlier (Adam, Jan 1; "STOCK" and "Ride height" in `docs/suspension.md`).
- A part only changes what it changes on a real car: crank hp, kg and where they sit, final drive, grip of the tyres against those of the road test, stiffness of springs and roll bars against the car's own, ride height, downforce, differential. 0-60, the quarter mile, cornering and stopping follow from the driving model. No part has a figure for "speed" or "handling".
- **Stock cars are unchanged**: without parts every car still meets its published times (`tools/perf-regression.js`, `docs/vehicle-specs.md`).
- Settings that a car has from the factory are open without parts (`BUILT`: the GT3 RS has its rear differential and shocks on the wheel, the F1 car everything). Tyre pressure and steering are always open. Camber can be set by two parts, camber plates and adjustable arms; with both, the one that goes further counts.
- **Free build** (GARAGE, Tuning, Tune) opens every slider, with any tyres and driven wheels. `state.free` marks such a run, also if it was only on for part of it, and `boardsOf()` keeps it off the online boards.
- Prices are the US price in dollars (`usd`), to read, not to pay: every part goes on for free (Adam, Dec 31). What has no published price says so in the page Parts ("Estimated: price").
- v4.8 to 6.0 had upgrades in five levels. `shopMigrate()` in `presets.js` pays back what they cost, and a car whose power, weight or grip sliders were moved starts in Free build, so that it drives as before.
- Tyres also change how the car looks (`tread` of a part, `docs/tyres.md`). The mud-terrain, for trucks, has numbers for loose ground as well: `loose` (grip on dirt) and `rolls` (rolling resistance).
- Tyres and aero count on asphalt, in Drift too (`driftGrip()` in `grip.js`), and do nothing on dirt, where only the mud-terrain counts; the page Parts says so on the part.

## Sources

**Tyres.** Lap time on the same car goes with one over the square root of grip, so grip = (lap time ratio) squared. Tire Rack track test 2025, average laps: ADVAN A055 1:38.67, RE-71RS 1:39.14, Supercar 3R 1:39.64, Cup 2 1:41.66. From a Cup 2: A055 +6.1%, RE-71RS +5.1%; from a Cup 2 R (taken as a Supercar 3R): A055 +2.0%. Pilot Sport 4S to RE-71RS +5.4% (Tire Rack 2024, BMW M2, 102.37 and 99.70 s). What each car wore in its road test is in the text of its tyres in the page Parts. The AE86's +10% is an estimate.

| Car | Part | Figure and source |
|---|---|---|
| Dark Horse SC, GTD | Pulley and E85 | A GT500 (same 5.2 l) went from 674 to 828 hp at the wheels: fordmuscle.com, "Our 2020 Mustang GT500 has a bolt-on affair". That ours gains the same share is an estimate |
| Dark Horse | Whipple 3.0, M-6066-M8800 | 810 hp on 91 octane, $10,595: Ford Performance; its weight: estimate |
| Dark Horse | Exhaust, carbon wheels | AWE Track Edition, +8 hp at the wheels, -23 lb, $1,945. Ford's own carbon wheels, -20 lb, $8,995: fordauthority.com |
| Mustangs | Springs, coilovers | Mach 1 194/657 lb/in, Steeda Ultralite 200/800: modifiedmuscle.co/ultimate-s550-s650-spring-guide. Öhlins Road & Track 514/800, 15 to 40 mm lower, $3,375: americanmuscle.com |
| Mustangs | Roll bars | BMR SB763H, front +58 to 157%, rear +63 to 208%, $520 |
| Mustangs | Camber plates, differential, gears | Steeda 555-8174, -0.3 to -2.8 degrees, $489. OS Giken FD895-HA, 28 plates, $1,650. Ford Performance M-4209-88409A, 4.09 for 3.73 |
| Road and drift cars | Adjustable arms | Caster 0 to 12, camber -8 in front and -5 behind. Price and range: our own estimate, after drift cars that run 5 to 12 degrees of caster and -4 to -7 of camber ("Caster" in `docs/suspension.md`) |
| Mustangs | Weight | Steeda: battery -30 lb, light front seats -20 to 30, rear seats -30 to 40, two-piece discs -19, forged wheels up to -33, driveshaft -9 to 10, cat-back -6 to 8 |
| Mustangs | Cat-back exhaust | Borla on a 2018 GT, +12.9 hp at the wheels: motoiq.com |
| Mach 1 | Whipple 3.0, WK-2627 | Up to 765 hp on 93 octane, $9,200, 150 lb |
| GTD | Bare carbon body | -5.9 kg: media.ford.com. The magnesium wheels have no published weight, so they are left out |
| Ford GT | 2020 update, Mk II | 660 hp and 700 hp; Akrapovič exhaust -9 lb: motorauthority.com. Mk II: more than 200 lb lighter, more than 2 g: racer.com, July 4, 2019. Carbon wheels more than 2 lb each: media.ford.com. How stiff the Mk II is: estimate |
| Corvette C8 | ProCharger | 5 psi +170 hp, 7.5 psi +230, from $14,998: procharger.com. Its weight: estimate |
| Corvette C8 | The rest | Akrapovič +4.6 hp, -33.8 lb, $11,794: ffperformance.co. aFe bars, front +50 to 103%, rear +100 to 160%: engmotorsport.com. KW V3 $4,899, stiffness as a Z06 (+39%, from a forum). Z06 carbon wheels -41 lb |
| 911 GT3 RS | Manthey kit | Springs +30% and +15%, more than 1,000 kg of downforce at 285 km/h for 860: newsroom.porsche.com 37927. Weissach: wheels -8 kg, bar -6 kg. Akrapovič +19.3 hp, -3.8 kg |
| Shelby GT500 | Pulley and E85, Whipple | 674 to 828 hp at the wheels: fordmuscle.com, as above. Whipple Gen 6 3.8 l, up to 1,035 hp at 16 psi on 93 octane, $9,100: ffperformance.co; whether at the crank is not said, taken so. Stock front springs 251 lb/in (Ford). Roll bars and exhaust: as on a Mustang GT |
| GT40 | Boss 363 | 507 hp, $12,250: performanceparts.ford.com, M-6007-Z2363FT, for the 425 hp of 1968 (ultimatecarpage.com). Springs, bars and final drive: our own estimates |
| 911 Turbo S | Tune, exhaust | COBB stage 1, 618 to 693 hp at the wheels on 93 octane: cobbtuning.com. Akrapovič Slip-On Race +22.3 hp, -7.8 kg, $5,324: ffperformance.co |
| 911 Turbo S | Springs, weight | KW height-adjustable, 5 to 20 mm lower in front, 10 to 30 behind, $1,855: autotecknic.com. Lightweight package -30 kg (66 lb): motor1.com. How stiff the springs are is not published |
| BMW 525i | Engine | Chip "20 hp or more", pulleys "up to 11 hp" (makers' claims, taken as 20 together): ecstuning.com. M5 3.8, 341 hp: unixnerd.co.uk/e34models.html; its extra weight: estimate |
| BMW 525i | Chassis | H&R with Bilstein, about 40% stiffer, 1.3 inches lower in front and 0.75 behind, $1,103; BC Racing BR, 7 and 6 kg/mm, $1,195: turnermotorsport.com. Limited-slip differential with two discs, $1,988: bimmerworld.com |
| Silvia S13 | Engine | Exhaust +5.1 and downpipe +16.4 hp at the wheels, on an S15: dsportmag.com, "Uncorking the Silvia's SR20DET"; 24 at the crank is worked out. S15 250 PS. GT2871R "280 to 475 hp": garrettmotion.com; 350 is our choice |
| Silvia S13 | Chassis | BC Racing BR, 8 and 6 kg/mm, $1,195: conceptzperformance.com, with the lever of the rear springs estimated. Nismo GT LSD Pro 2-way, $1,805: same shop. Whiteline 27 and 22 mm, $638: realstreetperformance.com. Final drives 4.363 and 4.636: thrashgaragenz.com |
| AE86 BEAMS | Engine | TODA cams 268/264, $923: [Battle Garage](https://shop.battlegarage-rs.com/products/toda-blacktop-beams-cam-shafts); +14 hp is our estimate. Race cams, 4-into-1 header, 52 mm throttles, about 250 hp at 8,000: [MotoIQ](https://motoiq.com/motegi-racings-killer-ae86-corolla-gts/4/). Garrett at 17 psi, TRD internals, 320 kW: [HP Academy](https://www.hpacademy.com/blog/in-car-lap-430hp-at-17psi-the-worlds-cleanest-ae86-tech-tour/). Chassis as the AE86's |
| AE86 | Engines | 20-valve "blacktop" 165 PS, 4A-GZE 145 to 170 PS: Wikipedia, "Toyota A engine" |
| AE86 | Chassis | Stock springs 1.9 and 2.2 kg/mm, panel weights: aeu86.org. BC Racing BR 6 and 4.5 kg/mm, $1,195: springrates.com. Final drives 4.3, 4.556, 4.778: club4ag.com. Whiteline bars 24 and 18 mm for 22 and 16 (stiffness goes with the fourth power of the diameter) |
| Raptor R | Tune, pulley | 532 hp at the wheels, 622 with a tune, 653 with a 2.7 inch pulley: Palm Beach Dyno, offroadxtreme.com |
| Raptor R | Whipple | 3.0 l over 900 hp: fromtheroad.ford.com. 3.8 l 1,043 hp: Hennessey VelociRaptoR 1000 |
| Raptor R, Bronco | Lifts | Eibach +2.5/+1.5 inches, $798; Icon stage 3, $5,026. No spring rates are published: as the truck's own |
| Bronco | Tune, bumper | Ford Performance M-9603-B27, 355 hp, $850. Steel bumper with skids 140 lb |
| Own cars | All | Shares of the car's own power and stiffness, from the cars above |

**Our own estimates**, also marked under Parts: most fitted prices; the brake bias valve; everything under "estimate" above.

Bumpers, winch, racks and the rest of the groups Trail and Camp: `docs/accessories.md`.

## After a change

`node --test app/test/parts.test.js app/test/garage.test.js app/test/tuning-effects.test.js app/test/chassis.test.js`, then `node tools/drive-next.mjs menu`. A new car needs a list in `CARS` in `catalog.js`; without one it gets the general parts (`ANY`, trucks `TRUCK`). A new part needs a source in `src`, or what is estimated in `est`.
