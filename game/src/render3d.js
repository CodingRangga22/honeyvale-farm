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
  return S.todayEvent && S.todayEvent.type === 'storm' && (S.time % 5) < 0.16 && !snowingNow(S);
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
    if (lightningOn(S)) { amb = amb.map(function (v) { return v * 1.15; }); sky = ['#7a88b8', '#b8c4ec', '#dfe6ff']; }
  }
  return { sky: sky, amb: amb, sun: sun, dir: dir, night: night };
}

const WORLD_MOOD = { night: 0, storm: false, skyLow: '#c8e0f0' };

// A branching bolt drawn in the 3D sky far behind the farm, so hills and roofs stand in front.
function drawLightning3D(S) {
  if (!lightningOn(S)) return;
  const rnd = seededRandom(Math.floor(S.time / 5) * 7919 + 17);
  const seg = function (a, b, w) {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const ang = Math.atan2(-dx, dy), len = Math.hypot(dx, dy);
    drawMesh('box', M(a[0], a[1], a[2], w, len, w, 0, 0, ang), '#ffffff', 1, 1);
    drawMesh('box', M(a[0], a[1], a[2] + 2, w * 4, len, 2, 0, 0, ang), '#a8c4ff', 0.35, 1);
  };
  const grow = function (x, y, len, w, depth) {
    let p = [x, y, -170];
    const steps = Math.round(len / 90);
    for (let i = 0; i < steps; i++) {
      const q = [p[0] + (rnd() - 0.5) * 110 - depth * 30, p[1] - 60 - rnd() * 60, -170];
      seg(p, q, w);
      if (depth < 2 && rnd() < 0.3) grow(q[0], q[1], len * 0.35, w * 0.6, depth + 1);
      p = q;
      if (p[1] < 0) break;
    }
  };
  GL3D.noBloom = true;
  // It strikes just behind the farm, between the cottage and the barn.
  grow(610, 1500, 1500, 11, 0);
  GL3D.noBloom = false;
}

function drawScene3D(S) {
  drawFarmstead3D(S);
  drawField3D(S);
  drawCursor3D(S);
  drawCrops3D(S);
  drawBeeTrail3D(S);
  drawFarmer3D(S);
}

