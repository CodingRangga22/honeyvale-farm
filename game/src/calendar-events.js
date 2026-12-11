// The calendar: clock, day start and end, growth overnight, four seasons, and named events.
// Events: BEE SWARM (wild bees pollinate 5 crops, +3 jars), STORM (noon wind uproots dry crops),
// HEAT WAVE (soil dries at 1 PM), MARKET SURGE (one crop sells x3), BLOSSOM RAIN (waters the field).

const EVENT_INFO = {
  swarm: { name: 'BEE SWARM', color: '#ffd23a', line: 'Wild bees pollinate 5 crops: x2 harvest, +3 jars' },
  storm: { name: 'STORM', color: '#9ec8ff', line: 'Wind at noon uproots DRY crops. Water them!' },
  heatwave: { name: 'HEAT WAVE', color: '#ffb02a', line: 'Soil dries at 1 PM: water again after it' },
  surge: { name: 'MARKET SURGE', color: '#8dff8a', line: 'sells x3 today' },
  rain: { name: 'BLOSSOM RAIN', color: '#ff9ccc', line: 'Rain waters every tilled plot' },
  calm: { name: 'SUNNY DAY', color: '#fff6e0', line: 'Clear blue skies over the valley' },
};

const SWARM_CHANCE = [0.18, 0.18, 0.3, 0];
const STORM_CHANCE = [0.08, 0.14, 0.16, 0.12];

// Day 1 is sunny, day 3 always brings a swarm and day 17 always a storm; the rest is rolled.
function rollForecast(S, day) {
  const si = seasonIndexOf(day);
  if (day === 1) return { type: 'calm' };
  if (day === 3) return { type: 'swarm' };
  if (day === 17) return { type: 'storm' };
  const r = S.rng.next();
  if (r < STORM_CHANCE[si]) return { type: 'storm' };
  if (r < STORM_CHANCE[si] + SWARM_CHANCE[si]) return { type: 'swarm' };
  if (si === 1 && r < 0.6) return { type: 'heatwave' };
  if (si === 0 && r < 0.55) return { type: 'rain' };
  if (r < 0.75) {
    const pool = cropsForSeason(si);
    return { type: 'surge', crop: pool[S.rng.int(pool.length)].id };
  }
  return { type: 'calm' };
}

function eventTitle(ev) {
  if (!ev) return EVENT_INFO.calm.name;
  return EVENT_INFO[ev.type].name;
}

function eventLine(ev) {
  if (!ev) return EVENT_INFO.calm.line;
  if (ev.type === 'surge') return CROP_BY_ID[ev.crop].name + ' ' + EVENT_INFO.surge.line;
  return EVENT_INFO[ev.type].line;
}

function startDay(S) {
  // The controls card is open on the first day, then folds into the H chip.
  if (S.day === 1) S.showHelp = true; else if (S.day === 2) S.showHelp = false;
  if ((S.day - 1) % DAYS_PER_SEASON === 0) { S.seasonLog = newSeasonLog(); S.seasonLog.startCoins = S.coins; }
  S.clock = DAY_START_MIN;
  S.energy = MAX_ENERGY;
  S.log = newDayLog();
  S.stormDone = false;
  S.heatDone = false;
  S.todayEvent = S.forecast || { type: 'calm' };
  S.forecast = rollForecast(S, S.day + 1);
  for (const p of S.plots) p.watered = false;
  feedHens(S);
  // Every hive fills one bee jar each morning.
  S.beeJars += S.hives;
  const ev = S.todayEvent;
  if (ev.type === 'rain') {
    for (let i = 0; i < S.plots.length; i++) {
      const row = Math.floor(i / FIELD_COLS);
      if (S.plots[i].tilled && row < S.unlockedRows) S.plots[i].watered = true;
    }
  }
  if (ev.type === 'swarm') beeSwarm(S);
  S.cowMilked = [];
  for (let i = 0; i < S.cows; i++) S.cowMilked.push(false);
  // Each morning starts at the farmhouse door.
  S.player.x = HOUSE.door.x; S.player.y = HOUSE.door.y + 10;
  S.player.dir = 'down'; S.player.path = null;
  S.keys = {};
  showToast(S, eventTitle(ev) + ': ' + eventLine(ev), EVENT_INFO[ev.type].color);
  S.screen = 'play';
}

// The shipping bin is emptied at night: every item is paid at today's price.
function payShipment(S) {
  let v = 0;
  for (const id in S.shipBin) v += S.shipBin[id] * sellPrice(S, id);
  S.shipBin = {};
  if (v > 0) {
    S.coins += v;
    S.log.earned += v;
    S.log.shipped += v;
    logYear(S, 'earned', v);
  }
  return v;
}

