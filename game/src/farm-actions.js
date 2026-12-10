// What each tool does to a field plot: hoe, watering can, seed bag, harvest sickle and ash scoop.
// Every action spends energy; at 0 energy the farmer must sleep.

function plotLocked(S, row) {
  return row >= S.unlockedRows;
}

function useTool(S, col, row) {
  const plot = plotAt(S, col, row);
  if (!plot) return false;
  if (plotLocked(S, row)) { showToast(S, 'Rocky land: buy FIELD in the market', PAL.bad); playSound('deny'); return false; }
  const tool = TOOLS[S.tool];
  if (S.energy < tool.energy) { showToast(S, 'Too tired! Press Z to sleep', PAL.bad); playSound('deny'); return false; }
  S.player.swing = 1;
  S.player.face = col >= S.player.col ? 1 : -1;
  let done = false;
  if (tool.id === 'hoe') done = actHoe(S, plot, col, row);
  else if (tool.id === 'can') done = actWater(S, col, row);
  else if (tool.id === 'seed') done = actPlant(S, plot, col, row);
  else if (tool.id === 'sickle') done = actHarvest(S, plot, col, row);
  else if (tool.id === 'ash') done = actSpreadAsh(S, plot, col, row);
  if (done) S.energy = Math.max(0, S.energy - tool.energy);
  return done;
}

function actHoe(S, plot, col, row) {
  if (plot.plant && plot.plant.dead) {
    plot.plant = null; plot.scorch = 0;
    burst(S, col, row, PAL.soilDry, 10);
    playSound('hoe');
    return true;
  }
  if (plot.tilled) { showToast(S, 'Already tilled', PAL.textDim); return false; }
  plot.tilled = true;
  burst(S, col, row, PAL.groundDark, 12);
  playSound('hoe');
  return true;
}

function waterTargets(S, col, row) {
  if (S.canLevel === 0) return [[col, row]];
  return [[col - 1, row], [col, row], [col + 1, row]];
}

function actWater(S, col, row) {
  let any = false;
  for (const t of waterTargets(S, col, row)) {
    const p = plotAt(S, t[0], t[1]);
    if (!p || plotLocked(S, t[1]) || !p.tilled || p.watered) continue;
    p.watered = true;
    any = true;
    S.log.watered++;
    burst(S, t[0], t[1], PAL.water, 8);
  }
  if (any) playSound('water');
  else showToast(S, 'Water tilled soil that is still dry', PAL.textDim);
  return any;
}

function actPlant(S, plot, col, row) {
  const id = selectedSeedId(S);
  if (!plot.tilled) { showToast(S, 'Till the soil first (1 HOE)', PAL.bad); playSound('deny'); return false; }
  if (plot.plant) { showToast(S, 'Something already grows here', PAL.textDim); return false; }
  if (!id || !S.seeds[id]) { showToast(S, 'No seeds: buy some in the MARKET (B)', PAL.bad); playSound('deny'); return false; }
  const crop = CROP_BY_ID[id];
  if (!cropInSeason(crop, seasonIndexOf(S.day))) { showToast(S, crop.short + ' will not grow in ' + seasonOf(S).name, PAL.bad); playSound('deny'); return false; }
  plot.plant = { id: id, growth: 0, dead: false };
  addCount(S.seeds, id, -1);
  S.log.planted++;
  burst(S, col, row, '#c98a4a', 6);
  playSound('plant');
  return true;
}

function harvestYield(plot) {
  const crop = CROP_BY_ID[plot.plant.id];
  return crop.yield * (plot.ash ? ASH_YIELD_MULT : 1);
}

function actHarvest(S, plot, col, row) {
  if (!plot.plant) { showToast(S, 'Nothing to cut here', PAL.textDim); return false; }
  if (plot.plant.dead) {
    plot.plant = null; plot.scorch = 0;
    burst(S, col, row, PAL.ash, 8);
    playSound('hoe');
    return true;
  }
  if (growthStage(plot.plant) < 4) { showToast(S, 'Not ripe yet', PAL.textDim); return false; }
  const id = plot.plant.id;
  const n = harvestYield(plot);
  addCount(S.harvest, id, n);
  addCount(S.log.harvested, id, n);
  S.yearLog.harvested += n;
  plot.plant = null;
  plot.ash = false;
  floatText(S, col, row, '+' + n + (n > CROP_BY_ID[id].yield ? ' ASH x2' : ''), PAL.gold);
  burst(S, col, row, CROP_BY_ID[id].fruit, 14);
  playSound('harvest');
  return true;
}

function actSpreadAsh(S, plot, col, row) {
  if (!plot.tilled) { showToast(S, 'Ash goes on tilled soil', PAL.bad); playSound('deny'); return false; }
  if (plot.ash) { showToast(S, 'This soil is already ashed', PAL.textDim); return false; }
  if (S.ashBin <= 0) { showToast(S, 'Ash bin empty: wait for an eruption or buy ash', PAL.bad); playSound('deny'); return false; }
  S.ashBin--;
  plot.ash = true;
  S.log.ashed++;
  burst(S, col, row, PAL.ashLight, 12);
  playSound('ash');
  return true;
}

// Grid walking: one tile per step, tweened in the update loop.
function stepPlayer(S, dc, dr) {
  const p = S.player;
  if (dc !== 0) p.face = dc > 0 ? 1 : -1;
  const col = Math.max(0, Math.min(FIELD_COLS - 1, p.col + dc));
  const row = Math.max(0, Math.min(FIELD_ROWS - 1, p.row + dr));
  p.col = col; p.row = row;
  p.path = null;
}

function walkThenUse(S, col, row) {
  S.player.path = { col: col, row: row, use: true };
  if (col !== S.player.col) S.player.face = col > S.player.col ? 1 : -1;
  S.player.col = col; S.player.row = row;
}

function updatePlayer(S, dt) {
  const p = S.player;
  const target = tileCenter(p.col, p.row);
  const dx = target.x - p.x;
  const dy = target.y - p.y;
  const dist = Math.hypot(dx, dy);
  const speed = 520;
  if (dist > 1) {
    const step = Math.min(dist, speed * dt);
    p.x += (dx / dist) * step;
    p.y += (dy / dist) * step;
    p.walkT += dt * 10;
  } else {
    p.x = target.x; p.y = target.y;
    if (p.path && p.path.use) { p.path = null; useTool(S, p.col, p.row); }
  }
  if (p.swing > 0) p.swing = Math.max(0, p.swing - dt * 3.2);
}

function burst(S, col, row, color, count) {
  const c = tileCenter(col, row);
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = 60 + Math.random() * 120;
    S.particles.push({ x: c.x, y: c.y + 10, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, life: 0.7, max: 0.7, color: color, size: 4 + Math.random() * 4 });
  }
}

function floatText(S, col, row, text, color) {
  const c = tileCenter(col, row);
  S.particles.push({ x: c.x, y: c.y - 30, vx: 0, vy: -50, life: 1.4, max: 1.4, color: color, text: text });
}
