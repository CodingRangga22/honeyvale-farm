// HUD: day and season, coins, energy, clock, seed and harvest inventories, event forecast,
// market and sleep buttons, the hen coop, the controls guide and the tool bar.

function drawHud(ctx, S) {
  drawDayPanel(ctx, S);
  drawCoinPanel(ctx, S);
  drawSeedPanel(ctx, S);
  drawHarvestPanel(ctx, S);
  drawEventPanel(ctx, S);
  drawButton(ctx, LAYOUT.marketButton, 'MARKET', 'key B', S.screen === 'market', PAL.gold);
  drawButton(ctx, LAYOUT.sleepButton, 'SLEEP', 'key Z', false, '#9fe3ff');
  drawCoopPanel(ctx, S);
  drawKeysPanel(ctx);
  drawToolbar(ctx, S);
  drawToast(ctx, S);
}

function drawDayPanel(ctx, S) {
  const b = LAYOUT.dayPanel;
  const season = seasonOf(S);
  drawPanel(ctx, b, { edge: season.color });
  drawSeasonBadge(ctx, seasonIndexOf(S.day), b.x + 34, b.y + 32, 16);
  drawText(ctx, season.name, b.x + 60, b.y + 32, 28, season.color);
  drawText(ctx, dayInSeason(S) + '/' + DAYS_PER_SEASON, b.x + b.w - 18, b.y + 32, 24, PAL.textDim, 'right');
  drawText(ctx, 'DAY', b.x + 18, b.y + 82, 26, PAL.textDim);
  drawText(ctx, String(S.day), b.x + 82, b.y + 80, 52, PAL.text);
  drawText(ctx, 'of ' + YEAR_DAYS, b.x + b.w - 18, b.y + 84, 20, PAL.textDim, 'right');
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
  drawCoinIcon(ctx, b.x + 34, b.y + 36, 16);
  drawText(ctx, String(S.coins), b.x + 60, b.y + 36, 40, PAL.coin);
  drawText(ctx, 'COINS', b.x + b.w - 16, b.y + 38, 16, PAL.textDim, 'right');
  drawText(ctx, 'ENERGY', b.x + 18, b.y + 86, 18, PAL.textDim);
  const frac = S.energy / MAX_ENERGY;
  drawBar(ctx, b.x + 100, b.y + 74, 96, 24, frac, frac < 0.25 ? PAL.energyLow : PAL.energy);
  drawText(ctx, String(Math.round(S.energy)), b.x + b.w - 16, b.y + 86, 24, PAL.text, 'right');
}

