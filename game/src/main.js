// Boot and main loop: update the farm, then draw world, crops, farmer, HUD and the active screen.

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const shotName = shotNameFromUrl();
const game = { S: null, frozen: false };

function fitCanvas() {
  const k = Math.min(window.innerWidth / SCREEN_W, window.innerHeight / SCREEN_H);
  canvas.style.width = Math.floor(SCREEN_W * k) + 'px';
  canvas.style.height = Math.floor(SCREEN_H * k) + 'px';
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
  drawSky(ctx, S);
  drawVolcano(ctx, S);
  drawGround(ctx, S);
  drawField(ctx, S);
  if (S.screen === 'play') drawTileCursor(ctx, S);
  drawCropsAndFarmer(ctx, S);
  drawWeather(ctx, S);
  drawDusk(ctx, S);
  drawParticles(ctx, S);
  drawHud(ctx, S);
  if (S.screen === 'title') drawTitleOverlay(ctx, S);
  else if (S.screen === 'market') drawMarket(ctx, S);
  else if (S.screen === 'summary') drawSummary(ctx, S);
  else if (S.screen === 'yearend') drawYearEnd(ctx, S);
  if (S.paused && S.screen === 'play') drawPause(ctx);
}

// Crops in rows above the farmer are drawn first, so the farmer stands in front of them.
function drawCropsAndFarmer(ctx, S) {
  const pr = Math.round((S.player.y - FIELD_Y - TILE / 2) / TILE);
  for (let r = 0; r < FIELD_ROWS; r++) {
    for (let c = 0; c < FIELD_COLS; c++) {
      const p = plotAt(S, c, r);
      if (p.plant) drawCrop(ctx, p.plant, FIELD_X + c * TILE + TILE / 2, FIELD_Y + (r + 1) * TILE, S.time);
    }
    if (r === pr) drawFarmer(ctx, S);
  }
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
    game.S.time = 1.3;
    game.frozen = true;
  } else {
    game.S = makeDemoFarm();
  }
  installInput(canvas, game);
  canvas.focus();
  window.ashfall = game;
  renderGame(ctx, game.S);
  window.shotReady = true;
  requestAnimationFrame(frame);
}

boot();
