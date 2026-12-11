// The auto-farmer: plays whole days through the same tool, market and calendar functions a player
// uses. It grows the demo farm behind the title screen and stages the ?shot= screenshots, so every
// staged number is one the game itself reached.

function botUse(S, toolId, col, row) {
  S.tool = TOOLS.findIndex(function (t) { return t.id === toolId; });
  placePlayer(S, col, row);
  return useTool(S, col, row);
}

function botPlots(S, limit) {
  const out = [];
  // Front rows first, so the rows nearest the camera fill up first.
  for (let r = S.unlockedRows - 1; r >= 0; r--) for (let c = 0; c < FIELD_COLS; c++) out.push([c, r]);
  return out.slice(0, limit);
}

function botCropFor(S, index) {
  const list = cropsForSeason(seasonIndexOf(S.day));
  return list[(index * 7 + S.day) % list.length].id;
}

// Buys a few packets of each seed in season, so the seed bag has stock for tomorrow.
function botStockSeeds(S, each) {
  for (const row of marketRows(S)) {
    if (row.kind !== 'seed') continue;
    while ((S.seeds[row.id] || 0) < each && S.coins >= row.price + 20 + S.day * 4) buyRow(S, row);
  }
}

function botBuy(S, kind) {
  return buyRow(S, marketRows(S).find(function (r) { return r.kind === kind; }));
}

// One morning of chores: milk, cut, ship, shop, plant, water, send bees, then till new land.
// Options: harvestLimit (leave other ripe crops standing), noSell, stock (seed packets to keep).
function botMorning(S, opts) {
  const o = opts || {};
  const plots = botPlots(S, Math.min(S.unlockedRows * FIELD_COLS, 8 + (S.day - 1) * 4));
  for (let i = 0; i < S.cows; i++) milkCow(S, i);
  let cut = 0;
  for (const pc of plots) {
    const p = plotAt(S, pc[0], pc[1]);
    if (!p.plant) continue;
    if (p.plant.dead) botUse(S, 'sickle', pc[0], pc[1]);
    else if (growthStage(p.plant) === 4 && (o.harvestLimit === undefined || cut < o.harvestLimit)) { botUse(S, 'sickle', pc[0], pc[1]); cut++; }
  }
  if (!o.noSell && harvestValue(S) > 0) shipAll(S);
  // More land first: the fifth field row opens as soon as the farm can afford it.
  if (S.unlockedRows < FIELD_ROWS && S.coins >= EXPAND_COST + 30 && S.day > 6) botBuy(S, 'field');
  if (S.cows < 1 && S.coins >= COW_COST + 30 && S.day > 5) botBuy(S, 'cow');
  if (S.hens < 2 && S.coins >= HEN_COST + 140) botBuy(S, 'hen');
  if (S.hives < 2 && S.coins >= HIVE_COST + 160 && S.day > 4) botBuy(S, 'hive');
  if (S.canLevel === 0 && S.coins >= CAN_UPGRADE_COST + 200) buyRow(S, marketRows(S).find(function (r) { return r.kind === 'can'; }));
  let planted = 0;
  for (let i = 0; i < plots.length; i++) {
    const pc = plots[i];
    const p = plotAt(S, pc[0], pc[1]);
    if (!p.tilled || p.plant) continue;
    if (o.plantLimit !== undefined && planted >= o.plantLimit) break;
    const id = botCropFor(S, i);
    if (!S.seeds[id]) {
      const row = marketRows(S).find(function (r) { return r.kind === 'seed' && r.id === id; });
      // The farm saves a little more each day, so the purse grows through the year.
      if (!row || S.coins < row.price + 20 + S.day * 6) continue;
      buyRow(S, row);
    }
    const list = seedChoices(S);
    S.seedIndex = list.indexOf(id);
    if (botUse(S, 'seed', pc[0], pc[1])) planted++;
  }
  let watered = 0;
  for (const pc of plots) {
    const p = plotAt(S, pc[0], pc[1]);
    if (o.waterLimit !== undefined && watered >= o.waterLimit) break;
    if (p.tilled && p.plant && !p.plant.dead && !p.watered && S.energy > 12) {
      if (botUse(S, 'can', pc[0], pc[1])) watered++;
    }
  }
  for (const pc of plots) {
    const p = plotAt(S, pc[0], pc[1]);
    if (S.beeJars <= 1 || S.energy < 20) break;
    if (p.plant && !p.plant.dead && !p.bee) botUse(S, 'bees', pc[0], pc[1]);
  }
  if (!o.noTill) {
    for (const pc of plots) {
      const p = plotAt(S, pc[0], pc[1]);
      if (!p.tilled && S.energy > 16) botUse(S, 'hoe', pc[0], pc[1]);
    }
  }
  if (o.stock) botStockSeeds(S, o.stock);
}

function botFinishDay(S) {
  // The rest of the day passes on the real clock, then the farmer sleeps.
  while (S.screen === 'play' && S.clock < 20 * 60) updateClock(S, 1);
  if (S.screen === 'play') endDay(S, 'sleep');
}

// Plays from a new game up to the morning of `day`, returning the state ready for that morning.
function botPlayUntil(seed, day) {
  const S = newGame(seed);
  startDay(S);
  while (S.day < day) {
    botMorning(S);
    botFinishDay(S);
    if (S.screen === 'summary') startDay(S);
  }
  return S;
}

// Plays to the morning of `day`, but leaves ripe crops standing for the last `hold` mornings, so
// the field is full of ripe crops when the scene is staged (a player can choose the same).
function botPlayHold(seed, day, hold) {
  const S = botPlayUntil(seed, day - hold);
  for (let h = 0; h < hold; h++) {
    botMorning(S, { harvestLimit: 0, noSell: true });
    botFinishDay(S);
    if (S.screen === 'summary') startDay(S);
  }
  botMorning(S, { harvestLimit: 0, noSell: true, stock: 2 });
  return S;
}

// The farm behind the title: day 21, the last day of Fall, at golden hour, the front rows ripe.
function makeDemoFarm() {
  const S = botPlayHold(DEMO_SEED, 21, 2);
  S.clock = 17 * 60 + 30;
  S.tool = 1;
  // Juno at the front of the field, in front of the ripe rows, watering can in hand.
  S.player.x = 608; S.player.y = FIELD_Y + 5 * TILE - 8;
  S.player.dir = 'down';
  S.player.face = 1;
  S.particles = [];
  S.toast = null;
  S.screen = 'title';
  return S;
}

const DEMO_SEED = 7;
