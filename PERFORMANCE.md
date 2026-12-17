# Car performance: published figures vs the game

The game gives each car a gearbox, launch traction, aero drag and a power curve, then fits them to the car's published test figures. This page is the regression check: what each car does in the game next to what it did in real tests. Regenerate it with:

```
node tools/perf-regression.js --md
```

## How the model works

- **Engine and gears:** peak power, a power curve that peaks near the redline, and N gears spaced between a first-gear top speed and top gear. Shifts cut the drive for the car's shift time (about 0.06 s for a dual-clutch). Torque-converter automatics keep pulling through shifts and multiply torque at launch.
- **Traction:** the driven wheels can push at most `mu x weight on the driven axle` (plus downforce for the F1 car). Above that the wheels spin.
- **Resistance:** aero drag (0.5 x air density x CdA x speed squared) and rolling resistance.
- **Fitting:** `mu` (launch traction) is fitted to 0-60, `kp` (share of peak power reaching the road through the gears) to the quarter mile (or 0-100), and CdA to the top speed. Times are measured after 1 ft of rollout, as magazines do.
- **Not fitted, so a real check:** trap speed and, where published, 0-100 mph.
- **Your car in the game** starts from this fit, then your tuning changes it: the power slider scales power, the weight slider the mass, the top-speed slider the gearing, and tyres and upgrades the traction.

## Results

| Car | Spec | 0-60 mph (s) | 0-100 mph (s) | 1/4 mile (s) | Trap (mph) | Top speed (mph) | Fitted |
|---|---|---|---|---|---|---|---|
| Ford Mustang Dark Horse SC (2026) | 795 hp / 1934 kg | 2.90 vs 2.9 (-0.0%) | 6.40 vs 6.2 (+3.2%, check) | 10.80 vs 10.8 (+0.0%) | 132.2 vs 131.8 (+0.3%, check) | 180.0 vs 180 (+0.0%) | kp 0.74, mu 1.68, CdA 0.75 |
| Chevrolet Corvette C8 Stingray Z51 (2020) | 495 hp / 1655 kg | 2.81 vs 2.8 (+0.3%) | 7.52 (no data) | 11.20 vs 11.2 (-0.0%) | 120.3 vs 122 (-1.4%, check) | 194.0 vs 194 (-0.0%) | kp 0.75, mu 1.92, CdA 0.62 |
| Ford GT (2017) | 647 hp / 1474 kg | 3.00 vs 3 (-0.0%) | 6.29 (no data) | 10.80 vs 10.8 (+0.0%) | 133.9 vs 134 (-0.1%, check) | 216.0 vs 216 (-0.0%) | kp 0.72, mu 1.36, CdA 0.57 |
| Ford F-150 Raptor R (2024) | 700 hp / 2757 kg | 3.61 vs 3.6 (+0.2%) | 8.85 (no data) | 12.01 vs 12 (+0.1%) | 114.0 vs 112 (+1.8%, check) | 114.0 vs 114 (+0.0%) | kp 0.83, mu 0.94, CdA 1.30 |
| Toyota AE86 Sprinter Trueno GT-Apex | 118 hp / 970 kg | 8.19 vs 8.2 (-0.1%) | - (no data) | 16.33 vs 16 (+2.1%) | 91.6 (no data) | 124.0 vs 124 (-0.0%) | kp 1.00, mu 0.66, CdA 0.75 |
| Red Bull RB22 (2026 F1) | 1000 hp / 768 kg | 2.50 vs 2.5 (-0.0%) | 4.24 (no data) | 8.78 (no data) | 183.2 (no data) | 215.0 vs 215 (-0.0%) | kp 1.00, mu 1.60, CdA 1.30 |
| Economy car | 150 hp / 1300 kg | 7.80 vs 7.8 (+0.0%) | - (no data) | 15.97 vs 15.9 (+0.4%) | 93.2 (no data) | 125.0 vs 125 (+0.0%) | kp 1.00, mu 0.75, CdA 0.65 |
| Sports car | 450 hp / 1600 kg | 4.00 vs 4 (+0.0%) | 9.20 (no data) | 12.31 vs 12.3 (+0.1%) | 115.2 (no data) | 165.0 vs 165 (-0.0%) | kp 0.80, mu 1.29, CdA 0.99 |
| Supercar | 650 hp / 1500 kg | 2.91 vs 2.9 (+0.3%) | 6.13 (no data) | 10.69 vs 10.7 (-0.1%) | 133.4 (no data) | 205.0 vs 205 (-0.0%) | kp 0.75, mu 1.41, CdA 0.71 |
| Hypercar / F1 | 1000 hp / 1450 kg | 2.31 vs 2.3 (+0.4%) | 4.49 (no data) | 9.50 vs 9.5 (+0.0%) | 152.2 (no data) | 240.0 vs 240 (-0.0%) | kp 0.67, mu 1.17, CdA 0.61 |
| Truck / SUV | 420 hp / 2500 kg | 5.49 vs 5.5 (-0.2%) | 13.67 (no data) | 14.00 vs 14 (-0.0%) | 101.1 (no data) | 112.0 vs 112 (+0.0%) | kp 0.87, mu 0.60, CdA 1.30 |

