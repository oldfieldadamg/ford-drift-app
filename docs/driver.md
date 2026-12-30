# The driver

A race driver with a closed helmet, a three-layer suit, gloves and boots. Seen in three places: the player's own arms and legs from the cockpit, the driver behind the windows from outside, and standing beside the car in the garage, under GARAGE, Driver, where the outfit is chosen (Adam, Dec 29: "one that's VERY good. With an outfit you can change the colors on for driver customization [...] excellent looking helmet, arms and fingers for cockpit view").

## Where things are

| File | What |
|---|---|
| `app/src/driver/door.js` | the way in: `wear()` puts on an outfit, `createPassenger()` seats the driver of the player's car, `createStanding()` the one in the shop. Everything else is fetched by it after the first picture |
| `look.js` | designs, visors, colors, the first outfit, and `outfit()`, which cleans a saved one (`save.outfit`; `save.driver` is the player's name) |
| `figure.js` | the driver as things to draw, in three views: `seat`, `car`, `stand` |
| `body.js` | the skeleton: turning joints, reaching with an arm or leg, bending fingers |
| `grip.js` | finds the rim of a steering wheel from its shape (`findRim`), how a hand closes around a rim of that thickness, straight or aslant, and draws a rim for a wheel that has none (`rimShape`) |
| `hands.js` | both hands: how each lies on the rim so that its wrist stays straight, and when it goes along, takes a new hold or lets the wheel run through. Two styles, `race` and `drift` (`STYLES`) |
| `pulling.js` | when a hand goes to the handbrake, pulls it and comes back |
| `handbrake.js` | the handbrakes in the cabins' own models, only in cars whose real one has a lever to pull (`BRAKES`) |
| `render/steering-wheel.js` | how far the steering wheel is turned that one sees: with weight, and as far as a real one |
| `levers.js` | the gear lever of each manual car: where its knob and boot are, its gate, and how it moves in the cabin's model |
| `shifting.js` | when the hand goes to the lever, takes it through the gate and comes back, and when the clutch is down |
| `room.js` | how far the door is from the driver at every place, read off the cabin, so that no elbow goes through it |
| `feet.js` | how high the floor of this car is under each heel |
| `materials.js` | cloth, lacquer and visor, on top of the cars' own materials, so that light, shade and mist are the same |
| `ui/wardrobe.js` | the garage's page; the camera for it is `person()` in `render/showroom.js` |
| `tools/driver/` | makes the shapes and pictures in Blender, from formulas and simulations. No photos, no other game's files |

## How it is made

- **Body:** MakeHuman's base mesh and targets, both CC0; `tools/driver/body.py` says where to get them. A fit person of 1.75 m, drawn 2% larger. The bones have the names of 3ds Max's Biped without "Bip01", so that other people in the game can wear the same things.
- **Suit:** cut from the skin, sewn a little too large and let fall on the driver by Blender's cloth simulation, once seated and once standing. Folds, seams, the stretch panels under the arms and the cuffs are baked into a relief.
- **Gloves:** the hand of the body, thickened, with outer seams along the fingers, gathers at the wrist and grip print in the palm, worked out on 440,000 points and baked onto 5,000 triangles. The grip on six rim thicknesses from 22 to 48 mm is worked out beforehand (`pose.py`).
- **Helmet:** a closed circuit helmet of our own shape with a head behind the visor. Its paint is ten pictures of our own.
- **Colors:** the gloves are light to start with, because dark ones cannot be seen in a dark cabin. A paint picture only says how much of the second, the third and the fixed black there is at a dot. The shader mixes the three chosen colors in, so any color works and nothing has to be downloaded again. Its edges stay sharp from close by.
- No real maker's name or logo is on anything. The chevron is ours.

What we looked at: photos of FIA suits, gloves and helmets for where seams, stretch panels, straps and vents are, and the drivers of Gran Turismo 7, Forza Motorsport and Assetto Corsa. In the cockpit those games show gloves with their seams, a hold at a quarter to three, and hands that cross over.

## In a car

- `cockpit.js` reads the rim off the wheel of whatever car it shows, so a player's own car gets hands too. Then the body moves up to 20 cm forward or back until the arms are bent. If an arm is still too short, the shoulder comes forward.
- How the hands hold and turn the wheel: "Hands like real drivers'" below.
- When a hand takes a new hold it passes in front of the spokes and not around the rim, or the arm would go through the door. On a straight a hand that is 23 degrees off its place goes back there, such as the one that came back from the gear lever in a bend.
- The elbow looks for the best place at every moment (`clearOf()` in `hands.js`): out of the door, off the thighs and the chest, near where it hangs by itself, and turned outwards when a hand is on top of the wheel, so that the forearm is not wrung.
- **A sleeve looks torn when the forearm is wrung.** The suit was made in one pose, so the elbow has to bend around the same axis of the upper arm as there (`hingesOf()` and `reach()` in `body.js`). Turning bones by the shortest way does not do that by itself and wrung the forearm by up to 126 degrees; now it stays within about 85, and about 3 with the wheel straight.
- The thumb lies along the side of the rim that faces the driver and follows its curve (`arc()` in `pose.py`).
- The boots stand on the floor of the car: a ray straight down through the cabin. Where a cushion would hide the thighs (the Bronco's), the legs start higher (`cushionOver()` in `feet.js`).
- From outside, eyes, rim and roof come from `app/data/driver/seats.json`, which `node tools/driver/seats.mjs` reads out of the cockpits. **A new car, or a change to a cabin, needs a run of it.** The F1 car's place is measured by hand there (`PLACES`), leaning back 26 degrees. Only cars with windows one can look through show a driver, and none of a player's own.
- After a crash that pushes the roof down, the driver seen from outside leans to the middle of the car and forward, just as far as the helmet needs (`duck()` in `figure.js`; `car.roof` comes from `damage/index.js`). Under a roof that leaves no room nobody is shown.
- Rivals, ghosts and the tandem car have no driver yet.

## Hands like real drivers'

Adam, Dec 30: "Make sure to compare them to real driving positions in race cars and I need separate hand movements for drifting, it's a much different style for that study a lot of drifting hand movements", and "The wrists look turned out at an awkward angle on the steering wheel".

**The wrists.** The rim used to lie straight across the palm. Then the wrist has to bend 26 to 50 degrees towards the little finger to point the fingers around it. Real hands let the rim run diagonally, from the root of the index finger to the heel of the hand. So `pose.py` works out a second grip for each thickness, aslant (`hand.slanted` in `driver.json`), and `grasp()` looks at every moment for the slant and the roll around the rim at which the wrist is easiest: a little bent back (7 degrees) and towards the little finger (6), as at rest. A hand that goes far over the top or down the side does not hold tightly any more but turns on the rim (`PIVOT`), as in the films. Bent sideways now: 0 to 15 degrees with the wheel straight, at most 16 with it turned by 90 (it was 40).

**The seat.** What race schools and makers say, beside ours, measured on the driver seen from outside:

| | Real | Ours before | Ours now |
|---|---|---|---|
| Hands | at 9 and 3 [1, 2, 3, 8, 9] | 4 to 25 degrees above 9 and 3 | exactly 9 and 3 |
| Elbows (180 is straight) | clearly bent [2]; about 45 degrees away from straight at the furthest [3], 90 to 100 in the drift cars we saw [6] | 103 to 148 | 92 to 122, most 104 |
| Backrest | 100 to 110 degrees [1] | 107 | 107; GT 116, GT40 123, F1 133, which one lies in |
| Knees | bent with the pedal down [1, 2] | 120 | 120 |
| Eyes | over the wheel | below its top in three cars | 2 to 15 cm over it (C8 30) |

The driver sat too low in the Mach 1, the GTD and the Bronco because `seats.mjs` had taken the headrest for the roof. From the cockpit the camera stays where v4.8 had it; only the body moves.

**Racing.** From the in-car film of a race in a Lamborghini Super Trofeo [7]: both hands stay at 9 and 3, the arms cross up to 90 degrees and more, and neither lets go. So does ours, up to 112 degrees or as far as the arm reaches (the Bronco's wheel is too high for that). Only beyond does one hand after the other take a new hold.

**At 9 and 3.** Adam, Dec 30: "it's more common to have hands at 9 and 3 these days, but verify with racing drivers and round steering wheels". It holds: Ross Bentley teaches it to race drivers [8], Škoda's rally team too [9], and with round wheels one sees it in the film of a BMW M3 E30 in a rally [10] and of Walter Röhrl in a 911 GT3 [11]. There is a spoke at 9 and 3 on most wheels. The thumb lies on the rim above it, the fingers lie behind it: `spoke()` in `grip.js` finds the backs of the spokes on the wheel, `stretch()` in `hands.js` straightens only the fingers that would go through one.

**Drifting.** Adam, Dec 30: "In drifting, fast transitions can be done by letting go of the steering wheel having the castor/self steer/throttle lowering/tires gripping up handle the dynamics of it." What the films show, picture by picture:

| | Real | Ours |
|---|---|---|
| In a slide | both hands hold the wheel, about opposite each other, and go with every correction [12] | the same; both hold it 68 to 79% of a run (this and the last line with the steering after 7.0) |
| From one side to the other, fast | the driver opens the hands, the wheel spins through them by itself (345 degrees in 0.93 s, up to 570 to 900 a second), and they catch it [4] | from 330 degrees a second, once the wheel has turned by 46: both hands open, 3 cm off the rim; they close again below 230 a second, and wait where they will hold the wheel next |
| Turned by hand | hand over hand, in strokes of 200 to 270 degrees over the top, back along the bottom in 0.13 to 0.2 s [12] | hand over hand, strokes of up to 157 degrees, back in 0.16 to 0.27 s |
| Nobody holds it | for up to a second in fast side changes [4]; never in the slower ones of [12] | 0.2 to 0.4 s at a time and 4 to 7% of a run at Dearborn Depot; up to 1.1 s where the wheel flies through 500 degrees and more, as on Ebisu Minami |

`STYLES.drift` has these as numbers, `work.drift` (the modes Drift and Tandem) switches it on. In the other modes a hand always holds the wheel. Two hands never land on each other (`WIDTH`), and crossed arms keep further apart (`CROSSED`). Up to Dec 30 one hand led and the other one stayed at a tall handbrake; that is gone.

Sources: [1] Fanatec, "Best seat position for GT sim racing". [2] Mazda Motorsports, Engineering Tip 12. [3] HP Academy, Race Driving Fundamentals, "Ergonomics and driving position". [4] Matt Field at Laguna Seca, youtube.com/watch?v=s15gIDF1T3o. [5] Alex Gritti, drift battle, youtube.com/watch?v=4OGiBoHn9YA. [6] Kevin O'Connell, SR20 car from the side, youtube.com/watch?v=7gp6gPStVW4, and Formula Drift Japan on board, youtube.com/watch?v=GjDxWlk_HYo. [7] David Hodge Jr., Lamborghini Super Trofeo at Watkins Glen, youtube.com/watch?v=6TWN9UEi84g. [8] Ross Bentley, speedsecrets.com/?p=3155. [9] Škoda Motorsport, "How to hold the wheel like a rally driver", skoda-motorsport.com. [10] youtube.com/watch?v=V4-oK2KNwA0. [11] youtube.com/watch?v=JBbUCjjsV8g. [12] Drift Patriot in English, "BMW E46 325 DRIFT POV", youtube.com/watch?v=vKICbFIg26Q, 9 s picture by picture. The films were only looked at; no picture of them is in the repo.

## The steering wheel

Adam, Dec 30: "the steering wheel smoothness needs a lot of work in terms of visuals".

**Why it was jerky.** The wheel one saw was the front wheels' angle, straight from the physics. That works its angle out anew in every step from the slide of the car, without the weight of a wheel or arms. How much the wheel's speed changes from one picture to the next, in degrees of the rim a second:

| | Usually | Worst twentieth |
|---|---|---|
| A professional's wheel in a BMW E46, in a drift [12], read off the stripe on it | 14 (36 in a quicker piece) | 47 (97) |
| 7.0 before, a robot at Dearborn Depot | 149 | 336 |
| 7.0 now, a robot and a phone that is tilted | 11 and 15 | 56 and 46 |
| The steering after 7.0 (`claude/project-thread-877kah`), now | 3 to 4 | 27 to 47 |
| The same with keys, which go from one side to the other at once | 17 | 114 |

**What it does now** (`render/steering-wheel.js`): it follows the front wheels like a mass on a damped spring that never swings over, a tenth of a second behind (`FIRM`). It is only what one sees: the physics, the front wheels in the picture and the controls are as before. Firmer than 16 lets the jerks through, softer comes visibly late.

**How far it turns.** Before, 240 degrees at full lock in every mode, so in Drift, with 65 degrees of lock, only 3.7 to 1. Now 6.9 to 1 everywhere (`GEAR`), about a quick rack for drifting: up to 446 degrees in Drift. The driver in [12] turns up to 445. The F1 car's yoke stays as it was.

The recorded drifts and the film's numbers are in `app/test/drift-wheel.json`.

## The handbrake

Adam, Dec 30: "No handbrake animation on vehicles that don't have one like that". So the hand goes only to a lever that the real car has, and to the one in the cabin's own model, which comes up with it. The tall drift handbrake of our own that stood in 15 cars for a day is gone.

| Car | Its real parking brake | Hand |
|---|---|---|
| BMW 525i E34, Silvia S13, AE86, AE86 BEAMS coupe | lever between the seats | pulls it |
| Dark Horse (2024, manual) | a lever on the console that works by wire, made for drifting | pulls it |
| Mach 1 (2021) | lever on the console, but the cabin's model has none | stays on the wheel until there is one |
| Dark Horse SC, GTD, Shelby GT500, Ford GT, Corvette C8, both 911s | switch | stays on the wheel |
| Raptor R, Bronco | switch | stays on the wheel |
| Ford GT40 | handle under the dash | stays on the wheel |
| F1 car, cartoon car, players' own cars | none | stays on the wheel |

It works in every mode. A tap is pulled in full even if the game's handbrake is already off again; the physics do not wait for the hand. Gear lever and handbrake are worked by the same hand, one after the other. Where hinge and grip are is read off the models (`BRAKES`); how far a lever comes up, 19 degrees (24 in the Dark Horse), is our own choice. **A new car with a lever needs a line in `BRAKES`**; the test says whether the lever is found, whole, and nothing else moves.

## Changing gear

Adam, Dec 30: "On manual cars the driver must shift as well". Cars with a lever that a hand moves, on the real one: Mach 1, the regular Dark Horse, BMW 525i, Silvia, AE86, AE86 BEAMS coupe and GT40, and the cartoon sports car, whose model has a lever and three pedals. All others have two clutches, a torque converter or paddles, and both hands stay on the wheel. The regular Dark Horse has six gears by hand, the SC two clutches.

- The game shifts first, then the picture follows: the hand needs 0.2 s to the lever, the lever 0.17 s along a lane or 0.24 s into another one, the hand 0.3 s back. Where the gearbox shifts by itself at the redline, the hand goes there 0.28 s early, so lever and engine change together. It does not go early in a slide or with the wheel turned.
- The clutch foot goes down as the hand arrives, and with a clutch kick. The right foot goes from the gas to the brake.
- During the countdown the hand is on the lever, in first gear, with the clutch down.
- The other hand keeps the wheel for that long and takes no new hold. If it is just taking one, the first hand waits.
- The palm lies on the ball with the fingers over its front (`knob()` in `tools/driver/pose.py`). For a gear far away the shoulder comes forward and the chest turns by up to 7 degrees.
- The lever is part of the cabin's mesh. `looseLever()` finds its points by their distance from the line from foot to knob, turns them around a point below the console, and lets the boot follow less the lower it is. Only those points go to the graphics card again. It costs no draw.
- The driver behind the windows changes gear as well.

Gates: five and six gears as an H. Reverse is left of first in the six-speeds and the BMW, right and back in the other five-speeds. The GT40's ZF box has first back beside reverse. Own choices, not measured: 5 cm from neutral to a gear, 3.6 cm between lanes, reverse of the BEAMS coupe's J160, and four lanes for the cartoon car's eight gears.

**A new manual car needs a line in `LEVERS`** (read knob and foot off its cabin; the test says whether the lever is found, whole, and nothing else moves). One without the line keeps both hands on the wheel.

## Cost

| | Triangles | Draws | Download |
|---|---|---|---|
| From the seat | 16,700, plus 5,800 for shadows | 6 | 1.6 MB when the cockpit is first looked out of (phones 1 MB) |
| From outside | 8,500, no shadow (it would lie in the car's own; only the open F1 car's driver has one) | 8 | 0.65 MB after the first picture |
| In the garage | 34,000 | 10 | 1.4 MB when the page is first opened |

The start download grows by 12 KB, to 3.039 MB. The GT40 on Haruna in a race takes 535,000 of 540,000 triangles from its cockpit; the player's gloves throw no shadow for that reason. Not measured on a phone.

## After a change

    node --test app/test/driver.test.js app/test/driving-hands.test.js app/test/steering-wheel.test.js
    node tools/drive-next.mjs cockpit --car=ford_gt40_1968 --jobs=1
    node tools/drive-next.mjs menu --only=visit

To make the shapes again: the first lines of `tools/driver/make.py`. A new design for the suit is a function in `suit.py`, one for the helmet in `helmet_paint.py`, plus a line in `look.js` and a small drawing in `ui/wardrobe.js`.
