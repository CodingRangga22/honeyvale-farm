// Game state: one plain object holds the whole farm, so staging, saving and restart are simple.

function makePlot() {
  return { tilled: false, watered: false, bee: false, plant: null, scorch: 0 };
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
    beeJars: 3,
    hives: 1,
    hens: 0,
    cows: 0,
    cowMilked: [],
    shipBin: {},
    canLevel: 0,
    unlockedRows: FIELD_START_ROWS,
    plots: [],
    player: { x: 0, y: 0, dir: 'up', face: 1, swing: 0, walkT: 0, moving: false, path: null },
    keys: {},
    todayEvent: null,
    forecast: null,
    stormDone: false,
    log: newDayLog(),
    yearLog: { earned: 0, harvested: 0, storms: 0, pollinated: 0, eggs: 0, milk: 0 },
    seasonLog: newSeasonLog(),
    summary: null,
    shopIndex: 0,
    toast: null,
    particles: [],
    time: 0,
    hoverTile: null,
    lastTap: 0,
  };
  for (let i = 0; i < FIELD_COLS * FIELD_ROWS; i++) S.plots.push(makePlot());
  S.player.x = HOUSE.door.x; S.player.y = HOUSE.door.y + 10;
  S.player.dir = 'down';
  S.forecast = rollForecast(S, 1);
  return S;
}

function newDayLog() {
  return { harvested: {}, eggs: 0, milk: 0, earned: 0, shipped: 0, spent: 0, planted: 0, watered: 0, scorched: 0, withered: 0, pollinated: 0, notes: [] };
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

// Stands the farmer on the tile just below (col,row), facing up at it: the spot a tool reaches it from.
function placePlayer(S, col, row) {
  const c = tileCenter(col, row + 1);
  S.player.x = c.x; S.player.y = c.y + 4;
  S.player.dir = 'up';
  S.player.path = null;
}

// The field tile under the farmer's feet and the one in front, in field columns and rows.
function standingTile(S) {
  return { col: Math.floor((S.player.x - FIELD_X) / TILE), row: Math.floor((S.player.y - 6 - FIELD_Y) / TILE) };
}

const DIR_STEP = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

function frontTile(S) {
  const t = standingTile(S);
  const d = DIR_STEP[S.player.dir];
  return { col: t.col + d[0], row: t.row + d[1] };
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

// Season totals for the Season Complete recap; the year totals keep running alongside.
function newSeasonLog() {
  return { earned: 0, harvested: 0, storms: 0, pollinated: 0, eggs: 0, milk: 0, crops: {}, beeBonus: 0, beeHarvests: 0, spent: 0, startCoins: 0 };
}

function logYear(S, key, n) {
  S.yearLog[key] += n;
  S.seasonLog[key] += n;
}