// The scene is drawn twice: once from the sun into the shadow map, once from the camera.
function renderWorld3D(S0) {
  // While the night's summary is up, the world still shows that evening, not the next morning.
  let S = S0;
  if (S0.screen === 'summary' && S0.summary) { S = Object.create(S0); S.day = S0.summary.day; S.clock = 20 * 60; }
  const L = lightFor(S);
  const sky = L.sky;
  setLight(L.amb, L.sun, L.dir);
  aimCamera(S);
  WORLD_MOOD.night = L.night;
  WORLD_MOOD.storm = isStormy(S);
  WORLD_MOOD.skyLow = sky[2];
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
  // Name tags never sit on the farmer: a tag within 2 m of her, or near her head on screen,
  // is left out.
  const head = project3D(S.player.x, 112, S.player.y);
  const tag = function (text, x, y, z, color) {
    // Staged screenshots can leave the name tags out (S.hideTags).
    if (S.hideTags) return;
    if (Math.hypot(x - S.player.x, z - S.player.y) < 128) return;
    const p = project3D(x, y, z);
    // Tags under the top HUD row or at the frame edge are left out too.
    if (!p || p.y < 112 || p.x < 60 || p.x > SCREEN_W - 60 || (head && Math.abs(p.x - head.x) < 90 && Math.abs(p.y - head.y) < 60)) return;
    drawSign(ctx, text, p.x, p.y, color);
  };
  if (!signsHidden) {
    tag('HOME', HOUSE.door.x, 200, 282, PAL.text);
    tag('COOP', COOP.x + COOP.w / 2, 150, 280, PAL.text);
    tag('BARN', BARN.door.x, 268, 280, PAL.text);
  }
  const v = binValue(S);
  tag(v > 0 ? 'SHIP ' + v : 'SHIP BIN', SHIP_BIN.x + SHIP_BIN.w / 2, 88, SHIP_BIN.y + 30, PAL.gold);
  tag('MARKET', CART.x + CART.w / 2 + 6, 176, CART.y + 40, PAL.gold);
  if (S.cows === 0) sign3D(ctx, 'PASTURE', PASTURE.x + PASTURE.w / 2, 10, PASTURE.y + PASTURE.h / 2, PAL.textDim);
  for (let i = 0; i < S.cows; i++) {
    if (S.cowMilked[i]) continue;
    const c = cowSpot(i, S.time);
    const p = project3D(c.x + COW_DX, 120, c.y);
    if (!p) continue;
    ctx.fillStyle = '#fff6e0'; ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(p.x, p.y, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    drawMilkIcon(ctx, p.x, p.y, 8);
  }
  // The plots the bees just pollinated (at most 3) carry a x2 tag: their harvest is doubled.
  for (const pl of BEE_RECENT) {
    {
      const i = S.plots.indexOf(pl);
      if (i < 0 || !pl.bee || !pl.plant || pl.plant.dead) continue;
      const c = i % FIELD_COLS, r = Math.floor(i / FIELD_COLS);
      const st = growthStage(pl.plant);
      const top = pl.plant.id === 'corn' ? 40 + st * 28 : 24 + st * 10;
      const p = project3D(FIELD_X + c * TILE + TILE / 2, top, FIELD_Y + r * TILE + TILE / 2);
      if (!p || p.x < 50 || p.x > SCREEN_W - 50 || p.y > 660 || (head && Math.abs(p.x - head.x) < 40 && Math.abs(p.y - head.y) < 50)) continue;
      const k = 0.84;
      const w = 52 * k, h = 28 * k;
      drawPanel(ctx, { x: p.x - w / 2, y: p.y - h / 2, w: w, h: h }, { fill: PAL.honey, edge: PAL.ink, lineWidth: 2.5, radius: 8, flat: true });
      drawText(ctx, 'x2', p.x, p.y + 1, Math.round(20 * k), '#3a1e08', 'center');
    }
  }
  if (S.unlockedRows < FIELD_ROWS && S.screen !== 'title' && !S.hideTags) {
    const p = project3D(FIELD_X + FIELD_COLS * TILE / 2, 14, FIELD_Y + S.unlockedRows * TILE + TILE / 2);
    if (p) {
      const w = 290;
      drawPanel(ctx, { x: p.x - w / 2, y: p.y - 18, w: w, h: 36 }, { edge: PAL.panelEdgeDim, lineWidth: 3 });
      drawText(ctx, 'ROCKY ROW - ' + EXPAND_COST + ' COINS', p.x, p.y, 17, PAL.textDim, 'center');
    }
  }
  for (const pt of S.particles) {
    if (pt.gx === undefined) continue;
    const base = project3D(pt.gx, pt.text ? 76 : 18, pt.gz);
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
      const p = project3D(S.player.x, 150, S.player.y);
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
    const h = it.kind === 'cow' ? 70 : it.kind === 'house' ? 90 : it.kind === 'cart' ? 70 : 30;
    const gx = it.box.x + it.box.w / 2 + (it.kind === 'cow' ? COW_DX : 0), gz = it.box.y + it.box.h / 2;
    const p = project3D(gx, h, gz);
    if (!p) continue;
    const d = Math.hypot(p.x - sx, p.y - sy);
    if (d < bestD) { best = it; bestD = d; }
  }
  return best;
}

// Storm over the 3D farm: a dark veil, sheets of slanted rain, splashes on the soil and,
// every few seconds, a branching lightning bolt with a flash that lights the whole valley.
function drawStorm3D(ctx, S) {
  // On the last night of Fall the storm turns to the first snow.
  if (!S.todayEvent || S.todayEvent.type !== 'storm' || S.screen === 'title' || snowingNow(S)) return;
  const t = S.time;
  ctx.save();
  ctx.fillStyle = 'rgba(14, 20, 38, 0.04)';
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
  // Two layers of rain: long faint streaks far off, heavier ones close.
  for (const layer of [[220, 0.2, 1.5, 26, 700], [130, 0.4, 2.4, 44, 1100]]) {
    ctx.strokeStyle = 'rgba(214, 228, 255, ' + layer[1] + ')';
    ctx.lineWidth = layer[2];
    ctx.beginPath();
    for (let i = 0; i < layer[0]; i++) {
      const x = (i * 97 + t * 380) % (SCREEN_W + 240) - 120;
      const y = (i * 53 + t * layer[4]) % (SCREEN_H + 60) - 30;
      ctx.moveTo(x, y); ctx.lineTo(x - layer[3] * 0.45, y + layer[3]);
    }
    ctx.stroke();
  }
  // Splashes on the field and the road.
  ctx.strokeStyle = 'rgba(220, 235, 255, 0.7)'; ctx.lineWidth = 1.5;
  for (let i = 0; i < 46; i++) {
    const ph = (t * 3 + i * 0.37) % 1;
    const gx = FIELD_X - 60 + ((i * 131) % (FIELD_COLS * TILE + 120)), gz = FIELD_Y - 40 + ((i * 89) % (FIELD_ROWS * TILE + 60));
    const p = project3D(gx, 13, gz);
    if (!p) continue;
    const r = 2 + ph * 7;
    ctx.globalAlpha = 1 - ph;
    ctx.beginPath(); ctx.ellipse(p.x, p.y, r, r * 0.4, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  if (lightningOn(S)) {
    // The flash lights the sky most, fading toward the ground.
    const fl = ctx.createLinearGradient(0, 0, 0, SCREEN_H);
    fl.addColorStop(0, 'rgba(235, 240, 255, 0.5)');
    fl.addColorStop(0.35, 'rgba(235, 240, 255, 0.1)');
    fl.addColorStop(1, 'rgba(235, 240, 255, 0)');
    ctx.fillStyle = fl;
    ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
    // A jagged, forked bolt strikes behind the barn.
    const seed = S.day * 13 + Math.floor(S.time / 5);
    drawLightningBolt(ctx, 960 + (seed % 5) * 24, -10, 190, seed);
  }
  ctx.restore();
}

// A branching bolt: a jagged main channel from the cloud base to the hills, with forks.
function drawLightningBolt(ctx, x, y, bottom, seed) {
  const rnd = seededRandom(seed * 7919 + 17);
  const paths = [];
  const grow = function (x0, y0, len, width, depth) {
    const pts = [[x0, y0]];
    let px = x0, py = y0;
    const steps = Math.round(len / 26);
    for (let i = 0; i < steps; i++) {
      px += (rnd() - 0.5) * 70 - (depth ? 14 : 0);
      py += 16 + rnd() * 18;
      pts.push([px, py]);
      if (depth < 2 && rnd() < 0.34) grow(px, py, len * 0.45, width * 0.55, depth + 1);
    }
    paths.push([pts, width]);
  };
  grow(x, y, bottom - y, 7, 0);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const pass of [[18, 'rgba(160, 190, 255, 0.28)'], [6, 'rgba(210, 225, 255, 0.6)'], [1, '#ffffff']]) {
    ctx.strokeStyle = pass[1];
    for (const pth of paths) {
      ctx.lineWidth = pass[0] === 1 ? pth[1] : pth[1] + pass[0] * (pth[1] / 5);
      ctx.beginPath();
      ctx.moveTo(pth[0][0][0], pth[0][0][1]);
      for (const q of pth[0]) ctx.lineTo(q[0], q[1]);
      ctx.stroke();
    }
  }
}

// All cameras look down on the field from a high 3/4 angle (45-50 degrees), so the tilled
// plots fill the frame and read at thumbnail size. The land beyond the buildings curves away
// (CAMERA.bend, see gl-core.js), so the sky, hills and mountains still show behind the farm.
// Key C cycles: whole farm, a mid shot that follows Juno, and a close-up.
const CAMERA_FARM = { eye: [640, 520, 1000], target: [640, 0, 450], fov: 0.72, shift: -0.05 };
const FAR_BEND = [-260, 0.0009, 500];

function aimCamera(S) {
  const p = S.player;
  CAMERA.bend = FAR_BEND;
  if (S.camZoom === 1 && S.screen !== 'title') {
    // Mid: the whole field fills the frame; it drifts a little with Juno.
    const dx = Math.max(-70, Math.min(70, (p.x - 640) * 0.35)), dz = Math.max(-40, Math.min(40, (p.y - 476) * 0.3));
    CAMERA.target = [640 + dx, 0, 476 + dz];
    CAMERA.eye = [640 + dx, 450, 925 + dz];
    CAMERA.fov = 0.65;
    CAMERA.shift = 0;
  } else if (S.camZoom && S.screen !== 'title') {
    // Close: a few plots round Juno.
    // It leads a little in the direction she faces (staged shots may set S.camLead).
    const lead = S.camLead !== undefined ? S.camLead : (p.dir === 'right' ? 50 : p.dir === 'left' ? -50 : 0);
    const tx = Math.max(420, Math.min(860, p.x + lead)), tz = Math.max(360, Math.min(600, p.y + (S.camLeadZ || 0)));
    CAMERA.target = [tx, 30, tz - 20];
    CAMERA.eye = [tx - 50, 330, tz + 390];
    CAMERA.fov = 0.62;
    CAMERA.shift = 0;
  } else {
    CAMERA.eye = CAMERA_FARM.eye.slice();
    CAMERA.target = CAMERA_FARM.target.slice();
    CAMERA.fov = CAMERA_FARM.fov;
    CAMERA.shift = CAMERA_FARM.shift;
  }
}
