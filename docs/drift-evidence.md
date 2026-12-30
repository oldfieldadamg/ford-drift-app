# How real are the drifts? (Dec 30)

Adam: "Provide evidence that the physics are realistic in terms of drifting." This compares Drift on asphalt, as of commit `1d110ce2` (real grip `V70`, counter-steer help as caster), plus the cars' real resistance to turning, which came right after this comparison because of it, with published measurements of real cars. 6.9 as released still has the 1.8 g tyres and is not covered.

**In short:** a held drift comes from the tyres alone and matches the real cars. Changing sides takes about as long as on a real car, but help that no real car has is part of it. The list of what is not real is at the end.

![Six held drifts and the side changes, measured and in the game](drift-evidence.png)

## 1. The same drift, all help off

Source: Djeumou et al., [One Model to Drift Them All](https://proceedings.mlr.press/v270/djeumou25a.html), CoRL 2024, Toyota Research Institute: a Toyota Supra and a stock Lexus LC500 drifting by themselves on asphalt, dry and in heavy rain. Their angle, speed, turning, steering, wheel speed and torque were read from the lines of the paper's figures.

How: the real car's mass, wheelbase, track, weight distribution and resistance to turning go into our tyres. A plain controller holds the measured speed and angle. All help is off. The grip is set so that the car corners as hard as the real one did. Steering and wheel speed are then what our tyres say, and nothing was fitted to them.

| Drift | Speed, angle, cornering | Steering, real and ours | Rear wheels turn at, real and ours | Grip that took |
|---|---|---|---|---|
| Lexus, circle of 24 ft | 17 mph, 34 degrees, 0.77 g | 17.6, 17.3 degrees | 28.5, 27.6 mph | 0.88 |
| Lexus, other tyres | 16 mph, 37, 0.71 g | 21.0, 20.0 | 27.7, 27.7 | 0.82 |
| Lexus, circle of 61 ft | 26 mph, 37, 0.75 g | 26.9, 27.2 | 40.2, 39.4 | 0.82 |
| Lexus, heavy rain | 15 mph, 37, 0.56 g | 22.4, 21.2 | 25.7, 25.1 | 0.65 |
| Supra, circle of 33 ft | 20 mph, 41, 0.82 g | 27.5, 27.1 | 33.3, 33.1 | 0.90 |
| Supra, figure eight | 27 mph, 40, 0.83 g | 28.2, 30.1 | 41.7, 41.2 | 0.89 |

All six are within 2 degrees of steering and 3% of wheel speed.

- **Could it have failed?** Yes. With 6.9's extra 22% of grip in front the same controller could not hold two of the six. With v4.8's tyres (25% extra in front, 74% of the grip left when sliding) the wheels turn 12 to 71% too fast.
- **Without setting the grip**, with the Lexus' published skidpad figure of 0.93 g ([Car and Driver, quoted here](https://www.clublexus.com/forums/lc-model-2018/859042-c-and-d-numbers.html)), steering stays within 2.6 degrees, but the car corners 5 to 13% harder than the real one.

## 2. The direction of the forces, without any tyre model

A tyre that slides pushes straight against the way it slides (the friction circle). Newton's laws give the force on the real rear tyres from the measured motion alone. Its direction equals the direction in which they slid within 2 degrees on asphalt (47 and 47, 50 and 50, 49 and 48). That is the rule our tyres follow. The sliding rear held 0.90 to 1.05 of what the front held, 0.97 in the mean; ours holds 0.98.

## 3. A held drift in the game, help on

AE86 BEAMS coupe at 80 and 90% counter-steer help, 0.85 g tyres:

| | Game | Real cars |
|---|---|---|
| Angle held | 29 to 46 degrees | 34 to 41 above; up to 40 for [Stanford's DeLorean](https://ddl.stanford.edu/publications/conference-proceeding/controller-automated-drifting-along-complex-trajectories) (16 to 28 mph); 34 for an [AMG GT 63 S](https://arxiv.org/pdf/2606.27914) |
| Counter-steer | 22 to 38 degrees | 18 to 28 |
| Rear wheels against road speed | 1.5 to 1.75 times | 1.53 to 1.77 |
| Cornering, share of the tyres' grip | 85 to 93% | 76 to 83% of the skidpad figure (Lexus) |

- The part of the help that turns the car itself (`calmed()`) does nothing in these drifts, at most 6% of what the front tyres do, with full steering from 45 mph. Without it they are the same. The help then only steers, as caster does.
- Energy adds up: in 2 s the engine gives the wheels about 200 kJ. What that becomes in speed, tyre sliding and air drag agrees within 0.5 kJ, so nothing pushes the car in secret.
- Dark Horse, Silvia S13 and BMW 525i give the same picture (86 to 94% of their grip).

## 4. From one side to the other

From 30 degrees on one side to 30 on the other, at about 30 mph:

| | Real Supra, 24 times | BEAMS coupe, resistance to turning 1.37 (as in the picture) | The same, 1.05 (now) |
|---|---|---|---|
| Time | 0.95 to 1.23 s, once 1.55 | 0.83 to 0.96 s | 0.74 to 0.92 s |
| Fastest turning | 1.4 to 1.8 rad/s | 1.55 to 1.75 | 1.7 to 1.8 |
| Swings on to | 35 to 51 degrees | 41 to 46 | 37 to 41 |
| The same without `calmed()` | | 46 to 57 | 39 to 48 |

Here the game does help: `calmed()` works about 40% of the time, and at its strongest it turns the car as hard as the front tyres can. With the real resistance to turning less depends on it. The coupe changes sides a little sooner than the Supra. That is a heavier car which follows a set path, so it need not change as fast as it could; how fast the front wheels turn is not the reason (limited to the Supra's 115 degrees a second, the time stays the same).

## What is not real

1. `calmed()`: slows the swing beyond 28 degrees and eases the car back beyond 45. No real car has that.
2. The front wheels turn at up to 230 to 390 degrees a second for a moment. The Supra's stay below 115. With that limit the swing goes up to 6 degrees further, everything else stays.
3. Every car has 65 degrees of lock. The Lexus has 30, the AMG 34, the DeLorean 38, the Supra 43.
4. (Corrected.) Resistance to turning was about a third too high: 1.37 x mass x a x b. "Resistance to turning" in `suspension.md`.
5. Grip in a slide is probably about 10% too good for a car on road tyres (section 1). That rests on one car whose tyres the paper does not name, so nothing was changed. Drift tyres hold more: a Falken S13 at Irwindale is reported at over 1 g ([MotoIQ](https://motoiq.com/revenge-of-the-nerd-end-of-the-fd-season-and-a-lesson-in-drift-car-dynamics)).
6. Drift moves 2% of the weight to the back (`presets.js`). Tyres do not heat up or wear.
7. Dirt is not covered. An Escort on loose dirt ([Velenis et al.](https://dcsl.gatech.edu/papers/cep10.pdf)) does not match our asphalt tyres: 15.7 instead of 12.5 degrees of steering, wheels 23% too slow. The dirt model was not compared.
8. No logs of a competition drift car were found, and nothing here was driven faster than 32 mph on a real car.

Estimates: height of the middle of the real cars (0.51 and 0.46 m). The paper's two rows of car figures seem to be swapped; the wheelbases show which is which.

Scripts and the values read from the paper: project files `drift-evidence/`.
