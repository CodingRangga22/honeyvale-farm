// What each tool does to a field plot: hoe, watering can, seed bag, harvest sickle and bee jar.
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
  S.player.pour = false;
  let done = false;
  if (tool.id === 'hoe') done = actHoe(S, plot, col, row);
  else if (tool.id === 'can') done = actWater(S, col, row);
  else if (tool.id === 'seed') done = actPlant(S, plot, col, row);
  else if (tool.id === 'sickle') done = actHarvest(S, plot, col, row);
  else if (tool.id === 'bees') { done = actReleaseBees(S, plot, col, row); S.player.pour = done; }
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
  return crop.yield * (plot.bee ? BEE_YIELD_MULT : 1);
}

function actHarvest(S, plot, col, row) {
  if (!plot.plant) { showToast(S, 'Nothing to cut here', PAL.textDim); return false; }
  if (plot.plant.dead) {
    plot.plant = null; plot.scorch = 0;
    burst(S, col, row, PAL.soilDry, 8);
    playSound('hoe');
    return true;
  }
  if (growthStage(plot.plant) < 4) { showToast(S, 'Not ripe yet', PAL.textDim); return false; }
  const id = plot.plant.id;
  const n = harvestYield(plot);
  addCount(S.harvest, id, n);
  addCount(S.log.harvested, id, n);
  logYear(S, 'harvested', n);
  addCount(S.seasonLog.crops, id, n);
  if (plot.bee) { S.seasonLog.beeBonus += n / 2; S.seasonLog.beeHarvests++; }
  plot.plant = null;
  plot.bee = false;
  const doubled = n > CROP_BY_ID[id].yield;
  floatText(S, col, row, '+' + n + ' ' + CROP_BY_ID[id].short + (doubled ? ' x2' : ''), PAL.gold);
  if (doubled) S.particles[S.particles.length - 1].bee = true;
  burst(S, col, row, CROP_BY_ID[id].fruit, 14);
  playSound('harvest');
  return true;
}

// Release a jar of bees on a growing crop: the bees pollinate it and the harvest doubles.
// The last few plots the bees reached; only these show the x2 badge, so it stays readable.
const BEE_RECENT = [];
function noteBees(plot) {
  const i = BEE_RECENT.indexOf(plot);
  if (i >= 0) BEE_RECENT.splice(i, 1);
  BEE_RECENT.push(plot);
  if (BEE_RECENT.length > 3) BEE_RECENT.shift();
}

function actReleaseBees(S, plot, col, row) {
  if (!plot.plant || plot.plant.dead) { showToast(S, 'Bees need a growing crop to pollinate', PAL.bad); playSound('deny'); return false; }
  if (plot.bee) { showToast(S, 'Already pollinated', PAL.textDim); return false; }
  if (S.beeJars <= 0) { showToast(S, 'No bee jars: hives fill 1 each morning, or buy one', PAL.bad); playSound('deny'); return false; }
  S.beeJars--;
  plot.bee = true;
  noteBees(plot);
  S.log.pollinated++;
  logYear(S, 'pollinated', 1);
  burst(S, col, row, PAL.bee, 12);
  playSound('bees');
  return true;
}

// SPACE: talk to or use what the farmer stands at (bin, cart, house door, cow), else swing the
// selected tool at the field tile in front of the farmer.
function useAction(S) {
  const it = nearestInteractable(S, 64);
  if (it) return interact(S, it);
  const t = frontTile(S);
  if (!plotAt(S, t.col, t.row)) { showToast(S, 'Face a field plot to use the ' + TOOLS[S.tool].name, PAL.textDim); return false; }
  return useTool(S, t.col, t.row);
}

function setFacing(p, dx, dy) {
  if (Math.abs(dx) > Math.abs(dy)) { p.dir = dx > 0 ? 'right' : 'left'; p.face = dx > 0 ? 1 : -1; }
  else if (dy !== 0) p.dir = dy > 0 ? 'down' : 'up';
}

// Mouse: walk to the spot below a plot, face it and use the tool; or walk to a place and use it.
function walkThenUse(S, col, row) {
  const c = tileCenter(col, row + 1);
  S.player.path = { x: c.x, y: c.y + 4, dir: 'up', tile: { col: col, row: row } };
}

function walkThenInteract(S, it) {
  S.player.path = { x: it.x, y: it.y, dir: it.kind === 'house' ? 'up' : null, target: it };
}

function finishPath(S) {
  const p = S.player;
  const path = p.path;
  p.path = null;
  if (path.dir) p.dir = path.dir;
  if (path.tile) useTool(S, path.tile.col, path.tile.row);
  else if (path.target) interact(S, path.target);
}

function updatePlayer(S, dt) {
  const p = S.player;
  p.moving = false;
  if (p.path) {
    const dx = p.path.x - p.x, dy = p.path.y - p.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 3) { p.x = p.path.x; p.y = p.path.y; finishPath(S); }
    else {
      const step = Math.min(dist, WALK_SPEED * 1.6 * dt);
      p.x += dx / dist * step; p.y += dy / dist * step;
      setFacing(p, dx, dy);
      p.moving = true; p.pour = false;
    }
  } else {
    let mx = 0, my = 0;
    const k = S.keys;
    if (k.left) mx -= 1;
    if (k.right) mx += 1;
    if (k.up) my -= 1;
    if (k.down) my += 1;
    if (mx || my) {
      const len = Math.hypot(mx, my);
      const vx = mx / len * WALK_SPEED * dt, vy = my / len * WALK_SPEED * dt;
      if (!feetBlocked(p.x + vx, p.y)) p.x += vx;
      if (!feetBlocked(p.x, p.y + vy)) p.y += vy;
      setFacing(p, mx, my);
      p.moving = true; p.pour = false;
    }
  }
  if (p.moving) p.walkT += dt * 12;
  if (p.swing > 0) p.swing = Math.max(0, p.swing - dt * 3.2);
}

function burst(S, col, row, color, count) {
  const c = tileCenter(col, row);
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = 60 + Math.random() * 120;
    S.particles.push({ x: c.x, y: c.y + 10, gx: c.x, gz: c.y, ix: c.x, iy: c.y + 10, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, life: 0.7, max: 0.7, color: color, size: 4 + Math.random() * 4 });
  }
}

function floatText(S, col, row, text, color) {
  const c = tileCenter(col, row);
  S.particles.push({ x: c.x, y: c.y - 30, gx: c.x, gz: c.y, ix: c.x, iy: c.y - 60, vx: 0, vy: -50, life: 1.4, max: 1.4, color: color, text: text });
}
