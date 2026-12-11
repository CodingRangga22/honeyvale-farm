// Automated play test in headless Chrome: plays with the keyboard, then with the mouse only.
// It checks that the farmer walks, tools change the field, the shipping bin pays at night, the
// market buys, cows give milk, bees pollinate, a day always ends, the year ends in a summary,
// restart works, and no console error appears. Exits 1 on any failure.
// Usage: node tools/play-test.mjs
import { join, resolve } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { launchChrome, openPage, evaluate, pressKey, holdKey, click } from './cdp.mjs';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const url = pathToFileURL(join(root, 'game', 'index.html')).href;
const failures = [];
const errors = [];
const check = (ok, what) => { console.log((ok ? 'PASS ' : 'FAIL ') + what); if (!ok) failures.push(what); };
const S = (cdp, expr) => evaluate(cdp, `(function(S){ return ${expr}; })(window.honeyvale.S)`);
// Waits until a game condition holds (software WebGL in headless Chrome renders slowly).
const until = async (cdp, expr, ms = 20000) => { for (let t = 0; t < ms; t += 100) { if (await S(cdp, expr)) return true; await cdp.sleep(100); } return false; };
const run = (cdp, body) => evaluate(cdp, `(function(S){ ${body} })(window.honeyvale.S)`);
// Screen points come from the game's own camera, so the test clicks what a player sees.
const P = async (cdp, expr) => { const p = await evaluate(cdp, `(function(){ const q = ${expr}; return [Math.round(q.x), Math.round(q.y)]; })()`); return p; };
const groundPt = (cdp, x, y, z) => P(cdp, `GL3D.ok ? project3D(${x}, ${y}, ${z}) : { x: ${x}, y: ${z} }`);
const tilePt = (cdp, c, r) => groundPt(cdp, `tileCenter(${c},${r}).x`, 2, `tileCenter(${c},${r}).y`);
const slot = (cdp, i) => P(cdp, `(function(b){ return { x: b.x + b.w / 2, y: b.y + b.h / 2 }; })(toolbarSlot(${i}))`);
const centre = (cdp, key) => P(cdp, `(function(b){ return { x: b.x + b.w / 2, y: b.y + b.h / 2 }; })(LAYOUT.${key})`);