0-60 mph: 6 cars, in-game = 0.998 x published, R^2 1.0000, mean error 0.1%, worst 0.3% (fitted)
1/4 mile ET: 5 cars, in-game = 1.066 x published, R^2 0.9998, mean error 0.4%, worst 2.1% (fitted)
Trap speed: 4 cars, in-game = 0.937 x published, R^2 0.9790, mean error 0.9%, worst 1.8% (not fitted (check))
Top speed: 6 cars, in-game = 1.000 x published, R^2 1.0000, mean error 0.0%, worst 0.0% (fitted)
Worst fitted figure: 2.1%.

"vs" is in game vs published. "check" marks figures the fit did not use. Templates are fitted to typical figures for their class and are used for cars with no published data.

Four more cars on their way to the `cars` folder (Mustang GTD, Mustang Mach 1, Bronco 4-door, 911 GT3 RS) carry their own figures; in a trial run the GTD, Mach 1 and GT3 RS matched to within 0.3% on 0-60 and quarter mile and 2.7% on 0-100. The Bronco is the hardest fit: 0-60 comes out 4.7% slow (6.5 s vs 6.2 s), because its quick 0-60 and slow quarter mile don't fit one power figure well.

## Gearing and redlines (v4.4)

Cars with known gearboxes use their real gear speeds (mph at the redline in each gear, from the gear ratios, final drive and tyre size) and their real redline, which the bar tach shows:

| Car | Redline | Gear speeds at redline (mph) |
|---|---|---|
| Mustang Dark Horse SC (7-speed DCT) | 7,500 | 52, 80, 104, 132, 164, 191, 238 |
| Corvette C8 Z51 (8-speed DCT) | 6,500 | 35, 58, 83, 107, 132, 164, 192, 221 |
| Ford GT (7-speed DCT) | 7,000 | 52, 73, 98, 124, 156, 191, 232 |
| F-150 Raptor R (10-speed auto, 37 in tyres) | 7,000 | 40, 63, 88, 106, 124, 147, 188, ... |
| AE86 (T50 5-speed) | 7,600 | 33, 59, 87, 120, 139 |
| 911 GT3 RS (7-speed PDK) | 9,000 | 46, 73, 100, 129, 155, 180, 205 |
| Bronco 4-door 2.7 (10-speed auto, 35 in tyres) | 5,800 | 29, 45, 63, 77, 89, 106, ... |

Other cars space their gears evenly from their 1st-gear speed to top speed (redline: Mustang GTD and Mach 1 7,500; F1 12,000; templates 6,000-9,000). The automatic picks the gear with the most drive at full throttle, so it shifts just before the redline and never sits in an overdrive gear too tall to pull. A car file's `perf` block can carry `rpm` and `gr` (gear speeds in mph). Gear speeds are worked out from published ratios and tyre sizes; treat them as close, not exact.

Braking: the Mustang is now fitted to Edmunds' 60-0 in 94 ft (70-0 about 127 ft), and the brakes bite fully in 0.08 s instead of 0.15 s.

## Drift tyres (v4.2)

Published figures are for road or performance tyres. On a hard drift compound (Drift mode, or the Drift tyre compound in other modes) launch traction is capped at 1.2 g since v4.4 (`V42_DCAP`; 1.1 g in v4.2), so cars whose fit needs more grip than that spin their tyres and launch slower. The Drive tab shows the result as "0-60 on drift tyres". Measured in the game (drag strip, no rollout, so a little slower than the model):

| Car | 0-60 / 0-100 road tyres | 0-60 / 0-100 drift tyres |
|---|---|---|
| Mustang Dark Horse SC | 3.2 / 6.7 s | 4.8 / 8.6 s |
| Ford GT | 3.3 / 6.6 s | 4.1 / 7.4 s |
| Corvette C8 | 3.0 / 7.7 s | 4.1 / 8.8 s |
| 911 GT3 RS | 3.0 / 7.0 s | 4.0 / 8.0 s |
| Red Bull RB22 | 2.8 / 4.5 s | 4.0 / 6.3 s |
| AE86, Raptor R | unchanged (not traction limited) | |

## Braking (v4.1)

