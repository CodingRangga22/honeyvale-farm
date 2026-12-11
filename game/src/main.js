// Boot and main loop: update the farm, then draw world, crops, farmer, HUD and the active screen.

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const shotName = shotNameFromUrl();
const game = { S: null, frozen: false };

const worldCanvas = document.getElementById('world');
initGL3D(worldCanvas);

// Both layers (3D world below, 2D HUD above) scale together to fit the window.
function fitCanvas() {
  const k = Math.min(window.innerWidth / SCREEN_W, window.innerHeight / SCREEN_H);
  for (const c of [canvas, worldCanvas]) {
    c.style.width = Math.floor(SCREEN_W * k) + 'px';
    c.style.height = Math.floor(SCREEN_H * k) + 'px';
  }
  if (!GL3D.ok) worldCanvas.style.display = 'none';
}

function updateGame(S, dt) {
  S.time += dt;
  if (S.toast) { S.toast.t -= dt; if (S.toast.t <= 0) S.toast = null; }
  updateParticles(S, dt);
  if (S.screen === 'play' && !S.paused) {
    updatePlayer(S, dt);
    updateClock(S, dt);
  } else if (S.screen === 'title') {
    // The demo farmer idles on the title screen; time of day stands still.
    updatePlayer(S, dt);
  }
}

function renderGame(ctx, S) {
  ctx.clearRect(0, 0, SCREEN_W, SCREEN_H);
  if (GL3D.ok) {
    renderWorld3D(S);
    drawPost(ctx, S);
    drawOverlay3D(ctx, S);
    if (!(S.todayEvent && S.todayEvent.type === 'storm')) drawWeather(ctx, S);
    drawStorm3D(ctx, S);
  } else {
    drawSky(ctx, S);
    drawGround(ctx, S);
    drawFarmstead(ctx, S);
    drawBeehives(ctx, S);
    drawField(ctx, S);
    if (S.screen === 'play') drawTileCursor(ctx, S);
    drawCropsAndFarmer(ctx, S);
    drawWeather(ctx, S);
    drawDusk(ctx, S);
    drawParticles(ctx, S);
    if (S.screen === 'play') drawPlaceHint(ctx, S);
  }
  drawHud(ctx, S);
  if (S.screen === 'title') drawTitleOverlay(ctx, S);
  else if (S.screen === 'market') drawMarket(ctx, S);
  else if (S.screen === 'summary') drawSummary(ctx, S);
  else if (S.screen === 'yearend') drawYearEnd(ctx, S);
  if (S.paused && S.screen === 'play') drawPause(ctx);
}

// Crops in rows above the farmer's feet are drawn first, so the farmer stands in front of them.
// Above the field the farmer walks in front of the buildings; below it, in front of every crop.
function drawCropsAndFarmer(ctx, S) {
  const feetRow = Math.floor((S.player.y - FIELD_Y) / TILE);
  let drawn = false;
  if (feetRow < 0) { drawFarmer(ctx, S); drawn = true; }
  for (let r = 0; r < FIELD_ROWS; r++) {
    for (let c = 0; c < FIELD_COLS; c++) {
      const p = plotAt(S, c, r);
      if (!p.plant) continue;
      const x = FIELD_X + c * TILE + TILE / 2, y = FIELD_Y + (r + 1) * TILE - 4;
      ctx.save();
      ctx.translate(x, y); ctx.scale(CROP_SCALE, CROP_SCALE);
      drawCrop(ctx, p.plant, 0, 0, S.time);
      ctx.restore();
      if (p.bee && !p.plant.dead && (c + r) % 2 === 0) drawBeeIcon(ctx, x + Math.sin(S.time * 3 + c) * 16, y - 48 + Math.cos(S.time * 4 + r) * 6, 7);
    }
    if (!drawn && r === feetRow) { drawFarmer(ctx, S); drawn = true; }
  }
  if (!drawn) drawFarmer(ctx, S);
}

let lastFrame = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000 || 0);
  lastFrame = now;
  try {
    if (!game.frozen) updateGame(game.S, dt);
    renderGame(ctx, game.S);
  } catch (err) {
    console.error(err);
  }
  requestAnimationFrame(frame);
}

function boot() {
  fitCanvas();
  window.addEventListener('resize', fitCanvas);
  if (shotName) {
    game.S = stageScene(shotName) || makeDemoFarm();
    game.S.time = game.S.shotTime || 1.3;
    game.frozen = true;
  } else {
    game.S = makeDemoFarm();
  }
  installInput(canvas, game);
  canvas.focus();
  window.honeyvale = game;
  renderGame(ctx, game.S);
  window.shotReady = true;
  requestAnimationFrame(frame);
}

boot();
