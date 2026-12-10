// One 3D frame of the farm, then the 2D labels that ride on it: building signs, x2 bee tags,
// milk bubbles over cows, the rocky-row price, floating numbers and the SPACE hint.

function skyColors(S) {
  const ev = S.todayEvent ? S.todayEvent.type : 'calm';
  if (ev === 'storm' || ev === 'rain') return ['#5f7590', '#8ea2b8', '#c4d0dc'];
  return seasonOf(S).sky;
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
function renderWorld3D(S) {
  const sky = skyColors(S);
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
    ctx.globalAlpha = Math.max(0, pt.life / pt.max);
    if (pt.text) drawText(ctx, pt.text, x, y, 26, pt.color, 'center');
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
