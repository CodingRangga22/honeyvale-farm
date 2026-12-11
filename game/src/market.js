// Trade: the merchant cart sells seeds, bees, animals and upgrades; the shipping bin takes the
// harvest, eggs and milk and pays for them at night.

function sellPrice(S, id) {
  if (id === 'egg') return EGG_PRICE;
  if (id === 'milk') return MILK_PRICE;
  const crop = CROP_BY_ID[id];
  const ev = S.todayEvent;
  if (ev && ev.type === 'surge' && ev.crop === id) return crop.price * SURGE_MULT;
  return crop.price;
}

function itemName(id) {
  if (id === 'egg') return 'EGG';
  if (id === 'milk') return 'MILK';
  return CROP_BY_ID[id].short;
}

function marketRows(S) {
  const rows = [];
  for (const crop of cropsForSeason(seasonIndexOf(S.day))) {
    rows.push({ kind: 'seed', id: crop.id, label: crop.short + ' SEED', price: crop.cost, note: crop.days + ' days' });
  }
  rows.push({ kind: 'jar', label: 'BEE JAR', price: BEE_JAR_COST, note: 'x2 yield' });
  rows.push({ kind: 'hive', label: 'BEEHIVE', price: HIVE_COST, note: S.hives + '/' + MAX_HIVES, done: S.hives >= MAX_HIVES });
  rows.push({ kind: 'hen', label: 'HEN', price: HEN_COST, note: S.hens + '/' + MAX_HENS, done: S.hens >= MAX_HENS });
  rows.push({ kind: 'cow', label: 'COW', price: COW_COST, note: S.cows + '/' + MAX_COWS, done: S.cows >= MAX_COWS });
  rows.push({ kind: 'field', label: 'NEW FIELD ROW', price: EXPAND_COST, note: '+7 plots', done: S.unlockedRows >= FIELD_ROWS });
  rows.push({ kind: 'can', label: 'COPPER CAN', price: CAN_UPGRADE_COST, note: 'waters 3', done: S.canLevel > 0 });
  return rows;
}

// Shipping keeps 2 Golden Wheat per hen as feed, so the coop keeps laying.
function feedReserve(S) {
  return Math.min(S.harvest.wheat || 0, S.hens * 2);
}

function harvestValue(S) {
  let v = 0;
  for (const id in S.harvest) v += S.harvest[id] * sellPrice(S, id);
  v -= feedReserve(S) * sellPrice(S, 'wheat');
  v += S.eggs * EGG_PRICE;
  return v;
}

function binValue(S) {
  let v = 0;
  for (const id in S.shipBin) v += S.shipBin[id] * sellPrice(S, id);
  return v;
}

function shipAll(S) {
  const v = harvestValue(S);
  if (v <= 0) { showToast(S, 'Nothing to ship: harvest crops, eggs or milk', PAL.textDim); playSound('deny'); return false; }
  const keep = feedReserve(S);
  for (const id in S.harvest) addCount(S.shipBin, id, S.harvest[id]);
  if (keep > 0) addCount(S.shipBin, 'wheat', -keep);
  addCount(S.shipBin, 'egg', S.eggs);
  S.harvest = {};
  if (keep > 0) S.harvest.wheat = keep;
  S.eggs = 0;
  showToast(S, 'Shipped! ' + v + ' coins arrive tonight' + (keep > 0 ? ' (kept ' + keep + ' wheat for hens)' : ''), PAL.gold);
  playSound('coins');
  return true;
}

function spend(S, cost) {
  if (S.coins < cost) { showToast(S, 'Not enough coins', PAL.bad); playSound('deny'); return false; }
  S.coins -= cost;
  S.log.spent += cost;
  S.seasonLog.spent += cost;
  return true;
}

function buyRow(S, row) {
  if (!row) return false;
  if (row.done) { showToast(S, 'Already owned', PAL.textDim); playSound('deny'); return false; }
  if (!spend(S, row.price)) return false;
  if (row.kind === 'seed') {
    addCount(S.seeds, row.id, 1);
    const list = seedChoices(S);
    S.seedIndex = Math.max(0, list.indexOf(row.id));
  } else if (row.kind === 'jar') S.beeJars++;
  else if (row.kind === 'hive') S.hives++;
  else if (row.kind === 'hen') S.hens++;
  else if (row.kind === 'cow') { S.cows++; S.cowMilked.push(false); }
  else if (row.kind === 'field') S.unlockedRows = FIELD_ROWS;
  else if (row.kind === 'can') S.canLevel = 1;
  showToast(S, 'Bought ' + row.label, PAL.good);
  playSound('buy');
  return true;
}

function openMarket(S) {
  S.screen = 'market';
  S.keys = {};
  S.shopIndex = Math.min(S.shopIndex, marketRows(S).length - 1);
  playSound('click');
}

function closeMarket(S) {
  S.screen = 'play';
  playSound('click');
}
