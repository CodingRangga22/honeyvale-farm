// HUD: a slim top bar (season and day, coins and energy, today's event and clock), a small
// controls card, and a bottom bar (tools, seed bag, harvest and bee jars, market and sleep).

function drawHud(ctx, S) {
  drawDayPanel(ctx, S);
  drawCoinPanel(ctx, S);
  drawEventPanel(ctx, S);
  // Night summaries cover the farm: only the top bar stays, so the screen reads as one card.
  if (S.screen === 'summary' || S.screen === 'yearend') return;
  if (helpOpen(S)) drawKeysPanel(ctx); else drawHelpChip(ctx);
  drawToolbar(ctx, S);
  drawSeedPanel(ctx, S);
  drawHarvestPanel(ctx, S);
  drawButton(ctx, LAYOUT.marketButton, 'MARKET  B', null, S.screen === 'market', PAL.gold);
  drawButton(ctx, LAYOUT.sleepButton, 'SLEEP  Z', null, false, '#9fe3ff');
  drawToast(ctx, S);
}

function drawDayPanel(ctx, S) {
  const b = LAYOUT.dayPanel;
  // While a day's summary is up, the panel still shows that finished day.
  const day = S.screen === 'summary' && S.summary ? S.summary.day : S.day;
  const si = seasonIndexOf(day);
  const season = SEASONS[si];
  drawPanel(ctx, b, { edge: season.color });
  drawSeasonBadge(ctx, si, b.x + 30, b.y + 26, 15);
  drawText(ctx, season.name, b.x + 52, b.y + 26, 24, season.color);
  drawText(ctx, 'week day ' + ((day - 1) % DAYS_PER_SEASON + 1) + '/' + DAYS_PER_SEASON, b.x + 18, b.y + 56, 16, PAL.textDim);
  drawText(ctx, 'DAY', b.x + 176, b.y + 40, 20, PAL.textDim);
  drawText(ctx, String(day), b.x + 222, b.y + 38, 46, PAL.text);
  drawText(ctx, '/' + YEAR_DAYS, b.x + b.w - 14, b.y + 52, 16, PAL.textDim, 'right');
}

function drawSeasonBadge(ctx, si, x, y, r) {
  const season = SEASONS[si];
  ctx.save();
  ctx.fillStyle = season.color;
  ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2.5;
  ctx.beginPath();
  if (si === 0) { for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; ctx.moveTo(x, y); ctx.arc(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5, r * 0.5, 0, Math.PI * 2); } }
  else if (si === 1) { ctx.arc(x, y, r * 0.7, 0, Math.PI * 2); }
  else if (si === 2) { ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x + r, y, x, y + r); ctx.quadraticCurveTo(x - r, y, x, y - r); }
  else { for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } }
  ctx.fill(); ctx.stroke();
  ctx.restore();
}

function drawCoinPanel(ctx, S) {
  const b = LAYOUT.coinPanel;
  drawPanel(ctx, b);
  drawCoinIcon(ctx, b.x + 30, b.y + 28, 15);
  drawText(ctx, String(S.coins), b.x + 54, b.y + 28, 34, PAL.coin);
  drawText(ctx, 'COINS', b.x + b.w - 14, b.y + 28, 15, PAL.textDim, 'right');
  const frac = S.energy / MAX_ENERGY;
  drawText(ctx, 'ENERGY', b.x + 16, b.y + 58, 14, PAL.textDim);
  drawBar(ctx, b.x + 84, b.y + 49, 96, 18, frac, frac < 0.25 ? PAL.energyLow : PAL.energy);
  drawText(ctx, String(Math.round(S.energy)), b.x + b.w - 14, b.y + 58, 20, PAL.text, 'right');
}

function drawEventPanel(ctx, S) {
  const b = LAYOUT.eventPanel;
  const ev = S.todayEvent || { type: 'calm' };
  const info = EVENT_INFO[ev.type];
  drawPanel(ctx, b, { edge: info.color });
  drawText(ctx, info.name, b.x + 16, b.y + 26, 24, info.color);
  drawText(ctx, clockText(S), b.x + b.w - 14, b.y + 26, 20, PAL.text, 'right');
  const fc = S.forecast || { type: 'calm' };
  drawText(ctx, 'NEXT: ' + EVENT_INFO[fc.type].name, b.x + 16, b.y + 56, 16, EVENT_INFO[fc.type].color);
}

