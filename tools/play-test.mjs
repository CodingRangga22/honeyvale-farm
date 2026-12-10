// Automated play test in headless Chrome: plays with the keyboard, then with the mouse only,
// checks that tools change the field, the market buys and sells, a day always ends, the year
// ends in a summary, restart works, and no console error appears. Exits 1 on any failure.
// Usage: node tools/play-test.mjs
import { join, resolve } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { launchChrome, openPage, evaluate, pressKey, click } from './cdp.mjs';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const url = pathToFileURL(join(root, 'game', 'index.html')).href;
const failures = [];
const errors = [];
const check = (ok, what) => { console.log((ok ? 'PASS ' : 'FAIL ') + what); if (!ok) failures.push(what); };
const S = (cdp, expr) => evaluate(cdp, `(function(S){ return ${expr}; })(window.ashfall.S)`);
const tile = (c, r) => [360 + c * 80 + 40, 232 + r * 80 + 40];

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
  await pressKey(cdp, '1');
  await pressKey(cdp, ' ');
  await cdp.sleep(300);
  const c0 = await S(cdp, 'S.player.col'), r0 = await S(cdp, 'S.player.row');
  check(await S(cdp, `plotAt(S, ${c0}, ${r0}).tilled`), 'hoe (1 + SPACE) tills the plot');
  await pressKey(cdp, '3');
  await pressKey(cdp, ' ');
  check(await S(cdp, `!!plotAt(S, ${c0}, ${r0}).plant`), 'seed bag (3 + SPACE) plants a seed');
  await pressKey(cdp, '2');
  await pressKey(cdp, ' ');
  check(await S(cdp, `plotAt(S, ${c0}, ${r0}).watered`), 'watering can (2 + SPACE) waters it');
  await pressKey(cdp, 'd');
  await cdp.sleep(300);
  check(await S(cdp, `S.player.col === ${Math.min(6, c0 + 1)}`), 'D moves the farmer right');
  await pressKey(cdp, 'e');
  check(await S(cdp, 'S.tool === 2'), 'E cycles seed type and picks the seed bag');
  await pressKey(cdp, 'p');
  check(await S(cdp, 'S.paused === true'), 'P pauses');
  await pressKey(cdp, 'p');
  check(await S(cdp, 'S.paused === false'), 'P resumes');
  await pressKey(cdp, 'm');
  check(await S(cdp, 'S.muted === true'), 'M mutes');
  await pressKey(cdp, 'm');
  await pressKey(cdp, 'b');
  check(await S(cdp, "S.screen === 'market'"), 'B opens the market');
  const coinsBefore = await S(cdp, 'S.coins');
  await pressKey(cdp, 's');
  await pressKey(cdp, 'Enter');
  check(await S(cdp, `S.coins < ${coinsBefore}`), 'market Enter buys the picked seed');
  await pressKey(cdp, 'b');
  check(await S(cdp, "S.screen === 'play'"), 'B closes the market');
  await pressKey(cdp, 'z');
  check(await S(cdp, "S.screen === 'summary' && S.summary.day === 1"), 'Z sleeps and shows the day summary');
  await pressKey(cdp, 'Enter');
  check(await S(cdp, "S.screen === 'play' && S.day === 2"), 'Enter starts day 2');
  check(await S(cdp, `plotAt(S, ${c0}, ${r0}).plant.growth === 1`), 'a watered crop grew overnight');

  // The day ends on its own at 10 PM.
  await evaluate(cdp, 'window.ashfall.S.clock = 21 * 60 + 58');
  await cdp.sleep(800);
  check(await S(cdp, "S.screen === 'summary' && S.summary.reason === 'late'"), 'the clock ends the day at 10 PM');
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
  await click(cdp, 396 + 0 * 100 + 44, 724);
  check(await S(cdp, 'S.tool === 0'), 'click on tool bar slot 1 picks the hoe');
  const [tx, ty] = tile(1, 1);
  await click(cdp, tx, ty);
  await cdp.sleep(600);
  check(await S(cdp, 'plotAt(S, 1, 1).tilled'), 'click on a plot walks there and hoes it');
  await click(cdp, 396 + 2 * 100 + 44, 724);
  await click(cdp, tx, ty);
  await cdp.sleep(400);
  check(await S(cdp, '!!plotAt(S, 1, 1).plant'), 'click with seed bag plants');
  await click(cdp, 396 + 1 * 100 + 44, 724);
  await click(cdp, tx, ty);
  await cdp.sleep(400);
  check(await S(cdp, 'plotAt(S, 1, 1).watered'), 'click with watering can waters');
  await click(cdp, 1068, 294);
  check(await S(cdp, "S.screen === 'market'"), 'click MARKET opens the market');
  await click(cdp, 640, 192 + 40 * 1 + 18);
  check(await S(cdp, 'S.shopIndex === 1'), 'click on a market row picks and buys it');
  await click(cdp, 880, 118);
  check(await S(cdp, "S.screen === 'play'"), 'click CLOSE closes the market');
  await click(cdp, 1204, 294);
  check(await S(cdp, "S.screen === 'summary'"), 'click SLEEP ends the day');
  await click(cdp, 640, 642);
  check(await S(cdp, "S.screen === 'play' && S.day === 2"), 'click NEXT DAY starts day 2');
  // Harvest a ripe crop with the sickle by mouse.
  await evaluate(cdp, "(function(S){ var p = plotAt(S, 1, 1); p.plant.growth = 99; })(window.ashfall.S)");
  await click(cdp, 396 + 3 * 100 + 44, 724);
  await click(cdp, tx, ty);
  await cdp.sleep(400);
  check(await S(cdp, '!plotAt(S, 1, 1).plant && Object.keys(S.harvest).length > 0'), 'sickle click harvests into the harvest inventory');
  await pressKey(cdp, 'b');
  await pressKey(cdp, 'x');
  check(await S(cdp, 'Object.keys(S.harvest).length === 0'), 'X in the market sells the harvest');
  await pressKey(cdp, 'b');
  // Ash on tilled soil.
  await click(cdp, 396 + 4 * 100 + 44, 724);
  await click(cdp, tx, ty);
  await cdp.sleep(400);
  check(await S(cdp, 'plotAt(S, 1, 1).ash'), 'ash scoop click spreads ash (x2 yield soil)');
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