// Hens eat 1 Golden Wheat each in the morning and lay 1 egg for every hen fed.
function feedHens(S) {
  let fed = 0;
  for (let i = 0; i < S.hens; i++) {
    if ((S.harvest.wheat || 0) > 0) { addCount(S.harvest, 'wheat', -1); fed++; }
  }
  if (fed > 0) {
    S.eggs += fed;
    S.log.eggs += fed;
    logYear(S, 'eggs', fed);
  }
  S.hungryHens = S.hens - fed;
}

function beeSwarm(S) {
  const growing = [];
  for (let i = 0; i < S.unlockedRows * FIELD_COLS; i++) {
    const p = S.plots[i];
    if (p.plant && !p.plant.dead && !p.bee) growing.push(i);
  }
  const hits = shuffleWith(S.rng, growing).slice(0, 5);
  for (const i of hits) { S.plots[i].bee = true; noteBees(S.plots[i]); }
  S.beeJars += 3;
  logYear(S, 'pollinated', hits.length);
  S.log.notes.push('Wild bees pollinated ' + hits.length + ' crops, +3 jars');
}

// Noon on a storm day: wind gusts hit three plots; a dry crop under one is uprooted.
function stormGust(S) {
  S.stormDone = true;
  logYear(S, 'storms', 1);
  const cells = [];
  for (let i = 0; i < S.unlockedRows * FIELD_COLS; i++) cells.push(i);
  const hits = shuffleWith(S.rng, cells).slice(0, 3);
  let lost = 0;
  for (const i of hits) {
    const p = S.plots[i];
    const col = i % FIELD_COLS, row = Math.floor(i / FIELD_COLS);
    p.scorch = 1;
    burst(S, col, row, '#cfe4ff', 16);
    if (p.plant && !p.plant.dead && !p.watered) { p.plant.dead = true; lost++; }
  }
  S.log.scorched += lost;
  playSound('boom');
  showToast(S, lost > 0 ? 'The storm uprooted ' + lost + ' dry crop' + (lost > 1 ? 's' : '') : 'Wet soil held the roots: crops safe!', lost > 0 ? PAL.bad : PAL.good);
}

function heatDry(S) {
  S.heatDone = true;
  for (const p of S.plots) p.watered = false;
  showToast(S, 'HEAT WAVE: the soil dried out. Water again!', PAL.gold);
}

function updateClock(S, dt) {
  S.clock += dt * MINUTES_PER_SECOND;
  const ev = S.todayEvent;
  if (ev && ev.type === 'storm' && !S.stormDone && S.clock >= NOON_MIN) stormGust(S);
  if (ev && ev.type === 'heatwave' && !S.heatDone && S.clock >= NOON_MIN + 60) heatDry(S);
  if (S.clock >= DAY_END_MIN) {
    S.clock = DAY_END_MIN;
    endDay(S, 'late');
  }
}

function growOvernight(S) {
  let grown = 0;
  for (const p of S.plots) {
    if (!p.plant || p.plant.dead) continue;
    const crop = CROP_BY_ID[p.plant.id];
    if (p.watered && p.plant.growth < crop.days) { p.plant.growth++; grown++; }
    p.scorch = 0;
  }
  return grown;
}

function witherOutOfSeason(S) {
  const si = seasonIndexOf(S.day);
  let n = 0;
  for (const p of S.plots) {
    if (p.plant && !p.plant.dead && !cropInSeason(CROP_BY_ID[p.plant.id], si)) { p.plant.dead = true; n++; }
  }
  return n;
}

function endDay(S, reason) {
  const grown = growOvernight(S);
  payShipment(S);
  const prevSeason = seasonIndexOf(S.day);
  const log = S.log;
  const summary = {
    day: S.day,
    season: prevSeason,
    reason: reason,
    harvested: Object.assign({}, log.harvested),
    eggs: log.eggs,
    milk: log.milk,
    shipped: log.shipped,
    earned: log.earned,
    spent: log.spent,
    planted: log.planted,
    watered: log.watered,
    pollinated: log.pollinated,
    scorched: log.scorched,
    grown: grown,
    event: S.todayEvent,
    forecast: S.forecast,
    coins: S.coins,
    newSeason: null,
    withered: 0,
    seasonEnd: S.day % DAYS_PER_SEASON === 0,
    seasonLog: JSON.parse(JSON.stringify(S.seasonLog)),
  };
  if (S.day >= YEAR_DAYS) {
    S.summary = summary;
    S.screen = 'yearend';
    playSound('fanfare');
    return;
  }
  S.day++;
  const si = seasonIndexOf(S.day);
  if (si !== prevSeason) {
    summary.newSeason = si;
    summary.withered = witherOutOfSeason(S);
  }
  S.summary = summary;
  S.screen = 'summary';
  playSound('sleep');
}

function clockText(S) {
  const m = Math.floor(S.clock);
  let h = Math.floor(m / 60);
  const mm = m % 60 - (m % 10);
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12; if (h === 0) h = 12;
  return h + ':' + (mm < 10 ? '0' : '') + mm + ' ' + ampm;
}
