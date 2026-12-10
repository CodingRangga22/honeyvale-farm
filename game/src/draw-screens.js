// Full screens drawn over the farm: title, market, day-end summary, year-end summary and pause.

const MARKET_BOX = { x: 330, y: 72, w: 620, h: 664 };
const MARKET_ROW_H = 40;
const SUMMARY_BOX = { x: 300, y: 96, w: 680, h: 600 };
const CONTINUE_BUTTON = { x: 490, y: 610, w: 300, h: 64 };
const CLOSE_BUTTON = { x: 830, y: 88, w: 100, h: 44 };
const SCREEN_FILL = 'rgba(66, 38, 22, 0.97)';

function drawTitleOverlay(ctx, S) {
  ctx.save();
  const pulse = 0.5 + Math.sin(S.time * 4) * 0.5;
  ctx.font = 'bold 84px ' + FONT;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 16;
  ctx.strokeStyle = PAL.ink;
  ctx.strokeText('HONEYVALE FARM', 640, 162);
  const g = ctx.createLinearGradient(0, 126, 0, 198);
  g.addColorStop(0, '#fff8b0');
  g.addColorStop(0.5, '#ffd23a');
  g.addColorStop(1, '#ff9a1a');
  ctx.fillStyle = g;
  ctx.fillText('HONEYVALE FARM', 640, 162);
  ctx.restore();
  drawBeeIcon(ctx, 268, 160, 18);
  drawBeeIcon(ctx, 1012, 164, 15);
  drawPanel(ctx, { x: 330, y: 210, w: 620, h: 42 }, { edge: PAL.honey, lineWidth: 3 });
  drawText(ctx, 'Bees pollinate crops: harvest x2 - 12 crops', 640, 231, 22, PAL.text, 'center');
  ctx.save();
  ctx.globalAlpha = 0.75 + pulse * 0.25;
  drawPanel(ctx, { x: 470, y: 600, w: 340, h: 48 }, { fill: '#8a4a1a', edge: PAL.gold, lineWidth: 4 });
  drawText(ctx, 'ENTER or CLICK to start', 640, 624, 22, PAL.gold, 'center');
  ctx.restore();
}

function drawMarket(ctx, S) {
  ctx.fillStyle = 'rgba(20, 30, 50, 0.5)';
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
  const b = MARKET_BOX;
  drawPanel(ctx, b, { fill: SCREEN_FILL, edge: PAL.gold, lineWidth: 5 });
  drawText(ctx, 'VALLEY MARKET', b.x + 24, b.y + 38, 34, PAL.gold);
  drawButton(ctx, CLOSE_BUTTON, 'CLOSE', null, false, PAL.panelEdgeDim);
  drawCoinIcon(ctx, b.x + 24 + 14, b.y + 82, 13);
  drawText(ctx, String(S.coins), b.x + 64, b.y + 82, 28, PAL.coin);
  const ev = S.todayEvent;
  if (ev && ev.type === 'surge') drawText(ctx, 'SURGE: ' + CROP_BY_ID[ev.crop].short + ' x' + SURGE_MULT, b.x + b.w - 24, b.y + 82, 20, PAL.good, 'right');
  else drawText(ctx, 'Sell at the SHIP BIN', b.x + b.w - 24, b.y + 82, 17, PAL.textDim, 'right');
  const rows = marketRows(S);
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const y = b.y + 112 + i * MARKET_ROW_H;
    const sel = i === S.shopIndex;
    if (sel) {
      ctx.fillStyle = 'rgba(255, 201, 58, 0.2)';
      roundRectPath(ctx, b.x + 14, y, b.w - 28, MARKET_ROW_H - 4, 8); ctx.fill();
      ctx.strokeStyle = PAL.gold; ctx.lineWidth = 2.5; ctx.stroke();
    }
    const cy = y + (MARKET_ROW_H - 4) / 2;
    if (r.kind === 'seed') drawSeedPacket(ctx, b.x + 40, cy, 28, CROP_BY_ID[r.id]);
    else if (r.kind === 'jar' || r.kind === 'hive') drawBeeIcon(ctx, b.x + 40, cy + 2, 11);
    else if (r.kind === 'hen') drawHen(ctx, b.x + 38, cy + 4, 0.9, S.time * 3);
    else if (r.kind === 'cow') drawMilkIcon(ctx, b.x + 40, cy, 12);
    else { ctx.fillStyle = r.kind === 'can' ? '#d8843a' : PAL.soilDry; ctx.fillRect(b.x + 28, cy - 11, 24, 22); }
    drawText(ctx, r.label, b.x + 66, cy, 20, r.done ? PAL.textDim : PAL.text);
    if (r.note) drawText(ctx, r.done ? 'OWNED' : r.note, b.x + 400, cy, 16, PAL.textDim, 'right');
    drawText(ctx, String(r.price), b.x + b.w - 30, cy, 22, S.coins >= r.price && !r.done ? PAL.coin : PAL.bad, 'right');
  }
  const fy = b.y + b.h - 28;
  let x = b.x + 22;
  x += drawKeyCap(ctx, 'W', x, fy - 14, 26) + 4;
  x += drawKeyCap(ctx, 'S', x, fy - 14, 26) + 8;
  drawText(ctx, 'pick', x, fy, 16, PAL.textDim); x += 48;
  x += drawKeyCap(ctx, 'ENTER', x, fy - 14, 26) + 8;
  drawText(ctx, 'buy', x, fy, 16, PAL.textDim); x += 44;
  x += drawKeyCap(ctx, 'B', x, fy - 14, 26) + 8;
  drawText(ctx, 'close', x, fy, 16, PAL.textDim);
}