Before v4.1 every car stopped at about 4.4 g, plus a large arcade drag, so 60-0 mph took 5 to 24 ft. Real cars need 90 to 150 ft. Now braking uses the same physical units as the acceleration model:

- Deceleration = tyre grip x (weight + downforce) + aero drag + rolling resistance. Brake pressure builds over 0.15 s, like a real stop.
- Each car's brake grip is fitted by bisection to its published stopping distance (70-0 mph if published, else 60-0, else 100-0). Cars with no data use their class template: 70-0 mph in 175 ft (economy), 152 ft (sports car), 140 ft (supercar), 132 ft (hypercar / F1) and 185 ft (truck / SUV).
- It applies in every mode, AI cars and the tandem lead car included. Off-road surfaces and drift tyres stop less well. In Drift mode distances come out about 10-35% longer than published, because of the lower drift tyre grip.
- `node tools/perf-regression.js` prints the braking table and fails if a fitted distance is more than 2% off.

| Car | Published | In game | Before (arcade 60-0) |
|---|---|---|---|
| Mustang Dark Horse SC | 70-0: 142 ft | 142 ft (60-0: 106 ft vs 94, check) | 24 ft |
| Corvette C8 Stingray Z51 | 70-0: 154 ft | 154 ft | 11 ft |
| Ford GT (2017) | 60-0: 95 ft | 95 ft | 9 ft |
| F-150 Raptor R | 70-0: 190 ft (estimate) | 190 ft | 16 ft |
| AE86 Trueno | 60-0: 140 ft (estimate) | 140 ft | 10 ft |
| Red Bull RB22 (F1) | 60-0: 55 ft (estimate) | 55 ft | 5 ft |
| Bronco 4-door | 60-0: 149 ft | 149 ft | 15 ft |
| Mustang Mach 1 | 60-0: 94 ft | 94 ft | 12 ft |
| 911 GT3 RS (992) | 70-0: 133 ft | 133 ft | 8 ft |
| Mustang GTD | no data (supercar template) | 70-0: 140 ft | - |

The Mustang's two published figures disagree (Edmunds 60-0 94 ft on the Dark Horse, Car and Driver 70-0 142 ft), so the fit uses the 70-0 and the 60-0 is shown as a check. Measured in the game itself (all 11 cars on the drag strip) the distances match the model to within 1-2 ft.

Braking sources: Mustang Dark Horse, [Edmunds instrumented test](https://edmunds.com/car-news/mustang-dark-horse-instrumented-test.html) (60-0) and Car and Driver (70-0, via [SlashGear](https://www.slashgear.com/1950850/best-brakes-on-cars-ranked-stopping-distance)); 911 GT3 RS, Car and Driver via the same SlashGear list; Corvette C8 Z51, Car and Driver (Yahoo Autos); Ford GT, MotorTrend via fastestlaps.com; Mach 1, 28.7 m 60-0 via fastestlaps.com; Bronco 4-door, Consumer Reports (quoted on the bronco6g forum). Raptor R, AE86 and RB22 are estimates for their type.

## Sources

- Mustang Dark Horse SC: MotorTrend instrumented test, 2026 ([autoevolution](https://www.autoevolution.com/news/instrumented-testing-reveals-new-ford-mustang-dark-horse-sc-is-quicker-than-shelby-gt500-276803.html)); weight from [Motor1](https://motor1.com/reviews/809912/ford-mustang-dark-horse-sc-review/). Top speed not published: 180 mph limiter assumed.
- Corvette C8 Stingray Z51: Car and Driver test ([Yahoo Autos](https://autos.yahoo.com/2020-chevy-corvette-hits-60-203000416.html)), weight and 194 mph from Chevrolet / [Edmunds](https://www.edmunds.com/car-news/2027-chevrolet-corvette-stingray-track-tested.html).
- Ford GT (2017): Car and Driver test via [0-60specs](https://www.0-60specs.com/ford/gt-0-60-times); 647 hp and 216 mph from Ford ([Yahoo Autos](https://autos.yahoo.com/2017-ford-gt-182200715.html)).
- F-150 Raptor R: Car and Driver test ([Yahoo Autos](https://autos.yahoo.com/ford-f-150-raptor-r-154500368.html)).
- AE86 Sprinter Trueno GT-Apex: [fastestlaps.com](https://fastestlaps.com/models/toyota-sprinter-ae86-trueno) (0-100 km/h 8.5 s, used as about 8.2 s to 60 mph).
- Red Bull RB22 (2026 F1): power and weight from the [2026 regulations](https://www.formula1.com/en/latest/article/the-beginner%27s-guide-to-the-2026-regulations.6j0tS0hrHG2T01tpmK6XYz); acceleration is a typical F1 figure (estimate).
