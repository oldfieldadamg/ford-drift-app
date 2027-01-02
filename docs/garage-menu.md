# The garage: everything about the car in one place

Adam, Jan 1, 2027: "do we really need to separate all the suspension/tire tuning? isn't camber really a suspension setting", "I also seem to get lost switching between garage, shop, setup", "should we put setup as tuning under garage? and have the menu slide up smoothly in portrait". Picked from three proposals: "Everything under GARAGE".

Up to 7.2 there were 17 pages about one car: GARAGE 4, SHOP 6, SETUP 7. Now there are six: Cars, Paint, Wheels, Parts, Tuning, Driver.

| | How it works | Where |
|---|---|---|
| Parts | One list under headings. What a part does stands beside the car before it is fitted. FIT becomes ADJUST, which opens the row that the part is about. Trail and Camp are folded, they are long and only trucks have them | `ui/shop.js` |
| Tuning | One list, a row for each setting with its value; a row opens its sliders, one row at a time. Pressure, ride height, springs, shocks, roll bars, camber, caster and Ackermann are all Suspension | `ui/tuning.js`, `ROWS` in `ui/tuning-door.js` |
| A part is missing | The row says "Needs: Coilovers" and FIT puts them on right there; UNDO is on the screen for six seconds | `locked()` in `ui/tuning.js`, `ui/say.js`, `putBack()` in `physics/garage.js` |
| Simple or All | Five settings or every one; kept in `save.opts.easyTune` | `five()` |
| Tune | The button with the name of the tune opens drive modes, own tunes, angle kit, Free build, units and sharing | `tunes()` |
| During a run | The same list, without tabs. VIEW is the cockpit camera | `ui/live.js` |
| Upright phone | The menu slides up. It is as high as what is in it, at most 40% of the screen (36% on a short one); the bar on its edge pulls it to 68% | `ui/sheet.js` |
| Movement | Pages move sideways in the order of their names, rows open downwards. With reduced motion pages fade, the menu still slides up a short way | `ui/glide.js` |

Old ways in still work: `menu.show('shop')`, `show('tuning')`, `menu.shop(id)`, `menu.setup(row)`.

Taps from DRIVE on an upright phone, 7.2 against now: coilovers and then ride height 6 against 3, front camber 5 against 3, tire pressure 2 against 3, paint 2 and 2.

Other games: Forza Horizon 5 has one garage menu with "Upgrades & Tuning"; Gran Turismo 7 keeps shop and settings apart, but parts cost money there.

After a change: `node --test app/test/menu.test.js app/test/shopping.test.js app/test/garage.test.js app/test/parts.test.js`, `node tools/drive-next.mjs menu`.
