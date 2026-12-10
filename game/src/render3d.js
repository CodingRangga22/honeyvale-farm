// One 3D frame of the farm, then the 2D labels that ride on it: building signs, x2 bee tags,
// milk bubbles over cows, the rocky-row price, floating numbers and the SPACE hint.

// Time of day: dawn, full day, golden hour, dusk, night. Each key sets the sky (top, middle,
// horizon), the ambient tint, the sun tint and the sun's direction.
function dayKeys(S) {
  const sky = seasonOf(S).sky;
  return [
    [360, ['#7aa8e0', '#ffc8a0', '#ffe6c8'], [0.9, 0.85, 0.9], [1.0, 0.8, 0.6], [-0.8, 0.35, 0.3]],
    [540, sky, [1, 1, 1], [1, 1, 1], [-0.7, 0.55, 0.22]],
    [900, sky, [1, 1, 1], [1, 1, 1], [-0.3, 0.62, 0.22]],
    [1050, ['#4f86d6', '#ffb870', '#ffe0a0'], [1.0, 0.86, 0.72], [1.3, 0.86, 0.5], [0.75, 0.42, 0.28]],
    [1170, ['#1f2a66', '#8a5a8a', '#f09a6a'], [0.62, 0.55, 0.75], [0.75, 0.42, 0.36], [0.85, 0.24, 0.2]],
    [1260, ['#070b24', '#141c44', '#26305a'], [0.38, 0.42, 0.64], [0.14, 0.16, 0.28], [0.3, 0.8, 0.3]],
    [1440, ['#070b24', '#141c44', '#26305a'], [0.38, 0.42, 0.64], [0.14, 0.16, 0.28], [0.3, 0.8, 0.3]],
  ];
}

const lerpN = function (a, b, t) { return a.map(function (v, i) { return v + (b[i] - v) * t; }); };

function isStormy(S) {
  const ev = S.todayEvent ? S.todayEvent.type : 'calm';
  return ev === 'storm' || ev === 'rain';
}

// A storm throws a lightning flash every few seconds.
function lightningOn(S) {
  return S.todayEvent && S.todayEvent.type === 'storm' && (S.time % 5) < 0.16;
}

function lightFor(S) {
  const keys = dayKeys(S);
  const m = Math.max(360, Math.min(1439, S.clock));
  let i = 0;
  while (i < keys.length - 2 && keys[i + 1][0] <= m) i++;
  const a = keys[i], b = keys[i + 1];
  const t = Math.round(Math.max(0, Math.min(1, (m - a[0]) / (b[0] - a[0]))) * 32) / 32;
  let sky = [0, 1, 2].map(function (k) { return mixColor(a[1][k].charAt(0) === '#' ? a[1][k] : a[1][k], b[1][k], t); });
  let amb = lerpN(a[2], b[2], t), sun = lerpN(a[3], b[3], t);
  const dir = lerpN(a[4], b[4], t);
  const night = Math.max(0, Math.min(1, (m - 1110) / 150));
  if (isStormy(S)) {
    const heavy = S.todayEvent.type === 'storm';
    sky = heavy ? ['#2a3242', '#3e4a5e', '#5a6678'] : ['#4a5a72', '#6a7a90', '#8a98aa'];
    amb = amb.map(function (v) { return v * (heavy ? 0.66 : 0.8); });
    sun = sun.map(function (v) { return v * (heavy ? 0.22 : 0.4); });
    if (lightningOn(S)) { amb = [1.5, 1.55, 1.75]; sky = ['#9aa8d0', '#c8d0f0', '#e8ecff']; }
  }
  return { sky: sky, amb: amb, sun: sun, dir: dir, night: night };
}

const WORLD_MOOD = { night: 0, storm: false };

function drawScene3D(S) {
  drawFarmstead3D(S);
  drawField3D(S);
  drawCursor3D(S);
  drawCrops3D(S);
  drawBeeTrail3D(S);
  drawFarmer3D(S);
}

