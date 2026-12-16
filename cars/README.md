# Online cars

Every car in this folder is added to the garage of anyone who plays the game on its website
(https://oldfieldadamg.github.io/ford-drift-app/). They show up under **Online cars** in the Car Workshop's Car packs list.

## Add a car

1. In the game, open the **Car Workshop**, pick your car and press **EXPORT** (or use **MAKE A PACK** for several cars at once).
2. On GitHub, open this `cars` folder, choose **Add file → Upload files**, and drop in the `.drcar.json` file (or the pack `.zip`).
3. Commit. GitHub Pages republishes the site in a minute or two, and players get the car the next time they open the game.

## Update or remove a car

- **Update:** upload a new file with the same name. Players get the new version on their next visit.
- **Remove:** delete the file. Players' downloaded copies are removed on their next visit. Cars they imported themselves are never touched.

## Good to know

- Only `.drcar.json` car files and pack `.zip` files are read. Anything else in this folder (like this README) is ignored.
- Players download each file once and keep it, so check how big your files are: each one is downloaded by every new player.
- `index.json` is only needed if the game is hosted somewhere other than GitHub Pages. On GitHub Pages the game reads this folder directly through the GitHub API, so you don't have to edit it.
- If a player already has their own copy of a car (same car ID), theirs is kept.