function marketRowAt(S, mx, my) {
  const b = MARKET_BOX;
  const rows = marketRows(S);
  if (mx < b.x + 14 || mx > b.x + b.w - 14) return -1;
  const i = Math.floor((my - (b.y + 112)) / MARKET_ROW_H);
  if (i < 0 || i >= rows.length) return -1;
  return i;
}

function drawItemIcon(ctx, id, x, y, s) {
  if (id === 'egg') drawEggIcon(ctx, x, y, s * 0.4);
  else if (id === 'milk') drawMilkIcon(ctx, x, y, s * 0.4);
  else drawCropIcon(ctx, id, x, y - s * 0.2, s);
}

function drawSummary(ctx, S) {
  const sm = S.summary;
  ctx.fillStyle = 'rgba(20, 30, 50, 0.55)';
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
  const b = SUMMARY_BOX;
  const season = SEASONS[sm.season];
  drawPanel(ctx, b, { fill: SCREEN_FILL, edge: season.color, lineWidth: 5 });
  drawText(ctx, 'DAY ' + sm.day + ' DONE', b.x + 28, b.y + 44, 44, PAL.text);
  drawSeasonBadge(ctx, sm.season, b.x + b.w - 170, b.y + 44, 16);
  drawText(ctx, season.name, b.x + b.w - 28, b.y + 44, 28, season.color, 'right');
  drawText(ctx, sm.reason === 'late' ? 'Out past 10 PM: the day ran out' : 'You slept well', b.x + 28, b.y + 86, 18, PAL.textDim);
  drawText(ctx, 'HARVESTED', b.x + 28, b.y + 126, 22, PAL.gold);
  const ids = Object.keys(sm.harvested);
  if (sm.milk > 0) ids.unshift('milk');
  if (sm.eggs > 0) ids.unshift('egg');
  if (ids.length === 0) drawText(ctx, 'Nothing cut today', b.x + 28, b.y + 166, 20, PAL.textDim);
  for (let i = 0; i < Math.min(5, ids.length); i++) {
    const y = b.y + 166 + i * 48;
    const id = ids[i];
    drawItemIcon(ctx, id, b.x + 48, y, 40);
    drawText(ctx, itemName(id), b.x + 80, y, 22, PAL.text);
    const n = id === 'egg' ? sm.eggs : id === 'milk' ? sm.milk : sm.harvested[id];
    drawText(ctx, 'x' + n, b.x + 300, y, 30, PAL.text, 'right');
  }
  const sx = b.x + 360;
  const stats = [
    ['SHIPPED', '+' + sm.shipped, PAL.good],
    ['SPENT', '-' + sm.spent, PAL.bad],
    ['COINS', String(sm.coins), PAL.coin],
    ['BEES SENT', String(sm.pollinated), PAL.bee],
    ['CROPS LOST', String(sm.scorched), sm.scorched > 0 ? PAL.bad : PAL.text],
  ];
  drawText(ctx, 'TODAY: ' + eventTitle(sm.event), sx, b.y + 126, 22, EVENT_INFO[sm.event.type].color);
  for (let i = 0; i < stats.length; i++) {
    const y = b.y + 170 + i * 44;
    drawText(ctx, stats[i][0], sx, y, 20, PAL.textDim);
    drawText(ctx, stats[i][1], b.x + b.w - 32, y, 30, stats[i][2], 'right');
  }
  const fy = b.y + 418;
  const fc = sm.forecast;
  drawPanel(ctx, { x: b.x + 24, y: fy, w: b.w - 48, h: sm.newSeason !== null ? 104 : 72 }, { edge: EVENT_INFO[fc.type].color, lineWidth: 3 });
  drawText(ctx, 'TOMORROW: ' + eventTitle(fc), b.x + 44, fy + 24, 22, EVENT_INFO[fc.type].color);
  drawText(ctx, eventLine(fc), b.x + 44, fy + 52, 17, PAL.text);
  if (sm.newSeason !== null) {
    const ns = SEASONS[sm.newSeason];
    drawText(ctx, ns.name + ' BEGINS: ' + ns.note + (sm.withered > 0 ? ' - ' + sm.withered + ' withered' : ''), b.x + 44, fy + 82, 17, ns.color);
  }
  drawButton(ctx, CONTINUE_BUTTON, 'NEXT DAY', 'ENTER or click', true, PAL.gold);
}

