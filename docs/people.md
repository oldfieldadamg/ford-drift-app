# People around the tracks

Adam, Dec 29, 2026: "We need some revised npc models ... we need lifelike and detailed, send pictures. Look at other racing game npcs." Until 6.9 there were six simple figures made in Blender, all alike in build, without faces or fingers.

Now there are 44 scanned characters: 18 men, 13 women and three children among the fans, and ten people at work: marshals, medics, a fire marshal, a guard, crew. They sit and stand in the stands, clap, cheer, film, read their phones, drink, talk, wave flags, and hold umbrellas in the rain. Marshals stand behind the barriers at the corners and wave the yellow flag when a car spins, rolls or hits something hard.

## Where they come from

[Microsoft Rocketbox Avatar Library](https://github.com/microsoft/Microsoft-Rocketbox), © 2020 Microsoft, MIT licence (`tools/people/LICENSE-rocketbox`): characters made by a studio from photos of real people, with skeletons, and movements from motion capture. Free use in games, also commercial, with the notice kept. Our own: caps, ear defenders, sunglasses, phones, cameras, cups, radios, flags and umbrellas (`props.py`), the arms of whoever waves a flag or holds an umbrella (`moves.py`), other colours of clothes.

    git clone --filter=blob:none --no-checkout https://github.com/microsoft/microsoft-rocketbox
    python3 tools/people/make.py <the library> <a folder for the sampled movements>        # pip install bpy meshoptimizer; about 2 min
    python3 tools/people/make.py <the library> <the folder> moves                          # only movements and what hands hold, 5 s

Check out only the folders named in `cast.py` and `Assets/Animations`: the whole is 10 GB.

| File in `tools/people/` | |
|---|---|
| `cast.py` | Who is in it, which clothes may be dyed, who may wear a cap |
| `read.py`, `sample.py` | Reads a character and a movement with Blender |
| `picture.py`, `dye.py` | One picture of 1024 x 512 a person; which part of it takes another colour |
| `shape.py` | Four levels of detail: 4,600, about 1,800, about 960 and 168 triangles |
| `moves.py` | 37 movements. Calm ones last 5 pictures a second, excited ones 12 |
| `props.py` | What they hold and wear, 24 flags |

## In the game

| File | |
|---|---|
| `app/src/world/build/people.js` | Who stands where and what they do: `person(x, z, floor, yaw, seated, job)`. Own random numbers, so the scenery stays where it was |
| `app/src/world/build/posts.js` | Marshals, photographers, medics and crew of the real circuits |
| `tools/scenery/circuit.py`, `person()` | Places on stands, in food trucks, beside tents: only the place, the game puts someone there |
| `app/src/people/door.js`, `files.js`, `read.js` | Fetches them with the track, after the first picture. Nothing of it is in the start download |
| `detail.js` | Who is drawn in how much detail, without a screen |
| `crowd.js`, `shader.js` | All near people in one draw; bones, faces, clothes and flags move on the graphics card |
| `cards.js` | Everybody further away: flat pictures of the same people, made when the track opens. One more draw, two triangles a person |

- A track uses at most 16 different fans (9 on a phone), each about 100 KB. In a crowd everybody is dressed like one of 48 (24 on a phone), of whom the pictures are made. Whoever one recognizes again comes less often (`STRIKING`).
- Near are at most 5 people in the finest level, 24 in the second and 50 in the third, half of that on a phone, and whoever is ahead of the camera comes first. The rest of a stand are pictures.
- On mountain roads there are no pictures, because the draw is not to be had there (Irohazaka downhill is close to its limit of 230).
- Faces: eyes look at the car, they blink, talk, smile and shout (`FACE` in `shape.py`, `what` in `shader.js`).
- Rain: about three of ten grown-ups have an umbrella (`brolly`); in dry weather the same people do something else. Who holds one stays calm when a car passes, or it would swing about. Sunglasses come off in rain and at night (`held` 7).
- Clothes: two out of three wear black, grey, navy or white, as seen by eye on photos of real stands (`TOPS`); at Zandvoort most are in orange.
- Nobody stands beside someone who looks the same (`company()` in `people.js`, also after the crowd has been dressed like the few of the pictures in `detail.js`).
- A new movement: a line in `moves.py`, what it holds in `HOLDS`, and a place in `DOES` in `crowd.js`.

After a change: `node --test app/test/people.test.js app/test/shader-numbers.test.js app/test/world.test.js app/test/venues.test.js`, `node tools/drive-next.mjs suzuka depot haruna`, then look at a stand from close by, by day and in rain.

## Beside other racing games

| Game | What its people are like |
|---|---|
| Gran Turismo 7 | Full figures with bones on every track. The newer ones are scans with good clothes; the older ones have angular shoulders and painted hair, and were laughed at when the game came out ([Creative Bloq](https://creativebloq.com/news/gran-turismo-people), [TheGamer](https://www.thegamer.com/gran-turismo-7-terrifying-people/), [netzwelt](https://www.netzwelt.de/news/200390-gran-turismo-7-rennspiel-extraklasse-zweitklassigen-zuschauern.html)) |
| Forza Motorsport (2023) | "tens of thousands of fully animated 3D spectators" ([Xbox Wire](https://news.xbox.com/en-us/2023/01/25/forza-motorsport-delivers-a-generational-leap-in-fidelity-immersion-and-realism/)). Forza 5 still had flat photos ([Gameranx](https://gameranx.com/updates/id/18905/article/forza-motorsport-5-spectators-are-2d-stock-photograph-cutouts/)) |
| F1 24 | Simple crowds; its makers said they want to improve them ([VideoGamer](https://www.videogamer.com/?p=1120840)) |
| GRID Legends on the iPad | About 40 people at a fence: shaped bodies, faces without detail, marshals in orange among the fans, photographers, umbrellas in the rain (App Store pictures) |

What we took from that: the crowd reacts, people at work stand among the fans, umbrellas in the rain, nobody twice beside each other. What we do as GT7 and Forza do: real shapes near, pictures far away.

Photos of real tracks used for posts, clothes and how full a stand is: Race Marshal Yellow Flag Donington Park 2026 (BWard 1997, CC BY 4.0), Marshals, Snetterton Racing Circuit (Christine Matthews, CC BY-SA 2.0), Großer Preis der Niederlande 2024 (Steffen Prößdorf, CC BY-SA 4.0), Spectators at Mantorp Park (Ben Herowono, CC BY 4.0), all on Wikimedia Commons.

## Still behind

- Hair is painted on or made of a few flat pieces, as in the source; clothes do not move by themselves.
- The driver, with race suit, helmet and gloves, is made in another thread (`tools/driver/`).
- Pictures far away are lit as a whole, not by the side the sun comes from.
