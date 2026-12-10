// The Cinder Market: buy seeds, ash, hens and upgrades; sell the harvest and eggs.

function sellPrice(S, id) {
  if (id === 'egg') return EGG_PRICE;
  const crop = CROP_BY_ID[id];
  const ev = S.todayEvent;
  if (ev && ev.type === 'surge' && ev.crop === id) return crop.price * SURGE_MULT;
  return crop.price;
}

function marketRows(S) {
  const rows = [];
  rows.push({ kind: 'sell', label: 'SELL ALL HARVEST', price: harvestValue(S), key: 'S' });
  for (const crop of cropsForSeason(seasonIndexOf(S.day))) {
    rows.push({ kind: 'seed', id: crop.id, label: crop.short + ' SEED', price: crop.cost, note: crop.days + ' days' });
  }
  rows.push({ kind: 'ash', label: 'ASH SACK', price: ASH_SACK_COST, note: 'x2 yield' });
  rows.push({ kind: 'hen', label: 'CINDER HEN', price: HEN_COST, note: S.hens + '/' + MAX_HENS, done: S.hens >= MAX_HENS });
  rows.push({ kind: 'field', label: 'NEW FIELD ROW', price: EXPAND_COST, note: '+7 plots', done: S.unlockedRows >= FIELD_ROWS });
  rows.push({ kind: 'can', label: 'COPPER CAN', price: CAN_UPGRADE_COST, note: 'waters 3', done: S.canLevel > 0 });
  return rows;
}

// Selling keeps 2 Ash Wheat per hen as feed, so the coop keeps laying.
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

function sellAll(S) {
  const v = harvestValue(S);
  if (v <= 0) { showToast(S, 'Nothing to sell yet', PAL.textDim); playSound('deny'); return false; }
  const keep = feedReserve(S);
  S.coins += v;
  S.log.earned += v;
  S.yearLog.earned += v;
  S.harvest = {};
  if (keep > 0) S.harvest.wheat = keep;
  S.eggs = 0;
  showToast(S, 'Sold for ' + v + ' coins' + (keep > 0 ? ' (kept ' + keep + ' wheat for hens)' : ''), PAL.gold);
  playSound('coins');
  return true;
}

function spend(S, cost) {
  if (S.coins < cost) { showToast(S, 'Not enough coins', PAL.bad); playSound('deny'); return false; }
  S.coins -= cost;
  S.log.spent += cost;
  return true;
}

function buyRow(S, row) {
  if (!row) return false;
  if (row.kind === 'sell') return sellAll(S);
  if (row.done) { showToast(S, 'Already owned', PAL.textDim); playSound('deny'); return false; }
  if (!spend(S, row.price)) return false;
  if (row.kind === 'seed') {
    addCount(S.seeds, row.id, 1);
    const list = seedChoices(S);
    S.seedIndex = Math.max(0, list.indexOf(row.id));
  } else if (row.kind === 'ash') S.ashBin++;
  else if (row.kind === 'hen') S.hens++;
  else if (row.kind === 'field') S.unlockedRows = FIELD_ROWS;
  else if (row.kind === 'can') S.canLevel = 1;
  showToast(S, 'Bought ' + row.label, PAL.good);
  playSound('buy');
  return true;
}

function openMarket(S) {
  S.screen = 'market';
  S.shopIndex = Math.min(S.shopIndex, marketRows(S).length - 1);
  playSound('click');
}

function closeMarket(S) {
  S.screen = 'play';
  playSound('click');
}
