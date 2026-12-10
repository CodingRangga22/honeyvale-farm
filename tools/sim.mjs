// Loads the game's logic scripts into a Node vm (no browser) and plays a full year with the
// auto-farmer, printing coins and crop stages per day. Usage: node tools/sim.mjs [seed]
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const LOGIC = ['config', 'rng', 'crops', 'state', 'farmstead', 'farm-actions', 'calendar-events', 'market', 'sound', 'autofarmer'];

export function loadGame() {
  const context = vm.createContext({ window: { location: { search: '' } }, console, Math, setTimeout });
  for (const name of LOGIC) {
    vm.runInContext(readFileSync(join(root, 'game', 'src', name + '.js'), 'utf8'), context, { filename: name + '.js' });
  }
  return context;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const g = loadGame();
  const seed = Number(process.argv[2] || 7);
  vm.runInContext(`
    var S = newGame(${seed}); startDay(S); var rows = [];
    while (S.screen !== 'yearend') {
      var st = [0,0,0,0,0], dead = 0, bee = 0;
      for (var p of S.plots) { if (p.plant) { if (p.plant.dead) dead++; else st[growthStage(p.plant)]++; } if (p.bee) bee++; }
      rows.push('day ' + S.day + ' ' + S.todayEvent.type + ' coins ' + S.coins + ' stages ' + st.join(',') + ' dead ' + dead + ' bee ' + bee + ' jars ' + S.beeJars + ' hens ' + S.hens + ' cows ' + S.cows + ' hives ' + S.hives + ' rows ' + S.unlockedRows + ' can ' + S.canLevel);
      botMorning(S); botFinishDay(S); if (S.screen === 'summary') startDay(S);
    }
    rows.push('YEAR END coins ' + S.coins + ' earned ' + S.yearLog.earned + ' harvested ' + S.yearLog.harvested + ' pollinated ' + S.yearLog.pollinated + ' eggs ' + S.yearLog.eggs + ' milk ' + S.yearLog.milk + ' storms ' + S.yearLog.storms);
  `, g);
  console.log(g.rows.join('\n'));
}
