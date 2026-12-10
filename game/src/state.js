// Game state: one plain object holds the whole farm, so staging, saving and restart are simple.

function makePlot() {
  return { tilled: false, watered: false, ash: false, plant: null, scorch: 0 };
}

function newGame(seed) {
  const S = {
    seed: seed || 7,
    rng: makeRng(seed || 7),
    screen: 'title',
    paused: false,
    muted: false,
    day: 1,
    clock: DAY_START_MIN,
    coins: START_COINS,
    energy: MAX_ENERGY,
    tool: 0,
    seedIndex: 0,
    seeds: { radish: 6, wheat: 6, rosebean: 3 },
    harvest: {},
    eggs: 0,
    ashBin: 3,
    hens: 0,
    canLevel: 0,
    unlockedRows: FIELD_START_ROWS,
    plots: [],
    player: { col: 3, row: 2, x: 0, y: 0, face: 1, swing: 0, walkT: 0, path: null },
    todayEvent: null,
    forecast: null,
    eruptionDone: false,
    log: newDayLog(),
    yearLog: { earned: 0, harvested: 0, eruptions: 0, eggs: 0 },
    summary: null,
    shopIndex: 0,
    toast: null,
    particles: [],
    time: 0,
    hoverTile: null,
    lastTap: 0,
  };
  for (let i = 0; i < FIELD_COLS * FIELD_ROWS; i++) S.plots.push(makePlot());
  placePlayer(S, 3, 2);
  S.forecast = rollForecast(S, 1);
  return S;
}

function newDayLog() {
  return { harvested: {}, eggs: 0, earned: 0, spent: 0, planted: 0, watered: 0, scorched: 0, withered: 0, ashed: 0, notes: [] };
}

function seasonIndexOf(day) {
  return Math.min(SEASON_COUNT - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
}

function seasonOf(S) {
  return SEASONS[seasonIndexOf(S.day)];
}

function dayInSeason(S) {
  return ((S.day - 1) % DAYS_PER_SEASON) + 1;
}

function plotAt(S, col, row) {
  if (col < 0 || row < 0 || col >= FIELD_COLS || row >= FIELD_ROWS) return null;
  return S.plots[row * FIELD_COLS + col];
}

function tileCenter(col, row) {
  return { x: FIELD_X + col * TILE + TILE / 2, y: FIELD_Y + row * TILE + TILE / 2 };
}

function placePlayer(S, col, row) {
  const c = tileCenter(col, row);
  S.player.col = col; S.player.row = row;
  S.player.x = c.x; S.player.y = c.y;
  S.player.path = null;
}

function addCount(bag, id, n) {
  bag[id] = (bag[id] || 0) + n;
  if (bag[id] <= 0) delete bag[id];
}

function totalOf(bag) {
  let n = 0;
  for (const k in bag) n += bag[k];
  return n;
}

// Seeds the player can pick: every crop of this season, owned or not, owned ones first.
function seedChoices(S) {
  const list = cropsForSeason(seasonIndexOf(S.day)).map(function (c) { return c.id; });
  for (const id in S.seeds) if (list.indexOf(id) === -1) list.push(id);
  return list;
}

function selectedSeedId(S) {
  const list = seedChoices(S);
  if (list.length === 0) return null;
  S.seedIndex = ((S.seedIndex % list.length) + list.length) % list.length;
  return list[S.seedIndex];
}

function showToast(S, text, color) {
  S.toast = { text: text, color: color || PAL.text, t: 2.6 };
}