function drawYearEnd(ctx, S) {
  ctx.fillStyle = 'rgba(20, 30, 50, 0.6)';
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
  const b = SUMMARY_BOX;
  drawPanel(ctx, b, { fill: SCREEN_FILL, edge: PAL.gold, lineWidth: 5 });
  drawText(ctx, 'YEAR ONE COMPLETE', 640, b.y + 56, 44, PAL.gold, 'center');
  drawText(ctx, 'Four seasons in Honeyvale', 640, b.y + 100, 20, PAL.textDim, 'center');
  const y = S.yearLog;
  const rows = [
    ['FINAL COINS', String(S.coins), PAL.coin],
    ['TOTAL EARNED', String(y.earned), PAL.good],
    ['CROPS HARVESTED', String(y.harvested), PAL.text],
    ['CROPS POLLINATED', String(y.pollinated), PAL.bee],
    ['EGGS AND MILK', String(y.eggs + y.milk), PAL.text],
    ['STORMS WEATHERED', String(y.storms), '#9ec8ff'],
  ];
  for (let i = 0; i < rows.length; i++) {
    const ry = b.y + 160 + i * 52;
    drawText(ctx, rows[i][0], b.x + 60, ry, 24, PAL.textDim);
    drawText(ctx, rows[i][1], b.x + b.w - 60, ry, 36, rows[i][2], 'right');
  }
  drawButton(ctx, CONTINUE_BUTTON, 'PLAY AGAIN', 'ENTER or click', true, PAL.gold);
}

function drawPause(ctx) {
  ctx.fillStyle = 'rgba(20, 30, 50, 0.55)';
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
  drawPanel(ctx, { x: 440, y: 280, w: 400, h: 220 }, { fill: SCREEN_FILL, lineWidth: 5 });
  drawText(ctx, 'PAUSED', 640, 336, 48, PAL.gold, 'center');
  drawKeyCap(ctx, 'P', 520, 386, 30);
  drawText(ctx, 'resume', 562, 401, 22, PAL.text);
  drawKeyCap(ctx, 'R', 520, 436, 30);
  drawText(ctx, 'restart year', 562, 451, 22, PAL.text);
}
