# Honeyvale Farm - bees double your harvest, Storm and Market Surge events, hives, hens, cows, 12 crops

![rank](https://make.fun/badge/best-farming-game-20261210-0800/CodingRangga22/honeyvale-farm/rank.svg)
![reward](https://make.fun/badge/best-farming-game-20261210-0800/CodingRangga22/honeyvale-farm/reward.svg)
![bounty](https://make.fun/badge/best-farming-game-20261210-0800.svg)

An entry for the make.fun bounty [Make the best farming game](https://make.fun/bounty/best-farming-game-20261210-0800).

A 3D farm at real scale in a valley under blue mountains. Walk freely around the cottage,
coop, red barn, windmill, pond and pasture. The twist is bees: release a bee jar on a growing crop
and it is pollinated, so its harvest is doubled (x2). Beehives make a new jar every morning,
and wild bee swarms pollinate 5 crops at once.

![cover](screenshots/1-start.jpg)

## What is in the game

- Real 3D drawn with a small WebGL2 engine written for this game (no library, no textures,
  every model built in code): a soft PCF sun shadow map, haze that turns the distance blue, a
  high 3/4 camera over the field while the land past the farm curves gently away (so the far
  hills stay in view), a warm rim light on the farmer, and a bloom, colour grade and vignette pass.
  If WebGL2 is missing, the game falls back to its own 2D canvas renderer.
- Real-world scale, 1 m = 64 units and one plot = 1 x 1 m: the farmer is 1.75 m tall, the
  cottage has 3 m walls, a 6 m ridge and a 2.1 m door, the barn an 8 m ridge, the windmill an
  11 m tower, cows stand 1.4 m at the shoulder, sweet corn grows 2 m tall.
- Thousands of grass blades in one GPU batch that sway in the wind (hard in a storm), plus
  clover, wildflowers, pebbles, fallen leaves, worn footpaths, reeds round the pond, lily pads,
  water that mirrors the sky, butterflies, birds, falling leaves, grazing cows, pecking hens,
  chimney smoke and a washing line in the wind.
- Bees fly in small swarms from Langstroth hives to flowering crops, leaving glowing pollen
  trails; opening a bee jar lets a swarm out; the last 3 plots the bees reached carry an x2 badge.
- 12 crops across 4 seasons of 7 days, each with its own grow time, price, yield and seasons.
  A crop out of season will not plant. Crops grow in 5 stages that differ in shape and colour.
- 5 tools: hoe, watering can, seed bag, harvest sickle and the bee jar.
- Seed inventory, harvest inventory, coins, energy (100 per day) and a clock from 6 AM to
  10 PM. The day ends when you sleep or at 10 PM.
- Shipping bin: drop the harvest in, it pays overnight. The Valley Market cart sells seeds,
  bee jars, beehives (up to 3), hens (up to 4, each eats 1 wheat and lays 1 egg a morning),
  cows (up to 2, milk once a day), a new field row (+7 plots) and the Copper Can (waters 3).
- Named events, forecast one day ahead: BEE SWARM (5 crops pollinated, +3 jars), STORM
  (noon wind uproots dry crops on 3 plots), HEAT WAVE (soil dries at 1 PM), MARKET SURGE
  (one crop sells x3) and BLOSSOM RAIN (waters the field).
- Light follows the clock: morning, full day, golden hour, dusk and night with the moon,
  stars, warm windows and glowing string lights. Storms bring low dark cloud, two layers of
  rain, splashes, pond ripples, puddles, crops and grass bent by the wind and a branching
  lightning bolt with a sky flash. The first snow falls on the last night of Fall.
- Full loop: title screen, play, a summary every night, a Season Complete recap on the last
  night of each season (star grade, coins at the start, earnings, spending and profit that add
  up to the coins you hold, harvests doubled by bees, best crop), a year-end summary after
  day 28, restart.

## Controls

| Keys | Action |
| --- | --- |
| W A S D or arrows | walk |
| 1 to 5 | pick hoe, water, seed, sickle, bees |
| SPACE | use the tool on the plot in front, or talk to the bin, cart, house or cow |
| Q / E | previous / next seed type |
| B | open or close the market (W/S pick, ENTER buy) |
| Z | sleep: end the day |
| P | pause (R restarts the year) |
| M | mute |
| C | camera: whole farm, mid shot following the farmer, close-up |
| H | show or hide the controls card |
| Mouse | click a plot to walk there and use the tool; click the bin, cart, house or a cow; click tools, seeds, MARKET, SLEEP |

## Run it

The game is static files under `game/` with no build step and no network request:
open `game/index.html` in desktop Chrome, or serve `game/` with any static server.

`node main.ts` (Node 22.18 or later) copies `game/` and `screenshots/` to `/output` and writes
the dossier with the vendored make.fun library; set `MAKEFUN_OUTPUT_DIR=out` to run it locally.

## Source layout

- `game/src/config.js` layout, palette, seasons, tools
- `game/src/crops.js` the 12 crops and growth stages
- `game/src/state.js` game state and new game
- `game/src/farm-actions.js` hoe, water, plant, harvest, bees, walking
- `game/src/farmstead.js` farm layout, shipping bin, market cart, house, cows
- `game/src/calendar-events.js` clock, day end, growth, seasons, events
- `game/src/market.js` buying and selling
- `game/src/sound.js` synthesized sound effects
- `game/src/gl-core.js` the WebGL2 engine: meshes, camera, lighting, shadow map, picking
- `game/src/gl-batch.js` static GPU batches with per-vertex colour and wind sway
- `game/src/scene3d-*.js`, `render3d.js` the 3D farm, nature, crops and farmer, plus labels
- `game/src/post2d.js` bloom, colour grade, pollen motes, snow and vignette
- `game/src/draw-*.js` HUD and screens, plus the 2D fallback world, all drawn with code
- `game/src/input.js` keyboard and mouse
- `game/src/autofarmer.js` scripted farmer for the title demo farm and screenshots
- `game/src/shots.js` `?shot=start|play|end|bees|market` scenes used for the screenshots
- `tools/` headless Chrome screenshot capture, play test and year simulation

## License

MIT, see [LICENSE](LICENSE).