// The scene is drawn twice: once from the sun into the shadow map, once from the camera.
function renderWorld3D(S) {
  const L = lightFor(S);
  const sky = L.sky;
  setLight(L.amb, L.sun, L.dir);
  aimCamera(S);
  WORLD_MOOD.night = L.night;
  WORLD_MOOD.storm = isStormy(S);
  beginShadowPass();
  drawScene3D(S);
  beginFrame3D(sky[0], sky[1], sky[2], sky[2]);
  drawScene3D(S);
}

function sign3D(ctx, text, x, y, z, color) {
  const p = project3D(x, y, z);
  if (p) drawSign(ctx, text, p.x, p.y, color);
}

function drawOverlay3D(ctx, S) {
  signsHidden = S.screen === 'title';
  if (!signsHidden) {
    sign3D(ctx, 'HOME', HOUSE.x + HOUSE.w / 2, 170, 240, PAL.text);
    sign3D(ctx, 'COOP', COOP.x + COOP.w / 2, 118, 240, PAL.text);
    sign3D(ctx, 'BARN', BARN.door.x, 196, 260, PAL.text);
  }
  const v = binValue(S);
  sign3D(ctx, v > 0 ? 'SHIP ' + v : 'SHIP BIN', SHIP_BIN.x + SHIP_BIN.w / 2, 64, SHIP_BIN.y + 30, PAL.gold);
  sign3D(ctx, 'MARKET', CART.x + CART.w / 2, 112, CART.y + 40, PAL.gold);
  if (S.cows === 0) sign3D(ctx, 'PASTURE', PASTURE.x + PASTURE.w / 2, 10, PASTURE.y + PASTURE.h / 2, PAL.textDim);
  for (let i = 0; i < S.cows; i++) {
    if (S.cowMilked[i]) continue;
    const c = cowSpot(i, S.time);
    const p = project3D(c.x, 80, c.y);
    if (!p) continue;
    ctx.fillStyle = '#fff6e0'; ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(p.x, p.y, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    drawMilkIcon(ctx, p.x, p.y, 8);
  }
  // Ripe crops the bees pollinated carry a x2 tag: their harvest is doubled.
  for (let r = 0; r < S.unlockedRows; r++) {
    for (let c = 0; c < FIELD_COLS; c++) {
      const pl = plotAt(S, c, r);
      if (!pl.bee || !pl.plant || pl.plant.dead || growthStage(pl.plant) < 4) continue;
      const p = project3D(FIELD_X + c * TILE + TILE / 2, 64, FIELD_Y + r * TILE + TILE / 2);
      if (!p) continue;
      drawPanel(ctx, { x: p.x - 26, y: p.y - 14, w: 52, h: 28 }, { fill: PAL.honey, edge: PAL.ink, lineWidth: 2.5, radius: 8, flat: true });
      drawText(ctx, 'x2', p.x, p.y + 1, 20, '#3a1e08', 'center');
    }
  }
  if (S.unlockedRows < FIELD_ROWS && S.screen !== 'title') {
    const p = project3D(FIELD_X + FIELD_COLS * TILE / 2, 14, FIELD_Y + S.unlockedRows * TILE + TILE / 2);
    if (p) {
      const w = 290;
      drawPanel(ctx, { x: p.x - w / 2, y: p.y - 18, w: w, h: 36 }, { edge: PAL.panelEdgeDim, lineWidth: 3 });
      drawText(ctx, 'ROCKY ROW - ' + EXPAND_COST + ' COINS', p.x, p.y, 17, PAL.textDim, 'center');
    }
  }
  for (const pt of S.particles) {
    if (pt.gx === undefined) continue;
    const base = project3D(pt.gx, pt.text ? 90 : 18, pt.gz);
    if (!base) continue;
    const x = base.x + (pt.x - pt.ix), y = base.y + (pt.y - pt.iy);
    ctx.globalAlpha = Math.max(0, Math.min(1, pt.life / pt.max * 1.6));
    if (pt.text) {
      // Harvest numbers sit on a dark pill; a bee-doubled harvest gets a honey pill and a bee.
      const w = textWidth(ctx, pt.text, 26) + (pt.bee ? 64 : 28);
      drawPanel(ctx, { x: x - w / 2, y: y - 22, w: w, h: 44 }, { fill: pt.bee ? '#b8650a' : PAL.panel, edge: pt.bee ? '#ffe680' : pt.color, lineWidth: 3, radius: 12 });
      drawText(ctx, pt.text, x + (pt.bee ? 16 : 0), y, 26, pt.bee ? '#fff6d0' : pt.color, 'center');
      if (pt.bee) drawBeeIcon(ctx, x - w / 2 + 24, y + 1, 12);
    }
    else { ctx.fillStyle = pt.color; ctx.fillRect(x - pt.size / 2, y - pt.size / 2, pt.size, pt.size); }
  }
  ctx.globalAlpha = 1;
  if (S.screen === 'play') {
    const it = nearestInteractable(S, 64);
    if (it) {
      const p = project3D(S.player.x, 190, S.player.y);
      if (p) {
        const w = textWidth(ctx, it.label, 16) + 92;
        drawPanel(ctx, { x: p.x - w / 2, y: p.y - 18, w: w, h: 36 }, { edge: PAL.gold, lineWidth: 3 });
        drawKeyCap(ctx, 'SPACE', p.x - w / 2 + 8, p.y - 13, 26);
        drawText(ctx, it.label, p.x + w / 2 - 12, p.y, 16, PAL.gold, 'right');
      }
    }
  }
}

// Mouse picking in 3D: places are hit near their projected centre, the field through the ground.
function interactableAtScreen(S, sx, sy) {
  let best = null, bestD = 70;
  for (const it of interactables(S)) {
    const h = it.kind === 'cow' ? 34 : it.kind === 'house' ? 70 : it.kind === 'cart' ? 50 : 24;
    const gx = it.box.x + it.box.w / 2, gz = it.box.y + it.box.h / 2;
    const p = project3D(gx, h, gz);
    if (!p) continue;
    const d = Math.hypot(p.x - sx, p.y - sy);
    if (d < bestD) { best = it; bestD = d; }
  }
  return best;
}

// Storm over the 3D farm: a dark veil, sheets of slanted rain and lightning bolts that light
// the whole valley for a moment.
function drawStorm3D(ctx, S) {
  if (!S.todayEvent || S.todayEvent.type !== 'storm' || S.screen === 'title') return;
  const t = S.time;
  ctx.save();
  ctx.fillStyle = 'rgba(16, 24, 44, 0.16)';
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
  ctx.strokeStyle = 'rgba(210, 228, 255, 0.5)'; ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 240; i++) {
    const x = (i * 97 + t * 420) % (SCREEN_W + 200) - 100;
    const y = (i * 53 + t * 900) % SCREEN_H;
    ctx.moveTo(x, y); ctx.lineTo(x - 18, y + 34);
  }
  ctx.stroke();
  if (lightningOn(S)) {
    ctx.fillStyle = 'rgba(235, 240, 255, 0.22)';
    ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
    // A jagged bolt from the clouds down behind the barn.
    let x = 1010, y = 96;
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5; ctx.shadowColor = '#b8d0ff'; ctx.shadowBlur = 18;
    ctx.beginPath(); ctx.moveTo(x, y);
    const steps = [[-26, 34], [18, 30], [-30, 36], [14, 28], [-22, 40], [10, 26]];
    for (const st of steps) { x += st[0]; y += st[1]; ctx.lineTo(x, y); }
    ctx.stroke();
  }
  ctx.restore();
}

// The farm view, or (key C) a close camera that follows Juno for a look at her and her bees.
const CAMERA_FARM = { eye: CAMERA.eye.slice(), target: CAMERA.target.slice(), fov: CAMERA.fov };

function aimCamera(S) {
  if (S.camZoom && S.screen !== 'title') {
    const p = S.player;
    const tx = Math.max(420, Math.min(860, p.x)), tz = p.y;
    CAMERA.target = [tx, 70, tz - 20];
    CAMERA.eye = [tx - 110, 250, tz + 430];
    CAMERA.fov = 0.7;
  } else {
    CAMERA.eye = CAMERA_FARM.eye.slice();
    CAMERA.target = CAMERA_FARM.target.slice();
    CAMERA.fov = CAMERA_FARM.fov;
  }
}