function drawSeedPanel(ctx, S) {
  const b = LAYOUT.seedPanel;
  drawPanel(ctx, b);
  drawText(ctx, 'SEEDS', b.x + 18, b.y + 26, 24, PAL.gold);
  drawKeyCap(ctx, 'Q', b.x + 168, b.y + 12, 28);
  drawKeyCap(ctx, 'E', b.x + 206, b.y + 12, 28);
  const list = seedChoices(S);
  const sel = selectedSeedId(S);
  const selIdx = list.indexOf(sel);
  const start = Math.max(0, Math.min(selIdx - 1, list.length - 4));
  const rows = list.slice(start, start + 4);
  for (let i = 0; i < rows.length; i++) {
    const id = rows[i];
    const crop = CROP_BY_ID[id];
    const y = b.y + 52 + i * 46;
    const n = S.seeds[id] || 0;
    const inSeason = cropInSeason(crop, seasonIndexOf(S.day));
    if (id === sel) {
      ctx.fillStyle = 'rgba(255, 207, 90, 0.22)';
      roundRectPath(ctx, b.x + 8, y, b.w - 16, 42, 8); ctx.fill();
      ctx.strokeStyle = PAL.gold; ctx.lineWidth = 2.5; ctx.stroke();
    }
    drawSeedPacket(ctx, b.x + 32, y + 21, 32, crop);
    drawText(ctx, crop.short, b.x + 56, y + 21, 19, inSeason ? PAL.text : PAL.bad);
    drawText(ctx, String(n), b.x + b.w - 20, y + 21, 30, n > 0 ? PAL.text : PAL.textDim, 'right');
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
  drawText(ctx, 'HARVEST', b.x + 18, b.y + 26, 24, PAL.gold);
  drawText(ctx, harvestValue(S) + 'c', b.x + b.w - 18, b.y + 26, 20, PAL.coin, 'right');
  const rows = harvestRows(S).slice(0, 3);
  if (rows.length === 0) drawText(ctx, 'Cut ripe crops: 4', b.x + 18, b.y + 76, 18, PAL.textDim);
  for (let i = 0; i < rows.length; i++) {
    const y = b.y + 52 + i * 46;
    const r = rows[i];
    if (r.id === 'egg') drawEggIcon(ctx, b.x + 32, y + 21, 14);
    else if (r.id === 'milk') drawMilkIcon(ctx, b.x + 32, y + 21, 15);
    else drawCropIcon(ctx, r.id, b.x + 32, y + 14, 34);
    drawText(ctx, itemName(r.id), b.x + 56, y + 21, 19, PAL.text);
    drawText(ctx, String(r.n), b.x + b.w - 20, y + 21, 30, PAL.text, 'right');
  }
  // Bee jars sit on their own line at the bottom.
  const ay = b.y + b.h - 34;
  ctx.fillStyle = 'rgba(255, 210, 60, 0.16)';
  roundRectPath(ctx, b.x + 8, ay - 20, b.w - 16, 40, 8); ctx.fill();
  drawBeeIcon(ctx, b.x + 32, ay + 2, 13);
  drawText(ctx, 'BEE JARS', b.x + 56, ay, 19, PAL.bee);
  drawText(ctx, String(S.beeJars), b.x + b.w - 20, ay, 30, PAL.text, 'right');
}

function drawEventPanel(ctx, S) {
  const b = LAYOUT.eventPanel;
  const ev = S.todayEvent || { type: 'calm' };
  const info = EVENT_INFO[ev.type];
  drawPanel(ctx, b, { edge: info.color });
  drawText(ctx, 'TODAY', b.x + 16, b.y + 22, 16, PAL.textDim);
  drawText(ctx, clockText(S), b.x + b.w - 16, b.y + 22, 18, PAL.text, 'right');
  drawText(ctx, info.name, b.x + 16, b.y + 50, 25, info.color);
  const fc = S.forecast || { type: 'calm' };
  drawText(ctx, 'NEXT: ' + EVENT_INFO[fc.type].name, b.x + 16, b.y + 82, 17, EVENT_INFO[fc.type].color);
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

// Animals: hens and eggs, cows and milk, beehives. Each line has an icon, a count and a max.
function drawCoopPanel(ctx, S) {
  const b = LAYOUT.coopPanel;
  drawPanel(ctx, b);
  drawText(ctx, 'ANIMALS', b.x + 16, b.y + 22, 20, PAL.gold);
  const lines = [
    { draw: function (x, y) { drawHen(ctx, x, y + 4, 0.95, S.time * 3); }, name: 'HENS', n: S.hens, max: MAX_HENS },
    { draw: function (x, y) { drawMilkIcon(ctx, x, y, 12); }, name: 'COWS', n: S.cows, max: MAX_COWS },
    { draw: function (x, y) { drawBeeIcon(ctx, x, y + 2, 11); }, name: 'HIVES', n: S.hives, max: MAX_HIVES },
  ];
  for (let i = 0; i < lines.length; i++) {
    const y = b.y + 48 + i * 25;
    lines[i].draw(b.x + 30, y);
    drawText(ctx, lines[i].name, b.x + 54, y, 17, PAL.text);
    drawText(ctx, lines[i].n + '/' + lines[i].max, b.x + b.w - 16, y, 20, lines[i].n > 0 ? PAL.text : PAL.textDim, 'right');
  }
}

const KEY_GUIDE = [
  [['W', 'A', 'S', 'D'], 'MOVE'],
  [['1-5'], 'PICK TOOL'],
  [['SPACE'], 'USE / TALK'],
  [['Q', 'E'], 'SEED TYPE'],
  [['B'], 'MARKET'],
  [['Z'], 'SLEEP'],
  [['P', 'M'], 'PAUSE, MUTE'],
  [['CLICK'], 'WALK + USE'],
];

function drawKeysPanel(ctx) {
  const b = LAYOUT.keysPanel;
  drawPanel(ctx, b);
  drawText(ctx, 'CONTROLS', b.x + 16, b.y + 24, 22, PAL.gold);
  for (let i = 0; i < KEY_GUIDE.length; i++) {
    const y = b.y + 46 + i * 32;
    let x = b.x + 14;
    for (const k of KEY_GUIDE[i][0]) x += drawKeyCap(ctx, k, x, y, 26) + 4;
    drawText(ctx, KEY_GUIDE[i][1], b.x + b.w - 14, y + 13, 16, PAL.text, 'right');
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
    ctx.translate(lifted.x + lifted.w / 2 + (TOOLS[i].id === 'sickle' ? -8 : 0), lifted.y + 62);
    drawToolShape(ctx, TOOLS[i].id, 52);
    ctx.restore();
    drawKeyCap(ctx, TOOLS[i].key, lifted.x + 6, lifted.y + 6, 24);
    drawText(ctx, TOOLS[i].name, lifted.x + lifted.w / 2, lifted.y + lifted.h - 12, 15, sel ? PAL.gold : PAL.text, 'center');
    if (TOOLS[i].id === 'bees') drawText(ctx, String(S.beeJars), lifted.x + lifted.w - 10, lifted.y + 18, 20, PAL.text, 'right');
    if (TOOLS[i].id === 'seed') {
      const id = selectedSeedId(S);
      drawText(ctx, String(id ? (S.seeds[id] || 0) : 0), lifted.x + lifted.w - 10, lifted.y + 18, 20, PAL.text, 'right');
    }
  }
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
