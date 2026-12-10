# Ashfall Acres - volcanic ash farming, 12 crops, ash yield x2

![rank](https://make.fun/badge/best-farming-game-20261210-0800/OWNER/REPO/rank.svg)
![reward](https://make.fun/badge/best-farming-game-20261210-0800/OWNER/REPO/reward.svg)
![bounty](https://make.fun/badge/best-farming-game-20261210-0800.svg)

An entry for the make.fun bounty [Make the best farming game](https://make.fun/bounty/best-farming-game-20261210-0800).

You farm a mesa at the foot of a smoking volcano. Eruptions rain ash on your field: ash soil
doubles every harvest (x2 yield), but lava bombs land at noon and scorch any crop left dry.
Water first, then reap the ash.

![cover](screenshots/1-start.jpg)

## What is in the game

- 12 crops across 4 seasons (Bloom, Blaze, Ember, Frost), each with its own grow time, price,
  yield and seasons. A crop out of season will not plant, and withers when its season ends.
- 5 tools: hoe, watering can, seed bag, harvest sickle and the ash scoop.
- Crops grow in 5 stages that differ in shape and colour: seed mound, sprout, leafy, budding, ripe.
- Seed inventory, harvest inventory, coins, energy (100 per day) and a clock from 6 AM to 10 PM.
- The Cinder Market: buy seeds and ash sacks, sell the harvest, buy Cinder Hens (they eat
  1 Ash Wheat each morning and lay 1 egg), a new field row (+7 plots) and the Copper Can
  (waters 3 plots at once).
- Named events, forecast one day ahead: ERUPTION (ash x2 soil, noon lava), HEAT WAVE (soil
  dries at 1 PM), MARKET SURGE (one crop sells x3) and BLOSSOM RAIN (waters the field).
- Full loop: title screen, play, day-end summary every night, year-end summary after day 28,
  restart.

## Controls

| Keys | Action |
| --- | --- |
| W A S D or arrows | move the farmer one plot |
| 1 to 5 | pick hoe, water, seed, sickle, ash |
| SPACE | use the tool on the plot under the farmer |
| Q / E | previous / next seed type |
| B | open or close the market (W/S pick, ENTER buy, X sell all) |
| Z | sleep: end the day |
| P | pause (R restarts the year) |
| M | mute |
| Mouse | click a plot to walk there and use the tool; click tools, seeds, MARKET, SLEEP |

## Run it

The game is static files under `game/` with no build step and no network request:
open `game/index.html` in desktop Chrome, or serve `game/` with any static server.

`node main.ts` (Node 22.18 or later) copies `game/` and `screenshots/` to `/output` and writes
the dossier with the vendored make.fun library; set `MAKEFUN_OUTPUT_DIR=out` to run it locally.

## Source layout

- `game/src/config.js` layout, palette, seasons, tools
- `game/src/crops.js` the 12 crops and growth stages
- `game/src/state.js` game state and new game
- `game/src/farm-actions.js` hoe, water, plant, harvest, ash, walking
- `game/src/calendar-events.js` clock, day end, growth, seasons, events
- `game/src/market.js` buying and selling
- `game/src/sound.js` synthesized sound effects
- `game/src/draw-*.js` world, crops, farmer, HUD and screens, all drawn with canvas code
- `game/src/input.js` keyboard and mouse
- `game/src/autofarmer.js` scripted farmer for the title demo farm and screenshots
- `game/src/shots.js` `?shot=start|play|end|market` scenes used for the screenshots
- `tools/` headless Chrome screenshot capture, play test and year simulation

## License

MIT, see [LICENSE](LICENSE).
