// Keyboard and mouse: both play the whole game. Keys map to the same actions the buttons do.

function installInput(canvas, game) {
  window.addEventListener('keydown', function (e) {
    unlockAudio();
    const dir = moveKeyDir(e.key);
    if (dir && game.S.screen === 'play' && !game.S.paused) {
      game.S.keys[dir] = true;
      game.S.player.path = null;
      e.preventDefault();
      return;
    }
    if (e.repeat) return;
    if (handleKey(game, e.key, e.code)) e.preventDefault();
  });
  window.addEventListener('keyup', function (e) {
    const dir = moveKeyDir(e.key);
    if (dir) game.S.keys[dir] = false;
  });
  window.addEventListener('blur', function () { game.S.keys = {}; });
  canvas.addEventListener('mousedown', function (e) {
    unlockAudio();
    canvas.focus();
    const pt = canvasPoint(canvas, e);
    handleClick(game, pt.x, pt.y);
    e.preventDefault();
  });
  canvas.addEventListener('mousemove', function (e) {
    const pt = canvasPoint(canvas, e);
    const g = pointerGround(pt.x, pt.y);
    game.S.hoverTile = game.S.screen === 'play' ? fieldTileAt(g.x, g.y) : null;
  });
  canvas.addEventListener('mouseleave', function () { game.S.hoverTile = null; });
}

const MOVE_KEYS = { ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right', ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down' };

function moveKeyDir(key) {
  return MOVE_KEYS[key] || null;
}

// Where a canvas point lands on the farm floor: through the 3D camera, or 1:1 in the 2D view.
function pointerGround(x, y) {
  if (GL3D.ok && GL3D.inv) return screenToGround(x, y);
  return { x: x, y: y };
}

function canvasPoint(canvas, e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * (SCREEN_W / r.width), y: (e.clientY - r.top) * (SCREEN_H / r.height) };
}

function fieldTileAt(x, y) {
  const col = Math.floor((x - FIELD_X) / TILE);
  const row = Math.floor((y - FIELD_Y) / TILE);
  if (col < 0 || row < 0 || col >= FIELD_COLS || row >= FIELD_ROWS) return null;
  return { col: col, row: row };
}

// A new year always starts from day 1 with an empty field; the title shows the demo farm.
function startPlaying(game) {
  const muted = game.S.muted;
  game.S = newGame(DEMO_SEED + 1);
  game.S.muted = muted;
  startDay(game.S);
  playSound('fanfare');
}

function restartYear(game) {
  const muted = game.S.muted;
  game.S = makeDemoFarm();
  game.S.muted = muted;
  playSound('click');
}

function cycleSeed(S, dir) {
  S.seedIndex += dir;
  selectedSeedId(S);
  S.tool = 2;
  playSound('click');
}

function handleKey(game, key, code) {
  const S = game.S;
  const k = key.length === 1 ? key.toLowerCase() : key;
  if (k === 'm') { toggleMute(S); return true; }
  if (S.screen === 'title') {
    if (k === 'Enter' || k === ' ') { startPlaying(game); return true; }
    return false;
  }
  if (S.screen === 'summary') {
    if (k === 'Enter' || k === ' ') { startDay(S); return true; }
    return false;
  }
  if (S.screen === 'yearend') {
    if (k === 'Enter' || k === ' ' || k === 'r') { restartYear(game); return true; }
    return false;
  }
  if (S.screen === 'market') {
    const n = marketRows(S).length;
    if (k === 'ArrowUp' || k === 'w') { S.shopIndex = (S.shopIndex + n - 1) % n; playSound('click'); return true; }
    if (k === 'ArrowDown' || k === 's') { S.shopIndex = (S.shopIndex + 1) % n; playSound('click'); return true; }
    if (k === 'Enter' || k === ' ') { buyRow(S, marketRows(S)[S.shopIndex]); return true; }
    if (k === 'b' || k === 'Escape') { closeMarket(S); return true; }
    return false;
  }
  // Play screen.
  if (k === 'p' || k === 'Escape') { S.paused = !S.paused; playSound('click'); return true; }
  if (S.paused) {
    if (k === 'r') { restartYear(game); return true; }
    return false;
  }
  if (k >= '1' && k <= '5') { S.tool = Number(k) - 1; playSound('click'); return true; }
  if (k === ' ' || k === 'j' || k === 'Enter') { useAction(S); return true; }
  if (k === 'q') { cycleSeed(S, -1); return true; }
  if (k === 'e') { cycleSeed(S, 1); return true; }
  if (k === 'b') { openMarket(S); return true; }
  if (k === 'z') { endDay(S, 'sleep'); return true; }
  if (k === 'h') { S.showHelp = !S.showHelp; playSound('click'); return true; }
  // C cycles the camera: whole farm, mid shot following Juno, close-up.
  if (k === 'c') { S.camZoom = ((S.camZoom | 0) + 1) % 3; playSound('click'); return true; }
  return false;
}

function handleClick(game, x, y) {
  const S = game.S;
  if (S.screen === 'title') { startPlaying(game); return; }
  if (S.screen === 'summary') { if (pointIn(CONTINUE_BUTTON, x, y)) startDay(S); return; }
  if (S.screen === 'yearend') { if (pointIn(CONTINUE_BUTTON, x, y)) restartYear(game); return; }
  if (S.screen === 'market') {
    if (pointIn(CLOSE_BUTTON, x, y) || !pointIn(MARKET_BOX, x, y)) { closeMarket(S); return; }
    const i = marketRowAt(S, x, y);
    if (i >= 0) { S.shopIndex = i; buyRow(S, marketRows(S)[i]); }
    return;
  }
  if (S.paused) { S.paused = false; return; }
  for (let i = 0; i < TOOLS.length; i++) {
    if (pointIn(toolbarSlot(i), x, y)) { S.tool = i; playSound('click'); return; }
  }
  if (pointIn(LAYOUT.marketButton, x, y)) { openMarket(S); return; }
  if (pointIn(LAYOUT.sleepButton, x, y)) { endDay(S, 'sleep'); return; }
  if (pointIn(LAYOUT.seedPanel, x, y)) {
    const start = seedChipStart(S);
    for (let k = 0; k < 4; k++) {
      if (pointIn(seedChipBox(k), x, y) && start + k < seedChoices(S).length) { S.seedIndex = start + k; S.tool = 2; playSound('click'); }
    }
    return;
  }
  if (pointIn(helpChipBox(S), x, y)) { S.showHelp = !S.showHelp; playSound('click'); return; }
  // Clicks on other HUD cards do nothing on the farm behind them.
  for (const k of ['dayPanel', 'coinPanel', 'eventPanel', 'harvestPanel']) if (pointIn(LAYOUT[k], x, y)) return;
  // The field is flat ground in front of every building, so a click on it is always a plot.
  const g = pointerGround(x, y);
  const tile = fieldTileAt(g.x, g.y);
  if (tile) { walkThenUse(S, tile.col, tile.row); return; }
  const it = GL3D.ok ? interactableAtScreen(S, x, y) : interactableAt(S, x, y);
  if (it) { walkThenInteract(S, it); return; }
  // Anywhere else on the farm: walk there.
  if (!feetBlocked(g.x, g.y)) S.player.path = { x: g.x, y: g.y, dir: null };
}
