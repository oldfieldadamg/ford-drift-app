# Driving with friends (a test, `app/src/friends/`)

Up to four players, each in their own browser, as a tandem train at MotorLand SP in Practice without zones (`want.friends`, `c.plain`). Not in a release: it is tried on `/test-friends/` (the two-people icon on the start screen, `#friends` opens the page, `#room=CODE` a room). Adam's picks (Jan 1, 2027): four players, contact yes, soft body damage no. It has to answer two questions: does the delay feel all right close together, and does the frame rate hold.

## How it works

1. **Meeting** (`meet.js`, rules for `rooms/` in `firebase/firestore.rules`, live since Jan 1, 2027). The host's browser writes `rooms/{code}`; a guest leaves a note with its WebRTC offer in `joins`, the host answers in `answers`, both delete the notes. Nothing of the drive goes there. A room can be joined for 12 hours, but only while the host's page is open.
2. **Connection** (`link.js`). WebRTC data channels straight between the browsers: `fast` (no order, nothing sent again) for the cars, `sure` for the rest. Cloudflare's and Google's public STUN servers tell each browser its own internet address; they see no more than that. There is no relay server (TURN), because that needs an account: two devices on strict mobile networks may not find a way, and the page then suggests the same Wi-Fi or a hotspot.
3. **Room** (`room.js`, no screen, no game). The host gives out numbers, the time (`clock.js`), the rules (contact) and the line-up. Guests also connect to each other; where that fails, the host passes their messages on. A guest whose connection ends tries three times to come back.
4. **Cars** (`cars.js`, `packet.js`, `ahead.js`). Every device drives only its own car, on the full physics, and sends 44 bytes 30 times a second: place, speed, acceleration, steering, lean, smoke. Friends are drawn where their car is *now*, not where it was: the last message carried forward by its speed and acceleration in the turning car's own direction (`wayAhead()`); what was wrong fades out (`AHEAD.glides`).
5. **Contact** (`touch.js`). Both devices work out the same hit with the game's own collision, each for its own car. The sums of the pushes are in the messages, and both move towards the mean of the two, so neither side ends up with a hit that the other never had. It only works once the cars have been apart after a line-up, and not with a friend whose last message is older than 0.25 s. Hits leave no damage.
6. **Alone** (`alone.js`). One to three made-up friends, driven by the tandem bot, whose messages take the same way through `packet.js` with 20 ms of delay. ADDED DELAY in the pause menu puts 50, 100 or 150 ms on top, with real friends too.

The pause menu shows delay, how far off the friends were drawn and the frame rate; SEND RESULT sends the same as a bug report (`facts.friends`, without names; `node tools/bug-report.mjs <code>`). One friend, the one next to you in the train, is drawn in full detail, the others with the small models (`fullOf()` in `rivals.js`).

Music is off in a run with friends (`friends()` in `createSounds()`), as in Assetto Corsa, so that one hears the other cars, and a call goes on. B or RADIO in the pause menu turns it on there (`opts.friendsMusic`), which leaves the other runs alone. Without music an iPhone with its silent switch on mutes the engine too (`session()` in `sounds.js`).

## Results without a phone

Simulated drives at MotorLand, 30 messages a second, up to 20 ms uneven, 3% lost:

| One way | Off in the middle, half of the time below | 95% below | Turned, 95% below |
|---|---|---|---|
| 50 ms | 2 cm | 6 cm | 2 degrees |
| 100 ms | 4 cm | 11 cm | 3 degrees |
| 150 ms | 7 cm | 18 cm | 5 degrees |

With contact both sides felt the same hits within 0.6 s and nearly equally strong, from 20 to 150 ms. A friend's car costs about 0.2 ms of computing for each step. Not measured: a real phone, a mobile network, the frame rate with two to four cars on an iPhone.

## Own choices and what is missing

- 30 messages a second, all numbers in `AHEAD`, 13 m between the cars at the start, a wait of 4 s before GO.
- When the host leaves, the room closes. Nobody takes over.
- No points, no doors or zones, no traffic, one track. A phone that goes to the background stops, and its car stands still for the others.
- A guest is believed: whoever changes the game can send any car. Fine among friends, not for boards.

## After a change

    node --test app/test/friends.test.js app/test/friends-room.test.js
    node tools/drive-friends.mjs alone --next=test-friends    # and room --players=2 to 4, fits; give it one part at a time
    node tools/room-rules-test.mjs                            # the rules, in the Firebase emulator