const cdp = await launchChrome(9335);
cdp.on((m) => {
  if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map((a) => a.value ?? a.description).join(' '));
});
try {
  await openPage(cdp, url);
  check(await S(cdp, "S.screen === 'title'"), 'title screen shows first');

  // Keyboard run.
  await pressKey(cdp, 'Enter');
  check(await S(cdp, "S.screen === 'play' && S.day === 1"), 'Enter starts day 1');
  await cdp.sleep(400);
  const y0 = await S(cdp, 'S.player.y');
  await holdKey(cdp, 's', 1500);
  check(await S(cdp, `S.player.y > ${y0 + 20}`), 'holding S walks the farmer down');
  const x0 = await S(cdp, 'S.player.x');
  await holdKey(cdp, 'ArrowRight', 1500);
  check(await S(cdp, `S.player.x > ${x0 + 20} && S.player.dir === 'right'`), 'holding the right arrow walks right and faces right');
  await run(cdp, 'placePlayer(S, 2, 1);');
  await pressKey(cdp, '1');
  await pressKey(cdp, ' ');
  check(await S(cdp, 'plotAt(S, 2, 1).tilled'), 'hoe (1 + SPACE) tills the plot in front');
  await pressKey(cdp, '3');
  await pressKey(cdp, ' ');
  check(await S(cdp, '!!plotAt(S, 2, 1).plant'), 'seed bag (3 + SPACE) plants a seed');
  await pressKey(cdp, '2');
  await pressKey(cdp, ' ');
  check(await S(cdp, 'plotAt(S, 2, 1).watered'), 'watering can (2 + SPACE) waters it');
  const jars = await S(cdp, 'S.beeJars');
  await pressKey(cdp, '5');
  await pressKey(cdp, ' ');
  check(await S(cdp, `plotAt(S, 2, 1).bee && S.beeJars === ${jars - 1}`), 'bee jar (5 + SPACE) pollinates the crop');
  await pressKey(cdp, 'e');
  check(await S(cdp, 'S.tool === 2'), 'E cycles seed type and picks the seed bag');
  await pressKey(cdp, 'p');
  check(await S(cdp, 'S.paused === true'), 'P pauses');
  await pressKey(cdp, 'p');
  check(await S(cdp, 'S.paused === false'), 'P resumes');
  await pressKey(cdp, 'm');
  check(await S(cdp, 'S.muted === true'), 'M mutes');
  check(await S(cdp, 'S.showHelp === true'), 'the controls card is open on day 1');
  await pressKey(cdp, 'h');
  check(await S(cdp, 'S.showHelp === false'), 'H folds the controls card into the help chip');
  await pressKey(cdp, 'c');
  check(await S(cdp, 'S.camZoom === 1'), 'C switches to the mid camera');
  await pressKey(cdp, 'c');
  check(await S(cdp, 'S.camZoom === 2'), 'C again switches to the close camera');
  await pressKey(cdp, 'c');
  check(await S(cdp, 'S.camZoom === 0'), 'C switches back to the farm camera');
  await pressKey(cdp, 'm');
  await pressKey(cdp, 'b');
  check(await S(cdp, "S.screen === 'market'"), 'B opens the market');
  const coinsBefore = await S(cdp, 'S.coins');
  await pressKey(cdp, 's');
  await pressKey(cdp, 'Enter');
  check(await S(cdp, `S.coins < ${coinsBefore}`), 'market Enter buys the picked seed');
  await pressKey(cdp, 'b');
  check(await S(cdp, "S.screen === 'play'"), 'B closes the market');
  // Ship at the bin with SPACE; the coins arrive at night.
  await run(cdp, "S.harvest = { radish: 2 }; var it = interactables(S).find(function (i) { return i.kind === 'bin'; }); S.player.x = it.x; S.player.y = it.y;");
  await pressKey(cdp, ' ');
  check(await S(cdp, 'S.shipBin.radish === 2 && !S.harvest.radish'), 'SPACE at the shipping bin ships the harvest');
  await pressKey(cdp, 'z');
  check(await S(cdp, "S.screen === 'summary' && S.summary.day === 1 && S.summary.shipped === 30"), 'Z sleeps and the bin pays 30 coins in the day summary');
  await pressKey(cdp, 'Enter');
  check(await S(cdp, "S.screen === 'play' && S.day === 2"), 'Enter starts day 2');
  check(await S(cdp, 'plotAt(S, 2, 1).plant.growth === 1'), 'a watered crop grew overnight');

  // The day ends on its own at 10 PM.
  await evaluate(cdp, 'window.honeyvale.S.clock = 21 * 60 + 58');
  
  check(await until(cdp, "S.screen === 'summary' && S.summary.reason === 'late'"), 'the clock ends the day at 10 PM');
  await pressKey(cdp, 'Enter');

  // Play to the end of the year with the keyboard (Z then Enter each day).
  for (let i = 0; i < 80; i++) {
    const scr = await S(cdp, 'S.screen');
    if (scr === 'yearend') break;
    await pressKey(cdp, scr === 'play' ? 'z' : 'Enter');
  }
  check(await S(cdp, "S.screen === 'yearend'"), 'day 28 ends in the year summary');
  await pressKey(cdp, 'Enter');
  check(await S(cdp, "S.screen === 'title'"), 'Enter on the year summary restarts to the title');

  // Mouse-only run.
  await click(cdp, 640, 400);
  check(await S(cdp, "S.screen === 'play' && S.day === 1"), 'click starts a new year');
  await click(cdp, ...await slot(cdp, 0));
  check(await S(cdp, 'S.tool === 0'), 'click on tool bar slot 1 picks the hoe');
  const [tx, ty] = await tilePt(cdp, 1, 1);
  await click(cdp, tx, ty);
  
  check(await until(cdp, 'plotAt(S, 1, 1).tilled'), 'click on a plot walks there and hoes it');
  await click(cdp, ...await slot(cdp, 2));
  await click(cdp, tx, ty);
  
  check(await until(cdp, '!!plotAt(S, 1, 1).plant'), 'click with seed bag plants');
  await click(cdp, ...await slot(cdp, 1));
  await click(cdp, tx, ty);
  
  check(await until(cdp, 'plotAt(S, 1, 1).watered'), 'click with watering can waters');
  await click(cdp, ...await centre(cdp, 'marketButton'));
  check(await S(cdp, "S.screen === 'market'"), 'click MARKET opens the market');
  await click(cdp, 640, 184 + 40 * 1 + 18);
  check(await S(cdp, 'S.shopIndex === 1'), 'click on a market row picks and buys it');
  await click(cdp, 880, 110);
  check(await S(cdp, "S.screen === 'play'"), 'click CLOSE closes the market');
  await click(cdp, ...await centre(cdp, 'sleepButton'));
  check(await S(cdp, "S.screen === 'summary'"), 'click SLEEP ends the day');
  await click(cdp, 640, 642);
  check(await S(cdp, "S.screen === 'play' && S.day === 2"), 'click NEXT DAY starts day 2');
  // Harvest a ripe crop with the sickle by mouse, then click the bin to ship it.
  await run(cdp, 'plotAt(S, 1, 1).plant.growth = 99;');
  await click(cdp, ...await slot(cdp, 3));
  await click(cdp, tx, ty);
  
  check(await until(cdp, '!plotAt(S, 1, 1).plant && Object.keys(S.harvest).length > 0'), 'sickle click harvests into the harvest inventory');
  await click(cdp, ...await groundPt(cdp, 'SHIP_BIN.x + SHIP_BIN.w / 2', 24, 'SHIP_BIN.y + SHIP_BIN.h / 2'));
  
  check(await until(cdp, 'Object.keys(S.harvest).length === 0 && Object.keys(S.shipBin).length > 0'), 'click on the shipping bin walks there and ships');
  // Plant again and send bees by mouse.
  await click(cdp, ...await slot(cdp, 2));
  await click(cdp, tx, ty);
  await until(cdp, '!!plotAt(S, 1, 1).plant');
  await click(cdp, ...await slot(cdp, 4));
  await click(cdp, tx, ty);
  
  check(await until(cdp, 'plotAt(S, 1, 1).bee'), 'bee jar click pollinates the crop (x2 harvest)');
  // A cow in the pasture gives milk when clicked.
  await run(cdp, 'S.cows = 1; S.cowMilked = [false];');
  await click(cdp, ...await groundPt(cdp, 'cowSpot(0, window.honeyvale.S.time).x + COW_DX', 70, 'cowSpot(0, window.honeyvale.S.time).y'));
  
  check(await until(cdp, 'S.harvest.milk === 1 && S.cowMilked[0] === true'), 'click on a cow walks there and milks it');
  // Clicking the farmhouse walks home and sleeps.
  await click(cdp, ...await groundPt(cdp, 'HOUSE.x + HOUSE.w / 2', 70, 'HOUSE.y + HOUSE.h / 2'));
  
  check(await until(cdp, "S.screen === 'summary' && S.summary.shipped > 0"), 'click on the house walks home, sleeps and the bin pays');
  await click(cdp, 640, 642);
  // Pause and restart from the pause menu.
  await pressKey(cdp, 'p');
  await pressKey(cdp, 'r');
  check(await S(cdp, "S.screen === 'title'"), 'R in the pause menu restarts the year');
} finally {
  cdp.close();
}
check(errors.length === 0, 'zero console errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
console.log(failures.length === 0 ? 'ALL PASSED' : failures.length + ' FAILED');
process.exitCode = failures.length ? 1 : 0;