function drawHen(ctx, x, y, s, t) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t) * 1.5);
  ctx.scale(s, s);
  ctx.lineWidth = 2; ctx.strokeStyle = PAL.ink;
  ctx.fillStyle = '#ff9a3a';
  ctx.beginPath(); ctx.ellipse(0, 0, 14, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(11, -10, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e8202a';
  ctx.beginPath(); ctx.arc(11, -18, 3.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd35a';
  ctx.beginPath(); ctx.moveTo(17, -11); ctx.lineTo(23, -9); ctx.lineTo(17, -7); ctx.fill();
  ctx.fillStyle = PAL.ink;
  ctx.beginPath(); ctx.arc(13, -11, 1.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c8501a';
  ctx.beginPath(); ctx.ellipse(-4, -1, 7, 5, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

const KEY_GUIDE = [
  [['W', 'A', 'S', 'D'], 'MOVE'],
  [['SPACE'], 'USE'],
  [['1-5'], 'TOOL'],
  [['Q', 'E'], 'SEED'],
  [['B'], 'MARKET'],
  [['Z'], 'SLEEP'],
  [['P', 'M'], 'PAUSE'],
  [['C'], 'ZOOM'],
  [['H'], 'HIDE'],
  [['CLICK'], 'WALK+USE'],
];

// The full controls card shows on the title and on day 1; after that a small H chip opens it.
function helpOpen(S) {
  return S.screen === 'title' || !!S.showHelp;
}

function helpChipBox(S) {
  return helpOpen(S) ? LAYOUT.keysPanel : LAYOUT.helpChip;
}

function drawHelpChip(ctx) {
  const b = LAYOUT.helpChip;
  drawPanel(ctx, b);
  drawKeyCap(ctx, 'H', b.x + 10, b.y + 8, 24);
  drawText(ctx, 'HELP', b.x + b.w - 14, b.y + b.h / 2, 18, PAL.gold, 'right');
}

function drawKeysPanel(ctx) {
  const b = LAYOUT.keysPanel;
  drawPanel(ctx, b);
  drawText(ctx, 'CONTROLS', b.x + 12, b.y + 18, 16, PAL.gold);
  for (let i = 0; i < KEY_GUIDE.length; i++) {
    const y = b.y + 34 + i * 27;
    let x = b.x + 12;
    for (const k of KEY_GUIDE[i][0]) x += drawKeyCap(ctx, k, x, y, 24) + 3;
    drawText(ctx, KEY_GUIDE[i][1], b.x + b.w - 12, y + 12, 15, PAL.text, 'right');
  }
}

function toolbarSlot(i) {
  const t = LAYOUT.toolbar;
  return { x: t.x + i * (t.slot + t.gap), y: t.y, w: t.slot, h: t.slot };
}

function drawToolbar(ctx, S) {
  for (let i = 0; i < TOOLS.length; i++) {
    const box = toolbarSlot(i);
    const sel = i === S.tool;
    const lifted = sel ? { x: box.x, y: box.y - 8, w: box.w, h: box.h } : box;
    drawPanel(ctx, lifted, { fill: sel ? '#8a4a1a' : PAL.panel, edge: sel ? PAL.gold : PAL.panelEdgeDim, lineWidth: sel ? 5 : 3 });
    ctx.save();
    ctx.translate(lifted.x + lifted.w / 2 + (TOOLS[i].id === 'sickle' ? -8 : 0), lifted.y + 60);
    drawToolShape(ctx, TOOLS[i].id, 48);
    ctx.restore();
    drawKeyCap(ctx, TOOLS[i].key, lifted.x + 6, lifted.y + 6, 22);
    drawText(ctx, TOOLS[i].name, lifted.x + lifted.w / 2, lifted.y + lifted.h - 11, 14, sel ? PAL.gold : PAL.text, 'center');
    let n = null;
    if (TOOLS[i].id === 'bees') n = S.beeJars;
    if (TOOLS[i].id === 'seed') { const id = selectedSeedId(S); n = id ? (S.seeds[id] || 0) : 0; }
    if (n !== null) drawText(ctx, String(n), lifted.x + lifted.w - 9, lifted.y + 17, 20, PAL.text, 'right');
  }
}

// Two-by-two chips: icon, short name and a big count.
function drawChip(ctx, x, y, w, icon, name, n, hot, nameColor) {
  ctx.fillStyle = hot ? 'rgba(255, 201, 58, 0.28)' : 'rgba(255, 255, 255, 0.08)';
  roundRectPath(ctx, x, y, w, 32, 8); ctx.fill();
  if (hot) { ctx.strokeStyle = PAL.gold; ctx.lineWidth = 2.5; ctx.stroke(); }
  icon(x + 20, y + 16);
  drawText(ctx, name, x + 42, y + 16, 20, nameColor || PAL.text);
  drawText(ctx, String(n), x + w - 10, y + 16, 30, n > 0 ? PAL.text : PAL.textDim, 'right');
}

const SEED_CHIPS = 2;

// The picked seed always shows, with the next one under it.
function seedChipStart(S) {
  const list = seedChoices(S);
  const selIdx = list.indexOf(selectedSeedId(S));
  return Math.max(0, Math.min(selIdx, list.length - SEED_CHIPS));
}

function seedChipBox(i) {
  const b = LAYOUT.seedPanel;
  return { x: b.x + 8, y: b.y + 30 + i * 35, w: b.w - 16, h: 32 };
}

function drawSeedPanel(ctx, S) {
  const b = LAYOUT.seedPanel;
  drawPanel(ctx, b);
  drawText(ctx, 'SEEDS', b.x + 14, b.y + 17, 17, PAL.gold);
  drawKeyCap(ctx, 'Q', b.x + b.w - 66, b.y + 5, 22);
  drawKeyCap(ctx, 'E', b.x + b.w - 38, b.y + 5, 22);
  const list = seedChoices(S);
  const sel = selectedSeedId(S);
  const start = seedChipStart(S);
  const si = seasonIndexOf(S.day);
  for (let i = 0; i < SEED_CHIPS && start + i < list.length; i++) {
    const id = list[start + i];
    const crop = CROP_BY_ID[id];
    const box = seedChipBox(i);
    drawChip(ctx, box.x, box.y, box.w, function (x, y) { drawSeedPacket(ctx, x, y, 27, crop); }, crop.short, S.seeds[id] || 0, id === sel, cropInSeason(crop, si) ? PAL.text : PAL.bad);
  }
}

function harvestRows(S) {
  const ids = Object.keys(S.harvest).sort(function (a, b) { return S.harvest[b] - S.harvest[a]; });
  const rows = ids.map(function (id) { return { id: id, n: S.harvest[id] }; });
  if (S.eggs > 0) rows.unshift({ id: 'egg', n: S.eggs });
  return rows;
}

function drawHarvestPanel(ctx, S) {
  const b = LAYOUT.harvestPanel;
  drawPanel(ctx, b);
  drawText(ctx, 'HARVEST', b.x + 14, b.y + 17, 17, PAL.gold);
  const rows = harvestRows(S);
  if (rows.length > 1) drawText(ctx, '+' + (rows.length - 1) + ' more', b.x + b.w - 14, b.y + 17, 15, PAL.textDim, 'right');
  // The biggest harvest pile and the bee jars, in big digits.
  const cells = rows.slice(0, 1).concat([{ id: 'jar', n: S.beeJars }]);
  for (let i = 0; i < cells.length; i++) {
    const r = cells[i];
    const x = b.x + 8, y = b.y + 30 + i * 35;
    let icon;
    if (r.id === 'jar') icon = function (ix, iy) { drawBeeIcon(ctx, ix, iy + 1, 11); };
    else if (r.id === 'egg') icon = function (ix, iy) { drawEggIcon(ctx, ix, iy, 10); };
    else if (r.id === 'milk') icon = function (ix, iy) { drawMilkIcon(ctx, ix, iy, 11); };
    else icon = function (ix, iy) { drawCropIcon(ctx, r.id, ix, iy - 7, 28); };
    drawChip(ctx, x, y, b.w - 16, icon, r.id === 'jar' ? 'BEES' : itemName(r.id), r.n, false, r.id === 'jar' ? PAL.bee : PAL.text);
  }
  if (rows.length === 0) drawText(ctx, 'nothing cut yet', b.x + b.w - 14, b.y + 17, 15, PAL.textDim, 'right');
}

function drawToast(ctx, S) {
  if (!S.toast || S.screen === 'title') return;
  const t = S.toast;
  const a = Math.min(1, t.t / 0.4);
  ctx.save();
  ctx.globalAlpha = a;
  const w = Math.min(680, textWidth(ctx, t.text, 20) + 40);
  const x = 640 - w / 2;
  drawPanel(ctx, { x: x, y: LAYOUT.toast.y, w: w, h: LAYOUT.toast.h }, { edge: t.color, lineWidth: 3 });
  drawText(ctx, t.text, 640, LAYOUT.toast.y + LAYOUT.toast.h / 2, 20, t.color, 'center');
  ctx.restore();
}
